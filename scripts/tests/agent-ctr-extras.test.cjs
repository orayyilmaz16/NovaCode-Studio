// G4 "sırada" durumu, G75 yol eşlemesi, G14 katı ağ yok. Çalıştırma: node scripts/tests/agent-ctr-extras.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const tools = require(path.join(root, 'electron/ai/ai-tools.cjs'));
const { mapCmd, mapOut } = require(path.join(root, 'electron/ai/agent-container.cjs'));
const { createBoard } = require(path.join(root, 'electron/ai/run-board.cjs'));
(async () => {
  // --- G4 ---
  const b = createBoard(); b.start('a', { label: 'A', root: '/p' }); b.start('b', { label: 'B', root: '/p' });
  ok(b.setStatus('b', 'queued') && b.snapshot().find((r) => r.runId === 'b').status === 'queued', 'pano "queued" durumunu kabul eder');
  ok(b.setStatus('b', 'running') && b.snapshot().find((r) => r.runId === 'b').status === 'running', 'sıradan çalışmaya döner');
  b.setStatus('b', 'done'); ok(b.setStatus('b', 'queued') === false, 'biten kayıt geri sıraya alınmaz');
  const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
  ok(/setStatus\(runId, 'queued'\)[\s\S]{0,400}setStatus\(runId, 'running'\)/.test(ai), 'ajan döngüsü beklerken queued, sonra running işaretler');
  const ui = fs.readFileSync(path.join(root, 'src/components/AgentBoardPane.tsx'), 'utf8') + fs.readFileSync(path.join(root, 'src/types.ts'), 'utf8');
  ok(/queued: \{ key: 'abQueued'/.test(ui) && /'running' \| 'queued'/.test(ui), 'arayüz ve tipler queued bilir');
  // --- G75 ---
  const R = process.platform === 'win32' ? 'C:\\Users\\x\\proje' : '/home/x/proje';
  const fwd = R.replace(/\\/g, '/');
  const m = mapCmd(`ls ${R}\\src && cat ${fwd}/a.txt && echo ${fwd}2`, R);
  ok(/^ls \/workspace\/src && cat \/workspace\/a\.txt && echo /.test(m) && m.endsWith(fwd + '2'), 'komuttaki ana makine kök yolu /workspace olur (önek benzeri yol değişmez)', m);
  ok(mapCmd('ls', '') === 'ls' && mapCmd('ls /x', 'ab') === 'ls /x', 'boş/çok kısa kökte komut aynen kalır');
  ok(mapOut('hata /workspace/src/a.js:3 ve /workspace') === 'hata src/a.js:3 ve .' && mapOut('/workspacefoo /workspace/') === '/workspacefoo /workspace/', 'çıktıdaki /workspace yolları köke göreli olur');
  // --- G14 katı ---
  const dir = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-strict-')));
  let asked = 0;
  const mk = (extra) => ({ root: dir, allowCommands: true, changed: new Set(), trusted: true, approve: async () => { asked++; return true; }, ...extra });
  let out = await tools.runTool('run_command', { command: 'node -e "console.log(42)"' }, mk({ noNetStrict: true }));
  ok(/Katı ağ yok/.test(out) && asked === 0, 'katı kip: ağsız kapsayıcı yoksa komut çalışmaz, onay bile sorulmaz');
  out = await tools.runTool('run_command', { command: 'node -e "console.log(42)"' }, mk({ noNetStrict: true, container: { name: 'x', network: true } }));
  ok(/Katı ağ yok/.test(out), 'katı kip: ağlı kapsayıcı da yetmez');
  out = await tools.runTool('run_command', { command: 'node -e "console.log(42)"' }, mk({ noNetStrict: false }));
  ok(/42/.test(out) && asked === 1, 'katı kip kapalıyken eskisi gibi çalışır');
  const src = fs.readFileSync(path.join(root, 'electron/ai/ai-tools.cjs'), 'utf8');
  ok(/container\.network === false \? '\[ağ yok: kapsayıcı --network none, tam yalıtım\] '/.test(src), 'ağsız kapsayıcıda onay özeti "tam yalıtım" der (yalnız orada)');
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-ctr-extras testleri geçti');
})();
