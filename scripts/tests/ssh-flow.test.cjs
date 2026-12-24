// SSH akış testi (CI): saf Node sahte SSH/SFTP sunucusu (scripts/fake-ssh-server.cjs, bellek içi, yeni bağımlılık yok) + electron/remote/ssh.cjs.
// Akış: bağlan + parmak izi onayı -> listele/oku/yaz -> klasör yükle/indir (kota, symlink/gizli dosya atlama) -> sürükle-bırak onayı -> kopma + yeniden bağlanma
// -> kesilen aktarımı sürdürme (önek özeti, parmak izi) -> uzak görsel okuma. `ssh2` kurulu değilse atlanır. Çalıştırma: node scripts/tests/ssh-flow.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const Module = require('module');

try { require('ssh2'); } catch { console.log('atlandı: ssh2 kurulu değil'); process.exit(0); }
const { startFakeSsh, createFs, genHostKey } = require('../fake-ssh-server.cjs');

// ---- electron taklidi ----
const handlers = new Map();
const events = [];
const dlg = { open: { canceled: true, filePaths: [] }, save: { canceled: true }, box: { response: 1 }, boxCalls: [] };
const fakeWin = { isDestroyed: () => false, webContents: { send: (_ch, payload) => events.push(payload) } };
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (ch, fn) => handlers.set(ch, fn) }, dialog: { showOpenDialog: async () => dlg.open, showSaveDialog: async () => dlg.save, showMessageBox: async (_w, o) => { dlg.boxCalls.push(o); return dlg.box; } }, BrowserWindow: { fromWebContents: () => null } };
  return origLoad.call(this, req, ...rest);
};
const ipc = (ch, ...args) => handlers.get(ch)({ sender: 'main' }, ...args);

let failed = 0;
const ok = (c, m, extra) => { if (!c) { failed++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 8000) => { const t0 = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t0 > ms) return null; await sleep(15); } };
const lastTransfer = (id) => events.filter((e) => e.type === 'transfer' && e.id === id).pop();
const waitEnd = (id, ms) => until(() => { const e = lastTransfer(id); return e && e.state !== 'running' ? e : null; }, ms);
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

