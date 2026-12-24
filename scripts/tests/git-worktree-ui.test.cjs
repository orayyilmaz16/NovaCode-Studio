// Çalışma ağacı arayüzü: yardımcılar (src/services/gitWorktree.ts) ve GitPanel/GitWorktreePanel bağı.
// Çalışma: node scripts/tests/git-worktree-ui.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const W = await vite.ssrLoadModule('/src/services/gitWorktree.ts');
    ok(W.suggestWorktreeDir('/home/u/proje', 'feat/yeni dal') === '/home/u/proje-feat-yeni-dal', 'öneri: dal adı güvenli kısa ada çevrilir, depo yanına');
    ok(W.suggestWorktreeDir('C:\\Kod\\proje\\', 'fix/a') === 'C:\\Kod\\proje-fix-a', 'öneri: Windows yolu ayırıcıyı korur, sondaki ayırıcı atılır');
    ok(W.suggestWorktreeDir('/r', '***') === '/r-worktree' && W.suggestWorktreeDir('/r', '') === '/r-worktree', 'öneri: ad boşalırsa "worktree"');
    ok(W.suggestWorktreeDir('/r', 'x'.repeat(200)).length <= '/r-'.length + 60, 'öneri: ad uzunluğu sınırlı');
    ok(W.worktreeName('/a/b/c/') === 'c' && W.worktreeName('C:\\a\\b') === 'b' && W.worktreeName('') === '', 'kısa ad: son bölüm');
    const gp = rd('src/components/GitPanel.tsx');
    ok(/<GitWorktreePanel repo=\{repo\}/.test(gp) && /scmWtTitle/.test(gp), 'GitPanel: çalışma ağaçları bölümü bağlı');
    const wp = rd('src/components/GitWorktreePanel.tsx');
    ok(/useConfirm/.test(wp) && /await confirm\(/.test(wp) && wp.indexOf('await confirm(') < wp.indexOf('gitWorktreeRemove'), 'kaldırma uygulama içi onaydan sonra çağrılır');
    ok(!/window\.confirm|innerHTML/.test(wp) && /group-focus-within:block/.test(wp) && /aria-label=\{`\$\{t\('scmWtRemove'\)\}/.test(wp), 'tarayıcı onayı/innerHTML yok; kaldır düğmesi klavye odağında görünür ve adı var');
    ok(/!w\.isMain && !w\.locked/.test(wp), 'ana ve kilitli ağaçta kaldır düğmesi yok');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ngit-worktree-ui testleri geçti');
})();
