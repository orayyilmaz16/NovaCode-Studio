// Proje beyni gezgini v2 (Dalga 8): tam metin arama (E1), geri bağlantılar (E2), son/sabit (E3), içindekiler (E9) saf yardımcıları + kaynak düzeyi güvenceler.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const B = await vite.ssrLoadModule('/src/services/brainNotes.ts');
    const idx = B.buildIndex([{ dir: '', files: [{ name: 'BRAIN.md', path: '/p/BRAIN.md' }, { name: 'MAP.md', path: '/p/MAP.md' }] }, { dir: 'actions', files: [{ name: 'ci-cd.md', path: '/p/actions/ci-cd.md' }, { name: 'testing.md', path: '/p/actions/testing.md' }] }]);
    const bodies = new Map([['/p/BRAIN.md', 'okuma sırası ve aksiyonlar'], ['/p/MAP.md', 'kasa haritası grafik'], ['/p/actions/ci-cd.md', 'github actions yayın hattı'], ['/p/actions/testing.md', 'tsc ve npm test']]);
    // E1
    ok(B.searchFullText(idx, bodies, 'yayın hattı').map((n) => n.name).join() === 'ci-cd', 'E1: gövdede geçen kelimelerin hepsi aranır');
    ok(B.searchFullText(idx, bodies, 'testing')[0].name === 'testing' && B.searchFullText(idx, bodies, 'test')[0].name === 'testing', 'E1: ad eşleşmesi gövde eşleşmesinden önce gelir');
    ok(B.searchFullText(idx, bodies, '').length === 4 && B.searchFullText(idx, new Map(), 'grafik').length === 0, 'E1: boş sorgu hepsi; gövde dizini yokken yalnız ad/yol sayılır');
    ok(B.BODY_INDEX_LIMIT === 256 * 1024, 'E1: not başına 256 KB sınırı');
    // E2
    const raw = new Map([['/p/BRAIN.md', 'bkz [[actions/ci-cd|CI]] ve [[testing]]'], ['/p/MAP.md', '[[BRAIN]] ![[ci-cd]]'], ['/p/actions/ci-cd.md', '[[testing]] [[ci-cd]]'], ['/p/actions/testing.md', '']]);
    ok(B.findBacklinks(idx.find((n) => n.name === 'testing'), idx, raw).map((n) => n.name).sort().join() === 'BRAIN,ci-cd', 'E2: bu notu anan notlar (kendisi hariç)');
    ok(B.findBacklinks(idx.find((n) => n.name === 'ci-cd'), idx, raw).map((n) => n.name).join() === 'BRAIN', 'E2: gömme ![[...]] ve kendine bağlantı sayılmaz');
    // E9
    const h = B.extractHeadings('# Başlık\n```\n# kod içi\n```\n## Alt [[a|Etiket]]\n### Üçüncü `x`\n#### Dördüncü');
    ok(h.length === 3 && h[1].text === 'Alt Etiket' && h[2].level === 3 && h[0].slug === 'başlık', 'E9: başlık anahatı (kod bloğu atlanır, 3 düzeye kadar)');
    // E3
    ok(B.pushRecent(['a', 'b'], 'b').join() === 'b,a' && B.pushRecent(['1', '2', '3'], '4', 3).join() === '4,1,2', 'E3: son açılanlar tekrarsız ve sınırlı');
    ok(B.togglePin(['a'], 'a').length === 0 && B.togglePin(['a'], 'b').join() === 'b,a', 'E3: sabitle/kaldır');
    ok(B.sanitizeStored('{bozuk', idx).length === 0 && B.sanitizeStored('{"a":1}', idx).length === 0 && B.sanitizeStored('["/p/MAP.md","/x/yok.md",5]', idx).join() === '/p/MAP.md', 'E3: bozuk/yabancı yerel veri güvenle ayıklanır (dizinde olmayan yol atılır)');
    // E5
    const araw = new Map([['/p/actions/ci-cd.md', '---\nwatches: [.github/workflows/, scripts/run-tests.mjs]\n---\n# x'], ['/p/actions/testing.md', '---\nwatches: [scripts/run-tests.mjs]\n---\n']]);
    ok(B.notesForFile('scripts/run-tests.mjs', idx, araw).map((n) => n.name).sort().join() === 'ci-cd,testing' && B.notesForFile('.github/workflows/ci.yml', idx, araw).map((n) => n.name).join() === 'ci-cd' && B.notesForFile('src/x.ts', idx, araw).length === 0, 'E5: dosyayı izleyen aksiyonlar (tam yol ve klasör öneki)');
    ok(B.relativeTo('C:\\Proje\\app', 'C:\\Proje\\app\\src\\a.ts') === 'src/a.ts' && B.relativeTo('C:\\Proje\\app', 'C:\\Baska\\a.ts') === null && B.relativeTo(null, 'x') === null, 'E5: yol çalışma klasörüne göre göreli; dışındaki null');
    // E7
    const w = B.windowRows(1000, 2800, 400, 28, 8);
    ok(w.start === 92 && w.end === 123 && B.windowRows(5, 0, 400, 28).end === 5 && B.windowRows(0, 0, 400, 28).end === 0 && B.windowRows(1000, 999999, 400, 28).end === 1000, 'E7: sanallaştırma penceresi yalnız görünen satırları (+ taşma) verir');
    // E4
    const mg = B.miniGraph(idx.find((n) => n.name === 'testing'), idx, raw, 40, 220);
    ok(mg.nodes[0].kind === 'self' && mg.nodes.length === 3 && mg.edges.length === 2 && mg.nodes.every((n) => n.x >= 0 && n.x <= 220 && n.y >= 0 && n.y <= 220), 'E4: derinlik 1 grafik (merkez + gelen komşular, sınır içinde)');
    const big = B.miniGraph(idx.find((n) => n.name === 'testing'), idx, raw, 2, 220);
    ok(big.nodes.length === 2 && big.omitted === 1, 'E4: düğüm sınırı aşılınca kalan sayılır');
  } finally { await vite.close(); }
  const src = rd('src/components/BrainExplorer.tsx');
  ok(/nova\.brain\.recent/.test(src) && /nova\.brain\.pinned/.test(src) && !/fetch\(|XMLHttpRequest|WebSocket|sendBeacon/.test(src), 'E3: son/sabit yalnız yerel ayarda; ağ çağrısı yok');
  const mg2 = rd('src/components/BrainMiniGraph.tsx');
  ok(!/fetch\(|dangerouslySetInnerHTML|innerHTML/.test(mg2) && /role=\{n\.kind === 'self'/.test(mg2) && /onKeyDown/.test(mg2) && /dir="ltr"/.test(mg2), 'E4/E6: grafik SVG, ağ/HTML yok, klavye ile açılır, RTL düzende yerleşim bozulmaz');
  ok(/windowRows\(/.test(src) && /activePath/.test(src) && /ROW_H/.test(src) && !/slice\(0, 400\)/.test(src), 'E5/E7: gezgin sanallaştırma ve açık dosya notlarını kullanır');
  ok(/<nav aria-label=\{t\('brContents'\)\}/.test(src) && /aria-pressed=\{isPinned\}/.test(src) && /aria-current=/.test(src) && /paddingInlineStart/.test(src), 'E6: içindekiler nav etiketi, sabitle aria-pressed, aria-current, RTL uyumlu girinti');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
