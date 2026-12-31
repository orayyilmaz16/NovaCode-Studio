// Çalışma klasörü güveni kapsamı (PROJE-YOL-HARITASI C4): proje kodu çalıştıran her modül güven denetimi yapar ve bir test güveni sınar.
// Yeni proje kodu çalıştıran modül eklenirse GATED listesine eklenmeli (aksiyon notu: security-kvkk).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const tests = fs.readdirSync(path.join(root, 'scripts', 'tests')).filter((f) => f.endsWith('.cjs') && f !== 'trust-coverage.test.cjs').map((f) => [f, read('scripts/tests/' + f)]);
// modül -> güveni sınayan test dosyasında geçmesi gereken anahtar
const GATED = {
  'electron/dev/debug.cjs': 'dbg:start',
  'electron/dev/lsp.cjs': 'lsp:start',
  'electron/dev/testrun.cjs': 'testrun',
  'electron/dev/notebook-kernel.cjs': 'notebook',
  'electron/mcp/mcp.cjs': 'mcp',
  'electron/ai/ai-tools.cjs': 'run_command',
  'electron/git/git.cjs': 'trust'
};
for (const [file, key] of Object.entries(GATED)) {
  ok(/isTrusted\(|trust\.gate|gateGit|restricted|ctx\.trusted/.test(read(file)), `${file}: güven denetimi çağrılıyor`);
  const covering = tests.filter(([, t]) => t.includes(key) && /trust|güven/i.test(t));
  ok(covering.length > 0, `${file}: güveni sınayan test var (${covering.map(([f]) => f).slice(0, 2).join(', ')})`);
}
process.exit(fails ? 1 : 0);
