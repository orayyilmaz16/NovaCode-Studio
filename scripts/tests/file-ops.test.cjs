// Gezgin dosya oluşturma/silme (src/services/fileOps.ts): yol kurma, sekme eşleme, hata yolları, çöp kutusu → kalıcı silme onayı.
// Çalıştırma: node scripts/tests/file-ops.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const file = path.join(ROOT, 'src', 'services', 'fileOps.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const { buildTargetPath, tabIdsUnder, createOnDisk, deleteOnDisk } = m;
  const tr = (k) => ({ appCreateFail: 'CF {e}', appCreatedFile: 'CFILE {n}', appCreatedFolder: 'CDIR {n}', appDeleteFail: 'DF {e}', appDeleted: 'DEL {n}', appDeletePermanentConfirm: 'KALICI?' }[k] || k);

  // yol kurma
  ok(buildTargetPath('C:\\ws', 'a/b\\c.txt') === 'C:\\ws\\a\\b\\c.txt', 'Windows kökünde ayırıcılar \\ olur');
  ok(buildTargetPath('/home/u/ws/', 'x//y/') === '/home/u/ws/x/y', 'POSIX kökünde sondaki / ve boş parçalar atılır');
  ok(buildTargetPath('C:\\ws\\', 'f.js') === 'C:\\ws\\f.js', 'kökün sonundaki ayırıcı çiftlenmez');

  // sekme eşleme
  const open = [{ id: '1', path: 'C:\\ws\\src\\a.ts' }, { id: '2', path: 'C:\\ws\\srcx\\b.ts' }, { id: '3' }, { id: '4', path: 'C:\\WS\\SRC' }];
  ok(tabIdsUnder('c:/ws/src', open).join() === '1,4', 'klasör silinince altı ve kendisi (ayırıcı/harf bağımsız); "srcx" kardeşi etkilenmez');
  ok(tabIdsUnder('C:\\ws\\src\\a.ts', open).join() === '1', 'tek dosya yalnız kendi sekmesini kapatır');
  ok(tabIdsUnder('C:\\ws\\yok', open).length === 0, 'eşleşme yoksa boş');

  // oluşturma
  const mk = (over = {}) => {
    const calls = { logs: [], created: [], opened: [], refresh: 0 };
    const api = {
      createFile: async (p) => { calls.created.push(['f', p]); return over.res; },
      createFolder: async (p) => { calls.created.push(['d', p]); return over.res; },
    };
    return { calls, deps: { api, rootPath: 'C:\\ws', name: 'n.txt', isFolder: false, addLog: (t, x) => calls.logs.push([t, x]), t: tr, refreshTree: async () => { calls.refresh++; }, openCreated: async (p) => calls.opened.push(p) } };
  };
  let c = mk();
  ok((await createOnDisk(c.deps)) === true && c.calls.created[0].join() === 'f,C:\\ws\\n.txt' && c.calls.refresh === 1 && c.calls.opened[0] === 'C:\\ws\\n.txt', 'dosya: oluşturulur, ağaç yenilenir, açılır');
  ok(c.calls.logs[0].join() === 'info,CFILE n.txt', 'dosya: bilgi günlüğü');
  c = mk(); c.deps.isFolder = true; c.deps.name = 'a/b'; c.deps.parentDir = 'C:\\ws\\src';
  ok((await createOnDisk(c.deps)) === true && c.calls.created[0].join() === 'd,C:\\ws\\src\\a\\b' && c.calls.opened.length === 0, 'klasör: üst klasöre göre, iç içe, açılmaz');
  c = mk({ res: { success: false, error: 'exists' } });
  ok((await createOnDisk(c.deps)) === false && c.calls.refresh === 0 && c.calls.opened.length === 0 && c.calls.logs[0].join() === 'error,CF exists', 'hata: ağaç yenilenmez, açılmaz, hata günlüğü');
  c = mk({ res: { success: false } });
  ok((await createOnDisk(c.deps)) === false && c.calls.logs[0][1] === 'CF n.txt', 'hata metni yoksa ad gösterilir');
  c = mk({ res: undefined });
  ok((await createOnDisk(c.deps)) === true, 'dönüş değeri olmayan eski API başarı sayılır');

  // silme
  const mkd = (results, confirmAns = true) => {
    const calls = { del: [], closed: [], logs: [], tree: 0, git: 0, confirms: 0 };
    let i = 0;
    return { calls, deps: {
      api: { deleteItem: async (p, o) => { calls.del.push([p, !!(o && o.permanent)]); return results[Math.min(i++, results.length - 1)]; } },
      file: { name: 'src', path: 'C:\\ws\\src' }, openFiles: open, confirm: () => { calls.confirms++; return confirmAns; },
      addLog: (t, x) => calls.logs.push([t, x]), t: tr, closeTabs: (ids) => calls.closed.push(ids.join()), reloadTree: async () => { calls.tree++; }, refreshGit: () => { calls.git++; },
    } };
  };
  let d = mkd([{ success: true }]);
  ok((await deleteOnDisk(d.deps)) === true && d.calls.closed[0] === '1,4' && d.calls.tree === 1 && d.calls.git === 1 && d.calls.logs[0].join() === 'warn,DEL src' && d.calls.confirms === 0, 'çöp kutusuna taşıma: sekmeler kapanır, ağaç+git yenilenir, onay sorulmaz');
  d = mkd([{ success: false, trashFailed: true }, { success: true }], true);
  ok((await deleteOnDisk(d.deps)) === true && d.calls.del.length === 2 && d.calls.del[1][1] === true && d.calls.confirms === 1, 'çöp kutusu başarısız + onay: kalıcı silinir');
  d = mkd([{ success: false, trashFailed: true }], false);
  ok((await deleteOnDisk(d.deps)) === false && d.calls.del.length === 1 && d.calls.closed.length === 0 && d.calls.logs[0][0] === 'error', 'onay reddedilirse hiçbir şey silinmez, sekme kapanmaz (B-03)');
  d = mkd([{ success: false, error: 'EPERM' }]);
  ok((await deleteOnDisk(d.deps)) === false && d.calls.confirms === 0 && d.calls.closed.length === 0 && d.calls.tree === 0 && d.calls.logs[0].join() === 'error,DF EPERM', 'diğer hata: onay sorulmaz, "Silindi" yazılmaz');
  d = mkd([undefined]);
  ok((await deleteOnDisk(d.deps)) === false && d.calls.logs[0].join() === 'error,DF src', 'boş yanıt hata sayılır');

  console.log(fails ? `\n${fails} hata` : '\nfile-ops testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
