// src/services/brainNotes.ts: proje beyni gezgininin saf yardımcıları (vite ssr ile gerçek .ts).
const path = require('path');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const B = await vite.ssrLoadModule('/src/services/brainNotes.ts');
    const idx = B.buildIndex([
      { dir: '', files: [{ name: 'BRAIN.md', path: '/w/docs/brain/BRAIN.md' }, { name: 'x.png', path: '/w/x.png' }] },
      { dir: 'actions', files: [{ name: 'audit.md', path: '/w/docs/brain/actions/audit.md' }, { name: 'preview.md', path: '/w/docs/brain/actions/preview.md' }] },
      { dir: 'details', files: [{ name: 'Preview.MD', path: '/w/docs/brain/details/Preview.MD' }] },
    ]);
    ok(idx.length === 4 && idx.every((n) => !/\.md$/i.test(n.name)) && idx[0].rel === 'actions/audit', 'buildIndex: yalnız .md, uzantısız, sıralı');
    ok(B.stripFrontmatter('---\naction: x\n---\n# Başlık\n') === '# Başlık\n' && B.stripFrontmatter('# düz\n---\nx') === '# düz\n---\nx' && B.stripFrontmatter('---\nkapanmaz\n# a') === '---\nkapanmaz\n# a', 'stripFrontmatter: ön yazı atılır, yoksa/kapanmıyorsa dokunmaz');
    const L = B.parseWikilinks('Bak [[BRAIN]], [[actions/audit|denetim]], [[STATE#IPC]], ![[gomulu]] ve yine [[brain]].');
    ok(L.length === 3 && L[1].target === 'actions/audit' && L[1].label === 'denetim' && L[2].target === 'STATE' && !L.some((x) => x.target === 'gomulu'), 'parseWikilinks: etiket, başlık kırpma, gömme hariç, tekrarsız');
    ok(B.wikiToText('a [[x|Y]] b [[z#h]] ![[g]] c') === 'a Y b z  c', 'wikiToText: etiket/ad görünür, gömme kalkar');
    ok(B.resolveTarget('BRAIN', idx)?.rel === 'BRAIN' && B.resolveTarget('preview', idx)?.rel === 'actions/preview', 'resolveTarget: ada göre, büyük/küçük harf yok sayılır');
    ok(B.resolveTarget('details/preview', idx)?.path.endsWith('Preview.MD') && B.resolveTarget('docs/brain/actions/audit', idx)?.name === 'audit' && B.resolveTarget('brain/actions/audit.md', idx)?.name === 'audit', 'resolveTarget: yol nitelikli ve docs/brain öneki');
    ok(B.resolveTarget('yok', idx) === null && B.resolveTarget('', idx) === null && B.resolveTarget('../../etc/passwd', idx) === null && B.resolveTarget('actions/../x', idx) === null, 'resolveTarget: bulunamayan ve yol kaçışı denemeleri null (dizinde olmayan yol açılmaz)');
    ok(B.filterNotes(idx, '').length === 4 && B.filterNotes(idx, 'PREV act').length === 1 && B.filterNotes(idx, 'zzz').length === 0, 'filterNotes: kelimelerin hepsi, büyük/küçük harf yok sayılır');
  } finally { await vite.close(); }
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
