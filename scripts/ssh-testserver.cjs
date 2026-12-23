'use strict';
// Yerel, tek kullanımlık OpenSSH test sunucusu (ssh-live.cjs ve e2e-live.cjs `E2E_ONLY=ssh` ortak kullanır).
// Docker açıksa linuxserver/openssh-server kapsayıcısı başlatır: YALNIZ 127.0.0.1'e bağlanır (rastgele port), parola ve ed25519 anahtarı her çalıştırmada
// geçici üretilir (koda/belgeye yazılmaz, ekrana basılmaz), iş bitince kapsayıcı ve anahtar klasörü silinir. Docker kapalıysa null döner (çağıran atlar).
// Kural: docs/brain/actions/remote-ssh.md. Dışarıya ağ erişimi yok (ilk çalıştırmada imaj iner; sonra yerel önbellekten).
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const sh = (args, opts = {}) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000, ...opts }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROOT = '/config/proj';

/** Docker çalışıyor mu? */
function dockerUp() { try { sh(['version', '--format', '{{.Server.Version}}']); return true; } catch { return false; } }

/**
 * Sunucuyu başlatır ve örnek proje ağacını kurar. Dönüş: { port, user, pass, keyFile, keyDir, root, dx(cmd), stop() } ya da Docker yoksa null.
 * Ağaç: a.txt, src/b.js, src/c.ts, docs/d.md (hepsinde "needle"), node_modules/x.js (yoksayılır), bin.dat (ikili), .env (gizli dosya), esc -> /etc (kaçış bağı).
 */
async function startSshServer(log = console.log) {
  if (!dockerUp()) return null;
  const keyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ssh-key-'));
  const name = 'nova-ssh-live-' + crypto.randomBytes(3).toString('hex');
  const pass = crypto.randomBytes(12).toString('hex');
  const keyFile = path.join(keyDir, 'k');
  let stopped = false;
  const stop = () => { if (stopped) return; stopped = true; try { sh(['rm', '-f', name]); } catch { /* yok */ } try { fs.rmSync(keyDir, { recursive: true, force: true }); } catch { /* yok */ } };
  try {
    execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'nova-live', '-f', keyFile]); // tek kullanımlık
    log('OpenSSH kapsayıcısı başlatılıyor (ilk seferde imaj iner)…');
    sh(['run', '-d', '--name', name, '-p', '127.0.0.1::2222', '-e', 'PUID=1000', '-e', 'PGID=1000', '-e', 'PASSWORD_ACCESS=true', '-e', 'USER_NAME=nova', '-e', 'USER_PASSWORD=' + pass, '-e', 'PUBLIC_KEY=' + fs.readFileSync(keyFile + '.pub', 'utf8').trim(), 'lscr.io/linuxserver/openssh-server:latest'], { timeout: 300000 });
    const port = Number(/:(\d+)\s*$/m.exec(sh(['port', name, '2222/tcp']))[1]);
    const dx = (cmd) => sh(['exec', name, 'sh', '-c', cmd]);
    for (let i = 0; i < 40; i++) { try { dx('test -d /config'); break; } catch { await sleep(1000); } }
    dx(`mkdir -p ${ROOT}/src ${ROOT}/docs ${ROOT}/node_modules && printf "merhaba needle\\nikinci satir\\n" > ${ROOT}/a.txt && printf "const needle = 1;\\n" > ${ROOT}/src/b.js && printf "let needle: number;\\n" > ${ROOT}/src/c.ts && printf "# needle notu\\n" > ${ROOT}/docs/d.md && printf "needle" > ${ROOT}/node_modules/x.js && printf "ab\\0needle" > ${ROOT}/bin.dat && printf "needle=gizli\\n" > ${ROOT}/.env && ln -s /etc ${ROOT}/esc && chown -R 1000:1000 ${ROOT}`);
    return { port, user: 'nova', pass, keyFile, keyDir, root: ROOT, dx, stop };
  } catch (e) { stop(); throw e; }
}

module.exports = { startSshServer, dockerUp, ROOT };
