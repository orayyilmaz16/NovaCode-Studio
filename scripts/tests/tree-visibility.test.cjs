// Ağaç görünürlüğü testi (electron-main.cjs: fs:readDir, scanDirectory): node_modules/.git/.venv/dist ve .gitignore eşleşmeleri GÖRÜNÜR ama `ignored` + `lazy`;
// açılınca tek düzey yüklenir (@kapsamlı paketler dahil); derinlik/bütçe sınırında kesilen klasör `lazy`; geçici dosyalar gizli kalır. `electron` taklit edilir.
// Çalıştırma: node scripts/tests/tree-visibility.test.cjs
//
// Çalıştırma: node scripts/tests/fs-handlers.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');

const handlers = {};
const dialogState = { files: [], folder: null };
const trashed = [];
const shown = [];
const lenient = new Proxy(function () {}, { get: () => lenient, apply: () => lenient });

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-fs-'));
const userData = path.join(base, 'userdata');
const root = path.join(base, 'ws');
const outside = path.join(base, 'outside');
fs.mkdirSync(userData);
fs.mkdirSync(root);
fs.mkdirSync(outside);
fs.writeFileSync(path.join(outside, 'secret.txt'), 'gizli');

const electron = new Proxy({
  app: { getPath: () => userData, getVersion: () => '0.0.0-test', isPackaged: true, on: () => {}, requestSingleInstanceLock: () => true, whenReady: () => ({ then: () => {} }) },
  ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, on: () => {} },
  dialog: {
    showOpenDialog: async (_win, opts) => (opts.properties.includes('openDirectory')
      ? { canceled: !dialogState.folder, filePaths: dialogState.folder ? [dialogState.folder] : [] }
      : { canceled: false, filePaths: dialogState.files })
  },
  shell: {
    trashItem: async (p) => { trashed.push(p); },
    showItemInFolder: (p) => { shown.push(p); }
  }
}, { get: (t, k) => (k in t ? t[k] : lenient) });

const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return electron;
  // Bu test işleyicileri sahte olayla doğrudan çağırır; IPC gönderen koruması kendi testinde (ipc-guard.test.cjs) sınanır.
  if (/security[\/]ipc-guard\.cjs$/.test(req)) return { install() {}, isTrustedSender: () => true };
  return origLoad.call(this, req, ...rest);
};
require(path.join(__dirname, '..', '..', 'electron-main.cjs'));

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const h = (ch, ...args) => handlers[ch]({}, ...args);
const settle = async (fn) => { try { return { value: await fn() }; } catch (error) { return { error }; } };
// Reddedildi: işleyici hata fırlattı, { success:false } döndü ya da boş liste (dış klasör) döndü
const refused = (r) => {
  if (r.error) return true;
  const v = r.value;
  if (Array.isArray(v)) return v.length === 0;
  return !!v && typeof v === 'object' && v.success === false;
};

const mk = (rel, text) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); if (text !== null) fs.writeFileSync(p, text ?? 'x'); };
const find = (items, name) => (items || []).find((e) => e.name === name);

