// Hata ayıklayıcıyla ajan (G50): gerçek Node sürecine bağlanan SALT OKUNUR oturum — yığın/değişken/izleme, yan etki reddi, gizli ad maskesi, onay/profil/güven kapıları, kullanıcı oturumunu bozmama. Çalıştırma: node scripts/tests/agent-debug.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const handlers = {};
const events = [];
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { app: { on: () => {} }, ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};
const ROOT = path.join(__dirname, '..', '..');
const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-adbg-')));
const script = path.join(root, 'app.js');
fs.writeFileSync(script, [
  'function add(a, b) {',            // 1
  '  const apiToken = "ABCDEF123";', // 2
  '  const sum = a + b;',            // 3
  '  let nothing = null;',           // 4
  '  return sum;',                   // 5
  '}',                               // 6
  'let total = 0;',                  // 7
  'for (let i = 0; i < 3; i++) { total = add(total, i); }', // 8
  'console.log("bitti", total);',    // 9
  ''
].join('\n'));
const dbg = require(path.join(ROOT, 'electron/dev/debug.cjs'));
dbg.register({ getWindow: () => ({ isDestroyed: () => false, webContents: { send: (c, p) => events.push(p) } }), getRoot: () => root });
const trust = require(path.join(ROOT, 'electron/security/trust.cjs'));
const tools = require(path.join(ROOT, 'electron/ai/ai-tools.cjs'));
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
(async () => {
  const trustDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-adbg-trust-'));
  trust._test.setStoreDir(trustDir);
  ok((await dbg.agentInspect({ root, file: script, lines: [5] })).error === 'trust-required', 'güvenilmeyen klasörde başlamaz');
  trust.trustFolder(root);
  ok((await dbg.agentInspect({ root, file: path.join(os.tmpdir(), 'dis.js'), lines: [1] })).error === 'invalid-file', 'klasör dışı dosya reddedilir');
  ok((await dbg.agentInspect({ root, file: script, lines: [] })).error === 'no-lines', 'satır verilmezse reddedilir');
  await dbg.agentInspect({ root, file: script, lines: [1] }).catch(() => {});
  await handlers['dbg:setBreakpoints']({}, { file: script, lines: [9] }); // kullanıcının kendi kesme noktası
  events.length = 0;
  const r = await dbg.agentInspect({ root, file: script, lines: [5], watch: ['a + b', 'total = 99', 'sum * 2'] });
  ok(r.success && r.hit && r.stack[0].name === 'add' && r.stack[0].line === 5 && r.stack[0].file === 'app.js', 'ilk durakta yığın okunur', JSON.stringify(r).slice(0, 300));
  const v = (n) => r.vars.find((x) => x.name === n);
  ok(v('a') && v('a').value === '0' && v('b').value === '0' && v('sum').value === '0' && v('nothing').value === 'null', 'yerel değişkenler okunur (null dahil)');
  ok(v('apiToken').value === '‹gizli›' && !JSON.stringify(r).includes('ABCDEF123'), 'gizli görünen ad maskelenir, değer sızmaz');
  ok(r.watch[0].value === '0' && r.watch[2].value === '0', 'izleme ifadeleri değerlendirilir');
  ok(r.watch[1].error && /side.?effect/i.test(r.watch[1].error), 'yan etkili ifade (atama) V8 tarafından reddedilir', JSON.stringify(r.watch[1]));
  ok(events.length === 0, 'olaylar kullanıcı arayüzüne gitmez (yalnız ajan toplar)', JSON.stringify(events).slice(0, 120));
  const bpOk = await handlers['dbg:setBreakpoints']({}, { file: script, lines: [9] });
  ok(bpOk.success, 'kullanıcının kesme noktası kaydı korunur'); await handlers['dbg:setBreakpoints']({}, { file: script, lines: [] });
  const miss = await dbg.agentInspect({ root, file: script, lines: [200], timeoutMs: 5000 });
  ok(miss.success && miss.hit === false && miss.exited && /bitti/.test(miss.output), 'kesme noktasına ulaşılmazsa program bitişi + çıktı döner');
  const busy = await Promise.all([dbg.agentInspect({ root, file: script, lines: [5] }), dbg.agentInspect({ root, file: script, lines: [5] })]);
  ok(busy.some((x) => x.error === 'busy') && busy.some((x) => x.hit), 'eşzamanlı ikinci istek reddedilir (tek oturum)');
  ok((await handlers['dbg:start']({}, { file: script, stopOnEntry: true })).success, 'kullanıcı oturumu sonra normal açılır'); const ur = await dbg.agentInspect({ root, file: script, lines: [5] });
  ok(ur.error === 'busy', 'kullanıcının oturumu açıkken ajan girmez'); await handlers['dbg:stop']({});
  // --- araç: onay / profil / sonuç metni ---
  const asked = [];
  const mk = (extra) => ({ root, allowCommands: true, changed: new Set(), trusted: true, debugInspect: dbg.agentInspect, approve: async (i) => { asked.push(i); return true; }, ...extra });
  let out = await tools.runTool('debug_inspect', { file: 'app.js', lines: [5], watch: ['a + b'] }, mk());
  ok(asked.length === 1 && asked[0].tool === 'debug_inspect' && asked[0].risk === 'exec' && /app\.js/.test(asked[0].summary), 'her çağrıda onay istenir (risk: exec)');
  ok(/Durdu:/.test(out) && /\[local\] sum = 0/.test(out) && /add \(app\.js:5\)/.test(out) && /a \+ b => 0/.test(out) && !/ABCDEF123/.test(out), 'araç sonucu okunur metin, gizli değer yok', out);
  asked.length = 0;
  out = await tools.runTool('debug_inspect', { file: 'app.js', lines: [5] }, mk({ approve: async () => false }));
  ok(/reddetti/.test(out), 'onay reddedilirse süreç başlamaz');
  out = await tools.runTool('debug_inspect', { file: 'app.js', lines: [5] }, mk({ profile: { mode: 'readonly' } }));
  ok(/profilde hata ayıklama kapalı/.test(out) && !asked.length, 'salt okunur/kısıtlı profilde kapalı');
  out = await tools.runTool('debug_inspect', { file: 'app.js', lines: [5] }, mk({ allowCommands: false }));
  ok(/ayarlardan kapalı/.test(out), 'komut çalıştırma kapalıysa kapalı');
  await tools.runTool('debug_inspect', { file: '../dis.js', lines: [1] }, mk()).then(() => ok(false, 'klasör dışı yol reddedilmeli'), () => ok(true, 'klasör dışı yol araçta da reddedilir'));
  out = await tools.runTool('debug_inspect', { file: 'app.js', lines: ['x', -1] }, mk()).catch((e) => 'HATA ' + e.message);
  ok(/HATA/.test(out), 'geçerli satır yoksa hata');
  const ai = fs.readFileSync(path.join(ROOT, 'electron/ai/ai.cjs'), 'utf8');
  ok(/ctx\.debugInspect = agent \?/.test(ai) && !/dbg:agent/.test(ai), 'yalnız ajan kipinde bağlanır; arayüze yeni IPC açılmaz');
  fs.rmSync(root, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-debug testleri geçti');
  setTimeout(() => process.exit(process.exitCode || 0), 200);
})();
