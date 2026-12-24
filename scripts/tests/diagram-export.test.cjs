// Diyagram dışa aktarma (src/services/diagramExport.ts saf işlevleri) ve MermaidBlock bağı.
// Çalışma: node scripts/tests/diagram-export.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const D = await vite.ssrLoadModule('/src/services/diagramExport.ts');
    const s1 = D.svgSize('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320.5 180.2" width="100%"><g/></svg>');
    ok(s1.w === 321 && s1.h === 180, 'viewBox boyutu okunur (yuvarlanır)', JSON.stringify(s1));
    const s2 = D.svgSize('<svg width="400px" height="250"></svg>');
    ok(s2.w === 400 && s2.h === 250, 'viewBox yoksa width/height (px) okunur', JSON.stringify(s2));
    const s3 = D.svgSize('<svg></svg>');
    ok(s3.w === 800 && s3.h === 600, 'boyut yoksa 800x600');
    const s4 = D.svgSize('<svg viewBox="0 0 99999 10"></svg>');
    ok(s4.w === 8192 && s4.h === 64, 'boyut 64..8192 aralığına sıkıştırılır', JSON.stringify(s4));
    ok(D.svgSize('<svg viewBox="0 0 0 0"></svg>').w === 800, 'sıfır viewBox yok sayılır');
    ok(D.diagramFileBase('flowchart TD\n A-->B') === 'diagram-flowchart', 'dosya adı grafik türünden');
    ok(D.diagramFileBase('%% yorum\n\nsequenceDiagram\n A->>B: x') === 'diagram-sequencediagram', 'yorum ve boş satırlar atlanır');
    ok(D.diagramFileBase('') === 'diagram-diagram' && D.diagramFileBase('123 ../x') === 'diagram-diagram', 'boş/geçersiz kodda güvenli ad');
    ok(!/[\\/:*?"<>|]/.test(D.diagramFileBase('gantt\n title ../../etc')), 'dosya adında yol/özel karakter yok');
    const mb = fs.readFileSync(path.join(root, 'src/components/MermaidBlock.tsx'), 'utf8');
    ok(/downloadBlob\(new Blob\(\[state\.svg\]/.test(mb) && /svgToPng\(state\.svg\)/.test(mb) && /pvDiagramSaveSvg/.test(mb) && /pvDiagramSavePng/.test(mb), 'MermaidBlock: SVG ve PNG düğmeleri bağlı');
    ok(/aria-label=\{t\('pvDiagramSaveSvg'\)\}/.test(mb) && /group-focus-within\/mmd:flex/.test(mb), 'düğmeler klavyeyle de erişilir (odakta görünür, adı var)');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ndiagram-export testleri geçti');
})();
