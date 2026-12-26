'use strict';
// Geliştirme kapsayıcısı + ajan (G75): ajanın run_command çağrıları, çalışma klasörünün bağlandığı yerel bir Docker kapsayıcısında (docker exec) çalışır.
// Dosya araçları (okuma/yazma) bağlı klasör üzerinden ana makinede kalır; yalnız KOMUTLAR kapsayıcıda koşar. Docker çağrıları kabuksuz (execFile, argüman dizisi).
// Kapsayıcı: --rm --security-opt no-new-privileges, YALNIZ çalışma klasörü /workspace olarak bağlı; ayrıcalık/Docker soketi/host ağı yok; isteğe bağlı --network none (G14).
// Ayrıntı: docs/brain/actions/devcontainer.md
const crypto = require('crypto');
const path = require('path');
const { execFile, execFileSync } = require('child_process');

const IMAGE_RE = /^[a-z0-9][a-z0-9._/-]{0,127}(:[A-Za-z0-9._-]{1,128})?(@sha256:[a-f0-9]{64})?$/;
const LOCAL_RE = /^novacode-dev-[0-9a-f]{8}$/;
const UNSAFE_PATH = /["`$%!\u0000-\u001f]/;
const same = (a, b) => (process.platform === 'win32' ? String(a).toLowerCase() === String(b).toLowerCase() : a === b);

/** docker exec argümanları (kabuksuz): komut kapsayıcıdaki sh -c'ye tek argüman olarak gider. */
const EXEC_ID_RE = /^[a-f0-9]{16}$/;
const execArgs = (name, cmd, env, execId) => ['exec', '-w', '/workspace', '-e', 'NOVA_AI_AGENT=1', ...(EXEC_ID_RE.test(String(execId)) ? ['-e', `NOVA_EXEC_ID=${execId}`] : []), ...Object.entries(env || {}).flatMap(([k, v]) => ['-e', `${k}=${v}`]), String(name), 'sh', '-c', String(cmd)];

function createContainerManager({ run = (args, opts) => new Promise((res) => execFile('docker', args, { timeout: 120000, windowsHide: true, maxBuffer: 1024 * 1024, ...opts }, (e, stdout, stderr) => res({ ok: !e, stdout: String(stdout || '').trim(), stderr: String(stderr || '').trim() }))) } = {}) {
  let active = null; // { name, root, image, network }
  const nameFor = (root) => 'novacode-agent-' + crypto.createHash('sha1').update(String(root).toLowerCase()).digest('hex').slice(0, 8);

  /** Başlatma planı: docker run argümanları ve kullanıcıya gösterilecek TAM komut. Geçersiz girdide null. */
  function plan(root, { image, local = false, network = true } = {}) {
    if (!root || typeof root !== 'string' || root.length > 400 || UNSAFE_PATH.test(root)) return null;
    if (typeof image !== 'string' || image.length > 300 || !(local ? LOCAL_RE.test(image) : IMAGE_RE.test(image))) return null;
    const name = nameFor(root);
    const args = ['run', '-d', '--rm', '--name', name, ...(local ? ['--pull=never'] : []), '--security-opt', 'no-new-privileges', ...(network ? [] : ['--network', 'none']), '-v', `${root}:/workspace`, '-w', '/workspace', image, 'sleep', 'infinity'];
    return { name, args, cmd: 'docker ' + args.map((a) => (/\s/.test(a) ? `"${a}"` : a)).join(' ') };
  }

  async function dockerAvailable() { return (await run(['version', '--format', '{{.Server.Version}}'], { timeout: 8000 })).ok; }

  async function start(root, opts) {
    const p = plan(root, opts);
    if (!p) return { ok: false, error: 'invalid' };
    if (!(await dockerAvailable())) return { ok: false, error: 'no-docker' };
    if (opts.local && !(await run(['image', 'inspect', opts.image], { timeout: 10000 })).ok) return { ok: false, error: 'image-missing' };
    await run(['rm', '-f', p.name], { timeout: 20000 }); // eski artık kapsayıcı
    const r = await run(p.args);
    if (!r.ok) return { ok: false, error: 'run-failed' };
    active = { name: p.name, root, image: opts.image, network: opts.network !== false };
    return { ok: true, name: p.name };
  }

  async function stop() {
    if (!active) return { ok: true };
    const n = active.name; active = null;
    await run(['rm', '-f', n], { timeout: 30000 });
    return { ok: true };
  }
  function stopSync() { if (!active) return; const n = active.name; active = null; try { execFileSync('docker', ['rm', '-f', n], { timeout: 15000, windowsHide: true, stdio: 'ignore' }); } catch { /* docker yok */ } }

  /** Çalışma klasörü kapsayıcıya bağlıysa (ve çalışıyorsa) { name, network }; yoksa null. Çalıştırma kökü bağlı klasörle aynı olmalı (worktree'de kullanılmaz). */
  async function forRoot(root) {
    if (!active || !same(active.root, root)) return null;
    const r = await run(['inspect', '-f', '{{.State.Running}}', active.name], { timeout: 8000 });
    if (!r.ok || r.stdout !== 'true') { active = null; return null; }
    return { name: active.name, network: active.network };
  }
  const status = () => (active ? { running: true, image: active.image, network: active.network, root: path.basename(active.root) } : { running: false });
  return { plan, start, stop, stopSync, forRoot, status, dockerAvailable };
}

// Zaman aşımında kapsayıcı içi süreçleri öldürür: `docker exec` istemcisi ölünce içerideki süreç kalır; NOVA_EXEC_ID taşıyan süreçler /proc üzerinden bulunur (kimlik 16 hex, kabuk enjeksiyonu yok).
const killArgs = (name, execId) => (EXEC_ID_RE.test(String(execId)) ? ['exec', String(name), 'sh', '-c', `for p in /proc/[0-9]*; do if grep -qa NOVA_EXEC_ID=${execId} $p/environ 2>/dev/null; then kill -9 "\${p#/proc/}" 2>/dev/null; fi; done`] : null);

// Yol eşlemesi (G75): komuttaki ana makine kök yolu /workspace'e çevrilir; çıktıdaki /workspace/… köke göreli yola döner (dosya araçları göreli yolu kabul eder).
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function mapCmd(cmd, root) {
  let out = String(cmd);
  const r = String(root || '');
  if (!r || r.length < 3) return out;
  for (const v of new Set([r, r.replace(/\\/g, '/')])) out = out.replace(new RegExp(escRe(v) + '(?=[\\\\/\\s"\']|$)', process.platform === 'win32' ? 'gi' : 'g'), '/workspace');
  return out.replace(/\/workspace[\\]/g, '/workspace/');
}
const mapOut = (text) => String(text).replace(/\/workspace\/(?=[^\s:'"])/g, '').replace(/\/workspace(?![\w/.-])/g, '.');

module.exports = { mapCmd, mapOut, createContainerManager, execArgs, killArgs, EXEC_ID_RE, IMAGE_RE, LOCAL_RE };
