// Gezinti izi menüsü (src/services/breadcrumbPath.ts) ve BreadcrumbBar bağlantıları.
// Çalışma: node scripts/tests/breadcrumb-menu.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const B = await vite.ssrLoadModule('/src/services/breadcrumbPath.ts');
    const crumbs = ['proje', 'src', 'components', 'App.tsx'];
    ok(B.crumbDirPath('/home/u/proje', crumbs, 0, true) === '/home/u/proje', 'kök bölümü çalışma klasörünün kendisi');
    ok(B.crumbDirPath('/home/u/proje/', crumbs, 2, true) === '/home/u/proje/src/components', 'ara bölüm: kök + göreli parçalar, sondaki ayırıcı atılır');
    ok(B.crumbDirPath('C:\\Kod\\proje', crumbs, 1, true) === 'C:\\Kod\\proje\\src', 'Windows yolu ayırıcıyı korur');
    ok(B.crumbDirPath('/r', crumbs, 3, true) === null && B.crumbDirPath('/r', crumbs, -1, true) === null && B.crumbDirPath('/r', crumbs, 1.5, true) === null && B.crumbDirPath('/r', crumbs, 99, true) === null, 'son bölüm (dosya) ve geçersiz indeks → null');
    ok(B.crumbDirPath('/r', crumbs, 1, false) === null && B.crumbDirPath(null, crumbs, 1, true) === null && B.crumbDirPath('ssh://h/r', crumbs, 1, true) === null, 'kök dışı / kök yok / uzak (ssh://) → null (menü yok)');
    ok(B.crumbDirPath('/r', ['r', '..', 'x', 'f'], 2, true) === null && B.crumbDirPath('/r', ['r', 'a/b', 'f'], 1, true) === null && B.crumbDirPath('/r', ['r', 'a\\b', 'f'], 1, true) === null && B.crumbDirPath('/r', ['r', '', 'f'], 1, true) === null, 'iz parçasında .. / ayırıcı / boş varsa null (yol kaçışı yok)');
    const items = [
      { id: '1', name: 'zeta.ts', type: 'file' }, { id: '2', name: 'Alpha', type: 'folder', path: '/r/Alpha' }, { id: '3', name: 'node_modules', type: 'folder' }, { id: '4', name: '.git', type: 'folder' },
      { id: '5', name: 'a10.ts', type: 'file' }, { id: '6', name: 'a2.ts', type: 'file' }, { id: '7', name: 'bad/name', type: 'file' }, { id: '8', name: '.env.example', type: 'file' }, { id: '9', name: '.git', type: 'file' }
    ];
    const r = B.crumbEntries(items, '/r');
    ok(r.entries.map((e) => e.name).join() === 'Alpha,.env.example,.git,a2.ts,a10.ts,zeta.ts', 'klasör önce, doğal sıra (a2 < a10); .git/node_modules klasörleri ve / içeren ad elenir', r.entries.map((e) => e.name).join());
    ok(r.entries[0].path === '/r/Alpha' && r.entries.find((e) => e.name === 'zeta.ts').path === '/r/zeta.ts', 'yol: öğenin yolu ya da dizin + ad');
    const many = Array.from({ length: 200 }, (_, i) => ({ id: String(i), name: `f${i}.txt`, type: 'file' }));
    const m = B.crumbEntries(many, '/r', 80);
    ok(m.entries.length === 80 && m.more === 120, 'en çok 80 satır, kalan sayısı bildirilir');
    ok(B.crumbEntries([null, { name: 5 }], '/r').entries.length === 0, 'bozuk öğeler sessizce atlanır');
    const bar = fs.readFileSync(path.join(root, 'src/components/BreadcrumbBar.tsx'), 'utf8');
    ok(/readDirectory\(dir, \{ shallow: true \}\)/.test(bar) && /runEditorAction\('editor\.action\.quickOutline'\)/.test(bar) && /aria-haspopup="menu"/.test(bar) && !/innerHTML/.test(bar), 'çubuk: salt okunur dizin okuma, son bölüm simge menüsü, erişilebilir düğme');
    const ea = fs.readFileSync(path.join(root, 'src/components/EditorArea.tsx'), 'utf8');
    ok(/<BreadcrumbBar crumbs=\{crumbs\}/.test(ea) && /crumbsUnderRoot = true/.test(ea), 'EditorArea: çubuk bağlı, kök altında olma bilgisi geçer');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nbreadcrumb-menu testleri geçti');
})();
