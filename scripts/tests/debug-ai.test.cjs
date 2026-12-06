// Hata ayıklama/test yapay zekâ açıklaması, izleme yardımcıları, bölüm durumu ve ai:explain işleyicisi testi.
// Çalıştırma: node scripts/tests/debug-ai.test.cjs
const Module = require('module');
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
const root = path.join(__dirname, '..', '..');
const ai = require(path.join(root, 'electron/ai/ai.cjs'));

// Sahte localStorage (Node'da window yok)
const store = new Map();
global.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } } };

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  let srv;
  const realFetch = global.fetch;
  try {
    const D = await vite.ssrLoadModule('/src/services/debugAi.ts');
    const S = await vite.ssrLoadModule('/src/services/panelSections.ts');

    // 1) Hata ayıklama bağlamı
    const snap = {
      status: 'paused', reason: 'exception', file: '/proj/src/app.js',
      frames: [{ name: 'run', file: '/proj/src/app.js', line: 12 }, { name: 'internal', url: 'node:internal/x', line: 3 }],
      vars: [{ name: 'user', value: 'null' }, { name: 'long', value: 'x'.repeat(900) }],
      lines: [{ kind: 'stdout', text: 'başladı' }, { kind: 'stderr', text: 'TypeError: x is null' }],
      watches: [{ expr: 'a+b', value: '3' }, { expr: 'zzz', error: 'zzz is not defined' }, { expr: 'bos' }],
    };
    const ctx = D.buildDebugContext(snap);
    ok(/Durum: paused \(exception\) — app\.js/.test(ctx), 'durum, neden ve dosya adı yer alır', ctx.slice(0, 80));
    ok(/run \(app\.js:12\)/.test(ctx) && !/internal/.test(ctx), 'çağrı yığınında yalnız kullanıcı kodu');
    ok(/user = null/.test(ctx) && !/x{300}/.test(ctx), 'değişkenler var, uzun değer kırpılır');
    ok(/a\+b = 3/.test(ctx) && /HATA: zzz is not defined/.test(ctx) && !/bos/.test(ctx), 'izleme: değer ve hata var, boş olan yok');
    ok(/\[hata\] TypeError: x is null/.test(ctx), 'hata satırı işaretlenir');
    const big = D.buildDebugContext({ ...snap, lines: Array.from({ length: 500 }, (_, i) => ({ kind: 'stderr', text: 'satır ' + i + ' ' + 'y'.repeat(250) })) });
    ok(big.length <= D.MAX_CONTEXT, 'bağlam üst sınırı aşılmaz', String(big.length));
    ok(/satır 499/.test(big) && !/satır 0 /.test(big), 'konsolun en yeni satırları korunur');
    ok(D.hasDebugSignal({ status: 'paused', lines: [] }) && D.hasDebugSignal({ status: 'running', lines: [{ kind: 'error', text: 'x' }] }) && !D.hasDebugSignal({ status: 'running', lines: [{ kind: 'stdout', text: 'x' }] }), 'hasDebugSignal');

    // 2) Test bağlamı
    ok(D.buildTestContext('çıktı', null, 'x') === '' && D.buildTestContext('çıktı', { runner: 'jest', passed: 3, failed: 0, skipped: 0, total: 3, failures: [] }, 'x') === '', 'başarısızlık yoksa bağlam boş');
    const tc = D.buildTestContext('\u001b[31mFAIL\u001b[0m a.test.ts\n' + 'z'.repeat(9000) + '\nson satır', { runner: 'jest', passed: 1, failed: 2, skipped: 0, total: 3, failures: ['topla 2+2', 'çıkar'] }, 'npm test');
    ok(/geçen 1, kalan 2/.test(tc) && /- topla 2\+2/.test(tc), 'özet ve başarısız adlar');
    ok(!/\u001b/.test(tc) && /son satır/.test(tc) && tc.length <= D.MAX_CONTEXT, 'ANSI temiz, sonu korunur, sınır aşılmaz', String(tc.length));

    // 3) İzleme yardımcıları
    ok(JSON.stringify(D.addWatch([], '  a  ')) === '["a"]', 'addWatch kırpar');
    ok(D.addWatch(['a'], 'a').length === 1 && D.addWatch(['a'], '   ').length === 1, 'addWatch tekrar ve boşu atar');
    ok(D.addWatch(Array.from({ length: D.MAX_WATCHES }, (_, i) => 'e' + i), 'yeni').length === D.MAX_WATCHES, 'addWatch üst sınırı korur');
    ok(D.addWatch([], 'q'.repeat(500))[0].length === D.MAX_WATCH_EXPR, 'ifade uzunluğu sınırlı');
    D.saveWatches(['a', 'b']);
    ok(JSON.stringify(D.loadWatches()) === '["a","b"]', 'izleme listesi kaydedilir/yüklenir');
    store.set('nova.debug.watches', '{bozuk');
    ok(D.loadWatches().length === 0, 'bozuk kayıt boş listeye düşer');
    store.set('nova.debug.watches', JSON.stringify(['ok', 5, '', null, 'iki']));
    ok(JSON.stringify(D.loadWatches()) === '["ok","iki"]', 'geçersiz öğeler süzülür');
    ok(D.toWatchValue(null).error && D.toWatchValue({ success: false, error: 'e' }).error === 'e' && D.toWatchValue({ success: true, value: '5' }).value === '5' && D.toWatchValue({ success: true, error: 'yan etki' }).error === 'yan etki', 'toWatchValue');

    // 4) Bölüm durumu
    store.clear();
    S._resetSections();
    S.setSectionOpen('vars', false);
    ok(JSON.parse(store.get('nova.debug.sections')).vars === false, 'bölüm durumu kalıcı yazılır');
    S.toggleSection('vars', true);
    ok(JSON.parse(store.get('nova.debug.sections')).vars === true, 'toggleSection tersine çevirir');
    S.setAllSections(['a', 'b'], false);
    const saved = JSON.parse(store.get('nova.debug.sections'));
    ok(saved.a === false && saved.b === false && saved.vars === true, 'setAllSections yalnız verilenleri değiştirir');
    store.set('nova.debug.sections', JSON.stringify({ x: 'evet', y: true, ['k'.repeat(80)]: false }));
    S._resetSections();
    S.toggleSection('y', true);
    const re = JSON.parse(store.get('nova.debug.sections'));
    ok(!('x' in re) && re.y === false && Object.keys(re).every((k) => k.length <= 40), 'bozuk/uzun anahtarlar temizlenir');

    // 5) ai:explain uçtan uca (sahte Ollama)
    const { buildExplainPrompt, cleanExplain } = ai._test;
    ok(/Türkçe/.test(buildExplainPrompt('debug', 'tr')) && /English/.test(buildExplainPrompt('test', 'en')), 'istem dile göre');
    ok(cleanExplain('') === '' && cleanExplain(null) === '' && cleanExplain('a\u0000b\u001b[0m\r\nc') === 'ab[0m\nc', 'cleanExplain boş girdiyi ve denetim karakterlerini temizler');
    ok(cleanExplain('x'.repeat(5000)).length === 3000, 'cleanExplain 3000 karakterle sınırlı (çıktı düz metin, HTML basılmaz)');

    let seen = null; let mode = 'ok';
    srv = http.createServer((req, res) => {
      let body = '';
      req.on('data', (c) => { body += c; });
      req.on('end', () => {
        res.setHeader('Content-Type', 'application/json');
        if (req.url === '/api/tags') return res.end(JSON.stringify({ models: mode === 'nomodel' ? [] : [{ name: 'qwen2.5-coder:7b' }] }));
        seen = { url: req.url, body: JSON.parse(body || '{}') };
        if (mode === 'slow') return; // yanıt yok: iptal testi
        res.end(JSON.stringify({ choices: [{ message: { content: mode === 'empty' ? '   ' : 'Neden: değişken null. Çözüm: kontrol ekle.' } }] }));
      });
    });
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const port = srv.address().port;
    global.fetch = (url, opts) => realFetch(String(url).replace('11434', String(port)), opts);
    ai.register && ai.register({ getRoot: () => null, getWindow: () => null });
    const h = handlers.get('ai:explain');
    ok(typeof h === 'function' && typeof handlers.get('ai:explainCancel') === 'function', "'ai:explain' ve 'ai:explainCancel' kayıtlı");

    const r1 = await h({}, { kind: 'debug', context: 'TypeError token=abcDEF1234567890abcdef', lang: 'tr' });
    ok(r1 && r1.success && /değişken null/.test(r1.text), 'açıklama döner', JSON.stringify(r1));
    ok(seen && seen.url === '/v1/chat/completions' && seen.body.stream === false, 'yerel, akışsız istek', JSON.stringify(seen && seen.url));
    ok(seen && !/abcDEF1234567890abcdef/.test(JSON.stringify(seen.body)), 'gizli değer modele gitmeden maskelenir');
    const r2 = await h({}, { kind: 'test', context: '   ' });
    ok(!r2.success && r2.error === 'empty', 'boş bağlamda istek atılmaz');
    mode = 'empty';
    const r3 = await h({}, { kind: 'debug', context: 'x' });
    ok(!r3.success && r3.error === 'empty', 'boş model yanıtı empty');
    mode = 'nomodel';
    const r4 = await h({}, { kind: 'debug', context: 'x' });
    ok(!r4.success && r4.error === 'no-model', 'model yoksa no-model', JSON.stringify(r4));
    mode = 'slow';
    const pending = h({}, { kind: 'debug', context: 'x' });
    await new Promise((r) => setTimeout(r, 200));
    await handlers.get('ai:explainCancel')({});
    const r5 = await pending;
    ok(!r5.success && r5.error === 'aborted', 'iptal aborted döner', JSON.stringify(r5));
  } finally {
    global.fetch = realFetch;
    if (srv) { srv.closeAllConnections && srv.closeAllConnections(); srv.close(); }
    await vite.close();
  }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm debug-ai testleri geçti');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
