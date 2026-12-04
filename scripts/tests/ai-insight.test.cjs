// Akıllı başlık/takip önerisi ve dil notu testleri: model çıktısı ayrıştırma/temizlik, sahte Ollama ile uçtan uca, gizli değer maskeleme, dil notu seçimi.
// Çalıştırma: node scripts/tests/ai-insight.test.cjs
const Module = require('module');
const fs = require('fs');
const http = require('http');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const handlers = new Map();
const lenient = new Proxy(function () {}, { get: () => lenient, apply: () => lenient });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return new Proxy({ ipcMain: { handle: (ch, fn) => handlers.set(ch, fn), on: () => {} } }, { get: (t, k) => (k in t ? t[k] : lenient) });
  return origLoad.call(this, req, ...rest);
};
const ai = require(path.join(__dirname, '..', '..', 'electron-ai.cjs'));
const { parseInsight } = ai._test;

(async () => {
  // 1) Ayrıştırma ve temizlik
  const p = parseInsight(JSON.stringify({ title: '"Hata ayıklama rehberi."', followups: ['1. Örnek ver', 'Örnek ver', '<b>Testi nasıl yazarım?</b>\n', 'x', 'dördüncü soru burada', 'beşinci'] }));
  ok(p && p.title === 'Hata ayıklama rehberi', 'başlıktan tırnak/nokta temizlenir', JSON.stringify(p));
  ok(p && p.followups.length === 3, 'en çok 3 öneri, tekrar ve çok kısa olanlar elenir', JSON.stringify(p));
  ok(p && p.followups.every((f) => !/[<>\n`]/.test(f)), 'öneride HTML/satır sonu yok', JSON.stringify(p));
  ok(parseInsight('metin {"title":"Ad","followups":[]} son') && parseInsight('metin {"title":"Ad","followups":[]} son').title === 'Ad', 'etrafında metin olan JSON ayıklanır');
  ok(parseInsight('{"title":"2FA kurulumu","followups":["3. adımı göster"]}').title === '2FA kurulumu', 'başlıktaki rakam korunur (yalnız "1. " numaralandırması atılır)');
  ok(parseInsight('{"title":"a","followups":["3. adımı göster"]}').followups[0] === 'adımı göster', 'öneri numaralandırması atılır');
  ok(parseInsight('geçersiz') === null && parseInsight('') === null && parseInsight('{"title":"","followups":[]}') === null, 'boş/geçersiz çıktı null');
  ok(parseInsight(JSON.stringify({ title: 'x'.repeat(200), followups: ['y'.repeat(200)] })).title.length === 60, 'başlık 60 karakterle sınırlı');

  // 2) Sahte Ollama ile uçtan uca
  let seen = null;
  const srv = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      seen = { url: req.url, body: JSON.parse(body || '{}') };
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: { content: JSON.stringify({ title: 'Deneme başlığı', followups: ['Bunu test et', 'Daha kısa yaz'] }) } }));
    });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  // Adres sabit (11434): fetch'i sahte sunucuya yönlendir; yalnız loopback adresler geçer
  const realFetch = global.fetch;
  global.fetch = (url, opts) => realFetch(String(url).replace('11434', String(port)), opts);
  ai.register && ai.register({ getRoot: () => null, getWindow: () => null });
  const h = handlers.get('ai:insight');
  ok(typeof h === 'function', "'ai:insight' işleyicisi kayıtlı");
  const r = await h({}, { user: 'Bu fonksiyon neden hata veriyor? token=abcDEF1234567890abcdef', answer: 'Çünkü null dönüyor.', lang: 'tr', model: 'qwen2.5-coder:7b' });
  ok(r && r.success && r.title === 'Deneme başlığı' && r.followups.length === 2, 'başlık ve öneriler döner', JSON.stringify(r));
  ok(seen && seen.url === '/api/chat' && seen.body.stream === false && seen.body.format === 'json', 'yerel /api/chat, akışsız, JSON biçimi');
  ok(seen && !/abcDEF1234567890abcdef/.test(JSON.stringify(seen.body)), 'gizli değer modele gitmeden maskelenir');
  const bad = await h({}, { user: 'a', answer: 'b', lang: 'tr', model: 'x; rm -rf /' });
  ok(bad.success && seen.body.model === 'qwen2.5-coder:7b', 'geçersiz model adı varsayılana düşer', seen.body.model);
  const empty = await h({}, { user: '', answer: 'b' });
  ok(!empty.success, 'boş girdide istek atılmaz');
  global.fetch = realFetch;
  srv.close();

  // 3) Dil notu (saf mantık)
  const file = path.join(__dirname, '..', '..', 'src', 'services', 'personaLang.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const notes = 'python: tip ipuçları kullan; ts, tsx: strict, 2 boşluk\nrust: unsafe kullanma';
  ok(m.pickLangNote(notes, 'python') === 'tip ipuçları kullan', 'python notu seçilir');
  ok(m.pickLangNote(notes, 'typescriptreact') === 'strict, 2 boşluk', 'typescriptreact → ts takma adı');
  ok(m.pickLangNote(notes, undefined, 'main.rs') === 'unsafe kullanma', 'dil yoksa uzantıdan eşleşir');
  ok(m.pickLangNote(notes, 'go') === '' && m.pickLangNote('', 'python') === '' && m.pickLangNote(notes) === '', 'eşleşme yoksa boş');
  ok(m.pickLangNote('python: ' + 'x'.repeat(500), 'python').length === 200, 'not 200 karakterle sınırlı');
  const pr = ai._test.cleanPersona({ style: 'balanced', tone: 'neutral', level: 'intermediate', profile: '', langNote: 'strict kullan' });
  ok(/diline özel tercih: strict kullan/.test(pr), 'dil notu sistem istemine girer', pr);

  console.log(fails ? `\n${fails} test başarısız` : '\ntüm akıllı başlık/dil notu testleri geçti');
})();
