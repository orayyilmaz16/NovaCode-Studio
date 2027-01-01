'use strict';
// Harici biçimlendirici (DL2b): Biome ve Black, belgeyi stdin'den alır, biçimli metni stdout'a yazar. Dosyaya dokunmaz.
// Güvenlik (LSP köprüsüyle aynı ilke, docs/brain/actions/editor-tools.md):
//  • Yalnız aşağıdaki sabit izin listesi, yalnız kullanıcının PATH'inden; açılan projenin içindeki (node_modules/.bin, ./bin) ikili ASLA çalıştırılmaz.
//  • Yalnız GÜVENİLEN klasörde çalışır: biçimlendirici proje yapılandırmasını (biome.json, pyproject.toml) okur.
//  • Renderer komut/argüman veremez: yalnız araç kimliği, uzantı ve metin. Argümanlar sabittir, dosya adı `stdin.<uzantı>`.
//  • Süre 10 sn, girdi ≤ 1 MB, çıktı ≤ 2 MB; kabuk yok (Windows .cmd için sabit argümanlı cmd.exe). Ortam izin listesiyle (safeEnv).
const { ipcMain } = require('electron');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { safeEnv, killTreeSync } = require('../security/paths.cjs');
const trust = require('../security/trust.cjs');

const TOOLS = {
  biome: { cmd: 'biome', exts: ['js', 'jsx', 'mjs', 'cjs', 'ts', 'tsx', 'json', 'jsonc', 'css'], args: (ext) => ['format', `--stdin-file-path=stdin.${ext}`] },
  black: { cmd: 'black', exts: ['py'], args: () => ['-q', '--stdin-filename', 'stdin.py', '-'] },
};
const MAX_IN = 1024 * 1024;
const MAX_OUT = 2 * 1024 * 1024;
const TIMEOUT_MS = 10000;

function findExe(cmd) {
  const exts = process.platform === 'win32' ? ['.exe', '.cmd', '.bat'] : [''];
  for (const dir of (process.env.PATH || process.env.Path || '').split(path.delimiter)) {
    if (!dir) continue;
    for (const e of exts) { try { const f = path.join(dir, cmd + e); if (fs.statSync(f).isFile()) return f; } catch { /* yok */ } }
  }
  return null;
}

function run(exe, args, cwd, input) {
  return new Promise((resolve) => {
    const cmdFile = process.platform === 'win32' && /\.(cmd|bat)$/i.test(exe);
    const proc = cmdFile
      ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"\"${exe}\" ${args.join(' ')}"`], { cwd, env: safeEnv(), windowsHide: true, windowsVerbatimArguments: true, stdio: ['pipe', 'pipe', 'pipe'] })
      : spawn(exe, args, { cwd, env: safeEnv(), windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [];
    let size = 0; let done = false;
    const finish = (r) => { if (done) return; done = true; clearTimeout(timer); resolve(r); };
    const timer = setTimeout(() => { try { killTreeSync(proc.pid); } catch { /* bitti */ } finish({ ok: false, error: 'timeout' }); }, TIMEOUT_MS);
    proc.stdout.on('data', (d) => { size += d.length; if (size > MAX_OUT) { try { killTreeSync(proc.pid); } catch { /* bitti */ } finish({ ok: false, error: 'too-large' }); } else out.push(d); });
    proc.stderr.on('data', () => { /* ayrıntı geri verilmez (yol sızdırabilir) */ });
    proc.on('error', () => finish({ ok: false, error: 'spawn' }));
    proc.on('close', (code) => finish(code === 0 ? { ok: true, text: Buffer.concat(out).toString('utf8') } : { ok: false, error: 'failed' }));
    proc.stdin.on('error', () => { /* süreç erken kapandı */ });
    proc.stdin.end(input);
  });
}

/** @returns {Promise<{ok: true, text: string} | {ok: false, error: string}>} */
async function format({ root, tool, ext, text }) {
  const def = typeof tool === 'string' && Object.prototype.hasOwnProperty.call(TOOLS, tool) ? TOOLS[tool] : null;
  if (!def || typeof ext !== 'string' || !def.exts.includes(ext)) return { ok: false, error: 'unsupported' };
  if (typeof text !== 'string' || Buffer.byteLength(text, 'utf8') > MAX_IN) return { ok: false, error: 'too-large' };
  if (!root) return { ok: false, error: 'no-folder' };
  if (!trust.isTrusted(root)) return { ok: false, error: 'trust-required' };
  const exe = findExe(def.cmd);
  if (!exe) return { ok: false, error: 'missing' };
  return run(exe, def.args(ext), root, text);
}

function register({ getRoot }) {
  ipcMain.handle('format:external', async (_e, req) => {
    if (typeof req !== 'object' || req === null) return { ok: false, error: 'unsupported' };
    try { return await format({ root: getRoot(), tool: req.tool, ext: req.ext, text: req.text }); } catch { return { ok: false, error: 'failed' }; }
  });
}

module.exports = { register, format, TOOLS, MAX_IN };
