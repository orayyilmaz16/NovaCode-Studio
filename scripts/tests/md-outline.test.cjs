// Markdown içindekiler ve eşzamanlı kaydırma (src/services/mdOutline.ts + Markdown.tsx işaretleri + editorBridge + Preview bağı).
// Çalıştırma: node scripts/tests/md-outline.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/mdOutline.ts');
    const src = ['# Başlık **bir**', '', 'Metin', '```md', '# kod içi başlık', '```', '## `Kod` ve [bağ](https://x.y) ##', '#sonra boşluk yok', '####### yedi', '### Üç', '- # liste içi değil'].join('\n');
    const h = M.extractHeadings(src);
    ok(h.length === 3, 'başlıklar: kod çiti içi, boşluksuz ve 7 diyez sayılmaz', JSON.stringify(h));
    ok(h[0].text === 'Başlık bir' && h[0].line === 1 && h[0].level === 1 && h[0].index === 0, 'satır içi işaretler atılır, satır 1 tabanlı');
    ok(h[1].text === 'Kod ve bağ' && h[1].line === 7 && h[1].index === 1, 'kod/bağlantı/kapanış # temizlenir');
    ok(h[2].level === 3 && h[2].line === 10, 'çitten sonra sayım sürer');
    ok(M.extractHeadings('# a\r\n## b\r\n').length === 2, 'CRLF kaynak');
    ok(M.extractHeadings('').length === 0 && M.extractHeadings('düz metin').length === 0, 'başlıksız belge boş döner');
    ok(M.extractHeadings('```\n# açık çit').length === 0, 'kapanmayan çit sonuna kadar kod sayılır (çizici ile aynı)');
    ok(M.extractHeadings('# ').length === 0 || M.extractHeadings('# ')[0].text === '—', 'boş başlık metni "—" olur');
    ok(JSON.stringify(M.outlineDepths(M.extractHeadings('## a\n#### b\n# c'))) === '[1,3,0]', 'girinti: en üst düzeye göre, en çok 3 kademe');
    ok(M.outlineDepths([]).length === 0, 'girinti: boş liste');

    const marks = [{ line: 1, top: 0 }, { line: 11, top: 100 }, { line: 21, top: 400 }];
    ok(M.scrollTopForLine(marks, 1) === 0 && M.scrollTopForLine(marks, -5) === 0, 'kaydırma: ilk bloktan önce 0');
    ok(M.scrollTopForLine(marks, 6) === 50 && M.scrollTopForLine(marks, 16) === 250, 'kaydırma: bloklar arası doğrusal ara değer');
    ok(M.scrollTopForLine(marks, 11) === 100 && M.scrollTopForLine(marks, 99) === 400, 'kaydırma: tam satırda blok üstü, sondan sonra son blok');
    ok(M.scrollTopForLine([], 5) === 0 && M.scrollTopForLine(marks, NaN) === 0, 'kaydırma: boş/geçersiz girdi 0');
    ok(M.scrollTopForLine([{ line: 5, top: 10 }, { line: 5, top: 20 }, { line: 9, top: 60 }], 7) >= 10, 'kaydırma: aynı satırlı bloklar bölme hatası vermez');

    // Ters yön (önizleme → editör): satır eşlemesi ve döngü önleyici kaynak bayrağı
    ok(M.lineForScrollTop(marks, 0) === 1 && M.lineForScrollTop(marks, -9) === 1 && M.lineForScrollTop(marks, 400) === 21 && M.lineForScrollTop(marks, 9999) === 21, 'ters kaydırma: uçlar ilk/son satıra yuvarlanır');
    ok(M.lineForScrollTop(marks, 50) === 6 && M.lineForScrollTop(marks, 250) === 16 && M.lineForScrollTop(marks, 100) === 11, 'ters kaydırma: bloklar arası doğrusal ara değer');
    ok([0, 13, 50, 99, 100, 250, 399].every((top) => Math.abs(M.scrollTopForLine(marks, M.lineForScrollTop(marks, top)) - top) < 1e-9), 'ters kaydırma: scrollTopForLine ile gidiş dönüş tutarlı');
    ok(M.lineForScrollTop([], 5) === 1 && M.lineForScrollTop(marks, NaN) === 1, 'ters kaydırma: boş/geçersiz girdi 1');
    ok(Number.isFinite(M.lineForScrollTop([{ line: 5, top: 10 }, { line: 9, top: 10 }, { line: 12, top: 40 }], 10)), 'ters kaydırma: aynı üst konumlu bloklar bölme hatası vermez');
    const g = M.createScrollGuard(100);
    ok(!g.isEcho('editor', 1000) && !g.isEcho('preview', 1000), 'bayrak: işaretsizken kullanıcı kaydırması yankı sayılmaz');
    g.mark('preview', 1000);
    ok(g.isEcho('preview', 1050) && !g.isEcho('editor', 1050) && !g.isEcho('preview', 1100), 'bayrak: işaretlenen taraf süre boyunca yankı sayılır, öteki taraf etkilenmez, süre dolunca biter');
    g.mark('editor', 2000);
    ok(g.isEcho('editor', 2099) && !g.isEcho('editor', 2100), 'bayrak: editör için de aynı');
    ok(M.mdScrollGuard && typeof M.mdScrollGuard.mark === 'function', 'ortak bayrak dışa açık');
    const toolsSrc = rd('src/components/MdPreviewTools.tsx');
    ok(/addEventListener\('scroll', onScroll, \{ passive: true \}\)/.test(toolsSrc) && /removeEventListener\('scroll', onScroll\)/.test(toolsSrc), 'ters yön: önizleme kaydırması dinlenir ve temizlenir');
    ok(/mdScrollGuard\.isEcho\('editor'/.test(toolsSrc) && /mdScrollGuard\.isEcho\('preview'/.test(toolsSrc) && /mdScrollGuard\.mark\('preview'/.test(toolsSrc) && /mdScrollGuard\.mark\('editor'/.test(toolsSrc), 'ters yön: iki yönde de yankı atlanır ve programatik kaydırma işaretlenir (döngü yok)');
    ok(/scrollEditorToLine\(line, atEnd\)/.test(toolsSrc) && /cancelAnimationFrame\(rafBack\)/.test(toolsSrc), 'ters yön: editör kaydırılır, kare isteği temizlenir');
    const brg = rd('src/services/editorBridge.ts');
    ok(/export function scrollEditorToLine/.test(brg) && /getTopForLineNumber/.test(brg) && /setScrollPosition\(\{ scrollTop: a \+ \(b - a\)/.test(brg) && !/setPosition|focus\(\)/.test(brg.slice(brg.indexOf('export function scrollEditorToLine'), brg.indexOf('export function setActiveEditor'))), 'editorBridge.scrollEditorToLine: anında kaydırır, imleci/odağı değiştirmez');
    {
      // sahte editörle davranış: kesirli satır, belge sonu, destek yoksa false
      const EB = await vite.ssrLoadModule('/src/services/editorBridge.ts');
      const calls = [];
      const fake = { getTopForLineNumber: (l) => l * 20, getScrollHeight: () => 9000, setScrollPosition: (p, type) => calls.push([p.scrollTop, type]), setPosition() { calls.push('imleç'); }, focus() { calls.push('odak'); }, getModel: () => null };
      EB.setActiveEditor(fake);
      ok(EB.scrollEditorToLine(5.5) === true && calls[0][0] === 110 && calls[0][1] === 1, 'scrollEditorToLine: kesirli satır (5.5 → 110 px), anında kaydırma');
      EB.scrollEditorToLine(1);
      ok(calls[1][0] === 20 && !calls.includes('imleç') && !calls.includes('odak'), 'scrollEditorToLine: imleç ve odak değişmez');
      EB.scrollEditorToLine(0.2);
      ok(calls[2][0] === 20 * 1 + 0, 'scrollEditorToLine: 1\'in altı 1. satıra sabitlenir', JSON.stringify(calls));
      EB.scrollEditorToLine(3, true);
      ok(calls[3][0] === 9000, 'scrollEditorToLine: atEnd ise en alta');
      ok(EB.scrollEditorToLine(NaN) === false, 'scrollEditorToLine: geçersiz satır false');
      EB.setActiveEditor({ getModel: () => null });
      ok(EB.scrollEditorToLine(3) === false, 'scrollEditorToLine: destek yoksa false (hata fırlatmaz)');
      EB.setActiveEditor(null);
      ok(EB.scrollEditorToLine(3) === false, 'scrollEditorToLine: editör yoksa false');
    }

    // Çizici ile tutarlılık: her başlık data-md-h sırasıyla, her blok data-md-line ile işaretlenir
    const mdc = rd('src/components/Markdown.tsx');
    ok(/data-md-h=\{head\+\+\}/.test(mdc) && /'data-md-line': i \+ 1/.test(mdc) && (mdc.match(/\{\.\.\.L\}/g) || []).length >= 5, 'Markdown.tsx: başlık sırası ve blok satırları işaretlenir');
    ok(/const Heading = `h\$\{level\}`/.test(mdc), 'Markdown.tsx: anlamsal başlıklar korunur');
    const ex = rd('src/services/mdExport.ts');
    ok(/FORBID_ATTR:[^\]]*'data-md-line'[^\]]*'data-md-h'/.test(ex), 'dışa aktarılan HTML iç işaret öznitelikleri taşımaz');

    // Editör köprüsü ve arayüz bağı
    const br = rd('src/services/editorBridge.ts');
    ok(/export function onEditorScroll/.test(br) && /onDidScrollChange/.test(br) && /getVisibleRanges/.test(br), 'editorBridge: kaydırma dinleyicisi');
    ok(/scrollSub\?\.dispose\(\)/.test(br), 'editorBridge: eski editörün aboneliği bırakılır (sızıntı yok)');
    const tools = rd('src/components/MdPreviewTools.tsx');
    ok(/requestAnimationFrame/.test(tools) && /last\.atEnd && last\.line > 1/.test(tools), 'eşzamanlı kaydırma: kare başına bir kez, kısa belgede sona atlamaz');
    ok(/aria-pressed=\{sync\}/.test(tools) && /role="listbox"/.test(tools) && /key === 'Escape'/.test(tools), 'araçlar: erişilebilir düğme/liste, Esc kapatır');
    ok(!/fetch\(|electronAPI|innerHTML/.test(tools), 'araçlar ağa/ana sürece gitmez, HTML basmaz');
    const pv = rd('src/components/Preview.tsx');
    ok(/<MdPreviewTools /.test(pv) && /useMdScrollSync\(mdRef, kind === 'md' && mdSync\)/.test(pv) && /kind === 'md' && !urlMode && \(/.test(pv), 'Preview: araçlar yalnız Markdown önizlemesinde');
    ok(/nova\.preview\.mdSync/.test(rd('src/services/mdOutline.ts')), 'tercih yalnız localStorage');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nmd-outline testleri geçti');
})();
