// Geliştirme kapsayıcısı + ajan (G75): plan/doğrulama, sahte Docker ile yaşam döngüsü, run_command yönlendirmesi, IPC kapıları; Docker + alpine:3 yerelde varsa GERÇEK uçtan uca. Çalıştırma: node scripts/tests/agent-container.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const { createContainerManager, execArgs } = require(path.join(root, 'electron/ai/agent-container.cjs'));
(async () => {
  const calls = [];
  let running = 'true'; let dockerOk = true;
  const run = async (args) => { calls.push(args); const c = args[0];
    if (c === 'version') return { ok: dockerOk, stdout: '29', stderr: '' };
    if (c === 'inspect') return { ok: true, stdout: running, stderr: '' };
    if (c === 'image') return { ok: args[2] === 'novacode-dev-0123abcd', stdout: '', stderr: '' };
    return { ok: true, stdout: '', stderr: '' }; };
  const m = createContainerManager({ run });
  const R = path.join(os.tmpdir(), 'proje');
  ok(m.plan(R, { image: 'node:22' }) && m.plan(R, { image: 'node:22' }).args.includes('no-new-privileges'), 'plan: ayrıcalıksız (no-new-privileges)');
  const pl = m.plan(R, { image: 'node:22', network: false });
  ok(pl.args.join(' ').includes('--network none') && pl.cmd.startsWith('docker run -d --rm'), 'ağ kapalı seçeneği --network none ekler; tam komut gösterilir');
  const flat = pl.args.join(' ');
  ok(!/--privileged|docker\.sock|--net=host|--cap-add|--network host/.test(flat) && (flat.match(/-v /g) || []).length === 1, 'ayrıcalık/soket/host ağı yok, tek bağlama');
  ok(!m.plan(R, { image: 'Bad Image;rm' }) && !m.plan(R, { image: 'a'.repeat(400) }) && !m.plan(R, { image: '$(x)' }), 'kötü imaj adı reddedilir');
  ok(!m.plan('C:\\a"b', { image: 'node:22' }) && !m.plan('/a`b', { image: 'node:22' }) && !m.plan('/a$b', { image: 'node:22' }) && !m.plan('', { image: 'node:22' }), 'güvensiz klasör yolu reddedilir');
  ok(!m.plan(R, { image: 'node:22', local: true }) && m.plan(R, { image: 'novacode-dev-0123abcd', local: true }).args.includes('--pull=never'), 'yerel imaj yalnız novacode-dev-<hex>, --pull=never');
  ok(await m.forRoot(R) === null, 'başlamadan kapsayıcı yok');
  dockerOk = false; ok((await m.start(R, { image: 'node:22' })).error === 'no-docker', 'Docker yoksa anlamlı hata'); dockerOk = true;
  ok((await m.start(R, { image: 'novacode-dev-zz', local: true })).error === 'invalid' && (await m.start(R, { image: 'novacode-dev-ffffffff', local: true })).error === 'image-missing', 'geçersiz yerel ad reddedilir; imaj yoksa image-missing');
  const st = await m.start(R, { image: 'node:22', network: false });
  ok(st.ok && m.status().running && m.status().network === false, 'başlatma: durum çalışıyor, ağ kapalı');
  const f = await m.forRoot(R); ok(f && /^novacode-agent-[0-9a-f]{8}$/.test(f.name), 'aynı klasör için kapsayıcı döner');
  ok(await m.forRoot(path.join(os.tmpdir(), 'baska')) === null, 'başka klasör (ör. ajan worktree\'si) kapsayıcıyı kullanmaz');
  running = 'false'; ok(await m.forRoot(R) === null && !m.status().running, 'kapsayıcı kendiliğinden kapanmışsa kullanılmaz'); running = 'true';
  await m.start(R, { image: 'node:22' }); await m.stop(); ok(calls.some((c) => c[0] === 'rm' && c[1] === '-f') && !m.status().running, 'durdurma kapsayıcıyı siler');
  const ea = execArgs('novacode-agent-abcd1234', 'echo "a b"; ls');
  ok(ea[0] === 'exec' && ea.slice(-3).join('|') === 'sh|-c|echo "a b"; ls' && ea.includes('/workspace'), 'exec argümanları kabuksuz: komut tek argüman olarak sh -c\'ye gider');
  const tools = fs.readFileSync(path.join(root, 'electron/ai/ai-tools.cjs'), 'utf8');
  ok(/ctx\.container && \/\^\[a-zA-Z0-9_\.-\]\{1,64\}\$\/\.test/.test(tools) && /execFile\('docker'/.test(tools) && /'\[kapsayıcı\] '/.test(tools), 'run_command: kapsayıcı varsa docker exec (ad doğrulamalı), onay özeti [kapsayıcı] der');
  const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
  ok(/'ai:ctrStart'[\s\S]{0,900}isTrustedFolder\(root\)[\s\S]{0,600}o\.confirmed !== true/.test(ai) && /agent && containers && !wtEntry/.test(ai) && /will-quit/.test(ai), 'IPC: güvenilir klasör + onay şart; worktree\'de kullanılmaz; çıkışta kapsayıcı silinir');
  ok(!/getRoot\(\)[^\n]*o\.(root|path)|o\.root|o\.path/.test(ai.slice(ai.indexOf("'ai:ctrStart'"), ai.indexOf("'ai:ctrStop'"))), 'yol renderer\'dan alınmaz (açık klasör)');
  // GERÇEK Docker (varsa)
  let real = false;
  try { execFileSync('docker', ['image', 'inspect', 'alpine:3'], { stdio: 'ignore', timeout: 15000 }); real = true; } catch { /* yok */ }
  if (real) {
    const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ctr-')));
    const mm = createContainerManager();
    try {
      const s = await mm.start(dir, { image: 'alpine:3', network: false });
      ok(s.ok, 'GERÇEK: kapsayıcı başladı', JSON.stringify(s));
      const info = await mm.forRoot(dir);
      const out = execFileSync('docker', execArgs(info.name, 'echo merhaba > m.txt; cat /proc/self/status | grep NoNewPrivs; ls /var/run/docker.sock 2>&1 | head -1; wc -c < /etc/hostname; ip -o link 2>/dev/null | wc -l'), { encoding: 'utf8', timeout: 30000 });
      ok(fs.readFileSync(path.join(dir, 'm.txt'), 'utf8').trim() === 'merhaba', 'GERÇEK: komut kapsayıcıda koştu, bağlı klasöre yazıldı');
      ok(/NoNewPrivs:\s*1/.test(out) && /No such file/.test(out), 'GERÇEK: no-new-privileges açık, Docker soketi yok', out);
    } finally { await mm.stop(); fs.rmSync(dir, { recursive: true, force: true }); }
  } else console.log('atlandı  gerçek Docker (alpine:3 yerelde yok)');
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-container testleri geçti');
})();
