// Görevler ve gezgin eklenti noktası (src/services/tasks.ts): şema doğrulama, ${file} vb. yer tutucular ve kabuk enjeksiyonu reddi.
// Çalıştırma: node scripts/tests/tasks.test.cjs
const { appSource } = require('./_app-src.cjs');
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = globalThis.window || {};
    const T = await vite.ssrLoadModule('/src/services/tasks.ts');
    const v = T.validateTasks({ tasks: [
      { label: 'Derle', command: 'npm run build' },
      { label: 'Dosyayı işle', command: 'node tool.js ${file}', explorer: 'file' },
      { label: 'Klasör', command: 'ls ${dir}', explorer: 'folder' },
      { label: 'Kötü tür', command: 'x', explorer: 'her-yer' },
      { label: 'Satır sonu', command: 'a\nb' },
    ] });
    ok(v.tasks.length === 3 && v.invalid === 2, 'şema: geçerli 3, geçersiz 2 (bilinmeyen explorer türü, satır sonu)', JSON.stringify(v));
    ok(v.tasks[0].explorer === undefined && v.tasks[1].explorer === 'file' && v.tasks[2].explorer === 'folder', 'explorer alanı yalnız file/folder/any olarak okunur');
    ok(T.showsFor(v.tasks[1], false) && !T.showsFor(v.tasks[1], true) && T.showsFor(v.tasks[2], true) && !T.showsFor(v.tasks[2], false) && !T.showsFor(v.tasks[0], false), 'menüde: dosya görevi yalnız dosyada, klasör görevi yalnız klasörde, işaretsiz görev hiçbirinde');
    ok(T.showsFor({ label: 'a', command: 'b', source: 'nova', explorer: 'any' }, true) && T.showsFor({ label: 'a', command: 'b', source: 'nova', explorer: 'any' }, false), 'any her iki türde görünür');

    const vars = { file: 'C:\\Proje\\a b\\x.ts', rel: 'a b/x.ts', dir: 'C:\\Proje\\a b', name: 'x.ts' };
    ok(T.expandItemVars('node t.js ${file} --r ${rel} --d ${dir} --n ${name}', vars) === 'node t.js "C:\\Proje\\a b\\x.ts" --r "a b/x.ts" --d "C:\\Proje\\a b" --n "x.ts"', 'yer tutucular tırnaklı değerle dolar (boşluklu yol dahil)');
    ok(T.expandItemVars('npm test', vars) === 'npm test' && T.usesItemVars('x ${file}') && !T.usesItemVars('npm test'), 'yer tutucusuz komut değişmez; usesItemVars doğru');
    for (const evil of ['a";calc;"b.txt', "a'b.txt", 'a$(whoami).txt', 'a`id`.txt', 'a&b.txt', 'a|b.txt', 'a>b.txt', 'a%PATH%.txt', 'a;b.txt', 'a!b.txt', 'a^b.txt', 'a\nb.txt', 'a*b.txt', 'a(b).txt']) {
      ok(T.expandItemVars('run ${file}', { ...vars, file: evil }) === null, `kabuk özel karakterli yol reddedilir: ${JSON.stringify(evil)}`);
    }
    ok(T.expandItemVars('run ${file}', { ...vars, file: '' }) === null, 'boş değer reddedilir');
    const calls = [];
    globalThis.__calls = calls;
    ok((await T.loadItemTasks(null)).length === 0 && (await T.loadItemTasks('ssh://h/p')).length === 0, 'klasör yokken ve uzak (ssh://) çalışma alanında menü görevi yok');
    ok(await T.runItemTask(v.tasks[1], { path: 'C:\\x\\a;b.txt', name: 'a;b.txt' }, 'C:\\x') === false, 'güvensiz yolda runItemTask hiçbir şey çalıştırmadan false döner');
    ok(await T.runItemTask(v.tasks[1], { name: 'yolsuz' }, 'C:\\x') === false, 'yolu olmayan öğe için false');
    const app = appSource();
    const tree = fs.readFileSync(path.join(root, 'src/components/FileTree.tsx'), 'utf8');
    ok(/loadItemTasks=\{eLoadItemTasks\}/.test(app) && /runItemTask\(task, item, rootRef\.current\)/.test(app), 'App görevleri gezgine bağlar; çalıştırma runTask güven denetiminden geçer');
    ok(/loadItemTasks\?\.\(\)\.then\(setItemTasks\)/.test(tree) && /showsFor\(x, item\.type === 'folder'\)/.test(tree), 'gezgin menü açılırken görevleri yükler ve türe göre süzer');
    ok(/runTask\(\{ \.\.\.task, command \}, root\)/.test(fs.readFileSync(path.join(root, 'src/services/tasks.ts'), 'utf8')), 'öğe görevi de runTask üzerinden çalışır (güvenilmeyen klasörde komut gösterilip onay istenir)');
    // TR3: görev ortam değişkenleri
    const TX = await vite.ssrLoadModule('/src/services/terminalText.ts');
    const ev = T.validateTasks({ tasks: [
      { label: 'Ortamlı', command: 'npm test', env: { NODE_ENV: 'test', API_URL: 'http://localhost:3000' } },
      { label: 'Gizli ad', command: 'x', env: { API_KEY: 'abc' } },
      { label: 'Kötü değer', command: 'x', env: { A: 'a; rm -rf /' } },
      { label: 'Kötü ad', command: 'x', env: { 'A B': '1' } },
      { label: 'Dizi', command: 'x', env: ['a'] },
    ] });
    ok(ev.tasks.length === 1 && ev.tasks[0].env.NODE_ENV === 'test' && ev.invalid === 4, 'env: yalnız güvenli ad/değer kabul; gizli görünen ad, kabuk karakteri, kötü ad, dizi reddedilir', JSON.stringify(ev));
    ok(TX.envCommand('powershell', 'NODE_ENV', 'test') === "$env:NODE_ENV='test'" && TX.envCommand('cmd', 'A', 'b') === 'set "A=b"' && TX.envCommand('gitbash', 'A', 'b') === "export A='b'" && TX.envCommand('nu', 'A', 'b') === '$env.A = "b"', 'envCommand: kabuğa uygun komut');
    ok(TX.envCommand('powershell', 'TOKEN', 'x') === null && TX.envCommand('cmd', 'A', 'x"&calc') === null, 'envCommand: gizli ad ve güvensiz değer null');
    const term = fs.readFileSync(path.join(root, 'src/components/Terminal.tsx'), 'utf8');
    ok(/d\.action === 'env' && d\.vars/.test(term) && /slice\(0, 20\)/.test(term) && /envCommand\(active\?\.shell/.test(term), 'Terminal: env eylemi etkin kabuğa göre, en çok 20');
  } finally {
    await vite.close();
  }
  if (fails) { console.error(`${fails} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Görev ve gezgin eklenti noktası testleri geçti');
})().catch((e) => { console.error('HATA', e.message); process.exit(1); });
