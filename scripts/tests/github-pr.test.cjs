// GitHub PR paneli: electron/git/github-pr.cjs biçimlendirici (ağsız) + IPC/arayüz bağlantıları.
// Çalışma: node scripts/tests/github-pr.test.cjs
const fs = require('fs');
const path = require('path');
const P = require('../../electron/git/github-pr.cjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const pulls = P.normalizePulls([
  { number: 7, title: 'T'.repeat(500), user: { login: 'ada' }, draft: true, head: { ref: 'f', sha: 'abcdef1234' }, base: { ref: 'main' }, updated_at: '2026-12-25T10:00:00Z', html_url: 'https://github.com/o/r/pull/7' },
  { number: 'x', title: 'bad' }, null,
  { number: 8, title: 'e', user: null, head: { sha: 'zz<script>' }, html_url: 'javascript:alert(1)', updated_at: 'dün' }
]);
ok(pulls.length === 2 && pulls[0].title.length === 200 && pulls[0].draft && pulls[0].url === 'https://github.com/o/r/pull/7', 'PR listesi: geçersiz öğeler atılır, başlık 200 karakter, https GitHub bağlantısı');
ok(pulls[1].sha === '' && pulls[1].url === '' && pulls[1].updated === '' && pulls[1].author === '', 'bozuk sha / javascript: bağlantı / geçersiz tarih / boş kullanıcı temizlenir');
ok(P.normalizePulls('x').length === 0 && P.normalizePulls(Array.from({ length: 80 }, (_, i) => ({ number: i + 1 }))).length === P.CAP.prs, 'dizi değilse boş; en çok 30 PR');
const c1 = P.normalizeChecks({ check_runs: [{ name: 'a', status: 'completed', conclusion: 'success' }, { name: 'b', status: 'completed', conclusion: 'skipped' }] });
const c2 = P.normalizeChecks({ check_runs: [{ name: 'a', status: 'completed', conclusion: 'success' }, { name: 'b', status: 'in_progress', conclusion: null }] });
const c3 = P.normalizeChecks({ check_runs: [{ name: 'a', status: 'in_progress' }, { name: 'b', status: 'completed', conclusion: 'failure' }] });
ok(c1.state === 'success' && c2.state === 'pending' && c3.state === 'failure' && P.normalizeChecks(null).state === 'none', 'kontrol durumu: başarısız > bekleyen > başarılı; yoksa none');
const cm = P.normalizeComments(Array.from({ length: 50 }, (_, i) => ({ user: { login: 'u' + i }, body: 'x'.repeat(5000) + i, created_at: '2026-01-01T00:00:00Z' })));
ok(cm.length === 20 && cm[19].author === 'u49' && cm[0].text.length === 1500, 'yorumlar: son 20, her biri 1500 karakter');
const d = P.normalizeDetail({ number: 7, title: 't', body: 'b\u0000'.repeat(3000), additions: 5, deletions: 2, changed_files: 3, mergeable_state: 'clean' }, { check_runs: [] }, []);
ok(d.body.length <= 4000 && !d.body.includes('\u0000') && d.additions === 5 && d.changedFiles === 3 && d.checks.state === 'none', 'ayrıntı: gövde sınırlı ve NUL temiz, sayılar');
ok(P.normalizeDetail(null, null, null).number === 0, 'boş girdi çökmez');
const fl = P.normalizeFiles([{ filename: 'a/b.ts', status: 'modified', additions: 3, deletions: 1, patch: 'SECRET' }, { filename: 5 }, null, { filename: 'x'.repeat(900), status: 'weird' }, ...Array.from({ length: 80 }, (_, i) => ({ filename: 'f' + i }))]);
ok(fl.length === 50 && fl[0].name === 'a/b.ts' && fl[0].additions === 3 && !JSON.stringify(fl).includes('SECRET') && fl[1].name.length === 300 && fl[1].status === 'changed', 'dosya listesi: en çok 50, yama metni alınmaz, ad kırpılır, bilinmeyen durum changed');
ok(P.normalizeFiles(null).length === 0 && P.normalizeDetail({ number: 1 }, null, [], [{ filename: 'q' }]).files[0].name === 'q', 'dosya listesi boş girdide çökmez; ayrıntıya eklenir');
ok(/pulls\/\$\{number\}\/files/.test(rd('electron/git/github.cjs')), 'IPC: PR dosyaları yalnız GET ile okunur');
const gh = rd('electron/git/github.cjs');
ok(/github:prList/.test(gh) && /github:prDetail/.test(gh) && /Number\.isInteger\(number\)/.test(gh) && /isValidPath\(repoPath\)/.test(gh), 'IPC: depo yolu ve PR numarası doğrulanır');
ok(!/method: 'POST'[^}]*prList/.test(gh) && !/github:prDetail[^]{0,900}method:/.test(gh), 'PR okuma uçları yazma isteği içermez');
ok(/<GitPrPanel /.test(rd('src/components/GitPanel.tsx')) && /whitespace-pre-wrap/.test(rd('src/components/GitPrPanel.tsx')) && !/dangerouslySetInnerHTML|innerHTML/.test(rd('src/components/GitPrPanel.tsx')), 'panel bağlı; gövde düz metin (HTML basılmaz)');
const tx = rd('src/i18n/uiTextScm.ts');
ok(['scmPrTitle', 'scmPrNone', 'scmPrConnect', 'scmPrFail', 'scmPrDraft', 'scmPrChecks', 'scmPrComments', 'scmPrOpen', 'scmPrRefresh', 'scmPrFiles'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
console.log(fails ? `\n${fails} test başarısız` : '\ngithub-pr testleri geçti');
