// Yerel anlamsal kod dizini (G18): sahte yerel Ollama (/api/tags, /api/embed) ile kurma, artımlı güncelleme, sorgu, gizli dosya/kod metni önbelleğe girmez, sınırlar, IPC. Çalıştırma: node scripts/tests/semindex.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const SI = require(path.join(root, 'electron/ai/semindex.cjs'));
// Basit "anlam": metindeki anahtar sözcüklere göre 4 boyutlu vektör (kimlik doğrulama / veritabanı / arayüz / diğer)
const vec = (s) => { const t = String(s).toLowerCase(); return [/login|auth|token|parola/.test(t) ? 1 : 0, /sql|database|veritaban|select/.test(t) ? 1 : 0, /button|render|css|arayüz/.test(t) ? 1 : 0, 0.05]; };
(async () => {
  let embedCalls = 0; let models = [{ name: 'llama3:8b' }, { name: 'nomic-embed-text:latest' }];
  const srv = http.createServer((rq, rs) => {
    let b = ''; rq.on('data', (c) => (b += c)); rq.on('end', () => {
      rs.setHeader('content-type', 'application/json');
      if (rq.url === '/api/tags') return rs.end(JSON.stringify({ models }));
      if (rq.url === '/api/embed') { embedCalls++; const j = JSON.parse(b); return rs.end(JSON.stringify({ embeddings: j.input.map(vec) })); }
      rs.statusCode = 404; rs.end('{}');
    });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-sem-')));
  fs.mkdirSync(path.join(tmp, 'src')); fs.mkdirSync(path.join(tmp, '.git', 'info'), { recursive: true });
  const filler = (n) => Array.from({ length: n }, (_, i) => `// satır ${i} dolgu metni uzun uzun`).join('\n');
  fs.writeFileSync(path.join(tmp, 'src', 'auth.js'), 'function login(user) {\n  // verify token and parola\n  return auth(user);\n}\n' + filler(10));
  fs.writeFileSync(path.join(tmp, 'src', 'db.js'), 'const q = "SELECT * FROM users"; // sql database veritabanı\n' + filler(10));
  fs.writeFileSync(path.join(tmp, 'src', 'ui.js'), 'function renderButton() { /* css arayüz */ }\n' + filler(10));
  fs.writeFileSync(path.join(tmp, '.env'), 'API_KEY=gizli-' + 'x'.repeat(30));
  fs.writeFileSync(path.join(tmp, 'src', 'anahtar.pem'), '-----BEGIN ' + 'PRIVATE KEY-----\nlogin auth token\n-----END ' + 'PRIVATE KEY-----');
  fs.writeFileSync(path.join(tmp, 'logo.png'), Buffer.from([137, 80, 78, 71, 0, 1]));
  const prog = [];
  const r = await SI.build(tmp, { base, progress: (p) => prog.push(p.done) });
  ok(r.ok && r.model === 'nomic-embed-text:latest' && r.files === 3, 'gömme modeli seçilir; yalnız 3 kaynak dosya dizinlenir (gizli/ikili hariç)', JSON.stringify(r));
  const raw = fs.readFileSync(SI.cachePath(tmp), 'utf8');
  ok(!/function login|SELECT \* FROM|API_KEY|BEGIN PRIV/.test(raw) && !/\.env|anahtar\.pem|logo\.png/.test(raw), 'önbellekte kod metni ve gizli dosya adı yok (yalnız vektör + satır aralığı)');
  ok(/\.nova-cache\//.test(fs.readFileSync(path.join(tmp, '.git', 'info', 'exclude'), 'utf8')), '.nova-cache yerel git exclude dosyasına eklenir');
  ok(prog.length === 3 && prog[2] === 3, 'ilerleme bildirilir');
  const calls1 = embedCalls;
  const q = await SI.query(tmp, 'login parola token nerede doğrulanıyor', { base, scrub: (s) => s.replace(/parola/g, '<X>') });
  ok(q.ok && q.hits[0].file === 'src/auth.js' && q.hits[0].startLine === 1 && /function login/.test(q.hits[0].text) && /<X>/.test(q.hits[0].text), 'anlamsal sorgu en ilgili dosyayı getirir; metin dosyadan okunur ve maskelenir', JSON.stringify(q.hits[0] && q.hits[0].file));
  const q2 = await SI.query(tmp, 'sql database select', { base });
  ok(q2.hits[0].file === 'src/db.js', 'başka sorgu başka dosyayı getirir');
  // artımlı: değişmeyen dosyalar yeniden gömülmez
  const before = embedCalls;
  await SI.build(tmp, { base });
  ok(embedCalls === before, 'değişmeyen dosyalar yeniden gömülmez (0 embed çağrısı)');
  await new Promise((r) => setTimeout(r, 20));
  fs.writeFileSync(path.join(tmp, 'src', 'ui.js'), 'function renderButton2() { /* css arayüz button */ }\n' + filler(10));
  const b2 = embedCalls; await SI.build(tmp, { base });
  ok(embedCalls === b2 + 1, 'yalnız değişen dosya yeniden gömülür');
  fs.unlinkSync(path.join(tmp, 'src', 'db.js'));
  const r3 = await SI.build(tmp, { base });
  ok(r3.files === 2 && !(await SI.query(tmp, 'sql database select', { base })).hits.some((h) => h.file === 'src/db.js'), 'silinen dosya dizinden düşer');
  // dizinden sonra dosya değişirse eski parça getirilmez
  fs.writeFileSync(path.join(tmp, 'src', 'auth.js'), 'tamamen farklı\n'); 
  ok(!(await SI.query(tmp, 'login auth token', { base })).hits.some((h) => h.file === 'src/auth.js'), 'imzası değişen dosyanın eski parçası getirilmez');
  // güvenlik: yerel olmayan adres
  const nl = await SI.build(tmp, { base: 'http://example.com:11434' });
  ok(nl.ok === false && nl.error === 'not-local' && (await SI.query(tmp, 'x', { base: 'http://10.0.0.5:11434' })).error === 'not-local' && SI.isLoopbackBase('http://localhost:11434') && !SI.isLoopbackBase('http://127.0.0.1.evil.com'), 'yalnız loopback Ollama kabul edilir');
  models = [{ name: 'llama3:8b' }];
  ok((await SI.build(tmp, { base })).error === 'no-model', 'gömme modeli yoksa no-model');
  models = [{ name: 'nomic-embed-text' }];
  const ac = new AbortController(); ac.abort();
  ok((await SI.build(tmp, { base, signal: ac.signal })).ok === false, 'iptal edilen kurulum sonuç yazmaz');
  const ch = SI.chunk(Array.from({ length: 100 }, (_, i) => 'satır numarası ' + i + ' içerik').join('\n'));
  ok(ch.length === 3 && ch[0].s === 1 && ch[0].e === 40 && ch[1].s === 36 && ch.every((c) => c.text.length <= 1500) && SI.chunk('a\n\nb').length === 0, 'parçalama: 40 satır pencere, 5 satır bindirme, kısa metin atılır');
  const a = SI.quant([3, 4, 0]); const d = SI.dequant(a);
  ok(Math.abs(SI.cosine(d, SI.dequant(SI.quant([3, 4, 0]))) - 1) < 1e-6 && SI.cosine(d, SI.dequant(SI.quant([0, 0, 5]))) < 0.1, 'int8 nicemleme benzerliği korur');
  SI.clear(tmp);
  ok(SI.status(tmp).ready === false && !fs.existsSync(SI.cachePath(tmp)), 'dizin silinir');
  const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
  // G18 otomatik tazeleme: yalnız kullanıcı seçtiyse, dizin kuruluysa, çalışan yapım yokken, dakikada en çok bir kez
  ok(/opts\.refresh === true\) semAutoRefresh\(root\)/.test(ai) && /if \(!sem\.status\(root\)\.ready \|\| \(semRun && !semRun\.finished\) \|\| Date\.now\(\) - semAutoAt < 60000\) return false/.test(ai), 'otomatik tazeleme koşulları (seçim + kurulu dizin + tek yapım + 60 sn)');
  ok(/localStorage\.getItem\('nova\.semAuto'\) === '1'/.test(fs.readFileSync(path.join(root, 'src/components/AIAssistant.tsx'), 'utf8')) && /SEM_AUTO_KEY/.test(fs.readFileSync(path.join(root, 'src/components/SemIndexPanel.tsx'), 'utf8')), 'varsayılan kapalı; ayar Ayarlar panelinde, aramada iletilir');
  ok(/ai:semBuild[\s\S]{0,120}o\.confirmed !== true/.test(ai) && /ai:semSearch', async \(_e, query, opts\)[\s\S]{0,120}typeof query !== 'string'/.test(ai) && /scrub: scrubSecrets/.test(ai), 'IPC: kurma onay ister, sorgu türü doğrulanır, çıktı maskelenir');
  ok(/@\(diff\|errors\|selection\|library\|refs\|code\)/.test(fs.readFileSync(path.join(root, 'src/services/contextMentions.ts'), 'utf8')) && /id === 'code'/.test(fs.readFileSync(path.join(root, 'src/components/AIAssistant.tsx'), 'utf8')), '@code anması sohbete bağlı');
  const txt = fs.readFileSync(path.join(root, 'src/i18n/uiTextAiPreview.ts'), 'utf8');
  ok(['siTitle', 'siDesc', 'siBuild', 'siCancel', 'siClear', 'siStatus', 'siNone', 'siBusy', 'siConfirm', 'siNoModel', 'siNotLocal', 'siFailed', 'siTruncated'].every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  ok(/<SemIndexPanel \/>/.test(fs.readFileSync(path.join(root, 'src/components/SettingsPage.tsx'), 'utf8')) && /confirm\(t\('siConfirm'\)\)/.test(fs.readFileSync(path.join(root, 'src/components/SemIndexPanel.tsx'), 'utf8')), 'panel Ayarlar içinde; kurmadan önce onay');
  srv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\nsemindex testleri geçti');
})();
