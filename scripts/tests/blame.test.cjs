// Satır blame yardımcıları (src/services/blame.ts) ve durum çubuğu/IPC/preload bağları (kaynak denetimi).
// Git davranışının kendisi scripts/tests/git.test.cjs içinde gerçek git ile sınanır.
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) failed++; };

(async () => {
  const file = path.join(root, 'src', 'services', 'blame.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(rd('src/services/blame.ts'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));

  ok(m.relativeToRoot('C:\\proj', 'C:\\proj\\src\\a.ts') === 'src/a.ts', 'relativeToRoot: Windows yolu → ileri eğik çizgili göreli yol');
  ok(m.relativeToRoot('/home/u/p/', '/home/u/p/a.ts') === 'a.ts', 'relativeToRoot: sondaki eğik çizgi yok sayılır');
  ok(m.relativeToRoot('C:\\Proj', 'c:\\proj\\X.ts') === 'X.ts', 'relativeToRoot: sürücü/klasör büyük-küçük harf farkı');
  ok(m.relativeToRoot('/a/b', '/a/bc/x.ts') === null, 'relativeToRoot: önek benzeri başka klasör reddedilir');
  ok(m.relativeToRoot('/a/b', '/a/b') === null && m.relativeToRoot('', '/a/b/x') === null, 'relativeToRoot: kökün kendisi ve boş kök null');

  const git = rd('electron/git/git.cjs');
  ok(/ipcMain\.handle\('git:blameLine', guard\(/.test(git) && /safeRelPaths\(repoPath, \[relPath\]\)/.test(git) && /Number\.isInteger\(line\)/.test(git), 'IPC: guard + yol doğrulama + tamsayı satır');
  ok(/'blame', '-L', `\$\{line\},\$\{line\}`, '--porcelain', '--'/.test(git), 'IPC: tek satır, porcelain, "--" ile (seçenek enjeksiyonu yok)');
  ok(/gitBlameLine/.test(rd('electron-preload.cjs')) && /gitBlameLine/.test(rd('src/types.ts')), 'preload ve tür bildirimi var');
  const sc = rd('src/components/StatusCursor.tsx');
  ok(/export const StatusBlame/.test(sc) && /window\.setTimeout\(\(\) => \{[\s\S]*350\)/.test(sc) && /if \(live\)/.test(sc), 'durum çubuğu: 350 ms gecikme, eski yanıt yeni satırı ezmez');
  ok(/<StatusBlame repo=\{currentRootPath\}/.test(appSource()) && /gitStatus\.isRepo/.test(appSource()), 'App: yalnız git deposunda ve dosya açıkken gösterir');

  const gp = rd('src/components/GitPanel.tsx');
  const gsp = rd('src/components/GitStashPanel.tsx'); // stash satırları GitStashPanel'e taşındı (24.12.2026)
  ok(/gitStashFiles\(repo, next\)/.test(gsp) && /ref: `stash@\{\$\{s\.index\}\}`/.test(gsp), 'Git paneli: stash satırı dosyaları listeler, dosyaya tıklayınca fark açar');
  ok(/useFileHistoryRequest\(\)/.test(gp) && /gitFileLog\(currentRepoPath, histReq, 30\)/.test(gp), 'Git paneli: dosya geçmişi isteğini köprüden alıp listeler');
  ok(/onFileHistory=\{eFileHistory\}/.test(appSource()) && /requestFileHistory\(rel\)/.test(appSource()) && /expFileHistory/.test(rd('src/components/FileTree.tsx')), 'gezgin menüsü → App → köprü → Git paneli bağlı');
  const gc = rd('electron/git/git.cjs');
  ok(/ipcMain\.handle\('git:fileLog', guard\(/.test(gc) && /ipcMain\.handle\('git:stashFiles', guard\(/.test(gc) && /'--follow'/.test(gc) && /'--', rel\[0\]/.test(gc), 'IPC: guard + yol doğrulama + "--" ayracı');

  if (failed) { console.error(`${failed} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Blame testleri geçti');
})();
