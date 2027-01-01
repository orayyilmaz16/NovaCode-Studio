// git:hooks (GT8): salt okunur kanca listesi — gerçek git, geçici depo; Electron ipcMain taklit edilir.
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');
const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) { return req === 'electron' ? { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } } : origLoad.call(this, req, ...rest); };
function runGit(args, cwd) {
  return new Promise((resolve) => execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C' }, windowsHide: true, maxBuffer: 1e8 }, (error, stdout, stderr) => resolve({ success: !error, stdout: stdout ? stdout.trim() : '', stderr: stderr ? stderr.trim() : '' })));
}
require(path.join(__dirname, '..', '..', 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-hooks-'));
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: dir, windowsHide: true });
  const hooks = path.join(dir, '.git', 'hooks');
  fs.mkdirSync(hooks, { recursive: true });
  fs.writeFileSync(path.join(hooks, 'pre-commit'), '#!/bin/sh\necho SECRET-BODY\n', { mode: 0o755 });
  fs.writeFileSync(path.join(hooks, 'commit-msg'), '#!/bin/sh\n', { mode: 0o644 });
  fs.writeFileSync(path.join(hooks, 'pre-push.sample'), '#!/bin/sh\n');
  fs.writeFileSync(path.join(hooks, 'evil-name'), 'x');
  fs.mkdirSync(path.join(hooks, 'post-commit'));
  const r = await handlers['git:hooks']({}, dir);
  ok(r.success && r.hooks.map((h) => h.name).join() === 'commit-msg,pre-commit', 'yalnız bilinen, gerçek kanca dosyaları listelenir (.sample, bilinmeyen ad ve klasör atlanır)');
  ok(!JSON.stringify(r).includes('SECRET-BODY') && !JSON.stringify(r).includes(dir.replace(/\\/g, '\\\\')) && r.hooks.every((h) => Object.keys(h).sort().join() === 'executable,name,size'), 'içerik ve yol dönmez; yalnız ad/boyut/çalıştırılabilir');
  if (process.platform !== 'win32') ok(r.hooks.find((h) => h.name === 'commit-msg').executable === false && r.hooks.find((h) => h.name === 'pre-commit').executable === true, 'çalıştırılabilir bit doğru okunur');
  execFileSync('git', ['config', 'core.hooksPath', '.myhooks'], { cwd: dir, windowsHide: true });
  fs.mkdirSync(path.join(dir, '.myhooks'));
  fs.writeFileSync(path.join(dir, '.myhooks', 'pre-push'), 'x');
  ok((await handlers['git:hooks']({}, dir)).hooks.map((h) => h.name).join() === 'pre-push', 'core.hooksPath özel dizini izlenir');
  const none = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-nohooks-'));
  ok(((await handlers['git:hooks']({}, none)).hooks || []).length === 0, 'depo olmayan klasörde boş liste');
  fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(none, { recursive: true, force: true });
})();
