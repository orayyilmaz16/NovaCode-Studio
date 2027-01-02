'use strict';
// Ortam kontrolü (PR7): Node/Git/Python sürümlerini SABİT komutlarla ölçer ("<araç> --version"); renderer komut ya da argüman veremez.
// Kabuk yok (execFile), süre ve çıktı sınırlı, çalışma dizini uygulama veri klasörü (proje klasörü değil: PATH'e düşen yerel dosya çalışmaz).
// Yalnız sürüm metni döner (yol yok); bulunamayan araç null. Veri cihazdan çıkmaz.
const { execFile } = require('child_process');

const TOOLS = [
  { key: 'node', cmd: 'node', args: ['--version'] },
  { key: 'git', cmd: 'git', args: ['--version'] },
  { key: 'python', cmd: process.platform === 'win32' ? 'python' : 'python3', args: ['--version'] }
];
const TIMEOUT_MS = 4000;

/** "git version 2.45.1.windows.1" → "2.45.1.windows.1"; beklenmeyen çıktı null. */
function parseVersion(text) {
  const m = /(\d+\.\d+(?:\.\d+)?(?:[.\-+][0-9A-Za-z.\-+]*)?)/.exec(String(text || '').split(/\r?\n/)[0]);
  return m ? m[1].slice(0, 40) : null;
}

function run(tool, cwd) {
  return new Promise((resolve) => {
    try {
      execFile(tool.cmd, tool.args, { cwd, timeout: TIMEOUT_MS, windowsHide: true, maxBuffer: 16 * 1024, shell: false }, (err, stdout, stderr) => {
        if (err) return resolve({ key: tool.key, version: null });
        resolve({ key: tool.key, version: parseVersion(stdout || stderr) });
      });
    } catch { resolve({ key: tool.key, version: null }); }
  });
}

async function check(cwd) {
  const items = await Promise.all(TOOLS.map((t) => run(t, cwd)));
  return { items, platform: process.platform, arch: process.arch };
}

module.exports = { check, parseVersion, TOOLS, TIMEOUT_MS };
