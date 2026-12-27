// Ajan akışı: araç sonucu önbelleği, doğrulama komutu bulma, tek adım kipi, doğrulama kapısı, tekrar sınırı, danış kipi (gerçek ai:run döngüsü, sahte model).
// Çalıştırma: node scripts/tests/agent-flow.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const handlers = {};
const sent = [];
const lenient = new Proxy(function () {}, { get: () => lenient, apply: () => lenient });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return new Proxy({ ipcMain: { handle: (c, f) => { handlers[c] = f; }, on: () => {} }, app: { getPath: () => os.tmpdir() } }, { get: (t, k) => (k in t ? t[k] : lenient) });
  return origLoad.call(this, req, ...rest);
};
const ROOT = path.join(__dirname, '..', '..');
const ai = require(path.join(ROOT, 'electron/ai/ai.cjs'));
const F = require(path.join(ROOT, 'electron/ai/agent-flow.cjs'));
const tools = require(path.join(ROOT, 'electron/ai/ai-tools.cjs'));
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

// --- sahte pencere + sahte model (OpenAI uyumlu SSE) ---
let currentRoot = '';
let decideReason; // ret gerekçesi (ai:approve 5. argüman)
let decide = () => true; // onay kararı (info) => bool
const win = { isDestroyed: () => false, webContents: { send: (ch, p) => { sent.push([ch, p]); if (ch === 'ai:event' && p.type === 'approval') setImmediate(() => handlers['ai:approve']({}, p.runId, p.id, decide(p), decideReason)); } } };
ai.register({ getWindow: () => win, getRoot: () => currentRoot, runGit: async () => ({}), github: {}, isValidPath: () => true, getMcp: () => null });
let script = []; let fetchCalls = 0;
const sse = (chunks) => new Response(chunks.map((c) => `data: ${c === '[DONE]' ? c : JSON.stringify(c)}\n\n`).join(''), { status: 200, headers: { 'content-type': 'text/event-stream' } });
const toolTurn = (name, args, id = 'c1') => sse([{ choices: [{ delta: { tool_calls: [{ index: 0, id, function: { name, arguments: JSON.stringify(args) } }] }, finish_reason: 'tool_calls' }], usage: { prompt_tokens: 5, completion_tokens: 5 } }, '[DONE]']);
const textTurn = (text) => sse([{ choices: [{ delta: { content: text }, finish_reason: 'stop' }], usage: { prompt_tokens: 5, completion_tokens: 5 } }, '[DONE]']);
globalThis.fetch = async () => { fetchCalls++; const t = script.shift(); if (!t) return textTurn('bitti'); return t(); };
let rid = 0;
async function run(root, req, steps, dec) {
  currentRoot = root; script = steps; fetchCalls = 0; sent.length = 0; decide = dec || (() => true);
  const runId = 'r' + ++rid;
  const r = await handlers['ai:run']({}, { runId, mode: 'agent', model: 'm', provider: 'ollama', lang: 'tr', messages: [{ role: 'user', text: 'x' }], allowCommands: true, ...req });
  const ev = sent.filter((s) => s[0] === 'ai:event').map((s) => s[1]);
  return { r, ev, runId, text: ev.filter((e) => e.type === 'text').map((e) => e.text).join(''), results: ev.filter((e) => e.type === 'tool_result') };
}
const mkRoot = (files = {}) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-flow-')); for (const [k, v] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(d, k)), { recursive: true }); fs.writeFileSync(path.join(d, k), v); } return d; };

