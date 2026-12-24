// Proje yönerge dosyası (NOVA.md > .nova/instructions.md > AGENTS.md): seçim önceliği, sembolik bağ reddi, kırpma, arayüz özeti (içerik dönmez).
// Çalışma: node scripts/tests/project-instructions.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const P = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-instr-'));
const w = (rel, text) => { const f = path.join(tmp, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
try {
  ok(P.loadProjectInstructions(tmp) === '' && P.describeProjectInstructions(tmp) === null, 'dosya yoksa boş / null');
  ok(P.loadProjectInstructions('') === '' && P.describeProjectInstructions(null) === null, 'kök yoksa boş / null');
  w('AGENTS.md', 'agents-icerik');
  ok(P.describeProjectInstructions(tmp).file === 'AGENTS.md' && P.loadProjectInstructions(tmp).includes('agents-icerik') && P.loadProjectInstructions(tmp).includes('(AGENTS.md)'), 'yalnız AGENTS.md varsa o kullanılır');
  w('.nova/instructions.md', 'nova-dir-icerik');
  ok(P.describeProjectInstructions(tmp).file === '.nova/instructions.md' && !P.loadProjectInstructions(tmp).includes('agents-icerik'), '.nova/instructions.md, AGENTS.md\'den önce gelir');
  w('NOVA.md', 'x'.repeat(9000));
  const d = P.describeProjectInstructions(tmp);
  ok(d.file === 'NOVA.md' && d.chars === 8000 && d.truncated === true && d.max === 8000, 'NOVA.md en önde; 8000 karakterde kırpılır ve kesildiği bildirilir', JSON.stringify(d));
  ok(P.loadProjectInstructions(tmp).length < 8100 && Object.keys(d).sort().join() === 'chars,file,max,truncated' && !JSON.stringify(d).includes('xxxx'), 'sağlayıcı metni sınırlı; arayüz özeti içerik taşımaz');
  fs.rmSync(path.join(tmp, 'NOVA.md'));
  // sembolik bağ: kök dışı dosyayı yönerge diye sızdırmasın
  const outside = path.join(tmp, '..', 'nova-instr-outside-' + process.pid + '.md'); fs.writeFileSync(outside, 'dis-dosya-icerigi');
  let linked = true;
  try { fs.symlinkSync(outside, path.join(tmp, 'NOVA.md'), 'file'); } catch { linked = false; }
  if (linked) {
    ok(P.describeProjectInstructions(tmp).file === '.nova/instructions.md' && !P.loadProjectInstructions(tmp).includes('dis-dosya-icerigi'), 'NOVA.md sembolik bağsa yok sayılır (kök dışı dosya sızmaz)');
  } else console.log('atla  sembolik bağ oluşturulamadı (yetki yok)');
  try { fs.rmSync(outside, { force: true }); } catch {}
  const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
  ok(/ipcMain\.handle\('ai:projectInstructions'/.test(ai) && /describeProjectInstructions\(r\)/.test(ai), 'IPC kanalı kayıtlı');
  ok(/projectInstructions: \(\) => ipcRenderer\.invoke\('ai:projectInstructions'\)/.test(fs.readFileSync(path.join(root, 'electron-preload.cjs'), 'utf8')), 'preload köprüsü var');
  const ui = fs.readFileSync(path.join(root, 'src/components/AIAssistant.tsx'), 'utf8');
  ok(/data-ai-project-instr/.test(ui) && /aiProjInstrTip/.test(ui), 'arayüz: dosya adı ve uyarı ipucu görünür');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(fails ? `\n${fails} test başarısız` : '\nproject-instructions testleri geçti');
