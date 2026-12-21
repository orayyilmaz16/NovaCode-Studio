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
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  ok(/import \{ findItem, getAllFiles \} from '\.\/services\/fileTreeUtils'/.test(app) && !/const findItem = /.test(app) && !/const getAllFiles = /.test(app), 'App.tsx yardımcıları servisten alır, yerel kopya yok');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm ağaç yardımcısı testleri geçti');
})();
