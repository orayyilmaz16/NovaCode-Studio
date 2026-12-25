// Etkileşimli rebase arayüz mantığı (src/services/gitRebase.ts) ve panel bağlantıları.
// Çalışma: node scripts/tests/git-rebase-ui.test.cjs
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
    const G = await vite.ssrLoadModule('/src/services/gitRebase.ts');
    const commits = [{ hash: 'c'.repeat(40), short: 'ccccccc', subject: 'uc', pushed: false }, { hash: 'b'.repeat(40), short: 'bbbbbbb', subject: 'iki', pushed: true }, { hash: 'a'.repeat(40), short: 'aaaaaaa', subject: 'bir', pushed: false }];
    let rows = G.rowsFromCommits(commits);
    ok(rows.map((r) => r.subject).join() === 'bir,iki,uc' && rows.every((r) => r.action === 'pick'), 'satırlar eskiden yeniye çevrilir, hepsi pick');
    ok(G.problemOf(rows) === null && !G.isChanged(rows, rows.map((r) => r.hash)), 'başlangıçta sorun yok, değişiklik yok');
    ok(G.anyPushed(rows), 'yayınlanmış commit varsa bayrak');
    rows = G.setAction(rows, 0, 'squash');
    ok(G.problemOf(rows) === 'first-cannot-squash', 'ilk satır squash → sorun');
    rows = G.setAction(rows, 0, 'drop');
    ok(G.problemOf(rows) === null, 'ilk drop, ikinci pick → sorun yok');
    rows = G.setAction(G.setAction(rows, 1, 'drop'), 2, 'drop');
    ok(G.problemOf(rows) === 'nothing-left', 'hepsi drop → nothing-left');
    rows = G.setAction(G.rowsFromCommits(commits), 1, 'reword');
    ok(G.problemOf(rows) === null && G.toPlan(rows)[1].message === 'iki', 'reword: varsayılan ileti = mevcut konu');
    rows = G.setMessage(rows, 1, '   ');
    ok(G.problemOf(rows) === 'empty-message', 'boş reword iletisi → sorun');
    ok(G.setMessage(rows, 1, 'x'.repeat(6000))[1].message.length === 5000, 'ileti 5000 karakterle sınırlı');
    const base = G.rowsFromCommits(commits);
    const moved = G.moveRow(base, 0, 1);
    ok(moved.map((r) => r.subject).join() === 'iki,bir,uc' && G.isChanged(moved, base.map((r) => r.hash)), 'taşıma sırayı değiştirir ve değişiklik sayılır');
    ok(G.moveRow(base, 0, -1).map((r) => r.subject).join() === 'bir,iki,uc' && G.moveRow(base, 2, 1).length === 3 && G.moveRow(base, 9, 1).length === 3 && G.moveRow(base, 1.5, 1).length === 3, 'sınır dışı taşıma etkisiz');
    ok(G.toPlan(G.setAction(base, 2, 'fixup'))[2].message === undefined && !('message' in G.toPlan(base)[0]), 'plan: yalnız reword ileti taşır');
    ok(base[0].action === 'pick', 'giriş dizisi değiştirilmez (saf)');
    const panel = rd('src/components/GitRebasePanel.tsx'), gp = rd('src/components/GitPanel.tsx');
    ok(/useConfirm/.test(panel) && /danger: true/.test(panel) && /scmRbConfirm/.test(panel) && /<GitRebasePanel /.test(gp), 'uygulamadan önce tehlikeli-onay; panel bağlı');
    ok(!/innerHTML/.test(panel), 'HTML basılmaz');
    const tx = rd('src/i18n/uiTextScm.ts');
    const keys = ['scmRbTitle', 'scmRbCount', 'scmRbLoad', 'scmRbHint', 'scmRbApply', 'scmRbUp', 'scmRbDown', 'scmRbMsg', 'scmRbAct_pick', 'scmRbAct_reword', 'scmRbAct_squash', 'scmRbAct_fixup', 'scmRbAct_drop', 'scmRbConfirm', 'scmRbPushed', 'scmRbDone', 'scmRbConflict', 'scmRbFail', 'scmRbDirty', 'scmRbBusy', 'scmRbBad', 'scmRbProb_nothing-left', 'scmRbProb_first-cannot-squash', 'scmRbProb_empty-message'];
    ok(keys.every((k) => { const i = tx.search(new RegExp(`^\\s*'?${k}'?: \\{`, 'm')); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'rebase metinleri 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ngit-rebase-ui testleri geçti');
})();
