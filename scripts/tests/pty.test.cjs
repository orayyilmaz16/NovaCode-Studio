// Gerçek terminal (PTY) testleri: kimlik/kabuk/klasör reddi, gerçek PowerShell oturumu, gerçek Ctrl+C, yeniden boyutlandırma, çıkış.
// Çalıştırma: node scripts/tests/pty.test.cjs
const Module = require('module');
const os = require('os');
const path = require('path');

const handlers = {};
const sent = [];
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { app: { on: () => {} }, ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};

const mod = require(path.join(__dirname, '..', '..', 'electron/terminal/pty.cjs'));
mod.register({
  getWindow: () => ({ isDestroyed: () => false, webContents: { send: (c, p) => sent.push([c, p]) } }),
  isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0')
});
const call = (n, ...a) => handlers[n]({}, ...a);
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const textOf = (id) => sent.filter(([c, p]) => c === 'pty:data' && p.id === id).map(([, p]) => p.data).join('');
// Koşul beklemesi: süre yalnız son çare (donmuş kabuk); asıl bekleme olay/koşul. Süre, kabuğun ilk istemi ne kadar geç verdiğine göre
// ölçeklenir (yüklü makinede PowerShell açılışı saniyeler sürer): sabit kısa süreler yük altında yanlış kırmızı veriyordu.
let scale = 1;
const wait = (cond, ms = 20000) => new Promise((res) => {
  const t0 = Date.now();
  const limit = ms * scale;
  const tick = () => (cond() ? res(true) : Date.now() - t0 > limit ? res(false) : setTimeout(tick, 40));
  tick();
});
// Komutu koşul sağlanana dek aralıklarla yeniden gönderir (ConPTY yeniden boyutlandırma/kesme sonrası girdiyi yutabilir): olay bekler, uyku yok.
const sendUntil = async (id, line, cond, ms = 20000, every = 2500) => {
  const t0 = Date.now();
  const limit = ms * scale;
  while (Date.now() - t0 < limit) {
    await call('pty:write', id, line);
    if (await wait(cond, every)) return true;
  }
  return cond();
};

