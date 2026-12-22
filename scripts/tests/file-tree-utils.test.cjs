// Dosya ağacı yardımcıları (src/services/fileTreeUtils.ts, App.tsx'ten taşındı): bulma, düzleştirme, derinlik koruması, App bağı.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
(async () => {
  const file = path.join(ROOT, 'src', 'services', 'fileTreeUtils.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const f = (id) => ({ id, type: 'file' });
  const d = (id, ...children) => ({ id, type: 'folder', children });
  const tree = [d('src', f('src/a.ts'), d('src/ui', f('src/ui/b.tsx'))), f('readme'), d('bos')];
  ok(m.findItem(tree, 'src/ui/b.tsx')?.id === 'src/ui/b.tsx' && m.findItem(tree, 'src/ui')?.type === 'folder', 'findItem: iç içe dosya ve klasörü bulur');
  ok(m.findItem(tree, 'yok') === undefined && m.findItem([], 'x') === undefined, 'findItem: yoksa ya da boş ağaçta undefined');
  ok(m.getAllFiles(tree).map((x) => x.id).join() === 'src/a.ts,src/ui/b.tsx,readme', 'getAllFiles: yalnız dosyalar, ağaç sırasıyla');
  ok(m.getAllFiles([]).length === 0 && m.getAllFiles([d('x', d('y'))]).length === 0, 'getAllFiles: boş ve dosyasız ağaç');
  let deep = f('derin'); for (let i = 0; i < 400; i++) deep = d('k' + i, deep);
  ok(m.findItem([deep], 'derin') === undefined && m.getAllFiles([deep]).length === 0, 'aşırı derin ağaçta derinlik sınırı çalışır (taşma yok)');
  const same = tree[0]; ok(m.findItem(tree, 'src') === same, 'findItem: aynı nesneyi döndürür (kopya değil)');
  ok(m.duplicateName('a.txt', ['a.txt']) === 'a copy.txt', 'duplicateName: uzantı korunur ("a copy.txt")');
  ok(m.duplicateName('a.txt', ['a.txt', 'a copy.txt']) === 'a copy 2.txt' && m.duplicateName('a.txt', ['a.txt', 'a copy.txt', 'a copy 2.txt']) === 'a copy 3.txt', 'duplicateName: çakışınca sayaç artar');
  ok(m.duplicateName('dir.v2', ['dir.v2'], true) === 'dir.v2 copy', 'duplicateName: klasörde uzantı aranmaz');
  ok(m.duplicateName('.env', ['.env']) === '.env copy' && m.duplicateName('arşiv.tar.gz', []) === 'arşiv.tar copy.gz', 'duplicateName: nokta ile başlayan dosya ve çift uzantı');
  ok(m.duplicateName('A.TXT', ['a copy.txt', 'A.TXT']) === 'A copy 2.TXT', 'duplicateName: büyük/küçük harfe duyarsız çakışma');
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  ok(/import \{ findItem, getAllFiles \} from '\.\/services\/fileTreeUtils'/.test(app) && !/const findItem = /.test(app) && !/const getAllFiles = /.test(app), 'App.tsx yardımcıları servisten alır, yerel kopya yok');
  // Çoğalt: menü satırı, App bağı, köprü ve 8 dilli metin
  const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  ok(/expDuplicate'\)[^\n]*onDuplicate\?\.\(item\)/.test(rd('src/components/FileTree.tsx')) && /onDuplicate=\{eDuplicate\}/.test(app), 'Çoğalt: bağlam menüsü satırı App\'e bağlı');
  ok(/copyItem: \(srcPath, destPath\) => ipcRenderer\.invoke\('fs:copyItem'/.test(rd('electron-preload.cjs')) && /copyItem: \(srcPath: string/.test(rd('src/types.ts')), 'Çoğalt: köprü ve tür tanımlı');
  const tree2 = rd('src/components/FileTree.tsx');
  ok(/closest\?\.\('input, textarea'\)/.test(tree2) && /pasteInto\(targetDir\(item\)\)/.test(tree2) && /onPaste=\{ePaste\}/.test(app) && /handlePaste/.test(rd('src/services/useFileOperations.ts')), 'Kopyala/Kes/Yapıştır: menü, Ctrl+C/X/V (giriş alanında devre dışı) ve App bağı');
  ok(/const cut = [^\n]*\n[^\n]*normPath\(src\.path\.slice\(0, cut\)\) === normPath\(targetDir\)\) continue;/.test(rd('src/services/useFileOperations.ts')), 'Yapıştır: aynı klasöre kesip yapıştırmak taşımayı denemez');
  // Çoklu seçim: iç içe kayıtlar elenir; seçim tıklaması, Ctrl+A, Esc ve toplu eylemler bağlı
  const pi = (...p) => p.map((x) => ({ path: x }));
  ok(m.dropNested(pi('C:\\w\\a', 'C:\\w\\a\\b.txt', 'C:\\w\\c.txt')).map((x) => x.path).join('|') === 'C:\\w\\a|C:\\w\\c.txt', 'dropNested: klasörün içindeki seçili öğe ayrıca işlenmez');
  ok(m.dropNested(pi('/w/ab', '/w/a')).length === 2 && m.dropNested(pi('/w/A/', '/w/a/x')).length === 1, 'dropNested: önek kardeşi (ab/a) iç içe sayılmaz; büyük/küçük harf ve sondaki ayırıcı yok sayılır');
  ok(m.dropNested([{ path: undefined }, { path: '/w/a' }]).length === 1 && m.dropNested([]).length === 0, 'dropNested: yolu olmayan atılır, boş girdi boş döner');
  const tree3 = rd('src/components/FileTree.tsx');
  ok(/const clickPick = /.test(tree3) && /e\.shiftKey && from/.test(tree3) && /e\.ctrlKey \|\| e\.metaKey\) \{\n\s+setPicked/.test(tree3) && /if \(clickPick\(e, item\)\) return;/.test(tree3), 'çoklu seçim: Shift/Ctrl+tık seçimi, tıklama dosya açmadan döner');
  ok(/key\.toLowerCase\(\) === 'a'/.test(tree3) && /case 'Escape':/.test(tree3) && /askDelete\(targetsFor\(cur\.node\.item\)\)/.test(tree3) && /dragItems\.current = targetsFor\(item\)/.test(tree3), 'çoklu seçim: Ctrl+A, Esc, toplu silme ve toplu sürükleme bağlı');
  ok(/t\('expSelectedCount'\)/.test(tree3) && /t\('expDeleteManyConfirm'\)/.test(tree3), 'çoklu seçim: menü başlığı ve toplu silme onayı');
  const ui = rd('src/i18n/uiText.ts');
  ok(['expDuplicate', 'expDuplicateDone', 'expDuplicateFail', 'expCopy', 'expCut', 'expPaste', 'expDeleteManyConfirm', 'expSelectedCount'].every((k) => new RegExp(`${k}: \\{\\n\\s+tr: [^\\n]*en: [^\\n]*de: [^\\n]*ru: [^\\n]*ar: [^\\n]*es: [^\\n]*fr: [^\\n]*az: `).test(ui)), 'Çoğalt: metinler 8 dilde');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm ağaç yardımcısı testleri geçti');
})();
