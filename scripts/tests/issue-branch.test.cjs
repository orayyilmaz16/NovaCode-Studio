// GT11: issue'dan dal adı, PR gövdesine atıf ve issue listesi normalleştirme.
const assert = require('node:assert/strict');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const B = await vite.ssrLoadModule('/src/services/issueBranch.ts');
    ok(B.issueBranchName(123, 'Giriş ekranı çöküyor!') === '123-giris-ekrani-cokuyor', 'Türkçe karakterler ASCII\'ye, tire ile birleşir');
    ok(B.issueBranchName(7, 'IŞIK İyileştirme') === '7-isik-iyilestirme', 'büyük İ/I doğru çevrilir');
    ok(B.issueBranchName(5, '').length > 0 && B.issueBranchName(5, '???') === '5', 'başlık boşsa yalnız numara');
    const long = B.issueBranchName(42, 'a'.repeat(200));
    ok(long.length <= 50 && long.startsWith('42-') && !long.endsWith('-'), 'uzun başlık 50 karakterde kesilir, tire ile bitmez');
    ok(/^[a-z0-9-]+$/.test(B.issueBranchName(9, 'x/../y ~^: z\u0000 ..lock')), 'git ref için tehlikeli karakter kalmaz');
    ok(B.issueBranchName(0, 'x') === '' && B.issueBranchName(1.5, 'x') === '' && B.issueBranchName(-2, 'x') === '', 'geçersiz numara boş döner');
    ok(B.issueFromBranch('123-giris') === 123 && B.issueFromBranch('123') === 123 && B.issueFromBranch('feat/123') === 0 && B.issueFromBranch('1234567890-x') === 0 && B.issueFromBranch(null) === 0, 'dal adından issue numarası');
    ok(B.withIssueRef('Açıklama', '12-x') === 'Açıklama\n\nRefs #12' && B.withIssueRef('', '12-x') === 'Refs #12', 'PR gövdesine Refs eklenir (kapatmaz)');
    ok(B.withIssueRef('Closes #12', '12-x') === 'Closes #12' && B.withIssueRef('bkz #123', '12-x') === 'bkz #123\n\nRefs #12' && B.withIssueRef('x', 'main') === 'x', 'zaten atıf varsa dokunmaz; #123, #12 sayılmaz; issue dalı değilse dokunmaz');
  } finally { await vite.close(); }
  const P = require(path.join(root, 'electron/git/github-pr.cjs'));
  const raw = [
    { number: 1, title: 'Hata', user: { login: 'a' }, labels: [{ name: 'bug' }, { name: 5 }], html_url: 'https://github.com/o/r/issues/1' },
    { number: 2, title: 'Bir PR', pull_request: {}, html_url: 'https://github.com/o/r/pull/2' },
    { number: 'x', title: 'bozuk' }, null,
    { number: 3, title: 'T\u0000' + 'u'.repeat(500), html_url: 'http://evil.example/x', labels: 'yok' }
  ];
  const r = P.normalizeIssues(raw);
  ok(r.length === 2 && r[0].number === 1 && r[0].labels.join() === 'bug' && r[0].author === 'a', 'PR\'lar ve bozuk kayıtlar süzülür, etiketler okunur');
  ok(r[1].url === '' && r[1].title.length === 200 && !r[1].title.includes('\u0000') && Array.isArray(r[1].labels) && r[1].labels.length === 0, 'https://github.com dışı bağlantı atılır, başlık kırpılır, etiket dizi değilse boş');
  ok(P.normalizeIssues(null).length === 0 && P.normalizeIssues(Array.from({ length: 100 }, (_, i) => ({ number: i + 1, title: 't' }))).length === P.CAP.prs, 'boş girdi ve üst sınır');
  console.log(`issue-branch: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