(async () => {
  const root = '/home/u/proj';
  const sfs = createFs();
  sfs.mkdirp(root + '/src'); sfs.mkdirp('/etc');
  sfs.file(root + '/a.txt', 'merhaba'); sfs.file(root + '/src/b.js', 'console.log(1)'); sfs.file('/etc/passwd', 'root:x:0:0');
  sfs.link(root + '/escape', '/etc'); sfs.link(root + '/escape.png', '/etc/passwd');
  sfs.file(root + '/pic.png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 0, 255]));
  sfs.file(root + '/logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  sfs.file(root + '/not-image.txt', 'x');
  sfs.dir(root + '/dir.png');
  sfs.file(root + '/huge.png', Buffer.alloc(17 * 1024 * 1024, 1));
  const keyA = genHostKey();
  let srv = await startFakeSsh({ fs: sfs, hostKey: keyA, user: 'tester', pass: crypto.randomBytes(6).toString('hex') });
  const port = srv.port;

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ssh-flow-'));
  const tdir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ssh-flow-loc-'));
  const mod = require(path.join(__dirname, '..', '..', 'electron/remote/ssh.cjs')).create({
    getWindow: () => fakeWin, userDataDir, ignoredDirs: new Set(['node_modules', '.git']), tmpPrefix: '.nova-tmp-',
    languageFromExt: (e) => e || 'plaintext', fromMain: (e) => e.sender === 'main', fromAgent: (e) => e.sender === 'agent', onWorkspaceOpened: () => {}
  });
  mod.register();

  // 1) bağlan + parmak izi: ilk bağlantıda sorulur, onaylanınca kaydedilir
  const saved = await ipc('ssh:hostSave', { name: 'Akis', host: '127.0.0.1', port, user: 'tester', auth: 'password', root });
  const id = saved.host.id;
  const R = (p) => `ssh://${id}${p}`;
  events.length = 0;
  const pConn = ipc('ssh:connect', id, srv.pass);
  const hk = await until(() => events.find((e) => e.type === 'hostkey'));
  ok(hk && /^SHA256:/.test(hk.fingerprint), 'ilk bağlantıda parmak izi onayı sorulur');
  await ipc('ssh:hostKeyAnswer', hk.reqId, true);
  const conn = await pConn;
  ok(conn.success && conn.home === '/home/u', 'onaydan sonra bağlanır');
  const ws = await ipc('ssh:open', id, root);
  ok(ws.rootPath === R(root) && ws.tree.some((x) => x.name === 'a.txt') && ws.tree.some((x) => x.name === 'src'), 'listele: çalışma alanı ağacı');
  ok((await mod.fs.readFile(R(root + '/a.txt'))) === 'merhaba', 'oku: dosya içeriği');
  ok((await mod.fs.writeFile(R(root + '/yazilan.txt'), 'yeni')).success && sfs.read(root + '/yazilan.txt').toString() === 'yeni', 'yaz: içerik sunucuya gitti');

  // 2) klasör yükleme: kota/atlama kuralları (saf tarama) ve gerçek aktarım
  const folder = require(path.join(__dirname, '..', '..', 'electron/remote/ssh-folder.cjs'));
  const top = path.join(tdir, 'proje');
  fs.mkdirSync(path.join(top, 'alt', 'derin'), { recursive: true });
  fs.writeFileSync(path.join(top, 'a.txt'), 'bir'); fs.writeFileSync(path.join(top, 'alt', 'b.txt'), 'iki'); fs.writeFileSync(path.join(top, 'alt', 'derin', 'c.txt'), 'uc');
  fs.writeFileSync(path.join(top, '.env'), 'GIZLI=1');
  let linkMade = false;
  try { fs.symlinkSync(tdir, path.join(top, 'baglanti'), 'junction'); linkMade = true; } catch { /* bu ortamda bağ yok */ }
  const plan = await folder.walkLocal(top, '.nova-tmp-');
  ok(!plan.error && plan.files.map((f) => f.rel).join() === 'a.txt,alt/b.txt,alt/derin/c.txt' && plan.dirs.join() === 'alt,alt/derin', 'tarama: dosya + klasör listesi sıralı');
  ok(plan.skipped.secret === 1 && (!linkMade || plan.skipped.links === 1), 'tarama: gizli dosya ve sembolik bağ ATLANIR, sayılır');
  ok((await folder.walkLocal(top, '.nova-tmp-', { files: 2, dirs: 10, bytes: 1e9, depth: 9 })).error === 'too-many-files', 'kota: dosya sayısı aşılırsa hata (kısmi aktarım yok)');
  ok((await folder.walkLocal(top, '.nova-tmp-', { files: 10, dirs: 10, bytes: 4, depth: 9 })).error === 'too-big', 'kota: toplam bayt aşılırsa hata');
  ok((await folder.walkLocal(top, '.nova-tmp-', { files: 10, dirs: 10, bytes: 1e9, depth: 1 })).error === 'too-deep', 'kota: derinlik aşılırsa hata');
  ok(folder.safeLocalName('a.txt') && !folder.safeLocalName('CON') && !folder.safeLocalName('a:b') && !folder.safeLocalName('x.nova-part') && !folder.safeLocalName('..') && !folder.safeLocalName('son.'), 'yerel ad doğrulaması (Windows ayrılmışları, iki nokta, .nova-part)');

  dlg.open = { canceled: false, filePaths: [top] };
  events.length = 0;
  const up = await ipc('ssh:transferUploadFolder', R(root + '/src'));
  ok(up.success && up.started.length === 1, 'klasör yükleme başlar ' + JSON.stringify(up));
  const upEnd = await waitEnd(up.started[0]);
  ok(upEnd && upEnd.state === 'done' && upEnd.folder === true && upEnd.files === 3 && upEnd.filesTotal === 3, 'klasör yükleme biter (3/3 dosya): ' + JSON.stringify(upEnd));
  ok(sfs.read(root + '/src/proje/alt/derin/c.txt').toString() === 'uc' && sfs.read(root + '/src/proje/a.txt').toString() === 'bir', 'uzakta iç içe yapı oluştu');
  ok(!sfs.names().some((k) => k.endsWith('/.env')) && !sfs.names().some((k) => k.includes('baglanti')), 'gizli dosya ve bağ uzağa gitmedi');
  ok(!sfs.names().some((k) => k.includes('.nova-tmp-')), 'geçici dosya kalmadı');
  const evTxt = JSON.stringify(events);
  ok(!evTxt.includes(tdir.replace(/\\/g, '\\\\')) && !evTxt.includes('"local"') && !evTxt.includes('"remote"'), 'olaylarda yerel/uzak yol yok');
  ok((await ipc('ssh:transferUploadFolder', R(root + '/src'))).skipped[0].error === 'exists', 'var olan uzak klasörün üzerine yazılmaz');
  ok((await ipc('ssh:transferUploadFolder', R('/etc'))).error === 'outside' && (await ipc('ssh:transferUploadFolder', '/etc')).error === 'bad-path', 'klasör yükleme: kök dışı/yerel hedef reddedilir');
  ok((await handlers.get('ssh:transferUploadFolder')({ sender: 'evil' }, R(root))).error === 'forbidden', 'klasör yükleme: yalnız ana pencere');

  // 3) klasör indirme
  sfs.link(root + '/src/proje/baglanti-uzak', '/etc'); sfs.file(root + '/src/proje/CON', 'kotu ad'); sfs.file(root + '/src/proje/.env', 'GIZLI=2');
  const dest = path.join(tdir, 'indirilen'); fs.mkdirSync(dest);
  dlg.open = { canceled: false, filePaths: [dest] };
  const dn = await ipc('ssh:transferDownloadFolder', R(root + '/src/proje'));
  ok(dn.success && dn.skipped && dn.skipped.links === 1 && dn.skipped.name === 1, 'klasör indirme: bağ + geçersiz yerel ad atlandı ' + JSON.stringify(dn));
  const dnEnd = await waitEnd(dn.id);
  const got = path.join(dest, 'proje');
  ok(dnEnd && dnEnd.state === 'done' && fs.readFileSync(path.join(got, 'alt', 'derin', 'c.txt'), 'utf8') === 'uc' && fs.readFileSync(path.join(got, 'a.txt'), 'utf8') === 'bir', 'klasör indirme biter, içerik aynı');
  ok(!fs.existsSync(path.join(got, 'CON')) && !fs.existsSync(path.join(got, 'baglanti-uzak')), 'atlananlar yerelde yok');
  ok(!fs.readdirSync(got, { recursive: true }).some((f) => String(f).endsWith('.nova-part')), 'yerelde geçici .nova-part kalmadı');
  ok((await ipc('ssh:transferDownloadFolder', R(root + '/src/proje'))).error === 'exists', 'hedef klasör varsa başlamaz (üzerine yazılmaz)');
  ok((await ipc('ssh:transferDownloadFolder', R('/etc'))).error === 'outside' && (await ipc('ssh:transferDownloadFolder', R(root + '/a.txt'))).error === 'not-a-folder', 'klasör indirme: kök dışı ve dosya reddedilir');
  ok((await folder.walkRemote(async () => { throw new Error('x'); }, '/', '.nova-tmp-')).error === 'read-failed', 'uzak tarama okunamazsa read-failed');

  // 4) sürükle-bırak: yalnız yerel onaydan sonra; yol doğrulaması
  const f1 = path.join(tdir, 'surukle.txt'); fs.writeFileSync(f1, 'birakildi');
  dlg.box = { response: 1 }; dlg.boxCalls.length = 0;
  ok((await ipc('ssh:transferDrop', R(root + '/src'), [f1])).error === 'cancelled' && dlg.boxCalls.length === 1 && !sfs.M.has(root + '/src/surukle.txt'), 'bırakma: onay verilmezse hiçbir şey gönderilmez');
  ok(!JSON.stringify(dlg.boxCalls[0]).includes(tdir.replace(/\\/g, '\\\\')), 'onay penceresi yalnız ad gösterir (yol yok)');
  ok((await ipc('ssh:transferDrop', R(root + '/src'), ['goreli/yol', '\\\\sunucu\\paylasim\\x', 5, null, 'C:\\a\0b'])).error === 'bad-path', 'bırakma: göreli/UNC/geçersiz yollar elenir');
  ok((await ipc('ssh:transferDrop', R(root + '/src'), 'dize')).error === 'bad-path' && (await ipc('ssh:transferDrop', R(root + '/src'), [])).error === 'bad-path', 'bırakma: dizi olmayan/boş liste reddedilir');
  ok((await ipc('ssh:transferDrop', R('/etc'), [f1])).error === 'outside', 'bırakma: kök dışı hedef onaydan ÖNCE reddedilir');
  dlg.box = { response: 0 };
  const drop = await ipc('ssh:transferDrop', R(root + '/src'), [f1, top]);
  ok(drop.success && drop.started.length === 1 && drop.skipped.length === 1, 'bırakma: onaylanınca dosya başlar, var olan klasör atlanır ' + JSON.stringify(drop));
  for (const sid of drop.started) await waitEnd(sid);
  ok(sfs.read(root + '/src/surukle.txt').toString() === 'birakildi', 'bırakılan dosya uzakta');
  ok(drop.skipped.some((s) => s.name === 'proje' && s.error === 'exists'), 'bırakılan klasör zaten varsa atlanır, hata kodu döner');
  fs.rmSync(path.join(top, 'alt'), { recursive: true, force: true });
  sfs.M.delete(root + '/yeni-birakilan');
  const drop2 = await ipc('ssh:transferDrop', R(root), [top]);
  ok(drop2.success && drop2.started.length === 1, 'bırakma: klasör (onayla) yüklenir');
  await waitEnd(drop2.started[0]);
  ok(sfs.read(root + '/proje/a.txt').toString() === 'bir', 'bırakılan klasör uzakta');

  // 5) kopma + yeniden bağlanma + kesilen aktarımı sürdürme
  const big = crypto.randomBytes(600 * 1024);
  const bigPath = path.join(tdir, 'buyuk.bin'); fs.writeFileSync(bigPath, big);
  dlg.open = { canceled: false, filePaths: [bigPath] };
  const sh = await mod.openShell(id, { cols: 80, rows: 24, cwd: R(root) }, () => {}, () => {});
  ok(sh.success, 'uzak kabuk açık (kopmada sayısı bildirilir)');
  events.length = 0;
  srv.setDropAfterWrite(150 * 1024);
  const bu = await ipc('ssh:transferUpload', R(root + '/src'));
  ok(bu.success && bu.started.length === 1, 'büyük dosya yüklemesi başladı');
  const cut = await until(() => events.find((e) => e.type === 'transfer' && e.id === bu.started[0] && e.state === 'interrupted'));
  ok(cut && cut.resumable === true && cut.done > 0 && cut.done < cut.total, 'bağlantı kopunca aktarım "interrupted" + sürdürülebilir');
  const dc = await until(() => events.find((e) => e.type === 'disconnected'));
  ok(dc && dc.reason !== 'closed' && dc.shells === 1, 'kopma bildirimi: kullanıcı kapatmadı + açık terminal sayısı 1');
  const partial = sfs.names().find((k) => k.includes('.nova-tmp-'));
  ok(partial && sfs.read(partial).length > 0 && sfs.read(partial).length < big.length, 'yarım geçici dosya uzakta KALDI');
  ok((await ipc('ssh:status')).active === null, 'kopunca etkin çalışma alanı kapanır');
  ok((await ipc('ssh:transferResume', bu.started[0])).error === 'disconnected', 'bağlantı yokken sürdürülemez');

  // parola SAKLANMAZ: yeniden bağlanmak için parola yeniden verilir; parmak izi kayıtlı olduğundan sorulmaz
  events.length = 0;
  const re = await ipc('ssh:connect', id, srv.pass);
  ok(re.success && !events.some((e) => e.type === 'hostkey'), 'yeniden bağlanır, bilinen parmak izi tekrar sorulmaz');
  ok((await ipc('ssh:transferResume', bu.started[0])).error === 'disconnected', 'çalışma alanı açılmadan sürdürülmez (etkin klasör şart)');
  await ipc('ssh:open', id, root);
  const rs = await ipc('ssh:transferResume', bu.started[0]);
  ok(rs.success && rs.offset > 0 && rs.offset < big.length, 'sürdürme: kaldığı yerden (offset ' + rs.offset + ')');
  const rsEnd = await waitEnd(bu.started[0]);
  ok(rsEnd && rsEnd.state === 'done' && sha(sfs.read(root + '/src/buyuk.bin')) === sha(big), 'sürdürülen yükleme tamamlandı, içerik BİREBİR aynı');
  ok(!sfs.names().some((k) => k.includes('.nova-tmp-')), 'sürdürmeden sonra geçici dosya kalmadı');

  // indirmeyi kes + sürdür
  const dlPath = path.join(tdir, 'indirilen-buyuk.bin');
  dlg.save = { canceled: false, filePath: dlPath };
  events.length = 0;
  srv.setDropAfterRead(120 * 1024);
  const bd = await ipc('ssh:transferDownload', R(root + '/src/buyuk.bin'));
  ok(bd.success, 'büyük indirme başladı');
  const cut2 = await until(() => events.find((e) => e.type === 'transfer' && e.id === bd.id && e.state === 'interrupted'));
  ok(cut2 && cut2.resumable === true && fs.existsSync(dlPath + '.nova-part'), 'indirme kesildi: yarım .nova-part dosyası KALDI');
  await ipc('ssh:connect', id, srv.pass); await ipc('ssh:open', id, root);
  const rs2 = await ipc('ssh:transferResume', bd.id);
  ok(rs2.success && rs2.offset > 0, 'indirme sürdürülür (offset ' + rs2.offset + ')');
  const rs2End = await waitEnd(bd.id);
  ok(rs2End && rs2End.state === 'done' && sha(fs.readFileSync(dlPath)) === sha(big) && !fs.existsSync(dlPath + '.nova-part'), 'sürdürülen indirme birebir aynı, .nova-part yok');

  // kaynak değişirse sürdürülmez: yarım dosya silinir
  const big2 = Buffer.from(big); fs.writeFileSync(bigPath, big2);
  fs.rmSync(path.join(tdir, 'x-hedef'), { force: true });
  const bigPath2 = path.join(tdir, 'degisen.bin'); fs.writeFileSync(bigPath2, big);
  dlg.open = { canceled: false, filePaths: [bigPath2] };
  srv.setDropAfterWrite(150 * 1024);
  events.length = 0;
  const ch = await ipc('ssh:transferUpload', R(root + '/src'));
  await until(() => events.find((e) => e.type === 'transfer' && e.id === ch.started[0] && e.state === 'interrupted'));
  const altered = Buffer.from(big); altered[0] ^= 0xff; fs.writeFileSync(bigPath2, altered); // aynı boyut, farklı önek
  await ipc('ssh:connect', id, srv.pass); await ipc('ssh:open', id, root);
  const rs3 = await ipc('ssh:transferResume', ch.started[0]);
  ok(!rs3.success && rs3.error === 'resume-mismatch', 'kaynak değiştiyse (önek özeti) sürdürülmez: ' + JSON.stringify(rs3));
  ok(!sfs.names().some((k) => k.includes('.nova-tmp-')), 'eşleşmeyen yarım dosya uzaktan silindi');
  ok((await ipc('ssh:transferResume', ch.started[0])).error === 'not-resumable', 'eşleşmeyen aktarım bir daha sürdürülemez');

  // parmak izi: sunucu başka anahtarla gelirse bağlanılmaz (dolayısıyla sürdürme de asla)
  // Eski bağlantı düşmeden yeniden bağlanmak "zaten bağlı" döner (Linux'ta FIN geç gelir): önce kopmayı bekle, gelmezse kapat.
  events.length = 0; srv.dropClients(); await srv.stop();
  if (!(await until(() => events.find((e) => e.type === 'disconnected' && e.id === id)))) await ipc('ssh:disconnect', id);
  const keyB = genHostKey();
  srv = await startFakeSsh({ fs: sfs, hostKey: keyB, port, user: 'tester', pass: srv.pass });
  events.length = 0;
  const swapped = await ipc('ssh:connect', id, srv.pass);
  ok(!swapped.success && swapped.error === 'host-key-changed' && events.some((e) => e.type === 'hostkey-changed'), 'parmak izi değişti: bağlantı REDDEDİLİR', JSON.stringify(swapped) + ' olaylar=' + events.map((e) => e.type).join(','));
  ok((await ipc('ssh:transferResume', bu.started[0])).error !== undefined && (await ipc('ssh:status')).active === null, 'değişen parmak izinde sürdürme/çalışma alanı yok');

  // 6) uzak görsel: bellekte okunur, yalnız görsel uzantıları, 16 MB, kök içinde
  await srv.stop();
  srv = await startFakeSsh({ fs: sfs, hostKey: keyA, port, user: 'tester', pass: srv.pass });
  await ipc('ssh:connect', id, srv.pass); await ipc('ssh:open', id, root);
  const png = await mod.fs.readDataUrl(R(root + '/pic.png'));
  ok(png.success && png.dataUrl === 'data:image/png;base64,' + sfs.read(root + '/pic.png').toString('base64'), 'uzak png data URL olarak okunur');
  const svg = await mod.fs.readDataUrl(R(root + '/logo.svg'));
  ok(svg.success && svg.dataUrl.startsWith('data:image/svg+xml;base64,') && !svg.dataUrl.includes('<script'), 'uzak svg yalnız ham bayt (base64) olarak taşınır; <img> dışında değerlendirilmez');
  ok((await mod.fs.readDataUrl(R(root + '/not-image.txt'))).error === 'type', 'görsel olmayan uzantı reddedilir');
  ok((await mod.fs.readDataUrl(R(root + '/huge.png'))).error === 'size', '16 MB üstü reddedilir');
  ok((await mod.fs.readDataUrl(R(root + '/dir.png'))).error === 'size', 'klasör (görsel adlı) reddedilir');
  ok((await mod.fs.readDataUrl(R('/etc/passwd.png'))).error === 'outside' && (await mod.fs.readDataUrl(R(root + '/escape.png'))).error === 'outside', 'kök dışı ve symlink ile kaçış reddedilir');
  ok((await mod.fs.readDataUrl('/yerel/a.png')).error === 'outside' || (await mod.fs.readDataUrl('/yerel/a.png')).success === false, 'uzak olmayan yol reddedilir');
  const disk = fs.readdirSync(userDataDir).join() + fs.readdirSync(os.tmpdir()).filter((f) => /pic\.png/.test(f)).join();
  ok(!/pic\.png/.test(disk), 'görsel diske geçici dosya olarak yazılmadı');

  // 7) saf aktarım kuralı: parmak izi eşleşmeyen kayıt ASLA sürdürülmez (sahte sftp)
  {
    const { createTransfers } = require(path.join(__dirname, '..', '..', 'electron/remote/ssh-transfer.cjs'));
    const { PassThrough } = require('stream');
    const tr = createTransfers({ send: () => {} });
    const fakeSftp = { createWriteStream: () => new PassThrough(), unlink: (_p, cb) => cb && cb(), stat: (_p, cb) => cb(new Error('yok')) };
    const lf = path.join(tdir, 'fp.bin'); fs.writeFileSync(lf, Buffer.alloc(100, 1));
    const st = tr.start({ hostId: 'h', sftp: fakeSftp, fp: 'SHA256:AAA', dir: 'up', local: lf, remote: '/x/fp.bin', total: 100 });
    tr.interruptForHost('h');
    ok(tr.get(st.id).state === 'interrupted', 'sahte sftp: aktarım kesildi');
    ok((await tr.resume(st.id, { sftp: fakeSftp, fp: 'SHA256:BBB' })).error === 'fingerprint-changed', 'parmak izi farklıysa sürdürme reddedilir');
    ok((await tr.resume(st.id, { sftp: fakeSftp, fp: '' })).error === 'fingerprint-changed', 'parmak izi bilinmiyorsa sürdürme reddedilir');
  }

  // 8) kaynak denetimi: preload'da yol çıkarma + ipc kanalları guarded
  const read = (p) => fs.readFileSync(path.join(__dirname, '..', '..', p), 'utf8');
  const pre = read('electron-preload.cjs');
  ok(/webUtils\.getPathForFile/.test(pre) && /transferDrop: \(destDir, files\)/.test(pre) && /slice\(0, 20\)/.test(pre), 'preload: bırakılan dosya yolları yalnız preload\'da çıkarılır (en çok 20)');
  const sshSrc = read('electron/remote/ssh.cjs');
  ok(['ssh:transferUploadFolder', 'ssh:transferDownloadFolder', 'ssh:transferDrop', 'ssh:transferResume'].every((c) => new RegExp(`ipcMain\\.handle\\('${c}', guarded\\(`).test(sshSrc)), 'yeni aktarım kanalları guarded() ile kayıtlı');
  ok(/typeof destDir !== 'string' \|\| !core\.isRemote\(destDir\)/.test(sshSrc) && /typeof remote !== 'string' \|\| !core\.isRemote\(remote\)/.test(sshSrc), 'girdi doğrulaması ana süreçte: tür + uzak yol denetimi');

  await srv.stop();
  try { mod.disconnectAll(); } catch { /* kapalı */ }
  fs.rmSync(tdir, { recursive: true, force: true }); fs.rmSync(userDataDir, { recursive: true, force: true });
  console.log(failed ? `${failed} başarısız` : 'ssh-flow tamam');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
