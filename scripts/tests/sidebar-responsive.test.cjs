// Kenar çubuğu duyarlılık testleri (statik + bileşen): kapsayıcı adı, panellerde genişliğe göre sınıflar, başlıkların taşmaması,
// ResizeHandle klavye/çift tık davranışı. Gerçek piksel ölçümü değildir; sınıf sözleşmesini ve sürükleme mantığını doğrular.
// Çalıştırma: node scripts/tests/sidebar-responsive.test.cjs
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const app = read('src/App.tsx');
ok(/style=\{\{ width: sbW \}\} className="@container\/sp /.test(app), 'App: kenar çubuğu iç kapsayıcısı @container/sp (tüm paneller genişliğe göre uyar)');
ok(/onReset=\{\(\) => setSidebarWidth\(256\)\}/.test(app), 'App: kenar çubuğu tutamacı çift tıkla 256 px varsayılana döner');
ok(/clamp\(sidebarRight \? w - d : w \+ d, 180, 560\)/.test(app), 'App: genişlik 180–560 px ile sınırlı');

const panels = ['src/components/FileTree.tsx', 'src/components/SearchPanel.tsx', 'src/components/ExtensionsPanel.tsx', 'src/components/McpPanel.tsx'];
for (const f of panels) {
  const s = read(f);
  ok(/@min-\[\d+px\]\/sp:/.test(s), `${path.basename(f)}: genişliğe göre (@min-[..]/sp:) sınıf var`);
  const hdr = /className="[^"]*\bh-9\b[^"]*"/.exec(s);
  ok(hdr && !/\b(pl|pr)-\d/.test(hdr[0]), `${path.basename(f)}: başlık satırı mantıksal dolgu kullanır (RTL uyumlu)`, hdr && hdr[0]);
}
ok(!/\bml-auto\b|\bmr-auto\b/.test(read('src/components/McpPanel.tsx')), 'McpPanel: ml-auto/mr-auto yok (RTL)');
ok(/@container\/sp /.test(read('src/components/SearchPanel.tsx')), 'SearchPanel: kendi kapsayıcısı (@container/sp) — tek başına da uyar');

// Arama paneli: dar genişlikte yalnız simge, geniş panelde metin ve iki satıra kadar sarılan sonuç
const sp = read('src/components/SearchPanel.tsx');
ok(/hidden @min-\[236px\]\/sp:inline/.test(sp), 'SearchPanel: mod etiketleri dar kenar çubuğunda gizli, genişleyince görünür');
ok(/@min-\[420px\]\/sp:line-clamp-2/.test(sp), 'SearchPanel: geniş panelde sonuç satırı 2 satıra kadar sarılır');
ok(/hidden @min-\[300px\]\/sp:block/.test(sp), 'SearchPanel: klasör yolu yalnız yeterli genişlikte');
ok(/aria-label=\{t\(m === 'exact' \? 'srModeExact'/.test(sp), 'SearchPanel: simge-yalnız mod düğmeleri erişilebilir ad taşır');

// FileTree araç düğmeleri: 5 düğme dar genişlikte 24 px (başlık metni kaybolmasın)
const ft = read('src/components/FileTree.tsx');
ok((ft.match(/icon-btn w-6! @min-\[240px\]\/sp:w-7!/g) || []).length === 5, 'FileTree: 5 araç düğmesi dar genişlikte küçülür');

// ResizeHandle: sunucu tarafı çizim + olay işleyicilerini doğrudan çağırarak klavye/çift tık
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, plugins: [(await import('@vitejs/plugin-react')).default()] });
  try {
    const React = require('react');
    const { renderToString } = require('react-dom/server');
    const M = await vite.ssrLoadModule('/src/components/ResizeHandle.tsx');
    const html = renderToString(React.createElement(M.ResizeHandle, { direction: 'horizontal', onResize: () => {}, title: 't' }));
    ok(/tabindex="0"/.test(html) && /role="separator"/.test(html), 'ResizeHandle: klavye ile odaklanabilir ayırıcı');
    // Bileşeni işlev olarak çağırıp elde edilen öğenin işleyicilerini sınar (kanca yok: useRef yerine React'in sunucu çizicisi yeterli değil, bu yüzden dahili sınama)
    const calls = [];
    let reset = 0;
    const el = (function render() {
      // useRef yalnız render sırasında çağrılır; sunucu çizimi içinde işleyicileri yakalamak için özel bir kanca sarmalayıcı
      const holder = {};
      const Probe = () => { holder.node = M.ResizeHandle({ direction: 'horizontal', onResize: (d) => calls.push(d), onReset: () => { reset++; } }); return null; };
      renderToString(React.createElement(Probe));
      return holder.node;
    })();
    const key = (k, shiftKey = false) => { let prevented = false; el.props.onKeyDown({ key: k, shiftKey, preventDefault: () => { prevented = true; } }); return prevented; };
    ok(key('ArrowLeft') && key('ArrowRight') && key('ArrowRight', true) && calls.join() === '-16,16,48', 'ResizeHandle: ← → 16 px, Shift ile 48 px', calls.join());
    ok(key('Home') && reset === 1, 'ResizeHandle: Home varsayılana döner');
    el.props.onDoubleClick();
    ok(reset === 2, 'ResizeHandle: çift tık varsayılana döner');
    ok(!key('a') && calls.length === 3, 'ResizeHandle: diğer tuşlar yok sayılır');
    const v = React.createElement(M.ResizeHandle, { direction: 'vertical', onResize: () => {} });
    const calls2 = [];
    const vel = (function () { const h = {}; const P = () => { h.n = M.ResizeHandle({ direction: 'vertical', onResize: (d) => calls2.push(d) }); return null; }; renderToString(React.createElement(P)); return h.n; })();
    vel.props.onKeyDown({ key: 'ArrowUp', shiftKey: false, preventDefault() {} });
    vel.props.onKeyDown({ key: 'ArrowDown', shiftKey: false, preventDefault() {} });
    vel.props.onKeyDown({ key: 'ArrowLeft', shiftKey: false, preventDefault() {} });
    ok(calls2.join() === '-16,16' && v, 'ResizeHandle (dikey): ↑ ↓ çalışır, ← → yok sayılır', calls2.join());
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm kenar çubuğu duyarlılık testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
