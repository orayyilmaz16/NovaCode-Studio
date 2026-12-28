// Kurulum aralığı penceresi testleri (electron/app/update-helper.cjs): plan üretimi, girdi doğrulama ve enjeksiyon dayanıklılığı, 8 dil,
// PowerShell/sh betik sözdizimi, süreç başlatma (sahte spawn), Linux betiğinin sahte zenity/pgrep ile gerçek çalıştırılması.
// Gerçek pencere denemesi (yalnız Windows, ekranda pencere açar) ayrıdır: NOVA_HELPER_E2E=1 ile çalışır.
// Çalıştırma: node scripts/tests/update-helper.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const h = require(path.join(__dirname, '..', '..', 'electron/app/update-helper.cjs'));

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const section = (t) => console.log(`\n# ${t}`);
const base = { platform: 'win32', pid: 4242, exeName: 'NovaCode Studio', lang: 'tr', from: '1.43.2', to: '1.44.0', sizeBytes: 81700000, expectedMs: 20000, center: { x: 900, y: 500 }, logoPng: Buffer.from('PNGDATA'), systemRoot: 'C:\\Windows' };
const win = (o = {}) => h.buildPlan({ ...base, ...o });

(async () => {
  section('metinler: 8 dil, boş yok');
  for (const [k, v] of Object.entries(h.TEXT)) ok(h.LANGS.every((l) => typeof v[l] === 'string' && v[l].trim().length > 0), `"${k}" 8 dilde dolu`);

  section('plan: platform ve girdi doğrulama');
  ok(win({ platform: 'darwin' }) === null, 'macOS: yardımcı pencere yok (null)');
  ok(win({ platform: 'freebsd' }) === null, 'bilinmeyen platform: null');
  for (const bad of [0, 1, -5, 1.5, NaN, 'x', null, undefined, 99999999999]) ok(win({ pid: bad }) === null, `geçersiz pid reddedilir: ${String(bad)}`);
  for (const bad of ['', 'a;calc', "a'b", 'a"b', 'a`b', 'a$b', 'a\nb', 'a|b', 'a&b', '../x', 'x'.repeat(65), 'a*b', 'a?b', 'a[b']) ok(win({ exeName: bad }) === null, `tehlikeli ya da geçersiz exe adı reddedilir: ${JSON.stringify(bad).slice(0, 24)}`);
  for (const bad of ['', '1.2', '1.2.3.4', 'v1.2.3', '1.2.3-rc.1', "1.2.3'; calc", '1.2.3\n']) { ok(win({ from: bad }) === null && win({ to: bad }) === null, `geçersiz sürüm reddedilir: ${JSON.stringify(bad)}`); }
  for (const bad of ['C:Windows', 'C:\\Windows;calc', '\\\\srv\\share', '', 'C:\\Win dows\'x']) ok(win({ systemRoot: bad }) === null, `geçersiz SystemRoot reddedilir: ${JSON.stringify(bad)}`);
  ok(win({ exeName: 'Nova Code (Beta)-1.x' }) !== null, 'boşluk, parantez, tire, nokta içeren geçerli ad kabul edilir');
  ok(win({ from: '1.43.2-beta.1', to: '1.43.2' }) !== null, 'beta → kararlı sürüm çifti kabul edilir');

  section('Windows planı: PowerShell');
  const p = win();
  ok(p && p.kind === 'powershell' && p.file === 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe', 'mutlak yol (PATH kaçırma yok), SystemRoot\'tan');
  ok(p.args.join(' ') === '-NoProfile -NonInteractive -STA -WindowStyle Hidden -Command -', 'bayraklar: profilsiz, etkileşimsiz, STA, gizli, betik stdin\'den (ExecutionPolicy gevşetilmez)');
  ok(!/Bypass|EncodedCommand|-File|Invoke-Expression|iex\b|DownloadString|Net\.WebClient|Start-Process/i.test(p.stdin), 'betikte ExecutionPolicy atlatma, kodlanmış komut, uzaktan indirme ya da süreç başlatma yok');
  ok(!/__[A-Z]+__/.test(p.stdin), 'doldurulmamış yer tutucu kalmaz');
  const body = p.stdin.split('\n');
  ok(body.length === 4 && body[2].startsWith('try { ') && body[2].endsWith(' } catch { }'), 'betik: tek satırlık try bloğu (stdin\'de çok satırlı blok sessizce atlanıyordu)');
  const b64 = (s) => Buffer.from(s, 'utf8').toString('base64');
  ok(p.stdin.includes(`D '${b64('NovaCode Studio')}'`), 'exe adı base64 olarak geçer (metin olarak değil)');
  ok(!p.stdin.includes('NovaCode Studio'), 'ham exe adı betik metnine girmez');
  ok(p.stdin.includes(`D '${b64('v1.43.2 -> v1.44.0')}'`) && p.stdin.includes(`D '${b64('Güncelleniyor')}'`), 'sürüm satırı ve başlık base64');
  ok(p.stdin.includes(b64('Boyut: 77.9 MB (tahmini)')), 'boyut satırı: MB ve "tahmini" etiketi');
  ok(/\$oldPid = 4242;/.test(p.stdin) && /\$cx = 900; \$cy = 500;/.test(p.stdin), 'pid ve merkez tamsayı olarak yazılır');
  ok(win({ lang: 'ar' }).stdin.includes('$rtl = 1;') && win({ lang: 'tr' }).stdin.includes('$rtl = 0;'), 'Arapça sağdan sola');
  ok(win({ lang: 'tr' }).stdin.includes('$pctFirst = 1;') && win({ lang: 'en' }).stdin.includes('$pctFirst = 0;'), 'yüzde biçimi: tr %62, en 62%');
  ok(win({ lang: 'xx' }).stdin.includes(b64(h.TEXT.title.en)), 'bilinmeyen dil İngilizceye düşer');
  ok(win({ lang: "tr'; calc; '" }).stdin.includes(b64(h.TEXT.title.en)), 'dil alanına enjeksiyon: yok sayılır');
  ok(win({ center: null }).stdin.includes('$cx = -1;'), 'pencere konumu yoksa ekran ortası');
  ok(win({ center: { x: 1e9, y: -1e9 } }).stdin.includes('$cx = -1;'), 'aşırı konum değerleri sınır dışı → ekran ortası');
  ok(win({ expectedMs: 1 }).stdin.includes('$expect = 20000;') && win({ expectedMs: 40000 }).stdin.includes('$expect = 40000;'), 'beklenen süre sınırlarla doğrulanır (varsayılan 20 sn)');
  ok(win({ logoPng: null }).stdin.includes("$logo = '';") && win({ logoPng: Buffer.alloc(300000) }).stdin.includes("$logo = '';"), 'logo yok ya da çok büyükse boş (pencere logosuz açılır)');
  ok(!win().stdin.includes('System.Drawing') && !win().stdin.includes('RenderTargetBitmap'), 'üretimde ekran görüntüsü kodu yok');
  ok(win({ shotPath: 'C:\\Temp\\a.png' }).stdin.includes('RenderTargetBitmap'), 'ekran görüntüsü kodu yalnız shotPath verilirse (testlere özel)');
  ok(!win({ shotPath: "C:\\Temp\\a';calc;'.png" }).stdin.includes('calc'), 'shotPath enjeksiyonu reddedilir');
  ok(/-lt 90\)/.test(p.stdin) && /-gt 600\)/.test(p.stdin), 'zaman aşımları: eski süreç 90 sn, pencere en çok 10 dk');
  ok(p.stdin.length < 30000, 'komut boyutu makul (logo hariç ~6 KB)');

  section('betik sözdizimi');
  const psExe = process.platform === 'win32' ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe') : '';
  if (psExe && fs.existsSync(psExe)) {
    const chk = (s) => {
      const r = spawnSync(psExe, ['-NoProfile', '-NonInteractive', '-Command', '$e=$null;$t=$null;[void][System.Management.Automation.Language.Parser]::ParseInput($env:NOVA_PS,[ref]$t,[ref]$e);Write-Output $e.Count'], { env: { ...process.env, NOVA_PS: s }, encoding: 'utf8', timeout: 30000 });
      return String(r.stdout).trim();
    };
    ok(chk(win({ logoPng: Buffer.from('x') }).stdin) === '0', 'PowerShell betiği ayrıştırma hatasız');
    ok(chk(win({ shotPath: 'C:\\Temp\\a.png' }).stdin) === '0', 'PowerShell betiği (test görüntüsü kodlu) ayrıştırma hatasız');
    ok(chk('if (') !== '0', 'ayrıştırıcı denetimi gerçekten hata yakalıyor (kontrol)');
  } else console.log('atla  PowerShell yok (Windows dışı): sözdizimi denetimi yapılmadı');
  const sh = (() => { const r = spawnSync('sh', ['-c', 'echo ok'], { encoding: 'utf8' }); return r.status === 0 ? 'sh' : null; })();
  if (sh) {
    ok(spawnSync('sh', ['-n', '-c', h.SH_SCRIPT]).status === 0, 'sh betiği sözdizimi hatasız (sh -n)');
    ok(spawnSync('sh', ['-n', '-c', 'if [']).status !== 0, 'sh -n denetimi gerçekten hata yakalıyor (kontrol)');
  } else console.log('atla  sh yok: sözdizimi denetimi yapılmadı');

  section('Linux planı');
  const lp = h.buildPlan({ ...base, platform: 'linux', exeName: 'novacode-studio-extra-long' });
  ok(lp && lp.kind === 'sh' && lp.file === '/bin/sh' && lp.args[0] === '-c' && lp.args[1] === h.SH_SCRIPT, 'sabit betik; değerler argüman olarak (betik metnine karışmaz)');
  ok(lp.args[4] === 'novacode-studio' && lp.args[4].length === 15, 'süreç adı 15 karaktere kısalır (comm sınırı, pgrep -x)');
  ok(lp.args[2] === 'nova-update' && lp.args[3] === '4242' && lp.args[5] === h.TEXT.title.tr && /v1\.43\.2 -> v1\.44\.0/.test(lp.args[6]), 'argümanlar: pid, süreç adı, başlık, metin');
  ok(lp.stdin === null, 'Linux: stdin yok');
  ok(!/\beval\b|\$\(\s*\$[1-9]|`\$[1-9]/.test(h.SH_SCRIPT), 'sh betiğinde eval ya da argüman değerlendirmesi yok');
  ok(h.SH_SCRIPT.includes('command -v zenity') && h.SH_SCRIPT.includes('--type='), 'zenity yoksa çıkar; Chromium yardımcı süreçleri (--type=) yeni editör sayılmaz');

  section('launch: süreç başlatma');
  const calls = [];
  const fakeSpawn = (file, args, opts) => {
    const cp = { stdinData: null, listeners: {}, unrefd: false, killed: false };
    cp.on = (ev, fn) => { cp.listeners[ev] = fn; return cp; };
    cp.stdin = { on: () => undefined, end: (d) => { cp.stdinData = d; } };
    cp.unref = () => { cp.unrefd = true; };
    cp.kill = () => { cp.killed = true; };
    calls.push({ file, args, opts, cp });
    return cp;
  };
  const cp1 = h.launch(p, fakeSpawn);
  ok(calls.length === 1 && calls[0].opts.shell === false && calls[0].opts.detached === false && calls[0].opts.windowsHide === true, 'Windows: kabuksuz, gizli, detached KAPALI (açık olursa PowerShell stdin\'i okuyamaz)');
  ok(calls[0].opts.stdio[0] === 'pipe' && calls[0].opts.stdio[1] === 'ignore' && cp1.stdinData === p.stdin, 'betik stdin\'e yazılıp kapatılır, çıktı yok sayılır');
  ok(cp1.unrefd === true && typeof cp1.listeners.error === 'function', 'unref edilir (ebeveyn çıkışını bekletmez) ve hata dinleyicisi vardır');
  h.launch(lp, fakeSpawn);
  ok(calls[1].opts.detached === true && calls[1].opts.stdio[0] === 'ignore' && calls[1].opts.shell === false, 'Linux: detached (setsid), stdin yok, kabuksuz');
  ok(h.launch(null, fakeSpawn) === null && calls.length === 2, 'plan yoksa süreç başlamaz');
  ok(h.launch(p, () => { throw new Error('EACCES'); }) === null, 'spawn hata verse de fırlatmaz (kurulum etkilenmez)');
  ok(h.usable(null) === false && h.usable(lp) === true && h.usable({ ...p, file: 'C:\\yok\\powershell.exe' }) === false, 'usable: PowerShell yoksa plan iptal');

  section('Linux betiği: sahte zenity/pgrep ile gerçek çalıştırma');
  if (sh) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-uh-'));
    const log = path.join(dir, 'zenity.log').replace(/\\/g, '/');
    const flag = path.join(dir, 'newapp').replace(/\\/g, '/');
    const D = dir.replace(/\\/g, '/');
    fs.writeFileSync(path.join(dir, 'zenity'), `#!/bin/sh\necho "START $*" >> "${log}"\nwhile read l; do echo "STDIN $l" >> "${log}"; done\necho END >> "${log}"\n`, { mode: 0o755 });
    fs.writeFileSync(path.join(dir, 'pgrep'), `#!/bin/sh\n[ -f "${flag}" ] && echo 99999\nexit 0\n`, { mode: 0o755 });
    // "Eski süreç": sh'in kendi görebildiği bir arka plan süreci (Windows'ta Git Bash Windows pid'lerini görmez, bu yüzden sh'den pid alınır)
    const bg = spawnSync('sh', ['-c', 'sleep 2 >/dev/null 2>&1 & echo $!'], { encoding: 'utf8' });
    const old = { pid: bg.stdout.trim() };
    const t0 = Date.now();
    const child = spawn('sh', ['-c', h.SH_SCRIPT, 'nova-update', String(old.pid), 'novacode', 'Güncelleniyor; touch /tmp/PWNED', 'v1 -> v2\nKuruluyor'], { env: { ...process.env, PATH: `${D}:${process.env.PATH}` }, stdio: 'ignore' });
    let exited = false; child.on('exit', () => { exited = true; });
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    await wait(900);
    ok(!fs.existsSync(log), 'eski süreç çıkmadan pencere açılmaz');
    await wait(2200);
    const started = fs.existsSync(log) && fs.readFileSync(log, 'utf8').includes('START');
    ok(started, 'eski süreç çıkınca zenity başlar');
    const line = started ? fs.readFileSync(log, 'utf8').split('\n').find((l) => l.startsWith('START')) : '';
    ok(/--pulsate/.test(line) && /--no-cancel/.test(line) && /--auto-close/.test(line), 'zenity: nabız çubuğu, iptal yok, kendiliğinden kapanır');
    ok(line.includes('Güncelleniyor; touch /tmp/PWNED') && !fs.existsSync('/tmp/PWNED'), 'argüman içindeki kabuk metni çalıştırılmaz (enjeksiyon yok)');
    ok(!exited, 'yeni editör görünmedikçe pencere açık kalır');
    fs.writeFileSync(flag, '1');
    for (let i = 0; i < 40 && !exited; i++) await wait(250);
    ok(exited, 'yeni editör ana süreci görününce betik kendiliğinden biter');
    ok(fs.readFileSync(log, 'utf8').includes('STDIN 100'), 'zenity\'ye %100 gönderilip kapatılır');
    ok(Date.now() - t0 < 15000, 'toplam süre makul');
    try { child.kill(); } catch { /* bitti */ }
    // zenity yoksa sessizce çıkar
    const none = spawnSync('sh', ['-c', 'PATH=/nonexistent; eval "$NOVA_SCRIPT"', 'nova-update', '2', 'x', 't', 'm'], { env: { ...process.env, NOVA_SCRIPT: h.SH_SCRIPT }, timeout: 8000 });
    ok(none.status === 0, 'zenity yoksa hata vermeden çıkar');
    fs.rmSync(dir, { recursive: true, force: true });
  } else console.log('atla  sh yok');

  // ---------------------------------------------------------------- gerçek pencere (yalnız Windows, isteğe bağlı: ekranda pencere açar)
  if (process.env.NOVA_HELPER_E2E === '1' && process.platform === 'win32') {
    section('gerçek pencere: Windows (NOVA_HELPER_E2E=1)');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-helper-e2e-'));
    const psPath = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
    const fakeExe = path.join(dir, 'novaupdtest.exe'); // benzersiz adlı, pencereli "yeni editör"; yalnız kendi başlattığımız süreçler pid ile durdurulur
    fs.copyFileSync(psPath, fakeExe);
    const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
    const waitExit = (cp, ms) => new Promise((r) => { let done = false; cp.on('exit', (c) => { done = true; r({ exited: true, code: c }); }); setTimeout(() => { if (!done) r({ exited: false }); }, ms); });
    const mk = (pid, extra) => h.buildPlan({ ...base, exeName: 'novaupdtest', pid, systemRoot: process.env.SystemRoot, ...extra });
    // 1) eski süreç çıkar, yeni pencereli süreç başlar → pencere kendiliğinden kapanır
    const old1 = spawn(process.execPath, ['-e', 'setTimeout(()=>{},3000)'], { stdio: 'ignore' });
    const cp1 = h.launch(mk(old1.pid));
    const w1 = waitExit(cp1, 30000);
    await sleepMs(5000);
    ok(!old1.killed && cp1.exitCode === null, 'eski süreç çıkınca pencere açık ve bekliyor');
    const fake = spawn(fakeExe, ['-NoProfile', '-STA', '-Command', 'Add-Type -AssemblyName PresentationFramework; $w = New-Object Windows.Window; $w.Width = 200; $w.Height = 100; $w.ShowDialog() | Out-Null'], { stdio: 'ignore' });
    const r1 = await w1;
    try { process.kill(fake.pid); } catch { /* bitti */ }
    ok(r1.exited && r1.code === 0, 'yeni pencereli süreç görününce yardımcı pencere kendiliğinden kapanır');
    // 2) eski süreç hiç çıkmaz (kurulum başlamadı): pencere hiç açılmadan biter (bekleme süresi testte 3 sn)
    const old2 = spawn(process.execPath, ['-e', 'setTimeout(()=>{},25000)'], { stdio: 'ignore' });
    const plan2 = mk(old2.pid); plan2.stdin = plan2.stdin.replace('-lt 90)', '-lt 3)');
    const cp2 = h.launch(plan2);
    const r2 = await waitExit(cp2, 20000);
    try { process.kill(old2.pid); } catch { /* bitti */ }
    ok(r2.exited && r2.code === 0, 'eski süreç çıkmazsa yardımcı kendini bitirir (yetim pencere kalmaz)');
    // 3) PowerShell kısıtlı/bozuk betik: sessizce biter, hata fırlatmaz
    const old3 = spawn(process.execPath, ['-e', 'setTimeout(()=>{},500)'], { stdio: 'ignore' });
    const plan3 = mk(old3.pid); plan3.stdin = 'Throw "kasıtlı hata"\nexit 0';
    const r3 = await waitExit(h.launch(plan3), 15000);
    ok(r3.exited, 'bozuk betik pencereyi açmaz ve süreç kendiliğinden biter');
    fs.rmSync(dir, { recursive: true, force: true });
  }

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm yardımcı pencere testleri geçti');
})().catch((e) => { console.error('FAIL beklenmeyen hata:', e); process.exitCode = 1; });
