// Git çalışma ağaçları: ayrıştırıcı/doğrulayıcı (electron/git/worktree.cjs) + gerçek git ile IPC (list/add/remove) + sınıflandırma (yerel kanal).
// Çalışma: node scripts/tests/git-worktree.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };
const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};
const root = path.join(__dirname, '..', '..');
const W = require(path.join(root, 'electron/git/worktree.cjs'));

(async () => {
  // ---- Saf işlevler ----
  const porcelain = ['worktree /r/main', 'HEAD 1234567890abcdef', 'branch refs/heads/main', '', 'worktree /r/feat', 'HEAD abcdef1234567890', 'branch refs/heads/feat/x', 'locked', '', 'worktree /r/det', 'HEAD 0000000aaaa', 'detached', 'prunable gitdir file points to non-existent location', ''].join('\n');
  const L = W.parseWorktrees(porcelain);
  ok(L.length === 3 && L[0].isMain && !L[1].isMain && L[0].branch === 'main' && L[1].branch === 'feat/x' && L[0].head === '1234567', 'ayrıştırma: 3 ağaç, ilki ana, dal adı refs/heads önekinden arınmış, kısa HEAD');
  ok(L[1].locked && !L[0].locked && L[2].detached && L[2].prunable && L[2].branch === '', 'ayrıştırma: locked/detached/prunable bayrakları');
  ok(W.parseWorktrees('').length === 0 && W.parseWorktrees(null).length === 0 && W.parseWorktrees('HEAD abc\nbranch x\n').length === 0, 'boş/bozuk çıktıda boş liste');
  ok(W.parseWorktrees('worktree /a\r\nHEAD 1\r\n\r\nworktree /b\r\n').length === 2, 'CRLF çıktı ayrıştırılır');
  const abs = process.platform === 'win32' ? 'C:\\tmp\\wt' : '/tmp/wt';
  ok(W.validNewDir(abs) && !W.validNewDir('rel/dir') && !W.validNewDir('') && !W.validNewDir(5) && !W.validNewDir(abs + '\0x') && !W.validNewDir(abs + '/../x') && !W.validNewDir(abs + '/.git/x') && !W.validNewDir('/' + 'a'.repeat(W.MAX_PATH)), 'yeni klasör doğrulaması: mutlak, NUL/../.git yok, uzunluk sınırı');
  ok(W.removable(L, '/r/feat').reason === 'locked-worktree' && W.removable(L, '/r/main').reason === 'main-worktree' && W.removable(L, '/r/yok').reason === 'invalid-worktree' && W.removable(L, 5).reason === 'invalid-worktree' && W.removable(L, '/r/det').ok === true, 'kaldırma kuralları: kilitli/ana/bilinmeyen reddedilir, serbest ağaç kabul');

  // ---- Gerçek git ---- (gerçek yol: git uzun yolu yazar, Windows CI'da os.tmpdir() kısa ad `RUNNER~1` verir)
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-wt-')));
  const repo = path.join(tmp, 'repo');
  fs.mkdirSync(repo);
  const g = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' });
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@t.t'); g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false');
  fs.writeFileSync(path.join(repo, 'a.txt'), 'x\n'); g('add', '-A'); g('commit', '-q', '-m', 'ilk'); g('branch', 'var-olan');
  const { spawnSync } = require('child_process');
  const runGit = async (args, cwd) => { const r = spawnSync('git', args, { cwd, encoding: 'utf8' }); return { success: r.status === 0, stdout: r.stdout || '', stderr: r.stderr || '' }; };
  require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => p === repo || p === '/ok' });
  const call = (n, ...a) => handlers[n]({}, ...a);
  ok(typeof handlers['git:worktreeList'] === 'function' && typeof handlers['git:worktreeAdd'] === 'function' && typeof handlers['git:worktreeRemove'] === 'function', 'üç IPC kanalı kayıtlı');
  ok((await call('git:worktreeList', '/baska')).stderr === 'invalid-path' && (await call('git:worktreeAdd', '/baska', path.join(tmp, 'x'), 'a', true)).stderr === 'invalid-path' && (await call('git:worktreeRemove', '/baska', '/x')).stderr === 'invalid-path', 'yol doğrulaması her kanalda (yerel kanal: GitHub oturumu istemez)');
  let r = await call('git:worktreeList', repo);
  ok(r.success && r.worktrees.length === 1 && r.worktrees[0].isMain && r.worktrees[0].branch === 'main', 'başlangıçta yalnız ana ağaç');
  const d1 = path.join(tmp, 'wt-yeni');
  ok((await call('git:worktreeAdd', repo, d1, 'feat/yeni', true)).success && fs.existsSync(path.join(d1, 'a.txt')), 'yeni dalla çalışma ağacı eklendi');
  r = await call('git:worktreeList', repo);
  ok(r.worktrees.length === 2 && r.worktrees.some((w) => w.branch === 'feat/yeni' && !w.isMain), 'liste 2 ağaç gösterir');
  const d2 = path.join(tmp, 'wt-var');
  ok((await call('git:worktreeAdd', repo, d2, 'var-olan', false)).success, 'var olan dal için çalışma ağacı eklendi');
  ok((await call('git:worktreeAdd', repo, path.join(tmp, 'wt-3'), 'main', false)).success === false, 'başka ağaçta açık dal ikinci kez eklenemez (git reddeder)');
  const bad = [['rel/yol', 'x', true, 'invalid-path'], [path.join(tmp, 'q'), '-x', true, 'invalid-branch'], [path.join(tmp, 'q'), 'a b', true, 'invalid-branch'], [path.join(tmp, 'q'), 'ok', 'evet', 'invalid-args'], [tmp + path.sep + '..' + path.sep + 'q', 'ok', true, 'invalid-path']];
  for (const [d, b, c, code] of bad) ok((await call('git:worktreeAdd', repo, d, b, c)).stderr === code, `reddedilir: ${JSON.stringify([path.basename(String(d)), b, c])} → ${code}`);
  fs.mkdirSync(path.join(tmp, 'dolu')); fs.writeFileSync(path.join(tmp, 'dolu', 'f'), '1');
  ok((await call('git:worktreeAdd', repo, path.join(tmp, 'dolu'), 'ok2', true)).stderr === 'dir-not-empty', 'dolu klasöre eklenmez');
  ok((await call('git:worktreeRemove', repo, repo)).stderr === 'main-worktree', 'ana çalışma ağacı kaldırılamaz');
  ok((await call('git:worktreeRemove', repo, path.join(tmp, 'yok'))).stderr === 'invalid-worktree' && (await call('git:worktreeRemove', repo, '-f')).stderr === 'invalid-worktree', 'listede olmayan yol/bayrak benzeri değer reddedilir');
  fs.writeFileSync(path.join(d1, 'kirli.txt'), 'x');
  const dirty = await call('git:worktreeRemove', repo, d1);
  ok(dirty.success === true || fs.existsSync(d1), 'izlenmeyen dosya varken zorlamadan kaldırma: ya git reddeder ya yalnız izlenmeyeni siler (klasör kaybı yok)');
  fs.rmSync(path.join(d1, 'kirli.txt'), { force: true });
  fs.appendFileSync(path.join(d1, 'a.txt'), 'degisti\n');
  const dirty2 = await call('git:worktreeRemove', repo, d1);
  ok(dirty2.success === false && fs.existsSync(path.join(d1, 'a.txt')), 'değişikliği olan ağaç zorlamadan kaldırılmaz (veri kaybı yok)', JSON.stringify(dirty2).slice(0, 160));
  g('-C', d1, 'checkout', '--', 'a.txt');
  ok((await call('git:worktreeRemove', repo, d1)).success && !fs.existsSync(d1), 'temiz ağaç kaldırıldı');
  ok((await call('git:worktreeRemove', repo, d2)).success, 'ikinci ağaç kaldırıldı');
  r = await call('git:worktreeList', repo);
  ok(r.worktrees.length === 1, 'sonunda yalnız ana ağaç kaldı');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\ngit-worktree testleri geçti');
})();