(async () => {
  // 1) Önbellek (birim + runTool)
  const root0 = mkRoot({ 'a.txt': 'bir\niki\n' });
  let stats = 0;
  const cache = F.createToolCache((p) => { stats++; return fs.statSync(p); });
  const ctx = { root: root0, autoApproveEdits: true, allowCommands: true, changed: new Set(), approve: async () => true, cache };
  const r1 = await tools.runTool('read_file', { path: 'a.txt' }, ctx);
  const r2 = await tools.runTool('read_file', { path: 'a.txt' }, ctx);
  ok(r1 === r2 && cache.hits === 1, 'aynı read_file ikinci kez önbellekten gelir');
  await tools.runTool('write_file', { path: 'a.txt', content: 'yeni\n' }, ctx);
  ok((await tools.runTool('read_file', { path: 'a.txt' }, ctx)).includes('1: yeni') && cache.hits === 1, 'yazmadan sonra önbellek temizlenir, eski içerik dönmez');
  fs.writeFileSync(path.join(root0, 'a.txt'), 'dışarıdan değişti\n');
  const later = new Date(Date.now() + 5000); fs.utimesSync(path.join(root0, 'a.txt'), later, later);
  ok((await tools.runTool('read_file', { path: 'a.txt' }, ctx)).includes('dışarıdan değişti'), 'dışarıdan değişen dosya (mtime) eski içerikle yanıtlanmaz');
  await tools.runTool('search_text', { query: 'dışarıdan' }, ctx); await tools.runTool('search_text', { query: 'dışarıdan' }, ctx);
  ok(cache.hits === 2, 'search_text de önbelleklenir');
  const e1 = await tools.runTool('read_file', { path: 'yok.txt' }, ctx).catch((e) => 'HATA ' + e.message);
  ok(/HATA/.test(e1) && cache.size >= 1, 'hata sonucu önbelleğe girmez (istisna)');
  ok(!cache.isCacheable('write_file') && !cache.isCacheable('run_command') && F.createToolCache(fs.statSync).get('write_file', {}, root0) === undefined, 'yazma/komut önbelleklenmez');

  // 1b) Döngü bekçisi: aynı çağrı + aynı sonuç 3. kez çalıştırılmaz; farklı girdi/sonuç, sıfırlama sayacı temizler
  const lgd = F.createLoopGuard(3);
  const inp = { file: 'a.py', lines: [8] };
  lgd.record('debug_inspect', inp, 'sonuc'); lgd.record('debug_inspect', { ...inp }, 'sonuc');
  ok(typeof lgd.check('debug_inspect', inp) === 'string' && /Döngü uyarısı/.test(lgd.check('debug_inspect', inp)) && /Loop warning/.test(lgd.check('debug_inspect', inp)), 'döngü bekçisi: aynı girdi + aynı sonuç 2 kez görüldüyse 3. çağrı çalıştırılmaz (TR+EN yönlendirme)');
  ok(lgd.check('debug_inspect', { file: 'a.py', lines: [9] }) === null && lgd.check('read_file', inp) === null, 'döngü bekçisi: farklı girdi ya da farklı araç engellenmez');
  const lgb = F.createLoopGuard(3); lgb.record('run_command', { command: 'npm test' }, 'FAIL'); lgb.record('run_command', { command: 'npm test' }, 'PASS');
  ok(lgb.check('run_command', { command: 'npm test' }) === null, 'döngü bekçisi: sonuç değiştiyse (test düzeldi) sayaç sıfırdan başlar');
  lgd.reset(); ok(lgd.check('debug_inspect', inp) === null && lgd.size === 0, 'döngü bekçisi: reset (dosya yazıldı) sayaçları temizler');
  // bekçi engeli hata sayılır → mevcut hata izleyicisi 3. tekrarda ajanı durdurur (gerçek 7B döngüsünün zinciri: çağır, çağır, engel, engel, engel → dur)
  const trk = require(path.join(ROOT, 'electron/ai/agent-guard.cjs')).createFailureTracker(3); const lgz = F.createLoopGuard(3); const verdicts = [];
  for (let i = 0; i < 6; i++) { const hint = lgz.check('debug_inspect', inp); if (!hint) lgz.record('debug_inspect', inp, 'ayni'); verdicts.push(trk.record('debug_inspect', inp, !!hint)); }
  ok(verdicts.includes('stop') && verdicts.indexOf('stop') === 4, 'bekçi + hata izleyicisi: 2 çalıştırma, 3. ve 4. çağrı engel (uyarı), 5. çağrıda ajan durur', verdicts.join());
  const src = fs.readFileSync(path.join(ROOT, 'electron/ai/ai.cjs'), 'utf8');
  ok(/flow\.createLoopGuard\(3\)/.test(src) && /loopGuard\.check\(u\.name, u\.input\)/.test(src) && /loopGuard\.reset\(\)/.test(src), 'ai.cjs: bekçi çağrıdan önce denetler, yazma/komut etkisinde sıfırlar');
  // 2) Doğrulama komutları: ürettikleri komutlar otonom izin listesinde olmalı
  const det = (files) => F.detectVerifyCommands({ readText: (r) => (files[r] != null ? files[r] : null), exists: (r) => files[r] != null });
  const c1 = det({ 'package.json': JSON.stringify({ scripts: { test: 'x', lint: 'y', typecheck: 'z', build: 'b', evil: 'rm -rf /' } }) });
  ok(JSON.stringify(c1) === '["npm run typecheck","npm run lint","npm run test"]', 'package.json betiklerinden sıralı ve en çok 3 komut', JSON.stringify(c1));
  ok(JSON.stringify(det({ 'tsconfig.json': '{}' })) === '["npx tsc --noEmit"]' && det({ 'Cargo.toml': '' })[0] === 'cargo check' && det({ 'go.mod': '' })[0] === 'go vet ./...' && det({ 'pytest.ini': '' })[0] === 'pytest' && det({}).length === 0 && det({ 'package.json': '{bozuk' }).length === 0, 'diğer dil işaret dosyaları; bozuk package.json çökmez');
  ok([...c1, 'npx tsc --noEmit', 'cargo check', 'go vet ./...', 'pytest'].every((c) => tools.isSafeCommand(c)), 'bulunan her komut otonom izin listesinde (kullanıcı betiği dışında komut üretilmez)');
  ok(F.buildVerifyMessage([{ cmd: 'a', ok: false, text: 'x'.repeat(5000) }]).length < 1900 && /başarısız/.test(F.buildVerifyMessage([{ cmd: 'a', ok: false, text: 'e' }])) && /başarılı/.test(F.buildVerifyMessage([{ cmd: 'a', ok: true, text: '' }])), 'doğrulama mesajı sınırlı ve sonuca göre');
  ok(F.stepSummary(Array.from({ length: 12 }, (_, i) => ({ name: 't' + i, target: 'p\n' + i }))).split('\n').length === 8, 'adım özeti en çok 8 satır');

  // 3) Tek adım kipi (gerçek döngü)
  const rootS = mkRoot({ 'a.txt': 'x\n' });
  let a = await run(rootS, { stepMode: true }, [() => toolTurn('read_file', { path: 'a.txt' }), () => textTurn('devam')], (i) => i.tool !== 'step');
  ok(fetchCalls === 1 && /durdurdun/.test(a.text) && a.ev.some((e) => e.type === 'approval' && e.tool === 'step'), 'tek adım kipi: ret verilince model bir daha çağrılmaz', JSON.stringify([fetchCalls, a.text]));
  a = await run(rootS, { stepMode: true }, [() => toolTurn('read_file', { path: 'a.txt' }), () => textTurn('tamam')], () => true);
  ok(fetchCalls === 2 && /tamam/.test(a.text), 'tek adım kipi: onayla devam eder');
  a = await run(rootS, {}, [() => toolTurn('read_file', { path: 'a.txt' }), () => textTurn('tamam')], () => false);
  ok(fetchCalls === 2 && !a.ev.some((e) => e.type === 'approval'), 'kip kapalıyken adım sorusu çıkmaz');

  // 4) Tekrar eden hata sınırı (gerçek döngü)
  const rootR = mkRoot({});
  const bad = () => toolTurn('read_file', { path: 'yok.txt' });
  a = await run(rootR, { maxRepeat: 3 }, [bad, bad, bad, bad, bad], () => true);
  ok(fetchCalls === 3 && /3 kez başarısız/.test(a.text), 'aynı hata 3. kez: ajan durur', JSON.stringify([fetchCalls, a.text.slice(-120)]));
  ok(a.results.length === 3 && /Uyarı: bu işlem/.test(a.results[1].text) && !/Uyarı: bu işlem/.test(a.results[0].text), '2. başarısızlıkta modele "aynısını deneme" uyarısı gider');
  a = await run(rootR, { maxRepeat: 2 }, [bad, bad, bad], () => true);
  ok(fetchCalls === 2, 'sınır 2: ikinci başarısızlıkta durur');

  // 5) Doğrulama kapısı (gerçek döngü; npm gerekir)
  const pkgPass = JSON.stringify({ scripts: { test: 'node -e "process.exit(0)"' } });
  const pkgFail = JSON.stringify({ scripts: { typecheck: 'node -e "process.exit(1)"' } });
  const rootP = mkRoot({ 'package.json': pkgPass });
  a = await run(rootP, { verify: true, autonomy: 'auto', autoApproveEdits: true, autoSafeCommands: true }, [() => toolTurn('write_file', { path: 'src/a.js', content: 'ok' }), () => textTurn('yazdım')], () => true);
  ok(fetchCalls === 2 && /Doğrulama geçti: npm run test/.test(a.text), 'doğrulama geçerse ek model çağrısı yok, sonuç bildirilir', JSON.stringify([fetchCalls, a.text]));
  const rootF = mkRoot({ 'package.json': pkgFail });
  a = await run(rootF, { verify: true, autonomy: 'auto', autoApproveEdits: true, autoSafeCommands: true }, [() => toolTurn('write_file', { path: 'a.js', content: 'ok' }), () => textTurn('yazdım'), () => textTurn('düzelttim sandım')], () => true);
  ok(fetchCalls === 3 && /düzeltiliyor/.test(a.text) && /doğrulanamadı/.test(a.text) && /hâlâ başarısız/.test(a.text), 'doğrulama başarısızsa model düzeltmeye döner; 2 turdan sonra "doğrulanamadı" der', JSON.stringify([fetchCalls, a.text]));
  a = await run(rootP, { verify: true, autoApproveEdits: true }, [() => toolTurn('read_file', { path: 'package.json' }), () => textTurn('sadece okudum')], () => true);
  ok(fetchCalls === 2 && !/Doğrulama/.test(a.text), 'dosya değişmediyse doğrulama çalışmaz');
  a = await run(rootP, { verify: true, autoApproveEdits: true }, [() => toolTurn('write_file', { path: 'a.js', content: 'ok' }), () => textTurn('yazdım')], (i) => i.tool !== 'run_command');
  ok(fetchCalls === 2 && !/Doğrulama geçti|düzeltiliyor/.test(a.text), 'doğrulama komutu reddedilirse sessizce atlanır (zorlanmaz)');
  a = await run(rootP, { autoApproveEdits: true }, [() => toolTurn('write_file', { path: 'a.js', content: 'ok' }), () => textTurn('yazdım')], () => true);
  ok(!/Doğrulama/.test(a.text), 'ayar kapalıyken doğrulama yok');

  // 5b) Ret gerekçesi (G12): kullanıcının nedeni ajana geri döner; yalnız ret kararında; temizlenir
  decideReason = 'testler  bozulur\n\u0007lütfen dokunma';
  a = await run(rootP, { autoApproveEdits: false }, [() => toolTurn('write_file', { path: 'r1.js', content: 'x' }), () => textTurn('tamam')], () => false);
  ok(!fs.existsSync(path.join(rootP, 'r1.js')) && /^Kullanıcı reddetti\. Gerekçe \(kullanıcı\): testler bozulur lütfen dokunma$/.test(a.results[0].text), 'ret gerekçesi ajana döner (temizlenmiş, tek satır)', a.results[0] && a.results[0].text);
  decideReason = 'x'.repeat(900);
  a = await run(rootP, { autoApproveEdits: false }, [() => toolTurn('write_file', { path: 'r2.js', content: 'x' }), () => textTurn('tamam')], () => false);
  ok(a.results[0].text.length < 360, 'gerekçe 300 karakterle sınırlı');
  decideReason = 'kabul ama gerekçe';
  a = await run(rootP, { autoApproveEdits: false }, [() => toolTurn('write_file', { path: 'r3.js', content: 'ok' }), () => textTurn('tamam')], () => true);
  ok(fs.existsSync(path.join(rootP, 'r3.js')) && !/Gerekçe/.test(a.results[0].text), 'kabulde gerekçe yok sayılır');
  decideReason = undefined;
  a = await run(rootP, { autoApproveEdits: false }, [() => toolTurn('write_file', { path: 'r4.js', content: 'x' }), () => textTurn('tamam')], () => false);
  ok(a.results[0].text === 'Kullanıcı reddetti.', 'gerekçesiz ret eskisi gibi');

  // 6) Danış kipi ve eylem günlüğü (gerçek döngü)
  a = await run(rootP, { profile: { mode: 'readonly' }, autoApproveEdits: true }, [() => toolTurn('write_file', { path: 'z.js', content: 'ok' }), () => textTurn('tamam')], () => true);
  ok(!fs.existsSync(path.join(rootP, 'z.js')) && /Salt okunur/.test(a.results[0].text), 'danış kipi: model yazmaya çalışsa da dosya oluşmaz');
  const lg = await handlers['ai:actionLog']({}, a.runId);
  ok(lg.entries.length === 1 && lg.entries[0].tool === 'write_file' && lg.entries[0].ok === true && /write_file|z\.js/.test(lg.markdown), 'eylem günlüğü IPC: kayıt ve Markdown döner', JSON.stringify(lg.entries));
  ok((await handlers['ai:actionLog']({}, '../x')).entries.length === 0 && (await handlers['ai:actionLog']({}, 5)).entries.length === 0, 'günlük IPC geçersiz kimliği reddeder');

  console.log(fails ? `\n${fails} test başarısız` : '\nagent-flow testleri geçti');
})();