(async () => {
  // çalışma klasörü: izlenen kaynak + her türlü gizli/izlenmeyen
  mk('.gitignore', 'out/\n*.log\n.env\nlocal-notes/\n');
  mk('.env', 'GIZLI=1'); mk('app.log', 'x'); mk('README.md', '# x');
  mk('src/a.ts', 'x'); mk('src/deep/a/b/c/d/e/f.txt', 'x');
  mk('node_modules/lodash/index.js', 'x'); mk('node_modules/@types/node/index.d.ts', 'x'); mk('node_modules/@scope/pkg/package.json', '{}');
  mk('.git/HEAD', 'ref: refs/heads/main'); mk('.venv/lib/site.py', 'x'); mk('dist/app.js', 'x'); mk('release/a.exe', 'x');
  mk('out/big.txt', 'x'); mk('local-notes/n.md', 'x'); mk('.github/ci.yml', 'x'); mk('.nova-tmp-123', 'x'); mk('__pycache__/m.pyc', 'x');
  dialogState.folder = root;
  await h('dialog:openFolder');

  const top = await h('fs:readDir', root);
  const names = top.map((e) => e.name);
  for (const n of ['node_modules', '.git', '.venv', 'dist', 'release', '__pycache__', '.github', '.env', '.gitignore', 'src', 'out', 'local-notes', 'app.log']) ok(names.includes(n), `görünür: ${n}`);
  ok(!names.some((n) => n.startsWith('.nova-tmp-')), 'atomik yazma geçici dosyası gizli kalır');

  // işaretler
  for (const n of ['node_modules', '.git', '.venv', 'dist', 'release', '__pycache__']) {
    const it = find(top, n);
    ok(it.type === 'folder' && it.ignored === true && it.lazy === true && it.children.length === 0 && it.isOpen === false, `${n}: ignored + lazy, içi yüklenmedi, kapalı`);
  }
  ok(find(top, 'out').ignored === true && find(top, 'out').lazy === true, '.gitignore eşleşen klasör (out/) ignored + lazy');
  ok(find(top, 'local-notes').ignored === true, '.gitignore eşleşen klasör (local-notes/) ignored');
  ok(find(top, '.env').ignored === true && find(top, 'app.log').ignored === true, '.gitignore eşleşen dosyalar (.env, *.log) ignored');
  ok(!find(top, '.gitignore').ignored && !find(top, 'README.md').ignored && !find(top, '.github').ignored, 'izlenen dosya/klasör ignored değil (.gitignore, README.md, .github)');
  const src = find(top, 'src');
  ok(!src.ignored && !src.lazy && src.isOpen === true && find(src.children, 'a.ts') && !find(src.children, 'a.ts').ignored, 'src: normal, yüklü, açık');

  // derinlik sınırı: src/deep/a/b/c → 5. düzey (maxDepth 4); içi okunmadı, lazy
  const deepD = find(find(find(find(src.children, 'deep').children, 'a').children, 'b').children, 'c');
  ok(deepD && deepD.lazy === true && deepD.children.length === 0, 'derinlik sınırında kesilen klasör lazy (eskiden boş görünürdü)', JSON.stringify(deepD && { lazy: deepD.lazy, n: deepD.children.length }));

  // tembel yükleme: node_modules → paketler → @kapsamlı paketler
  const nm = await h('fs:readDir', path.join(root, 'node_modules'), { shallow: true });
  ok(find(nm, 'lodash') && find(nm, '@types') && find(nm, '@scope'), 'node_modules açılınca paketler ve @kapsamlı klasörler listelenir');
  ok(nm.every((e) => e.ignored === true), 'node_modules içindekilerin hepsi ignored');
  ok(nm.filter((e) => e.type === 'folder').every((e) => e.lazy === true && e.children.length === 0), 'alt klasörler tek düzey: lazy');
  const types = await h('fs:readDir', path.join(root, 'node_modules', '@types'), { shallow: true });
  ok(find(types, 'node') && find(types, 'node').lazy === true && find(types, 'node').ignored === true, '@types/node: ignored + lazy');
  const nodePkg = await h('fs:readDir', path.join(root, 'node_modules', '@types', 'node'), { shallow: true });
  ok(find(nodePkg, 'index.d.ts') && find(nodePkg, 'index.d.ts').type === 'file' && find(nodePkg, 'index.d.ts').ignored === true && find(nodePkg, 'index.d.ts').language === 'typescript', 'paket dosyası görünür, ignored, dili tanınır');
  const git = await h('fs:readDir', path.join(root, '.git'), { shallow: true });
  ok(find(git, 'HEAD') && find(git, 'HEAD').ignored === true, '.git içi açılır (ignored)');
  const out = await h('fs:readDir', path.join(root, 'out'), { shallow: true });
  ok(find(out, 'big.txt') && find(out, 'big.txt').ignored === true, '.gitignore klasörünün içi açılır (ignored)');
  // shallow olmayan okuma gizli klasörü yine tembel bırakır
  const full = await h('fs:readDir', root);
  ok(find(full, 'node_modules').children.length === 0, 'tam okuma node_modules içini taramaz (bütçe yenmez)');

  // güvenlik: çalışma klasörü dışı reddi shallow ile de geçerli
  ok((await h('fs:readDir', outside, { shallow: true })).length === 0, 'shallow ile de dış klasör listelenmez');
  ok((await h('fs:readDir', path.join(root, '..', 'outside'), { shallow: true })).length === 0, 'shallow ile ../ kaçışı reddedilir');
  ok((await h('fs:readDir', path.join(root, 'yok-klasor'), { shallow: true })).length === 0, 'olmayan klasör boş liste');
  ok(Array.isArray(await h('fs:readDir', root, { shallow: 'evet' })) && (await h('fs:readDir', root, { shallow: 'evet' })).length === full.length, 'shallow yalnız true ile etkin (başka değer yok sayılır)');

  // bütçe: çok dosyalı klasör kesilirse lazy
  const bulk = path.join(root, 'bulk'); fs.mkdirSync(bulk);
  for (let i = 0; i < 5200; i++) fs.writeFileSync(path.join(bulk, `f${i}.txt`), '');
  const afterBulk = await h('fs:readDir', root);
  const bulkItem = find(afterBulk, 'bulk');
  ok(bulkItem && bulkItem.lazy === true, 'bütçe tükenip yarım kalan klasör lazy (açılınca tamamı yüklenir)');
  const bulkFull = await h('fs:readDir', bulk, { shallow: true });
  ok(bulkFull.length >= 5000 - 1 && bulkFull.length <= 5000, 'tek klasör en çok 5000 öğe (donma önlemi korunur)', String(bulkFull.length));

  // renderer bağları
  const ft = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'components', 'FileTree.tsx'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'App.tsx'), 'utf8');
  const treeSync = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'services', 'useTreeSync.ts'), 'utf8'); // ağaç eşitleme kancası
  const ui = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', 'uiText.ts'), 'utf8');
  const pre = fs.readFileSync(path.join(__dirname, '..', '..', 'electron-preload.cjs'), 'utf8');
  ok(/!it\.lazy \|\| !isOpen\(it\)/.test(ft) && /onLoadChildren\(it\)/.test(ft), 'FileTree: açık lazy klasör içini yükler');
  ok(/if \(!onLoadChildren \|\| filtering\) return/.test(ft), 'FileTree: filtre yazarken lazy klasörler açılmaz (node_modules patlamaz)');
  ok(/item\.ignored && !selected \? 'opacity-55'/.test(ft) && /expIgnoredTip/.test(ft), 'FileTree: ignored satır soluk + ipucu');
  ok(/!it\.ignored/.test(ft) && /filter\(\(f\) => !f\.ignored\)/.test(app), 'ignored dosyalar öneri ve hızlı açma dizinine girmez');
  ok(/onLoadChildren=\{loadLazyChildren\}/.test(app) && /readDirectory\(item\.path, \{ shallow: true \}\)/.test(treeSync), 'App: lazy yükleme bağlı');
  ok(/f\.lazy && o && !o\.lazy/.test(treeSync), 'App: izleyici yamasında yüklenmiş alt ağaç korunur');
  ok(/'fs:readDir', dirPath, opts && opts\.shallow === true/.test(pre), 'preload: yalnız shallow:true iletilir');
  ok(/expIgnoredTip: \{[^}]*tr:[^}]*en:[^}]*de:[^}]*ru:[^}]*ar:[^}]*es:[^}]*fr:[^}]*az:/.test(ui), 'expIgnoredTip 8 dilde');

  try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* geçici klasör */ }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm ağaç görünürlüğü testleri geçti');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
