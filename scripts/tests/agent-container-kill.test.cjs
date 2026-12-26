// G75: zaman aşımında kapsayıcı içindeki süreç öldürülür. Docker yoksa gerçek kısım atlanır. Çalıştırma: node scripts/tests/agent-container-kill.test.cjs
const { execFileSync, execFile } = require('child_process');
const path = require('path');
const { execArgs, killArgs, EXEC_ID_RE } = require(path.join(__dirname, '..', '..', 'electron/ai/agent-container.cjs'));
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
ok(killArgs('n', 'abc') === null && killArgs('n', 'x; rm -rf /') === null && killArgs('n', '0123456789abcdef') !== null, 'killArgs yalnız 16 hex kimliği kabul eder (enjeksiyon yok)');
ok(execArgs('n', 'ls', null, '0123456789abcdef').includes('NOVA_EXEC_ID=0123456789abcdef') && !execArgs('n', 'ls', null, 'bad').some((a) => /NOVA_EXEC_ID/.test(a)), 'execArgs kimliği yalnız geçerliyse ekler');
ok(EXEC_ID_RE.test('0123456789abcdef'), 'kimlik biçimi');
let docker = true; try { execFileSync('docker', ['image', 'inspect', 'alpine:3'], { stdio: 'ignore', timeout: 20000 }); } catch { docker = false; }
const finish = () => { console.log(fails ? `\n${fails} test başarısız` : '\nagent-container-kill testleri geçti'); };
if (!docker) { console.log('atlandı  docker/alpine:3 yok'); finish(); return; }
const name = 'novacode-agent-killtest';
const dk = (a, o = {}) => execFileSync('docker', a, { encoding: 'utf8', timeout: 30000, ...o });
try { dk(['rm', '-f', name], { stdio: 'ignore' }); } catch { /* yok */ }
dk(['run', '-d', '--rm', '--name', name, '--pull=never', '--tmpfs', '/workspace', 'alpine:3', 'sleep', 'infinity']);
const id = require('crypto').randomBytes(8).toString('hex');
const child = execFile('docker', execArgs(name, 'sleep 300', null, id), { timeout: 3000 }, () => {
  const count = () => dk(['exec', name, 'sh', '-c', `grep -la NOVA_EXEC_ID=${id} /proc/[0-9]*/environ 2>/dev/null | grep -v "^/proc/self" | wc -l`]).trim();
  const before = Number(count());
  execFile('docker', killArgs(name, id), { timeout: 15000 }, () => {
    setTimeout(() => {
      const after = Number(count());
      // sayım kendi grep sürecini de görebilir (environ'unda kimlik yok → sayılmaz); sleep'in gitmesi yeterli
      const sleeping = dk(['exec', name, 'sh', '-c', 'ps | grep "sleep 300" | grep -v grep | wc -l']).trim();
      ok(before >= 1 && sleeping === '0', `zaman aşımından sonra kapsayıcı içi süreç öldürüldü (önce ${before}, sonra ${after}, sleep ${sleeping})`);
      try { dk(['rm', '-f', name], { stdio: 'ignore' }); } catch { /* */ }
      finish();
    }, 500);
  });
});
void child;
