// Şablon paketi (yerel dosyadan içe aktarma): doğrulama sınırları, yol kaçışı, yazma/geri alma, IPC akışı, 8 dil.
// Çalıştırma: node scripts/tests/template-pack.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const P = require(path.join(ROOT, 'electron', 'workspace', 'template-pack.cjs'));
const T = require(path.join(ROOT, 'electron', 'workspace', 'templates.cjs'));
const pk = (files, extra) => JSON.stringify({ format: 'nova-template', version: 1, title: 'Demo', files, ...extra });
(async () => {
  let r = P.parsePack(pk({ 'README.md': '# {{name}}', 'src/a.js': 'x' }));
  ok(r.ok && r.title === 'Demo' && r.files.length === 2 && r.files[0].size === 10, 'geçerli paket kabul edilir');
  ok(P.parsePack('{bozuk').error === 'bad-json' && P.parsePack(JSON.stringify({ format: 'x', version: 1, title: 't', files: { a: 'b' } })).error === 'bad-format' && P.parsePack(JSON.stringify({ format: 'nova-template', version: 2, title: 't', files: { a: 'b' } })).error === 'bad-format' && P.parsePack(pk({ a: 'b' }, { title: '' })).error === 'bad-format' && P.parsePack(pk([])).error === 'bad-format' && P.parsePack(pk({})).error === 'empty' && P.parsePack(5).error === 'too-large', 'biçim/sürüm/başlık/boş reddedilir');
  for (const bad of ['../x', 'a/../../x', '/etc/x', 'C:/x', 'a\\b', '.git/config', 'a/.GIT/hooks/x', 'con', 'nul.txt', 'a//b', 'a/', 'x.', 'a b ', './a', 'a/./b', 'a\u0000b', '']) ok(P.parsePack(pk({ [bad]: 'x' })).error === 'bad-path' || bad === '', 'kötü yol reddedilir: ' + JSON.stringify(bad));
  ok(P.parsePack(pk({ 'A.txt': '1', 'a.TXT': '2' })).error === 'bad-path', 'büyük/küçük harf çakışması reddedilir');
  ok(P.parsePack(pk({ a: '1', 'a/b': '2' })).error === 'bad-path', 'dosya ile klasör çakışması reddedilir');
  ok(P.parsePack(pk({ a: 'x\u0000y' })).error === 'bad-content' && P.parsePack(pk({ a: 5 })).error === 'bad-content', 'NUL ve metin dışı içerik reddedilir');
  ok(P.parsePack(pk({ a: 'x'.repeat(P.MAX_FILE + 1) })).error === 'too-large', 'dosya boyut sınırı');
  const many = {}; for (let i = 0; i < P.MAX_FILES + 1; i++) many['f' + i] = 'x';
  ok(P.parsePack(pk(many)).error === 'too-many', 'dosya sayısı sınırı');
  const big = {}; for (let i = 0; i < 9; i++) big['f' + i] = 'x'.repeat(250 * 1024);
  ok(P.parsePack(pk(big)).error === 'too-large', 'toplam boyut sınırı');
  ok(P.parsePack(pk({ a: 'x' }, { title: 'T\n\u0007itle' + 'x'.repeat(200) })).title.length <= 80 && !/[\u0000-\u001f]/.test(P.parsePack(pk({ a: 'x' }, { title: 'a\nb' })).title), 'başlık temizlenir ve kısaltılır');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pack-'));
  const good = P.parsePack(pk({ 'README.md': '# {{name}}', 'src/deep/a.txt': 'hi' }));
  const dir = path.join(tmp, 'p1');
  ok((await P.writePack(good, dir, 'demo')).files === 2 && fs.readFileSync(path.join(dir, 'README.md'), 'utf8') === '# demo' && fs.readFileSync(path.join(dir, 'src', 'deep', 'a.txt'), 'utf8') === 'hi', 'yazma: dosyalar ve {{name}} yerleşir');
  let e = null; try { await P.writePack(good, dir, 'demo'); } catch (x) { e = x; }
  ok(e && e.code === 'EEXIST' && fs.readFileSync(path.join(dir, 'README.md'), 'utf8') === '# demo', 'var olan klasöre yazılmaz');
  // yazma hatasında oluşan klasör geri silinir
  const broken = { files: [{ path: 'ok.txt', text: 'x' }, { path: 'ok.txt/alt', text: 'y' }] };
  e = null; try { await P.writePack(broken, path.join(tmp, 'p2'), 'd'); } catch (x) { e = x; }
  ok(e && !fs.existsSync(path.join(tmp, 'p2')), 'yazma hatasında yarım klasör bırakılmaz');

  // IPC akışı
  const handlers = {}; const ipcMain = { handle: (c, f) => { handlers[c] = f; } };
  const file = path.join(tmp, 'pack.json'); fs.writeFileSync(file, pk({ 'a.txt': '{{name}}' }));
  let next = { canceled: false, filePaths: [file] }; let opened = null;
  const dialog = { showOpenDialog: async () => next };
  T.register({ ipcMain, dialog, getWindow: () => null, openWorkspace: async (p) => { opened = p; return { rootPath: p }; } });
  ok(handlers['tpl:packCreate']({}, 'x').then ? (await handlers['tpl:packCreate']({}, 'x')).error === 'no-pack' : false, 'paket seçilmeden oluşturma reddedilir');
  const pv = await handlers['tpl:packPick']();
  ok(pv.ok && pv.title === 'Demo' && pv.files.length === 1 && pv.files[0].path === 'a.txt' && !('text' in pv.files[0]), 'önizleme yalnız yol+boyut döner');
  ok((await handlers['tpl:packCreate']({}, '../x')).error === 'bad-name', 'kötü ad diyalogdan önce reddedilir');
  const parent = path.join(tmp, 'ust'); fs.mkdirSync(parent);
  next = { canceled: false, filePaths: [parent] };
  const made = await handlers['tpl:packCreate']({}, 'site');
  ok(made.ok && opened === path.join(parent, 'site') && fs.readFileSync(path.join(parent, 'site', 'a.txt'), 'utf8') === 'site', 'paketten proje oluşturulur ve açılır');
  ok((await handlers['tpl:packCreate']({}, 'site2')).error === 'no-pack', 'başarıdan sonra bekleyen paket temizlenir');
  fs.writeFileSync(file, '{bozuk'); next = { canceled: false, filePaths: [file] };
  ok((await handlers['tpl:packPick']()).error === 'bad-json', 'bozuk dosya reddedilir');
  next = { canceled: true, filePaths: [] };
  ok((await handlers['tpl:packPick']()).error === 'canceled', 'diyalog iptali');

  const ui = fs.readFileSync(path.join(ROOT, 'src/components/NewProjectDialog.tsx'), 'utf8');
  ok(/packPick/.test(ui) && /packCreate/.test(ui) && /tplPackNote/.test(ui) && !/innerHTML/.test(ui), 'arayüz bağlı, paket içeriği HTML olarak basılmaz');
  const tx = fs.readFileSync(path.join(ROOT, 'src/i18n/uiTextEditor.ts'), 'utf8');
  ok(['tplPackBtn', 'tplPackNote', 'tplPackFiles', 'tplPackErr'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ntemplate-pack testleri geçti');
})();
