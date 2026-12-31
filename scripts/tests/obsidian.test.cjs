// Obsidian kasası testi (scripts/obsidian-check.mjs, .obsidian/ ayarı, brain/doc-sync bağlantı biçimi). Ağ yok; geçici git deposu kullanır.
// Çalıştırma: node scripts/tests/obsidian.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const root = path.join(__dirname, '..', '..');
const script = path.join(root, 'scripts', 'obsidian-check.mjs');
const REAL_FILTERS = JSON.parse(fs.readFileSync(path.join(root, '.obsidian', 'app.json'), 'utf8')).userIgnoreFilters;
const run = (cwd) => spawnSync(process.execPath, [script, '--json'], { cwd, encoding: 'utf8' });

// 1) gerçek depo
const real = run(root);
let r = null; try { r = JSON.parse(real.stdout); } catch { /* aşağıda başarısız */ }
ok(real.status === 0 && r && r.errors.length === 0, 'gerçek depo: kasa denetimi temiz', real.stdout.slice(0, 400));
ok(r && r.notes > 80 && r.links > 300, 'gerçek depo: yeterli not ve bağlantı taranır', JSON.stringify(r && { n: r.notes, l: r.links }));
ok(r && r.unresolved === 0 && r.ambiguous === 0, 'gerçek depo: çözülemeyen/belirsiz bağlantı yok');
ok(r && r.tracked.every((f) => !/workspace|cache|plugins\//.test(f)), 'izlenen .obsidian dosyaları yalnız ortak ayarlar', JSON.stringify(r && r.tracked));

// 2) ayar dosyaları
const app = JSON.parse(fs.readFileSync(path.join(root, '.obsidian', 'app.json'), 'utf8'));
ok(app.showUnsupportedFiles === false, 'app.json: kod/JSON dosyaları gezgini doldurmaz (showUnsupportedFiles kapalı)');
ok(app.newFileLocation === 'folder' && app.newFileFolderPath === 'docs/brain/notlar' && fs.existsSync(path.join(root, app.newFileFolderPath)), 'app.json: yeni not gelen kutusuna düşer (klasör var)');
ok(fs.existsSync(path.join(root, app.attachmentFolderPath, '.gitkeep')), 'app.json: ek klasörü var');
const tpl = JSON.parse(fs.readFileSync(path.join(root, '.obsidian', 'templates.json'), 'utf8'));
ok(fs.existsSync(path.join(root, tpl.folder, 'sablon-aksiyon.md')), 'templates.json: şablon klasörü dolu');
for (const must of ['node_modules/', 'dist/', 'release/', '.git/']) ok(app.userIgnoreFilters.includes(must), `app.json: ${must} kasa dışı`);
ok(app.useMarkdownLinks === false && app.newLinkFormat === 'shortest', 'app.json: [[wikilink]] ve en kısa yol');
const core = JSON.parse(fs.readFileSync(path.join(root, '.obsidian', 'core-plugins.json'), 'utf8'));
ok(core.graph === true && core.backlink === true && core.sync === false && core.publish === false, 'çekirdek eklentiler: grafik+geri bağlantı açık, sync/publish kapalı (veri dışarı çıkmaz)');
JSON.parse(fs.readFileSync(path.join(root, '.obsidian', 'graph.json'), 'utf8')); ok(true, 'graph.json geçerli');
const gi = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
for (const g of ['.obsidian/workspace.json', '.obsidian/cache', '.obsidian/plugins/']) ok(gi.split(/\r?\n/).includes(g), `.gitignore: ${g}`);

// 3) hata yakalama: geçici depo
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-obsidian-'));
const g = (...a) => execFileSync('git', a, { cwd: tmp, stdio: 'ignore' });
const put = (rel, text) => { const p = path.join(tmp, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); };
try {
  g('init', '-q');
  put('.gitignore', '.obsidian/workspace.json\n.obsidian/workspaces.json\n.obsidian/cache\n');
  put('.obsidian/app.json', JSON.stringify({ userIgnoreFilters: REAL_FILTERS }));
  put('a.md', '# A\n[[b]] [[b|takma]] [[b#başlık]] [[docs/c]]\n```\n[[kod-içi-yok]]\n```\n`[[satır-içi-yok]]`\n');
  put('b.md', '---\naction: b\n---\n# B\n');
  put('docs/c.md', '# C\n');
  g('add', '-A');
  let t = run(tmp); let j = JSON.parse(t.stdout);
  ok(t.status === 0 && j.errors.length === 0 && j.links === 4, 'temiz kasa: geçer (kod blokları atlanır, takma ad/başlık çözülür)', t.stdout.slice(0, 300));

  put('a.md', '# A\n[[yok-dosya]]\n'); g('add', '-A');
  t = run(tmp); j = JSON.parse(t.stdout);
  ok(t.status === 1 && j.unresolved === 1, 'çözülemeyen bağlantı yakalanır');

  put('a.md', '# A\n[[Ayni]]\n'); put('x/ayni.md', '# 1\n'); put('y/AYNI.md', '# 2\n'); g('add', '-A');
  t = run(tmp); j = JSON.parse(t.stdout);
  ok(t.status === 1 && j.ambiguous === 1, 'belirsiz (büyük/küçük harf dahil aynı ad) bağlantı yakalanır');
  put('a.md', '# A\n[[x/ayni|ayni]]\n'); g('add', '-A');
  t = run(tmp); j = JSON.parse(t.stdout);
  ok(t.status === 0 && j.errors.length === 0, 'yol nitelikli bağlantı belirsizliği giderir');

  put('b.md', '---\naction: b\n# B (ön yazı kapanmıyor)\n'); g('add', '-A');
  t = run(tmp); j = JSON.parse(t.stdout);
  ok(t.status === 1 && j.errors.some((e) => /ön yazı/.test(e)), 'kapanmayan ön yazı yakalanır');
  put('b.md', '---\naction: b\n---\n# B\n'); g('add', '-A');

  put('.obsidian/app.json', JSON.stringify({ userIgnoreFilters: ['dist/'] })); g('add', '-A');
  t = run(tmp); j = JSON.parse(t.stdout);
  ok(t.status === 1 && j.errors.some((e) => /node_modules/.test(e)), 'node_modules kasa dışı değilse hata');
  put('.obsidian/app.json', JSON.stringify({ userIgnoreFilters: REAL_FILTERS }));
  put('.obsidian/workspace.json', '{}'); g('add', '-f', '.obsidian/workspace.json');
  t = run(tmp); j = JSON.parse(t.stdout);
  ok(t.status === 1 && j.errors.some((e) => /workspace/.test(e)), 'izlenen kişisel pencere durumu (workspace.json) hata');
  g('rm', '-q', '--cached', '.obsidian/workspace.json');

  put('.gitignore', ''); g('add', '-A');
  t = run(tmp); j = JSON.parse(t.stdout);
  ok(t.status === 1 && j.errors.some((e) => /\.gitignore/.test(e)), '.gitignore kişisel dosyaları dışlamıyorsa hata');

  fs.rmSync(path.join(tmp, '.obsidian', 'app.json')); g('add', '-A');
  t = run(tmp); ok(t.status === 1, 'app.json yoksa hata');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

// 4) üreticiler yol nitelikli bağlantı yazar
const st = fs.readFileSync(path.join(root, 'docs', 'brain', 'STATE.md'), 'utf8');
// G3 (31.12.2026): md haritası düz metin; STATE hub olmaktan çıktı, tam tablo katalog/MD-HARITASI.md'de ve bağlantısız
const mdmap = fs.readFileSync(path.join(root, 'docs', 'brain', 'katalog', 'MD-HARITASI.md'), 'utf8');
ok(!st.includes('[[brain/AUDIT|AUDIT]]') && st.includes('[[MD-HARITASI]]') && /\| `AUDIT` \|/.test(mdmap) && !/\| \[\[/.test(mdmap), 'STATE.md: md haritası katalog belgesinde, bağlantısız (hub değil)');
ok(!/\[\[(audit|AUDIT)\]\]/.test(fs.readFileSync(path.join(root, 'docs', 'brain', 'BRAIN.md'), 'utf8')), 'BRAIN.md: belirsiz [[audit]] yok');
const ds = fs.readFileSync(path.join(root, 'scripts', 'doc-sync.mjs'), 'utf8');
ok(ds.includes('[[actions/${x}|${x}]]'), 'doc-sync: LOG alan bağlantıları yol nitelikli');
const au = fs.readFileSync(path.join(root, 'scripts', 'audit-scan.mjs'), 'utf8');
ok(!/\[\[audit\]\]/.test(au), 'audit-scan: belirsiz [[audit]] yazmaz');
console.log(fails ? `\n${fails} test başarısız` : '\nTüm Obsidian testleri geçti');
