// Ollama model yöneticisi: ana süreç modülü (electron/ai/ollama-manager.cjs, sahte fetch ile), IPC/preload/tip bağları, renderer yardımcıları
// (src/services/ollamaModels.ts) ve arayüz (OllamaManager.tsx). Çalıştırma: node scripts/tests/ollama-manager.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const M = require('../../electron/ai/ollama-manager.cjs');
const { safeBase, isLoopback } = require('../../electron/ai/ai-provider.cjs');

const stream = (lines) => ({ ok: true, status: 200, body: { getReader() { const enc = new TextEncoder(); let i = 0; return { read: async () => (i < lines.length ? { done: false, value: enc.encode(lines[i++] + '\n') } : { done: true }) }; } } });
(async () => {
  // Ad doğrulaması
  for (const good of ['llama3', 'qwen2.5-coder:7b', 'library/llama3.2:3b', 'user/model-x:Q4_K_M', 'a']) if (!M.validModelName(good)) ok(false, `geçerli ad reddedildi: ${good}`);
  for (const bad of ['', ' ', 'a b', '../x', 'a/../b', 'evil.example.com/ns/model', 'host.local/x', 'a/b/c', 'a:b:c', '-x', 'x'.repeat(131), 'a;rm', 'a\nb', 'a%20b', 5, null, undefined, {}, 'http://x/y', 'x:y/z']) if (M.validModelName(bad)) ok(false, `geçersiz ad kabul edildi: ${JSON.stringify(bad)}`);
  ok(true, 'ad doğrulaması: [alan/]ad[:etiket]; özel kayıt sunucusu, yol kaçışı, boşluk, tür dışı reddedilir');

  const mgr = (fetchImpl, loop = true) => M.create({ safeBase: () => 'http://127.0.0.1:11434/v1', isLoopback: () => loop, fetchImpl });
  // list
  let calls = [];
  let m = mgr(async (url, init) => { calls.push([url, init && init.method]); return { ok: true, json: async () => ({ models: [{ name: 'a:1', size: 123, modified_at: '2026-12-01T00:00:00Z', details: { parameter_size: '7B' } }, { name: '' }, { model: 'b:2', size: -5 }] }) }; });
  let r = await m.list();
  ok(r.success && r.models.length === 2 && r.models[0].params === '7B' && r.models[1].name === 'b:2' && r.models[1].size === 0 && calls[0][0] === 'http://127.0.0.1:11434/api/tags', 'list: /api/tags, boş adlar atılır, boyut sınırlanır');
  r = await mgr(async () => { throw Object.assign(new Error('x'), { name: 'TimeoutError' }); }).list();
  ok(!r.success && r.error === 'timeout' && r.models.length === 0, 'list: zaman aşımı hata kodu');
  r = await mgr(async () => { throw new Error('refused'); }).list();
  ok(!r.success && r.error === 'unavailable', 'list: erişilemez');
  calls = [];
  r = await mgr(async (u) => { calls.push(u); return { ok: true, json: async () => ({}) }; }, false).list();
  ok(!r.success && r.error === 'not-local' && calls.length === 0, 'list: loopback değilse ağa HİÇ çıkılmaz');

  // pull
  const prog = [];
  m = mgr(async (url, init) => {
    calls.push([url, JSON.parse(init.body)]);
    return stream(['{"status":"pulling manifest"}', '{"status":"downloading","total":1000,"completed":250}', 'bozuk{', '{"status":"downloading","total":1000,"completed":1000}', '{"status":"success"}']);
  });
  calls = [];
  r = await m.pull('qwen2.5-coder:7b', (e) => prog.push(e));
  ok(r.success && calls[0][0] === 'http://127.0.0.1:11434/api/pull' && calls[0][1].name === 'qwen2.5-coder:7b' && calls[0][1].stream === true, 'pull: yalnız yerel /api/pull, akış açık');
  ok(prog.some((e) => e.percent === 100 || e.done) && prog.every((e) => e.name === 'qwen2.5-coder:7b') && prog[prog.length - 1].done === true, 'pull: ilerleme olayları ad taşır, sonuncusu done');
  ok(!m.isPulling(), 'pull: bitince kilit açılır');
  r = await mgr(async () => stream(['{"status":"x"}', '{"error":"pull model manifest: file does not exist"}'])).pull('nope');
  ok(!r.success && r.error === 'pull-failed' && /manifest/.test(r.message), 'pull: Ollama hatası iletilir');
  r = await mgr(async () => stream(['{"status":"downloading","total":5,"completed":1}'])).pull('x');
  ok(!r.success && r.error === 'incomplete', 'pull: success gelmeden biten akış başarısız sayılır');
  calls = [];
  r = await mgr(async (u) => { calls.push(u); return stream([]); }).pull('evil.example.com/ns/model');
  ok(!r.success && r.error === 'bad-name' && calls.length === 0, 'pull: geçersiz ad ağa gitmeden reddedilir');
  r = await mgr(async (u) => { calls.push(u); return stream([]); }, false).pull('llama3');
  ok(!r.success && r.error === 'not-local' && calls.length === 0, 'pull: loopback değilse reddedilir');
  // aynı anda tek indirme + iptal
  let release; const gate = new Promise((res) => { release = res; });
  m = mgr(async (url, init) => ({ ok: true, body: { getReader() { return { read: async () => { await gate; if (init.signal.aborted) throw Object.assign(new Error('a'), { name: 'AbortError' }); return { done: true }; } }; } } }));
  const p1 = m.pull('model-a');
  await new Promise((res) => setTimeout(res, 10));
  const p2 = await m.pull('model-b');
  ok(m.isPulling() && !p2.success && p2.error === 'busy', 'pull: ikinci indirme busy');
  ok((await m.remove('model-a')).error === 'busy', 'remove: indirilmekte olan model silinmez');
  ok(m.cancel() === true, 'cancel: sürüyorsa true');
  release();
  const r1 = await p1;
  ok(!r1.success && r1.error === 'aborted' && !m.isPulling() && m.cancel() === false, 'cancel: indirme aborted ile biter, kilit açılır');

  // remove
  calls = [];
  m = mgr(async (url, init) => { calls.push([url, init.method, JSON.parse(init.body)]); return { ok: true, status: 200 }; });
  r = await m.remove('llama3:8b');
  ok(r.success && calls[0][0] === 'http://127.0.0.1:11434/api/delete' && calls[0][1] === 'DELETE' && calls[0][2].model === 'llama3:8b', 'remove: DELETE /api/delete (yerel)');
  r = await mgr(async () => ({ ok: false, status: 404 })).remove('x');
  ok(!r.success && r.error === 'not-found', 'remove: 404 → not-found');
  calls = [];
  r = await mgr(async (u) => { calls.push(u); return { ok: true }; }).remove('../etc');
  ok(r.error === 'bad-name' && !calls.length, 'remove: geçersiz ad reddedilir');
  r = await mgr(async (u) => { calls.push(u); return { ok: true }; }, false).remove('x');
  ok(r.error === 'not-local' && !calls.length, 'remove: loopback değilse reddedilir');

  // parseProgress
  ok(m.parseProgress('{"status":"d","total":0,"completed":5}').percent === null && m.parseProgress('{"status":"d","total":10,"completed":99}').percent === 100 && m.parseProgress('x') === null && m.parseProgress('[1]') === null, 'parseProgress: sıfır toplam null, yüzde 0..100, bozuk satır null');

  // Gerçek safeBase: adres sabit loopback
  ok(isLoopback(safeBase('ollama')), 'ai-provider: ollama taban adresi loopback (renderer değiştiremez)');

  // IPC / preload / tip bağları
  const ai = rd('electron/ai/ai.cjs');
  ok(/ipcMain\.handle\('ai:ollamaPull'[\s\S]{0,260}o\.confirmed !== true\) return \{ success: false, error: 'not-confirmed' \}/.test(ai), 'ai:ollamaPull: confirmed === true olmadan çalışmaz');
  ok(/ipcMain\.handle\('ai:ollamaDelete'[\s\S]{0,260}o\.confirmed !== true/.test(ai), 'ai:ollamaDelete: confirmed === true olmadan çalışmaz');
  ok(/ollamaMgr\.create\(\{ safeBase, isLoopback \}\)/.test(ai), 'yönetici mevcut ağ koruması (safeBase/isLoopback) ile oluşturulur');
  const pre = rd('electron-preload.cjs');
  ok(/ollamaPull: \(req\) => ipcRenderer\.invoke\('ai:ollamaPull', req\)/.test(pre) && /onOllamaPull/.test(pre) && /removeListener\('ai:ollamaPull'/.test(pre), 'preload: köprü + dinleyici aboneliği bırakılır');
  const ty = rd('src/types.ts');
  ok(/ollamaList:/.test(ty) && /ollamaPull: \(req: \{ name: string; confirmed: boolean \}\)/.test(ty) && /ollamaDelete:/.test(ty), 'tipler tanımlı');
  // Renderer yardımcıları + arayüz
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/ollamaModels.ts');
    ok(S.validModelName('qwen2.5-coder:7b') && !S.validModelName('evil.com/a/b') && !S.validModelName('a b') && S.validModelName('ns/x:1') === M.validModelName('ns/x:1'), 'renderer ad kuralı ana süreçtekiyle aynı');
    ok(S.formatBytes(1_900_000_000, 'en') === '1.9 GB' && S.formatBytes(420_000_000, 'en') === '420 MB' && S.formatBytes(0) === '' && S.formatBytes(NaN) === '', 'formatBytes');
    const ps = S.toPullState({ name: 'a', status: 'x', percent: 150, done: false });
    ok(ps.percent === 100 && S.toPullState({ name: 'a', percent: NaN }).percent === null && S.toPullState(null) === null && S.toPullState({ status: 'x' }) === null, 'toPullState: yüzde sınırlanır, biçimsiz olay null');
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const U = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    U.setUiLang('tr');
    const { OllamaManager } = await vite.ssrLoadModule('/src/components/OllamaManager.tsx');
    globalThis.window = {};
    ok(renderToStaticMarkup(React.createElement(OllamaManager)) === '', 'OllamaManager: Electron köprüsü yoksa hiçbir şey çizmez (web)');
    delete globalThis.window;
    const src = rd('src/components/OllamaManager.tsx');
    ok(/await confirm\(t\('aipOllPullConfirm'\)/.test(src) && /await confirm\(t\('aipOllDeleteConfirm'\)[\s\S]{0,60}danger: true/.test(src), 'çekme ve silme uygulama içi onayla');
    ok(/confirmed: true/.test(src) && /role="progressbar"/.test(src) && /aria-valuenow/.test(src) && /aria-label=\{`\$\{t\('aipOllDelete'\)\}: \$\{m\.name\}`\}/.test(src), 'onay bayrağı, ilerleme çubuğu (aria) ve adlı sil düğmeleri');
    ok(!/role="(alert)"/.test(src) && !/dangerouslySetInnerHTML|innerHTML/.test(src) && !/duration-\d|transition-\[|animate-/.test(src), 'canlı bölge alert değil, HTML basılmaz, sabit süre/animasyon yok');
    ok(/current\.id === 'ai' && <><OllamaManager \/>/.test(rd('src/components/SettingsPage.tsx')), 'Ayarlar > Yapay zekâ bölümüne bağlı');
    const Dict = (await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts')).AIP_TEXT;
    const keys = Object.keys(Dict).filter((k) => k.startsWith('aipOll'));
    ok(keys.length >= 14 && keys.every((k) => ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => typeof Dict[k][l] === 'string' && Dict[k][l])), `Ollama metinleri 8 dilde (${keys.length} anahtar)`);
    ok(/127\.0\.0\.1/.test(Dict.aipOllDesc.tr) && /127\.0\.0\.1/.test(Dict.aipOllDesc.en), 'açıklama yerel uç noktayı ve indirme etkisini söyler');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nollama-manager testleri geçti');
})();
