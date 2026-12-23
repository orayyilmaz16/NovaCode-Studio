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

    // Çizici ile tutarlılık: her başlık data-md-h sırasıyla, her blok data-md-line ile işaretlenir
    const mdc = rd('src/components/Markdown.tsx');
    ok(/data-md-h=\{head\+\+\}/.test(mdc) && /'data-md-line': i \+ 1/.test(mdc) && (mdc.match(/\{\.\.\.L\}/g) || []).length >= 7, 'Markdown.tsx: başlık sırası ve blok satırları işaretlenir');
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
