// Yerel dikte (whisper.cpp) sunucusu yönetimi: yerel rastgele port, sabit model, uygulama başlatır (ai.cjs'ten ayrıldı, davranış aynı).
const { app } = require('electron');
const crypto = require('crypto');
const net = require('net');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');

// ---------- Yerel dikte (whisper.cpp): yerel rastgele port, sabit model, uygulama başlatır ----------
// Elle sunucu/model seçimi yoktur. Bileşenler %LOCALAPPDATA%\NovaWhisper altındadır (NOVA_WHISPER_DIR ile değiştirilebilir).
let whisperRoot = ''; // süreç başına rastgele yerel port: başka bir yerel uygulama sahte dikte sunucusu kuramaz
let whisperProc = null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function whisperUp() {
  if (!whisperRoot) return false;
  try { await fetch(whisperRoot + '/', { signal: AbortSignal.timeout(1200) }); return true; } catch { return false; }
}
function freePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once('error', reject);
    srv.listen(0, '127.0.0.1', () => { const p = srv.address().port; srv.close(() => resolve(p)); });
  });
}
// İkili bütünlüğü (ilk kullanımda güven): SHA-256 ilk çalıştırmada userData'ya kaydedilir; sonradan değişirse çalıştırılmaz.
// Meşru güncellemeden sonra dikte reddedilirse userData/whisper-exe.json silinerek yeniden kaydedilir.
function exeHashOk(exe) {
  try {
    const h = crypto.createHash('sha256').update(fs.readFileSync(exe)).digest('hex');
    const file = path.join(app.getPath('userData'), 'whisper-exe.json');
    let rec = {};
    try { rec = JSON.parse(fs.readFileSync(file, 'utf8')) || {}; } catch { /* ilk kullanım */ }
    if (typeof rec[exe] === 'string') return rec[exe] === h;
    rec[exe] = h;
    fs.writeFileSync(file, JSON.stringify(rec), { mode: 0o600 });
    return true;
  } catch { return false; }
}
const whisperDir = () => process.env.NOVA_WHISPER_DIR || path.join(process.env.LOCALAPPDATA || os.homedir(), 'NovaWhisper');
const DEFAULT_WHISPER = 'ggml-small.bin';
// Kurulu dikte modelleri: yalnız models/ içindeki ggml-*.bin dosyaları (ses/VAD yardımcıları hariç). Renderer yol veremez, yalnız bu listeden ad seçer.
function listWhisperModels() {
  try {
    return fs.readdirSync(path.join(whisperDir(), 'models'))
      .filter((f) => /^ggml-[a-z0-9._-]{1,60}\.bin$/i.test(f) && !/silero|vad|test/i.test(f))
      .map((f) => ({ id: f, size: fs.statSync(path.join(whisperDir(), 'models', f)).size }))
      .sort((a, b) => a.size - b.size);
  } catch { return []; }
}
let whisperModelCur = '';
async function ensureWhisper(modelId) {
  const installed = listWhisperModels().map((m) => m.id);
  const wanted = installed.includes(modelId) ? modelId : installed.includes(DEFAULT_WHISPER) ? DEFAULT_WHISPER : installed[0];
  if (!wanted) return false;
  if (whisperProc && whisperModelCur !== wanted) stopWhisper(); // model değişti: sunucuyu yeni modelle yeniden başlat
  if (whisperProc && (await whisperUp())) return true;
  const dir = whisperDir();
  const exe = path.join(dir, 'bin', 'Release', process.platform === 'win32' ? 'whisper-server.exe' : 'whisper-server');
  const model = path.join(dir, 'models', wanted);
  if (!fs.existsSync(exe) || !fs.existsSync(model)) return false;
  if (!whisperProc) {
    whisperModelCur = wanted;
    if (!exeHashOk(exe)) return false;
    const port = await freePort();
    whisperRoot = 'http://127.0.0.1:' + port;
    const env = { ...process.env };
    const pk = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH';
    const ff = path.join(dir, 'ffmpeg', 'bin'); // webm -> wav dönüşümü için
    if (fs.existsSync(ff)) env[pk] = ff + path.delimiter + (env[pk] || '');
    const threads = Math.max(2, Math.min(8, Math.floor(os.cpus().length / 2)));
    // Yalnız bu bilgisayardan erişilir (127.0.0.1); ekran kartı belleği Ollama modeline kalır (--no-gpu)
    const p = spawn(exe, ['--model', model, '--host', '127.0.0.1', '--port', String(port), '--inference-path', '/v1/audio/transcriptions', '--language', 'tr', '--threads', String(threads), '-bs', '5', '--convert', '--no-gpu'], { env, windowsHide: true, stdio: 'ignore' });
    p.on('exit', () => { if (whisperProc === p) whisperProc = null; });
    p.on('error', () => { if (whisperProc === p) whisperProc = null; });
    whisperProc = p;
  }
  for (let i = 0; i < (/medium|large/i.test(wanted) ? 96 : 48); i++) { // en çok ~36 sn (büyük modelde ~72 sn): model yükleme
    if (await whisperUp()) return true;
    if (!whisperProc) return false;
    await sleep(750);
  }
  return false;
}
function stopWhisper() {
  try { if (whisperProc) whisperProc.kill(); } catch { /* kapanmış */ }
  whisperProc = null;
}

module.exports = { ensureWhisper, stopWhisper, listWhisperModels, DEFAULT_WHISPER, root: () => whisperRoot };
