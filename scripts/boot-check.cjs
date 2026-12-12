#!/usr/bin/env node
// Paketli uygulama açılış denetimi: gerçek ana süreci (sahte electron yok) ayrı, geçici bir profille gizli pencerede açar ve
// ana süreç aşamalarının (modül yükleme, pencere, ertelenmiş modüller, sayfa yükü, kapanış kancaları) tamamlandığını doğrular.
// Birim testler electron'u taklit eder; bozuk bir require ya da açılışta fırlayan hata ancak burada görülür.
//   node scripts/boot-check.cjs [--exe <yol>] [--timeout <sn>]     (npm run boot:check)
// Exe verilmezse release/*-unpacked altında aranır (önce: npx vite build && npx electron-builder --dir).
// Gizlilik: geçici profil kullanılır (gerçek kullanıcı verisine ve çalışan uygulamaya dokunmaz), ağa gitmez; iş bitince profil silinir.
// Süre ölçmez (CI makinesi yavaş olabilir); süre tavanı için scripts/perf-bench.cjs startup.
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const REQUIRED_MARKS = ['main-start', 'app-ready', 'window-created', 'deferred-modules-done', 'ready-to-show', 'did-finish-load', 'will-quit', 'quit-hooks-done'];
const CANDIDATES = ['release/win-unpacked/NovaCode Studio.exe', 'release/linux-unpacked/novacode-studio', 'release/mac-arm64/NovaCode Studio.app/Contents/MacOS/NovaCode Studio', 'release/mac/NovaCode Studio.app/Contents/MacOS/NovaCode Studio'];

/** Ölçüm dosyası + çıkış kodu → { ok, problems[] }. Saf işlev (scripts/tests/boot-check.test.cjs). */
function evaluateBoot(report, exitCode, { timedOut = false, stderr = '' } = {}) {
  const problems = [];
  if (timedOut) problems.push('zaman aşımı: uygulama kendiliğinden kapanmadı');
  if (exitCode !== 0 && !timedOut) problems.push(`çıkış kodu ${exitCode}`);
  if (!report || !Array.isArray(report.marks)) {
    problems.push('ölçüm dosyası yazılmadı (ana süreç açılışta çöktü ya da tek örnek kilidine takıldı)');
  } else {
    const seen = new Set(report.marks.map((m) => m && m.name));
    const missing = REQUIRED_MARKS.filter((m) => !seen.has(m));
    if (missing.length) problems.push('eksik aşama: ' + missing.join(', '));
  }
  // Ana süreçte yakalanmamış hata (Electron iletişim kutusu yerine stderr'e yazılır)
  const crash = /Uncaught Exception|A JavaScript error occurred in the main process|Error: Cannot find module|ReferenceError|TypeError: .* is not a function/.exec(stderr);
  if (crash) problems.push('ana süreç hatası: ' + crash[0]);
  return { ok: problems.length === 0, problems };
}

function findExe(given, root = path.join(__dirname, '..')) {
  if (given) return fs.existsSync(given) ? given : null;
  return CANDIDATES.map((p) => path.join(root, p)).find((p) => fs.existsSync(p)) || null;
}

function run(exe, timeoutSec) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-boot-'));
  const perfFile = path.join(tmp, 'perf.json');
  const profile = path.join(tmp, 'profile');
  const args = [`--user-data-dir=${profile}`];
  // Linux CI: SUID sandbox yardımcısı kök sahipli değil; yalnız bu denetimde ve yalnız CI'da kapatılır (uygulama ayarı değişmez)
  if (process.platform === 'linux' && process.env.CI) args.push('--no-sandbox');
  return new Promise((resolve) => {
    const child = spawn(exe, args, {
      env: { ...process.env, NOVA_PERF: '1', NOVA_PERF_EXIT: '1', NOVA_HEADLESS: '1', NOVA_PERF_FILE: perfFile, ELECTRON_ENABLE_LOGGING: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });
    let stderr = '';
    child.stdout.on('data', (d) => { stderr += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, timeoutSec * 1000);
    child.on('close', (code) => {
      clearTimeout(timer);
      let report = null;
      try { report = JSON.parse(fs.readFileSync(perfFile, 'utf8')); } catch { /* yazılmadı */ }
      try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* Windows'ta kilitli kalabilir */ }
      resolve({ code, timedOut, report, stderr });
    });
    child.on('error', (e) => { clearTimeout(timer); resolve({ code: -1, timedOut: false, report: null, stderr: String(e && e.message) }); });
  });
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
  const exe = findExe(opt('--exe'));
  if (!exe) {
    console.error('boot-check: paketli uygulama bulunamadı. Önce `npx vite build && npx electron-builder --dir` ya da --exe <yol>.');
    process.exit(1);
  }
  const timeoutSec = Number(opt('--timeout')) || 90;
  console.log(`boot-check: ${path.relative(process.cwd(), exe) || exe}`);
  const r = await run(exe, timeoutSec);
  const v = evaluateBoot(r.report, r.code, { timedOut: r.timedOut, stderr: r.stderr });
  if (r.report) {
    const at = Object.fromEntries(r.report.marks.map((m) => [m.name, m.t]));
    console.log(`aşamalar: ${REQUIRED_MARKS.map((m) => `${m}${at[m] != null ? ' ' + Math.round(at[m]) + 'ms' : ' YOK'}`).join(' · ')}`);
  }
  if (!v.ok) {
    console.error('boot-check BAŞARISIZ:\n- ' + v.problems.join('\n- '));
    const tail = r.stderr.trim().split(/\r?\n/).slice(-40).join('\n');
    if (tail) console.error('\n── süreç çıktısı (son 40 satır) ──\n' + tail);
    process.exit(1);
  }
  console.log('boot-check tamam: ana süreç açıldı, sayfa yüklendi, temiz kapandı.');
}

module.exports = { evaluateBoot, findExe, REQUIRED_MARKS };
if (require.main === module) main();
