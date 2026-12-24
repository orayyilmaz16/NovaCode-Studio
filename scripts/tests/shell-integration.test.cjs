// Kabuk entegrasyonu (OSC 133) ana süreç testleri: betik üretimi, kullanıcı profiline YAZILMADIĞI, varsayılan kapalı, geçersiz girdi,
// ve (Windows'ta) GERÇEK PowerShell oturumunda A/B/D;<kod> dizilerinin çıkması. Çalıştırma: node scripts/tests/shell-integration.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-si-'));
const handlers = {};
const sent = [];
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { app: { on: () => {}, getPath: (n) => (n === 'userData' ? userData : os.tmpdir()) }, ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};

const SI = require(path.join(ROOT, 'electron/terminal/shell-integration.cjs'));
const pty = require(path.join(ROOT, 'electron/terminal/pty.cjs'));
pty.register({
  getWindow: () => ({ isDestroyed: () => false, webContents: { send: (c, p) => sent.push([c, p]) } }),
  isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0'),
});
const call = (n, ...a) => handlers[n]({ sender: { isDestroyed: () => false, send: (c, p) => sent.push([c, p]) } }, ...a);
const textOf = (id) => sent.filter(([c, p]) => c === 'pty:data' && p.id === id).map(([, p]) => p.data).join('');
const wait = (cond, ms = 25000) => new Promise((res) => { const t0 = Date.now(); const tick = () => (cond() ? res(true) : Date.now() - t0 > ms ? res(false) : setTimeout(tick, 80)); tick(); });

