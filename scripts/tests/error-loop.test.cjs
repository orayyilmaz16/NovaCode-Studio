// Hata döngüsü bekçisi (scripts/error-loop.mjs): başarısızlık tespiti, kararlı imza, pencere/sayaç, KVKK (komut diske yazılmaz), hook bağı.
// Çalıştırma: node scripts/tests/error-loop.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const SCRIPT = path.join(ROOT, 'scripts', 'error-loop.mjs');

(async () => {
  const L = await import(pathToFileURL(SCRIPT).href);
  const fail = (cmd, err, extra = {}) => ({ tool_name: 'Bash', tool_input: { command: cmd }, tool_response: { stdout: '', stderr: err, exit_code: 1, ...extra } });
  ok(L.failureOf(fail('x', 'Error: boom'))?.line === 'Error: boom', 'çıkış kodu ≠ 0 başarısızlık sayılır');
  ok(L.failureOf({ tool_response: { stdout: 'HATA: kasa: bağlantı', exit_code: 0 } })?.line.startsWith('HATA'), 'çıkış 0 olsa da HATA satırı yakalanır');
  ok(L.failureOf({ tool_response: { stdout: 'her şey yolunda', exit_code: 0 } }) === null, 'başarılı komut sayılmaz');
  ok(L.failureOf(fail('x', 'Error: z', { interrupted: true })) === null, 'kullanıcının kestiği komut sayılmaz');
  ok(L.failureOf({ tool_response: 'npm ERR! code ELIFECYCLE' })?.line.startsWith('npm ERR'), 'düz metin yanıt da çözülür');
  const a = L.signature('npm test --foo 12', 'Error: Cannot find module C:\\a\\b.js:10');
  const b = L.signature('npm test --foo 99', 'error: cannot find module D:\\x\\y.js:77');
  ok(a === b, 'sayı, yol ve büyük/küçük harf imzayı değiştirmez');
  ok(a !== L.signature('npm run build', 'Error: Cannot find module C:\\a\\b.js:10'), 'farklı komut farklı imza');
  const st = {}; const t0 = 1_000_000;
  ok(L.bump(st, 's', t0) === 1 && L.bump(st, 's', t0 + 1000) === 2, 'pencere içinde sayaç artar');
  ok(L.bump(st, 's', t0 + L.WINDOW_MS + 5000) === 1, 'pencere dışında sayaç sıfırlanır');
  ok(L.noteFor(1) === '' && /ikinci kez/.test(L.noteFor(2)) && /DUR/.test(L.noteFor(3)), 'not ikinci tekrarda uyarır, üçüncüde durdurur');

  // uçtan uca: stdin → stdout, önbellek dosyası komutu içermez
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-el-'));
  const run = (input, env = {}) => spawnSync(process.execPath, [SCRIPT], { cwd: ROOT, encoding: 'utf8', input: JSON.stringify(input), env: { ...process.env, NOVA_CACHE_DIR: dir, ...env } }).stdout;
  const secret = 'gizli-anahtar-123';
  const inp = fail(`curl -H "x: ${secret}" http://127.0.0.1/z`, 'Error: ECONNREFUSED 127.0.0.1');
  ok(run(inp) === '', 'ilk hatada çıktı yok');
  ok(/ikinci kez/.test(JSON.parse(run(inp)).hookSpecificOutput.additionalContext), 'ikinci hatada bağlama uyarı eklenir');
  ok(!fs.readFileSync(path.join(dir, 'error-loop.json'), 'utf8').includes(secret), 'komut/gizli bilgi diske yazılmaz (yalnız karma ve sayaç)');
  ok(run(inp, { NOVA_ERRORLOOP: 'off' }) === '', 'NOVA_ERRORLOOP=off ile kapanır');
  ok(run({ tool_name: 'Edit', tool_response: { exit_code: 1 } }) === '', 'Bash dışı araçlar yok sayılır');
  fs.rmSync(dir, { recursive: true, force: true });

  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude/settings.json'), 'utf8'));
  ok(cfg.hooks.PostToolUse.some((h) => h.matcher === 'Bash' && h.hooks.some((x) => /error-loop\.mjs/.test(x.command))), 'PostToolUse(Bash) hook\'u kayıtlı');
  ok(/^\.nova-cache\/$/m.test(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8')), 'önbellek klasörü .gitignore\'da');
  console.log(fails ? `\n${fails} hata` : '\nerror-loop testleri geçti');
})();
