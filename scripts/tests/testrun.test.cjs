// Test çalıştırıcı testleri (electron/dev/testrun.cjs): gerçek alt süreçlerle canlı akış, güven, görev çözümü, iptal, yol kaçışı.
// Çalıştırma: node scripts/tests/testrun.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const tr = require(path.join(__dirname, '..', '..', 'electron/dev/testrun.cjs'));

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const handlers = new Map();
const events = [];
let trusted = true;
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-testrun-'));
const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-testrun-out-'));
let currentRoot = root;

fs.writeFileSync(path.join(root, 'pass.js'), "console.log('ok   birinci'); console.error('uyarı satırı'); console.log('ok   ikinci');\n");
fs.writeFileSync(path.join(root, 'fail.js'), "console.log('ok   a'); console.log('FAIL b'); process.exit(3);\n");
fs.writeFileSync(path.join(root, 'hang.js'), "console.log('basladi'); setInterval(() => {}, 1000);\n");
fs.writeFileSync(path.join(root, 'big.js'), "const s = 'x'.repeat(1000) + '\\n'; for (let i = 0; i < 2600; i++) process.stdout.write(s);\n");
fs.writeFileSync(path.join(root, 'env.js'), "console.log('ENV ' + process.env.FORCE_COLOR + ' ' + process.env.CI);\n");
fs.mkdirSync(path.join(root, 'sub'));
fs.writeFileSync(path.join(root, 'sub', 'where.js'), "console.log('CWD ' + require('path').basename(process.cwd()));\n");
fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({
  scripts: { 'test': 'node pass.js', 'test:fail': 'node fail.js', 'test:hang': 'node hang.js', 'test:big': 'node big.js', 'test:env': 'node env.js', build: 'node pass.js', 'bad name!': 'x' }
}));
fs.mkdirSync(path.join(root, '.nova'));
fs.writeFileSync(path.join(root, '.nova', 'tasks.json'), JSON.stringify({
  tasks: [
    { label: 'unit test (sub)', command: 'node where.js', cwd: 'sub' },
    { label: 'test escape', command: 'node pass.js', cwd: '../' + path.basename(outside) },
    { label: 'test abs', command: 'node pass.js', cwd: outside },
    { label: 'test newline', command: 'node pass.js\nrm -rf /' }
  ]
}));

tr.register({
  ipcMain: { handle: (ch, fn) => handlers.set(ch, fn) },
  getWindow: () => ({ isDestroyed: () => false, webContents: { send: (ch, ev) => { if (ch === 'testrun:event') events.push(ev); } } }),
  getRoot: () => currentRoot,
  isTrusted: () => trusted
});
const start = (l) => handlers.get('testrun:start')({}, l);
const cancel = () => handlers.get('testrun:cancel')({});
// Yük altında `npm run` başlatmak saniyeler sürebilir: sabit bekleme yerine koşulu bekler, üst sınır cömert
const waitExit = (id, ms = 40000) => new Promise((res) => {
  const t0 = Date.now();
  const tick = () => { const e = events.find((x) => x.runId === id && x.type === 'exit'); if (e) res(e); else if (Date.now() - t0 > ms) res(null); else setTimeout(tick, 25); };
  tick();
});
const waitOut = (id, re, ms = 40000) => new Promise((res) => {
  const t0 = Date.now();
  const tick = () => { if (re.test(events.filter((e) => e.runId === id && e.type === 'out').map((e) => e.text).join(''))) res(true); else if (Date.now() - t0 > ms) res(false); else setTimeout(tick, 25); };
  tick();
});
const textOf = (id) => events.filter((e) => e.runId === id && e.type === 'out').map((e) => e.text).join('');