(async () => {
  // ---- Kabuk türü ----
  const K = (id, file, platform) => SI.kindOf({ id, file }, platform);
  ok(K('powershell', 'C:\\Program Files\\PowerShell\\7\\pwsh.exe', 'win32') === 'pwsh' && K('winps', 'powershell.exe', 'win32') === 'pwsh', 'pwsh ve Windows PowerShell tanınır');
  ok(K('gitbash', 'C:\\Program Files\\Git\\bin\\bash.exe', 'win32') === 'bash' && K('msys2', 'C:\\msys64\\usr\\bin\\bash.exe', 'win32') === 'bash', 'Git Bash ve MSYS2 bash tanınır');
  ok(K('powershell', '/bin/zsh', 'darwin') === 'zsh' && K('powershell', '/usr/bin/bash', 'linux') === 'bash' && K('sh:/usr/bin/zsh', '/usr/bin/zsh', 'linux') === 'zsh', 'Linux/macOS: kullanıcının kabuğu (zsh/bash) tanınır');
  ok(K('cmd', 'cmd.exe', 'win32') === null && K('wsl:Ubuntu', 'wsl.exe', 'win32') === null && K('nu', 'nu.exe', 'win32') === null && K('cygwin', 'bash.exe', 'win32') === null && K('ssh:abc', '', 'linux') === null, 'CMD, WSL, Nushell, Cygwin, SSH desteklenmez (null)');
  ok(K('powershell', '/usr/bin/fish', 'linux') === null, 'tanınmayan kabuk (fish) entegrasyonsuz açılır');

  // ---- PowerShell: dosya yok, -EncodedCommand ----
  const dir = path.join(userData, 'shell-integration');
  const ps = SI.integrationFor({ id: 'powershell', file: 'pwsh.exe', args: ['-NoLogo'], env: {} }, dir, 'win32');
  ok(ps && ps.args.slice(0, 3).join() === '-NoLogo,-NoExit,-EncodedCommand' && ps.args.length === 4, 'pwsh: -NoLogo -NoExit -EncodedCommand <betik> (profil yine yüklenir)', JSON.stringify(ps && ps.args.slice(0, 3)));
  ok(Buffer.from(ps.args[3], 'base64').toString('utf16le') === SI.PWSH_SCRIPT, 'kodlanmış komut, sabit PWSH_SCRIPT ile birebir aynı (kullanıcı verisi içermez)');
  ok(!fs.existsSync(dir), 'PowerShell için dosya yazılmaz');
  ok(/133;A/.test(SI.PWSH_SCRIPT) && /133;B/.test(SI.PWSH_SCRIPT) && /133;D;\$code/.test(SI.PWSH_SCRIPT) && /\$function:prompt/.test(SI.PWSH_SCRIPT), 'PowerShell betiği prompt işlevini sarar ve A/B/D;kod basar');
  ok(!/Set-Content|Out-File|Add-Content|\$PROFILE|>>|Invoke-Expression|iex |Start-Process|Invoke-WebRequest/i.test(SI.PWSH_SCRIPT.replace(/133;[ABD];?\$?\w*/g, '')), 'PowerShell betiği dosya yazmaz, ağa/başka sürece gitmez');

  // ---- bash / zsh: betikler uygulama verisine yazılır, KULLANICI PROFİLİNE değil ----
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-home-'));
  fs.writeFileSync(path.join(home, '.bashrc'), '# kullanici\n'); fs.writeFileSync(path.join(home, '.zshrc'), '# kullanici\n'); fs.writeFileSync(path.join(home, '.bash_profile'), '# kullanici\n');
  const snap = () => ['.bashrc', '.zshrc', '.bash_profile'].map((f) => fs.readFileSync(path.join(home, f), 'utf8')).join('|');
  const before = snap();
  const bash = SI.integrationFor({ id: 'gitbash', file: 'C:\\Program Files\\Git\\bin\\bash.exe', args: ['--login', '-i'], env: { CHERE_INVOKING: '1' } }, dir, 'win32');
  ok(bash && bash.args[0] === '--rcfile' && bash.args[2] === '-i' && !bash.args.includes('--login') && /shell-integration\/bash-init\.bash$/.test(bash.args[1]) && !bash.args[1].includes('\\'), 'bash: --rcfile <uygulama verisi>/shell-integration/bash-init.bash -i (ileri eğik çizgili yol)', JSON.stringify(bash && bash.args));
  ok(bash.env.NOVA_LOGIN === '1', 'oturum açma kabuğu davranışı betikte taklit edilir (NOVA_LOGIN)');
  const nonLogin = SI.integrationFor({ id: 'powershell', file: '/bin/bash', args: [], env: {} }, dir, 'linux');
  ok(nonLogin && !nonLogin.env.NOVA_LOGIN && nonLogin.args[0] === '--rcfile', 'Linux bash: oturum açma bayrağı yok');
  const zsh = SI.integrationFor({ id: 'powershell', file: '/bin/zsh', args: [], env: {} }, dir, 'darwin');
  ok(zsh && zsh.env.ZDOTDIR === path.join(dir, 'zsh') && 'NOVA_USER_ZDOTDIR' in zsh.env, 'zsh: ZDOTDIR geçici klasöre, kullanıcınınki NOVA_USER_ZDOTDIR olarak korunur');
  for (const f of ['bash-init.bash', 'zsh/.zshenv', 'zsh/.zprofile', 'zsh/.zshrc']) ok(fs.existsSync(path.join(dir, f)), `betik yazıldı: ${f}`);
  ok(snap() === before, 'kullanıcının .bashrc/.zshrc/.bash_profile dosyalarına DOKUNULMADI');
  const bashTxt = fs.readFileSync(path.join(dir, 'bash-init.bash'), 'utf8'), zshTxt = fs.readFileSync(path.join(dir, 'zsh/.zshrc'), 'utf8');
  ok(!/\r/.test(bashTxt) && !/\r/.test(zshTxt), 'betikler LF satır sonlu (CRLF bash\'i bozar)');
  ok(/133;D;%s/.test(bashTxt) && /133;A/.test(bashTxt) && /133;B/.test(bashTxt) && /133;C/.test(bashTxt) && /PROMPT_COMMAND/.test(bashTxt) && /PS0=/.test(bashTxt), 'bash: A/B/C/D kancaları (PROMPT_COMMAND, PS0)');
  ok(/133;D;/.test(zshTxt) && /133;C/.test(zshTxt) && /add-zsh-hook precmd/.test(zshTxt) && /add-zsh-hook preexec/.test(zshTxt) && /source "\$ZDOTDIR\/\.zshrc"/.test(zshTxt), 'zsh: precmd/preexec kancaları, önce kullanıcının .zshrc dosyası okunur');
  ok(!/(>>?|tee)\s*["']?(~|\$HOME)\/\.(bashrc|zshrc|bash_profile|profile|zprofile)/.test(bashTxt + zshTxt + fs.readFileSync(path.join(dir, 'zsh/.zshenv'), 'utf8')), 'betikler kullanıcı profil dosyalarına yönlendirme/yazma içermez');
  ok(/HISTFILE/.test(zshTxt), 'zsh geçmiş dosyası geçici klasöre düşmez');
  // idempotent + sertleştirme
  const mt = fs.statSync(path.join(dir, 'bash-init.bash')).mtimeMs;
  SI.integrationFor({ id: 'gitbash', file: 'bash.exe', args: [], env: {} }, dir, 'win32');
  ok(fs.statSync(path.join(dir, 'bash-init.bash')).mtimeMs === mt, 'aynı içerik yeniden yazılmaz');
  ok(SI.ensureScripts('') === false && SI.ensureScripts('relatif/klasor') === false && SI.integrationFor({ id: 'gitbash', file: 'bash.exe', args: [], env: {} }, '', 'win32') === null, 'boş/göreli klasörde betik yazılmaz (çalışma klasörüne sızmaz)');
  ok(!fs.existsSync(path.join(process.cwd(), 'zsh', '.zshrc')), 'çalışma klasörüne betik sızmadı');
  ok(SI.integrationFor({ id: 'cmd', file: 'cmd.exe', args: [], env: {} }, dir, 'win32') === null, 'CMD için entegrasyon yok');

  // ---- pty:start: varsayılan KAPALI, yalnız `integration === true` ----
  const src = fs.readFileSync(path.join(ROOT, 'electron/terminal/pty.cjs'), 'utf8');
  ok(/if \(r\.integration === true\)/.test(src) && !/r\.integration\)/.test(src.replace('r.integration === true', '')), 'pty:start yalnız tam true değerinde entegrasyon kurar ("1", {}, 1 kabul edilmez)');
  ok(/integrationDir\(\)/.test(src) && /app\.getPath\('userData'\)/.test(src), 'betik klasörü uygulama verisi (kullanıcı başına), renderer yol veremez');
  const settings = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/services/settingsSchema.json'), 'utf8'));
  const all = Array.isArray(settings) ? settings : (settings.settings || Object.values(settings).flat());
  const def = JSON.stringify(settings).match(/"id": ?"terminalShellIntegration"[^}]*"default": ?(true|false)/);
  ok(def && def[1] === 'false' && all !== undefined, 'ayar terminalShellIntegration varsayılan KAPALI');

  if (process.platform !== 'win32') { console.log('(Windows dışında gerçek kabuk turu atlandı)'); process.exit(fails ? 1 : 0); }

  // ---- GERÇEK PowerShell: entegrasyonsuz oturum OSC 133 basmaz, entegrasyonlu basar ----
  const noInt = 'si-plain';
  ok((await call('pty:start', { id: noInt, shell: 'powershell', cwd: os.tmpdir(), cols: 120, rows: 30 })).integrated === false, 'entegrasyonsuz oturum açıldı (integrated: false)');
  ok(await wait(() => /PS .*>/.test(textOf(noInt))), 'entegrasyonsuz: istem göründü');
  await call('pty:write', noInt, 'Write-Output "PLAINDONE"\r');
  ok(await wait(() => /PLAINDONE/.test(textOf(noInt))), 'entegrasyonsuz: komut çalıştı');
  ok(!/\x1b\]133;/.test(textOf(noInt)), 'ayar kapalıyken çıktıda OSC 133 YOK (varsayılan davranış değişmedi)');
  await call('pty:stop', noInt);

  const id = 'si-ps';
  const r = await call('pty:start', { id, shell: 'powershell', cwd: os.tmpdir(), cols: 120, rows: 30, integration: true });
  ok(r.success && r.integrated === true, 'entegrasyonlu PowerShell oturumu açıldı (integrated: true)', JSON.stringify(r));
  ok(await wait(() => /\x1b\]133;B\x07/.test(textOf(id))), 'ilk istemde A ve B dizileri geldi');
  ok(/\x1b\]133;A\x07/.test(textOf(id)) && /PS .*>/.test(textOf(id).replace(/\x1b\][^\x07]*\x07/g, '')), 'istem metni bozulmadı (A + özgün istem + B)');
  const m0 = textOf(id).length;
  await call('pty:write', id, 'Write-Output "OKCMD"\r');
  ok(await wait(() => /\x1b\]133;D;0\x07/.test(textOf(id).slice(m0))), 'başarılı komut: D;0');
  const m1 = textOf(id).length;
  await call('pty:write', id, 'cmd /c exit 7\r');
  ok(await wait(() => /\x1b\]133;D;7\x07/.test(textOf(id).slice(m1))), 'başarısız yerel komut: D;7 (gerçek çıkış kodu)', JSON.stringify(textOf(id).slice(m1).replace(/\x1b/g, '^[')));
  const m2 = textOf(id).length;
  await call('pty:write', id, 'Get-Item C:\\nova-olmayan-yol-xyz\r');
  ok(await wait(() => /\x1b\]133;D;1\x07/.test(textOf(id).slice(m2))), 'başarısız cmdlet: D;1');
  const mA = textOf(id).length;
  await call('pty:write', id, 'cmd /c exit 7\r');
  ok(await wait(() => /\x1b\]133;D;7\x07/.test(textOf(id).slice(mA))), 'aynı yerel hata art arda: yine D;7');
  const mB = textOf(id).length;
  await call('pty:write', id, 'Get-Item C:\\nova-olmayan-yol-xyz2\r');
  ok(await wait(() => /\x1b\]133;D;1\x07/.test(textOf(id).slice(mB))), 'yerel hatadan SONRA başarısız cmdlet: D;1 (eski $LASTEXITCODE=7 sızmaz)', JSON.stringify(textOf(id).slice(mB).replace(/\x1b/g, '^[')));
  const mC = textOf(id).length;
  await call('pty:write', id, 'Set-Content $env:TEMP\\nova-si-test.ps1 "exit 3"; & $env:TEMP\\nova-si-test.ps1\r');
  ok(await wait(() => /\x1b\]133;D;3\x07/.test(textOf(id).slice(mC))), 'betiğin `exit 3` kodu yansır (D;3)');
  try { fs.unlinkSync(path.join(os.tmpdir(), 'nova-si-test.ps1')); } catch { /* yok */ }
  const m3 = textOf(id).length;
  await call('pty:write', id, '\r');
  await wait(() => /\x1b\]133;A\x07/.test(textOf(id).slice(m3)), 8000);
  ok(!/133;D/.test(textOf(id).slice(m3)), 'boş Enter D (bitti) üretmez');
  const m4 = textOf(id).length;
  await call('pty:write', id, '1..3 | ForEach-Object { $_ * 2 }\r');
  ok(await wait(() => /\x1b\]133;D;0\x07/.test(textOf(id).slice(m4)) && /\r?\n4\r?\n/.test(textOf(id).slice(m4))), 'başarısızlıktan sonra başarılı komut yine D;0 (eski $LASTEXITCODE sızmaz)');
  await call('pty:write', id, 'exit\r');
  await wait(() => sent.some(([c, p]) => c === 'pty:exit' && p.id === id), 8000);

  // doğrulama
  ok((await call('pty:start', { id: 'si-bad', shell: 'cmd', cwd: os.tmpdir(), integration: 'yes' })).integrated === false, 'string integration değeri yok sayılır (integrated: false)');
  await call('pty:stop', 'si-bad');
  const cmdRes = await call('pty:start', { id: 'si-cmd', shell: 'cmd', cwd: os.tmpdir(), integration: true });
  ok(cmdRes.success && cmdRes.integrated === false, 'CMD: entegrasyon istendi ama desteklenmez, oturum yine açılır (integrated: false)', JSON.stringify(cmdRes));
  await call('pty:stop', 'si-cmd');

  // ---- Git Bash varsa gerçek bash ----
  const prof = await call('pty:profiles', true);
  if (prof.some((p) => p.id === 'gitbash')) {
    const bid = 'si-bash';
    const br = await call('pty:start', { id: bid, shell: 'gitbash', cwd: os.tmpdir(), cols: 120, rows: 30, integration: true });
    ok(br.success && br.integrated === true, 'entegrasyonlu Git Bash açıldı', JSON.stringify(br));
    ok(await wait(() => /\x1b\]133;B\x07/.test(textOf(bid))), 'Git Bash: ilk istemde A/B geldi');
    const b0 = textOf(bid).length;
    await call('pty:write', bid, 'echo BASHOK\r');
    ok(await wait(() => /\x1b\]133;C\x07/.test(textOf(bid).slice(b0)) && /BASHOK/.test(textOf(bid).slice(b0))), 'Git Bash: komut çıktısından önce C');
    ok(await wait(() => /\x1b\]133;D;0\x07/.test(textOf(bid).slice(b0))), 'Git Bash: D;0');
    const b1 = textOf(bid).length;
    await call('pty:write', bid, '(exit 5)\r');
    ok(await wait(() => /\x1b\]133;D;5\x07/.test(textOf(bid).slice(b1))), 'Git Bash: D;5 (gerçek çıkış kodu)', JSON.stringify(textOf(bid).slice(b1).replace(/\x1b/g, '^[')));
    const b2 = textOf(bid).length;
    await call('pty:write', bid, '\r');
    await wait(() => /\x1b\]133;A\x07/.test(textOf(bid).slice(b2)), 8000);
    ok(!/133;D|133;C/.test(textOf(bid).slice(b2)), 'Git Bash: boş Enter C/D üretmez (eski çıkış kodu tekrarlanmaz)');
    await call('pty:stop', bid);
  } else console.log('(Git Bash kurulu değil: bash turu atlandı)');

  pty.stopAll();
  try { fs.rmSync(userData, { recursive: true, force: true }); fs.rmSync(home, { recursive: true, force: true }); } catch { /* geçici */ }
  console.log(fails ? `\n${fails} denetim BAŞARISIZ` : '\nshell-integration: hepsi geçti');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('HATA', e); process.exit(1); });
