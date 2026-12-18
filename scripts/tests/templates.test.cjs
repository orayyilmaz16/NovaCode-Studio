// Başlangıç şablonları testleri: ad doğrulama, üzerine yazmama, yol kaçışı, içerik geçerliliği, IPC kaydı, 8 dil.
// Çalıştırma: node scripts/tests/templates.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const mod = require(path.join(ROOT, 'electron', 'workspace', 'templates.cjs'));

(async () => {
  // 1) Ad doğrulama
  for (const n of ['proje', 'my-app_1', 'a.b', 'A1']) ok(mod.validName(n), 'geçerli ad: ' + n);
  for (const n of ['', '.gizli', '-x', '../x', 'a/b', 'a\\b', 'a b', 'proje.', 'x'.repeat(65), 'CON', 'nul.txt', 'a..b', 'ç', null, 7]) ok(!mod.validName(n), 'geçersiz ad reddedilir: ' + JSON.stringify(n));

  // 2) Yazma: her şablon, üzerine yazmama
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-tpl-'));
  for (const t of mod.TEMPLATES) {
    const dir = path.join(tmp, 'p-' + t.id);
    const r = await mod.writeTemplate(t.id, dir, 'demo');
    ok(r.files === Object.keys(t.files).length, t.id + ': tüm dosyalar yazıldı');
    const all = Object.keys(t.files).every((f) => fs.existsSync(path.join(dir, f)));
    ok(all, t.id + ': dosyalar diskte');
    const left = Object.keys(t.files).some((f) => /\{\{name\}\}/.test(fs.readFileSync(path.join(dir, f), 'utf8')));
    ok(!left, t.id + ': {{name}} yer tutucusu kalmadı');
    let again = null;
    try { await mod.writeTemplate(t.id, dir, 'demo'); } catch (e) { again = e; }
    ok(again && again.code === 'EEXIST', t.id + ': var olan klasöre yazılmaz (EEXIST)');
  }
  // içerik geçerliliği
  const pkg = JSON.parse(fs.readFileSync(path.join(tmp, 'p-node', 'package.json'), 'utf8'));
  ok(pkg.name === 'demo' && pkg.scripts.start, 'node: package.json geçerli');
  const nb = JSON.parse(fs.readFileSync(path.join(tmp, 'p-notebook', 'notebook.ipynb'), 'utf8'));
  ok(nb.nbformat === 4 && nb.cells.length === 2 && nb.cells[1].cell_type === 'code', 'notebook: nbformat 4, iki hücre');
  const http = fs.readFileSync(path.join(tmp, 'p-http', 'requests.http'), 'utf8');
  ok(/\{\{host\}\}/.test(http) && /"hello": "demo"/.test(http), 'http: {{host}} korunur, ad yerleşir');

  const api = fs.readFileSync(path.join(tmp, 'p-api', 'server.js'), 'utf8');
  ok(/127\.0\.0\.1/.test(api) && !/0\.0\.0\.0/.test(api), 'api: yalnız yerel adreste dinler');
  ok(/mermaid/.test(fs.readFileSync(path.join(tmp, 'p-notes', 'README.md'), 'utf8')), 'notes: Mermaid örneği var');

  const rp = JSON.parse(fs.readFileSync(path.join(tmp, 'p-react', 'package.json'), 'utf8'));
  ok(rp.name === 'demo' && rp.dependencies.react && rp.devDependencies.vite && !/postinstall|preinstall/.test(JSON.stringify(rp.scripts)), 'react: ad yerleşir, yaşam döngüsü betiği yok');
  ok(/127\.0\.0\.1/.test(fs.readFileSync(path.join(tmp, 'p-react', 'vite.config.js'), 'utf8')), 'react: geliştirme sunucusu yalnız yerel adreste');
  const fl = fs.readFileSync(path.join(tmp, 'p-flask', 'app.py'), 'utf8');
  ok(/host='127\.0\.0\.1'/.test(fl) && !/0\.0\.0\.0|debug=True/.test(fl), 'flask: yalnız yerel adreste, debug kapalı');

  // 3) Kötü girdiler
  let e1 = null; try { await mod.writeTemplate('yok', path.join(tmp, 'x1'), 'demo'); } catch (e) { e1 = e; }
  ok(e1 && e1.message === 'bad-template' && !fs.existsSync(path.join(tmp, 'x1')), 'bilinmeyen şablon: hiçbir şey oluşmaz');
  let e2 = null; try { await mod.writeTemplate('web', path.join(tmp, 'x2'), '../kacis'); } catch (e) { e2 = e; }
  ok(e2 && e2.message === 'bad-name' && !fs.existsSync(path.join(tmp, 'x2')), 'kötü ad: hiçbir şey oluşmaz');
  // mevcut DOSYA üzerine klasör açılmaz
  fs.writeFileSync(path.join(tmp, 'dosya'), 'x');
  let e3 = null; try { await mod.writeTemplate('web', path.join(tmp, 'dosya'), 'dosya'); } catch (e) { e3 = e; }
  ok(e3 && e3.code === 'EEXIST' && fs.readFileSync(path.join(tmp, 'dosya'), 'utf8') === 'x', 'var olan dosyanın üzerine yazılmaz');
  // sabit şablon dosya yolları göreli ve kaçışsız
  const bad = mod.TEMPLATES.flatMap((t) => Object.keys(t.files)).filter((f) => path.isAbsolute(f) || f.split(/[\\/]/).includes('..'));
  ok(bad.length === 0, 'şablon yolları göreli ve ".." içermez', bad.join(','));

  // 4) IPC kaydı: diyalog iptali, kötü kimlik, başarılı akış (sahte bağımlılıklarla)
  const handlers = {};
  const ipcMain = { handle: (ch, fn) => { handlers[ch] = fn; } };
  let picked = path.join(tmp, 'ust'); fs.mkdirSync(picked);
  let canceled = false; let opened = null;
  mod.register({ ipcMain, dialog: { showOpenDialog: async () => ({ canceled, filePaths: [picked] }) }, getWindow: () => null, openWorkspace: async (p) => { opened = p; return { rootPath: p }; } });
  ok(Array.isArray(await handlers['tpl:list']()) && (await handlers['tpl:list']()).length === mod.TEMPLATES.length, 'tpl:list şablonları döndürür');
  ok((await handlers['tpl:create']({}, 'yok', 'a')).error === 'bad-template', 'tpl:create bilinmeyen şablonu reddeder');
  ok((await handlers['tpl:create']({}, 'web', '../a')).error === 'bad-name', 'tpl:create kötü adı diyalogdan ÖNCE reddeder');
  canceled = true;
  ok((await handlers['tpl:create']({}, 'web', 'a')).error === 'canceled', 'diyalog iptali: hata değil, iptal');
  canceled = false;
  const good = await handlers['tpl:create']({}, 'web', 'site');
  ok(good.ok === true && opened === path.join(picked, 'site') && fs.existsSync(path.join(picked, 'site', 'index.html')), 'başarılı akış: klasör yazıldı ve açıldı');
  ok((await handlers['tpl:create']({}, 'web', 'site')).error === 'exists', 'aynı ad ikinci kez: exists');

  // 5) Kayıt: ana süreç, preload, tip, 8 dil
  const main = fs.readFileSync(path.join(ROOT, 'electron-main.cjs'), 'utf8');
  ok(/templates\.cjs'\)\.register\(/.test(main), 'ana süreç modülü kaydediyor');
  const pre = fs.readFileSync(path.join(ROOT, 'electron-preload.cjs'), 'utf8');
  ok(/'tpl:list'/.test(pre) && /'tpl:create'/.test(pre), 'preload iki kanalı köprüler');
  const i18n = fs.readFileSync(path.join(ROOT, 'src', 'i18n', 'uiTextTemplates.ts'), 'utf8');
  const keys = [...i18n.matchAll(/^  '(\w+)': \{\n    (.+),\n  \},/gm)];
  ok(keys.length >= 19, 'metin anahtarları var (' + keys.length + ')');
  const miss = keys.filter((m) => !['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp('\\b' + l + ': "').test(m[2]))).map((m) => m[1]);
  ok(miss.length === 0, 'her anahtar 8 dilde', miss.join(','));

  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm şablon testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