(async () => {
  ok(handlers.has('testrun:start') && handlers.has('testrun:cancel'), 'kanallar kayıtlı');

  // Görev çözümü
  ok(tr._test.loadTasks(root).some((x) => x.label === 'npm run test:fail'), 'package.json betikleri görev olur');
  ok(!tr._test.loadTasks(root).some((x) => x.label.includes('bad name')), 'geçersiz betik adı elenir');
  ok(!tr._test.loadTasks(root).some((x) => x.label === 'test newline'), 'satır sonlu komut elenir');
  ok(tr._test.resolveTask(root, 'npm run build') === null, 'test adlı olmayan görev (build) çalışmaz');
  ok(tr._test.resolveTask(root, 'npm run yok-test') === null, 'olmayan görev çözülmez');
  ok(tr._test.resolveTask(root, 'npm run test:fail') !== null, 'test adlı görev çözülür');

  // Reddedilen durumlar
  trusted = false;
  ok((await start('npm run test')).error === 'untrusted', 'güvenilmeyen klasörde çalışmaz');
  trusted = true;
  currentRoot = null;
  ok((await start('npm run test')).error === 'no-folder', 'klasör yokken çalışmaz');
  currentRoot = root;
  ok((await start('npm run build')).error === 'not-found', 'build görevi reddedilir');
  ok((await start('rm -rf /')).error === 'not-found', 'rastgele komut metni görev değildir');
  ok((await start('test escape')).error === 'not-found', 'cwd ".." içeren görev yüklenmez, çalışmaz');
  ok(tr._test.safeCwd(root, '../' + path.basename(outside)) === null, 'safeCwd: kök dışı yol reddedilir');
  let linked = false;
  try { fs.symlinkSync(outside, path.join(root, 'link'), 'junction'); linked = true; } catch { /* bağ oluşturulamadı (yetki) */ }
  if (linked) ok(tr._test.safeCwd(root, 'link') === null, 'safeCwd: sembolik bağ/kavşak ile kaçış reddedilir');
  ok(tr._test.safeCwd(root, 'sub') === path.join(root, 'sub'), 'safeCwd: kök içi alt klasör kabul edilir');
  ok(!tr._test.loadTasks(root).some((x) => x.label === 'test abs'), 'mutlak cwd olan görev elenir');

  // Başarılı koşu: canlı akış sırası
  const a = await start('npm run test');
  ok(a.success && a.runId, 'başarılı başlatma', JSON.stringify(a));
  const busy = await start('npm run test:fail');
  ok(busy.error === 'busy', 'koşu sürerken ikinci koşu reddedilir (busy)');
  const ea = await waitExit(a.runId);
  ok(ea && ea.code === 0 && !ea.cancelled, 'çıkış kodu 0', JSON.stringify(ea));
  const seqTypes = events.filter((e) => e.runId === a.runId).map((e) => e.type);
  ok(seqTypes[0] === 'start' && seqTypes[seqTypes.length - 1] === 'exit' && seqTypes.includes('out'), 'olay sırası start → out → exit', seqTypes.join(','));
  ok(/ok {3}birinci/.test(textOf(a.runId)) && /ok {3}ikinci/.test(textOf(a.runId)), 'stdout akıtıldı');
  ok(/uyarı satırı/.test(textOf(a.runId)), 'stderr de akıtıldı');

  // Başarısız koşu
  const b = await start('npm run test:fail');
  const eb = await waitExit(b.runId);
  ok(eb && eb.code === 3, 'başarısız çıkış kodu taşınır', JSON.stringify(eb));
  ok(/FAIL b/.test(textOf(b.runId)), 'başarısız çıktı akıtıldı');

  // Ortam ve cwd
  const c = await start('npm run test:env');
  await waitExit(c.runId);
  ok(/ENV 0 1/.test(textOf(c.runId)), 'ortam: FORCE_COLOR=0, CI=1');
  const d = await start('unit test (sub)');
  await waitExit(d.runId);
  ok(/CWD sub/.test(textOf(d.runId)), 'görev cwd (alt klasör) uygulanır');

  // İptal
  const h = await start('npm run test:hang');
  ok(await waitOut(h.runId, /basladi/), 'asılı koşu başladı (çıktı geldi)');
  ok(cancel().success, 'iptal kabul edildi');
  const eh = await waitExit(h.runId, 40000);
  ok(eh && eh.cancelled === true, 'iptal edilen koşu cancelled=true ile biter', JSON.stringify(eh));
  ok(!tr._test.running(), 'iptalden sonra koşu yok');
  ok(!cancel().success, 'koşu yokken iptal başarısız döner');

  // Çıktı sınırı
  const g = await start('npm run test:big');
  const eg = await waitExit(g.runId, 60000);
  ok(eg && events.some((e) => e.runId === g.runId && e.type === 'truncated'), 'aşırı çıktı kesilir (truncated)');
  ok(textOf(g.runId).length <= 2_000_000, 'gönderilen çıktı sınırı aşmaz', String(textOf(g.runId).length));

  tr.killSync();
  fs.rmSync(root, { recursive: true, force: true });
  fs.rmSync(outside, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\ntüm test çalıştırıcı testleri geçti');
})();