(async () => {
  // --- doğrulama ---
  ok((await call('pty:start', { id: '../x', shell: 'cmd', cwd: os.tmpdir() })).error === 'invalid-id', 'geçersiz kimlik reddedilir');
  ok((await call('pty:start', { id: 'a b', shell: 'cmd', cwd: os.tmpdir() })).error === 'invalid-id', 'boşluklu kimlik reddedilir');
  ok((await call('pty:start', { id: 'p1', shell: 'bash -c evil', cwd: os.tmpdir() })).error === 'invalid-shell', 'izinsiz kabuk reddedilir');
  ok((await call('pty:start', { id: 'p1', shell: 'cmd', cwd: path.join(os.tmpdir(), 'nova-yok-dizin') })).error === 'no-folder', 'olmayan klasör reddedilir');
  ok((await call('pty:write', 'yok', 'x')).success === false, 'olmayan oturuma yazma reddedilir');
  ok((await call('pty:write', 5, 'x')).success === false, 'sayısal kimlikle yazma reddedilir');
  ok((await call('pty:available')).available === true, 'PTY paketi yüklü');

  if (process.platform !== 'win32') { console.log('(Windows dışında gerçek kabuk turu atlandı)'); process.exit(fails ? 1 : 0); }

  // --- gerçek PowerShell oturumu ---
  const id = 'pty-ps';
  const st = await call('pty:start', { id, shell: 'powershell', cwd: os.tmpdir(), cols: 120, rows: 30 });
  ok(st.success, 'PowerShell PTY başladı');
  ok((await call('pty:start', { id, shell: 'powershell', cwd: os.tmpdir() })).error === 'exists', 'aynı kimlik iki kez açılamaz');
  const tStart = Date.now();
  ok(await wait(() => /PS .*>/.test(textOf(id)), 60000), 'istem göründü');
  scale = Math.max(1, Math.min(6, (Date.now() - tStart) / 3000)); // yavaş açılış = yüklü makine: sonraki beklemeler orantılı genişler
  await call('pty:write', id, 'Write-Output ("PTY" + "TEST"); $Host.UI.RawUI.WindowSize.Width\r');
  ok(await wait(() => /PTYTEST/.test(textOf(id)) && /120/.test(textOf(id))), 'komut çalıştı ve konsol genişliği 120 (gerçek PTY boyutu)');

  const rz = await call('pty:resize', id, 90, 25);
  ok(rz.success, 'yeniden boyutlandırma kabul edildi');
  // Yeniden boyutlandırma sonrası ConPTY ekranı yeniden çizebilir (çıktı satırı bölünür): yalnız komuttan sonraki çıktıya ve
  // komut yankısı çıkarılmış metne bakılır; satır sonu/istem biçimine bağlı değil
  const resizeMark = textOf(id).length;
  ok(await sendUntil(id, '$Host.UI.RawUI.WindowSize.Width\r', () => /(^|\D)90(\D|$)/.test(textOf(id).slice(resizeMark).replace(/WindowSize\.Width/g, ''))), 'boyut kabuğa yansıdı (90)');
  ok((await call('pty:resize', id, 'x', 5)).success === false, 'geçersiz boyut reddedilir');

  // --- gerçek Ctrl+C: uzun komutu keser (boru tabanlı terminalde mümkün değildi) ---
  await call('pty:write', id, 'ping -n 30 127.0.0.1\r');
  ok(await wait(() => /Reply from 127\.0\.0\.1/.test(textOf(id))), 'uzun komut çalışıyor');
  const mark = textOf(id).length;
  await call('pty:write', id, '\x03');
  ok(await wait(() => /Control-C/.test(textOf(id).slice(mark)), 8000), 'Ctrl+C uzun komutu kesti (Control-C yazdı)');
  // Ctrl+C konsol girdi tamponunu boşaltır: yeni komut kesmeden sonra, istem dönünce gönderilir (istem gelmezse yine de denenir)
  await wait(() => /Control-C[\s\S]*PS [^\r\n]*>/.test(textOf(id).slice(mark)), 8000);
  ok(await sendUntil(id, 'Write-Output ("CC" + "OK")\r', () => /CCOK/.test(textOf(id).slice(mark)), 8000), 'kesmeden sonra kabuk yeni komut aldı');

  // --- çıkış ---
  await call('pty:write', id, 'exit\r');
  ok(await wait(() => sent.some(([c, p]) => c === 'pty:exit' && p.id === id)), 'exit sonrası çıkış olayı geldi');
  ok((await call('pty:write', id, 'x')).success === false, 'bitmiş oturuma yazma reddedilir');

  // --- cmd ve durdurma ---
  const cid = 'pty-cmd';
  ok((await call('pty:start', { id: cid, shell: 'cmd', cwd: os.tmpdir() })).success, 'CMD PTY başladı');
  await call('pty:write', cid, 'echo CMD' + 'TEST\r');
  ok(await wait(() => /CMDTEST/.test(textOf(cid))), 'CMD komutu çalıştı');
  await call('pty:stop', cid);
  ok((await call('pty:write', cid, 'x')).success === false, 'durdurulan oturum kapandı');

  // --- kurulu kabuk profilleri ---
  const profs = await call('pty:profiles', true);
  console.log('   profiller:', profs.map((p) => p.id + '=' + p.label).join(' | '));
  ok(Array.isArray(profs) && profs.length > 0, 'profil listesi döner');
  ok(profs.every((p) => Object.keys(p).sort().join() === 'id,label'), 'arayüze dosya yolu verilmez (yalnız id + ad)');
  ok(profs.some((p) => p.id === 'cmd') && profs.some((p) => p.id === 'powershell'), 'PowerShell ve CMD profilleri var');
  ok(!profs.some((p) => /docker-desktop/i.test(p.id)), 'docker-desktop WSL dağıtımı elenir');
  ok((await call('pty:start', { id: 'pty-x', shell: 'wsl:../../evil', cwd: os.tmpdir() })).error === 'invalid-shell', 'listede olmayan profil kimliği reddedilir');
  const other = profs.find((p) => p.id === 'winps');
  if (other) {
    ok((await call('pty:start', { id: 'pty-winps', shell: other.id, cwd: os.tmpdir() })).success, 'Windows PowerShell profili açıldı');
    await call('pty:write', 'pty-winps', 'Write-Output ("WIN" + "PS" + $PSVersionTable.PSVersion.Major)' + String.fromCharCode(13));
    ok(await wait(() => /WINPS5/.test(textOf('pty-winps')), 10000), 'Windows PowerShell 5.x sürümüyle çalıştı');
    await call('pty:stop', 'pty-winps');
  }

  // --- Git Bash (yalnız Git for Windows kuruluysa) ---
  const av = await call('pty:available');
  if (av.gitBash) {
    const gid = 'pty-gitbash';
    ok((await call('pty:start', { id: gid, shell: 'gitbash', cwd: os.tmpdir() })).success, 'Git Bash PTY başladı');
    await call('pty:write', gid, 'echo GIT"BASH"-OK; pwd -W\r');
    ok(await wait(() => /GITBASH-OK/.test(textOf(gid))), 'Git Bash komutu çalıştı');
    const tail = path.basename(os.tmpdir()).toLowerCase();
    ok(await wait(() => textOf(gid).toLowerCase().split('gitbash-ok').pop().includes(tail), 8000), 'Git Bash çalışma klasöründe açıldı (ev klasörüne atlamadı)');
    await call('pty:stop', gid);
    ok((await call('pty:write', gid, 'x')).success === false, 'durdurulan Git Bash oturumu kapandı');
  } else console.log('(Git Bash kurulu değil: gerçek oturum turu atlandı)');
  if (!av.gitBash) ok((await call('pty:start', { id: 'pty-nogb', shell: 'gitbash', cwd: os.tmpdir() })).error === 'no-gitbash', 'Git Bash yoksa anlamlı hata döner');

  mod.stopAll();
  console.log(fails ? `\n${fails} test başarısız` : '\ntüm PTY testleri geçti');
  setTimeout(() => process.exit(fails ? 1 : 0), 300);
})().catch((e) => { console.error('HATA', e); process.exit(1); });
