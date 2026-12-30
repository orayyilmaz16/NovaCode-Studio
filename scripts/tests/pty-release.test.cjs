// electron/terminal/pty.cjs releaseConout: Windows'ta çıkan PTY oturumunun conout worker'ı bırakılır (oturum başına ≈ 11 MB sızıntı, 30.12.2026).
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'electron', 'terminal', 'pty.cjs'), 'utf8');
const { releaseConout } = require('../../electron/terminal/pty.cjs');

ok(typeof releaseConout === 'function', 'releaseConout dışa aktarılır');
let disposed = 0;
const fake = { _agent: { _conoutSocketWorker: { dispose: () => { disposed++; } } } };
if (process.platform === 'win32') {
  ok(releaseConout(fake) === true && disposed === 1, 'win32: conout worker dispose edilir');
  ok(releaseConout({ _agent: { _conoutSocketWorker: { dispose() { throw new Error('x'); } } } }) === false, 'dispose hata verirse sessizce false döner (uygulama bozulmaz)');
} else {
  ok(releaseConout(fake) === false && disposed === 0, 'win32 dışında hiçbir şey yapmaz');
}
ok(releaseConout(null) === false && releaseConout({}) === false && releaseConout({ _agent: {} }) === false, 'eksik/bozuk nesnede atmaz, false döner');
// Yapısal: çıkış işleyicisi oturumu silip worker'ı bırakır; kill() hâlâ ölmüş sürece p.kill() çağırmaz (AttachConsole çökmesi)
ok(/sessions\.delete\(r\.id\);\s*releaseConout\(p\);/.test(SRC), 'onExit işleyicisi oturumu siler ve releaseConout(p) çağırır');
ok(/process\.platform === 'win32' && pid\) \{[^}]*return; \}\s*try \{ s\.p\.kill\(\)/.test(SRC), 'Windows taskkill yolu p.kill()\'den önce döner (ölmüş sürece AttachConsole çökmesi yok)');
