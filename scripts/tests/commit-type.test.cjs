// Commit türü/şablon, dal karşılaştırma yardımcıları ve terminal arama saf işlevleri (vite.ssrLoadModule).
// Çalıştırma: node scripts/tests/commit-type.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    // ---- commitType
    const C = await vite.ssrLoadModule('/src/services/commitType.ts');
    ok(C.applyCommitType('', 'feat') === 'feat: ', 'boş mesaja "feat: " konur');
    const L = C.lintCommitMessage;
    ok(L('').length === 0 && L('   \n').length === 0, 'lint: boş mesaja uyarı yok');
    ok(L('feat: giriş ekle').length === 0, 'lint: temiz mesaj uyarısız');
    ok(L('giriş ekle').join() === 'noType', 'lint: tür öneki yok');
    ok(L('Merge branch x').length === 0 && L('Revert "x"').length === 0 && L('fixup! x').length === 0, 'lint: merge/revert/fixup tür istemez');
    ok(L('fix: bitti.').join() === 'trailingDot', 'lint: konu noktayla bitiyor');
    ok(L('fix: a\ndetay').join() === 'noBlankLine' && L('fix: a\n\ndetay').length === 0 && L('fix: a\r\n\r\ndetay').length === 0, 'lint: konu-gövde arası boş satır (CRLF dahil)');
    ok(L('x.\ny').join() === 'noType,trailingDot,noBlankLine', 'lint: birden çok uyarı sırayla');
    ok(C.applyCommitType('login ekle', 'feat') === 'feat: login ekle', 'öneksiz ilk satırın başına tür eklenir');
    ok(C.applyCommitType('fix: login', 'feat') === 'feat: login', 'var olan tür değiştirilir');
    ok(C.applyCommitType('fix(auth)!: login', 'refactor') === 'refactor(auth)!: login', 'kapsam ve "!" korunur');
    ok(C.applyCommitType('fix:login', 'docs') === 'docs: login', 'iki nokta sonrası boşluksuz yazım düzeltilir');
    ok(C.applyCommitType('fix: a\n\nGövde\nfeat: gövdede kalır', 'chore') === 'chore: a\n\nGövde\nfeat: gövdede kalır', 'gövde satırlarına dokunulmaz');
    ok(C.applyCommitType('wip: x', 'fix') === 'fix: wip: x', 'tanınmayan önek tür sayılmaz, başa eklenir');
    ok(C.applyCommitType('Merge branch: x', 'fix') === 'fix: Merge branch: x', 'büyük harfli/boşluklu başlık tür sayılmaz');
    ok(C.detectCommitType('feat(ui): x') === 'feat' && C.detectCommitType('x: y') === null && C.detectCommitType('') === null, 'detectCommitType');
    ok(C.detectCommitType('fix: a\nfeat: b') === 'fix', 'yalnız ilk satır okunur');
    ok(C.COMMIT_TYPES.length === 11 && new Set(C.COMMIT_TYPES).size === 11, '11 tür, yinelenen yok');
    ok(C.insertTemplate('', 'feat: \n\nAçıklama\n') === 'feat: \n\nAçıklama', 'boş mesaja şablon konur');
    ok(C.insertTemplate('elle yazdım\n', 'T') === 'elle yazdım\n\nT', 'dolu mesajda şablon sona eklenir, yazı kaybolmaz');
    ok(C.insertTemplate('abc', '  \n') === 'abc', 'boş şablon mesajı değiştirmez');

    // ---- gitCompare
    const G = await vite.ssrLoadModule('/src/services/gitCompare.ts');
    const refs = {
      local: [{ name: 'feature/x', hash: '1', current: true, upstream: 'origin/feature/x' }, { name: 'main', hash: '2', current: false }, { name: 'dev', hash: '3', current: false }],
      remote: [{ name: 'origin/main', hash: '2' }, { name: 'origin/feature/x', hash: '1' }, { name: 'origin/main', hash: '2' }],
      tags: [{ name: 'v1', hash: '2' }]
    };
    let d = G.defaultSides(refs);
    ok(d.head === 'feature/x' && d.base === 'main', 'varsayılan: head geçerli dal, base main');
    d = G.defaultSides({ ...refs, local: refs.local.map((l) => ({ ...l, current: l.name === 'main' })) });
    ok(d.head === 'main' && d.base === 'origin/main', 'main üzerindeyken base kendisi olmaz, origin/main olur', JSON.stringify(d));
    d = G.defaultSides({ local: [{ name: 'dev', hash: '1', current: true, upstream: 'origin/dev' }], remote: [], tags: [] });
    ok(d.head === 'dev' && d.base === 'origin/dev', 'main yoksa yukarı akış base olur');
    d = G.defaultSides({ local: [{ name: 'a', hash: '1', current: true }, { name: 'b', hash: '2', current: false }], remote: [], tags: [] });
    ok(d.base === 'b', 'son çare: başka bir yerel dal');
    d = G.defaultSides({ local: [{ name: 'a', hash: '1', current: true }], remote: [], tags: [] });
    ok(d.base === '' && d.head === 'a', 'tek dal: base boş');
    ok(G.defaultSides(null).head === 'HEAD' && G.defaultSides(undefined).base === '', 'refs yoksa güvenli varsayılan');
    ok(G.defaultSides({ local: [], remote: [{ name: 'origin/main', hash: '1' }], tags: [] }).base === 'origin/main', 'detached HEAD: origin/main base');
    ok(G.refNames(refs).remote.length === 2, 'refNames yinelenenleri atar');
    ok(G.compareKind(0, 0) === 'same' && G.compareKind(2, 0) === 'ahead' && G.compareKind(0, 1) === 'behind' && G.compareKind(1, 1) === 'diverged', 'compareKind');

    // ---- terminalSearch
    const S = await vite.ssrLoadModule('/src/services/terminalSearch.ts');
    const lines = ['Error: foo', 'ok', 'error: bar ERROR', '', 'a.b a.b'];
    let r = S.findInLines(lines, 'error');
    ok(r.matches.length === 3 && r.matches[0].line === 0 && r.matches[1].line === 2 && r.matches[2].col === 11, 'büyük/küçük harf duyarsız varsayılan, doğru satır/sütun');
    r = S.findInLines(lines, 'error', { caseSensitive: true });
    ok(r.matches.length === 1 && r.matches[0].line === 2 && r.matches[0].col === 0, 'büyük/küçük harfe duyarlı');
    r = S.findInLines(lines, 'a.b');
    ok(r.matches.length === 2 && r.matches.every((m) => m.len === 3), 'düz metinde "." kaçışlıdır (regex değil)');
    r = S.findInLines(lines, 'a.b', { regex: true });
    ok(r.matches.length === 2, 'regex kipinde de eşleşir');
    r = S.findInLines(lines, '^error', { regex: true });
    ok(r.matches.length === 2 && !r.invalid, 'regex: satır başı');
    r = S.findInLines(lines, '(', { regex: true });
    ok(r.invalid && r.matches.length === 0, 'geçersiz regex: hata fırlatmaz, invalid');
    r = S.findInLines(lines, '(');
    ok(!r.invalid && r.matches.length === 0, 'düz metinde "(" sorun değil');
    ok(S.findInLines(lines, '').matches.length === 0 && S.findInLines(lines, 'x'.repeat(300)).matches.length === 0, 'boş ve aşırı uzun sorgu sonuçsuz');
    r = S.findInLines(['aaa'], 'x*', { regex: true });
    ok(r.matches.length === 0, 'boş eşleşen regex sonsuz döngüye girmez');
    r = S.findInLines(Array.from({ length: S.FIND_MAX + 50 }, () => 'x'), 'x');
    ok(r.matches.length === S.FIND_MAX && r.capped, 'sonuç sayısı sınırlı ve capped işaretli');
    ok(S.stepIndex(-1, 3, 1) === 0 && S.stepIndex(-1, 3, -1) === 2 && S.stepIndex(2, 3, 1) === 0 && S.stepIndex(0, 3, -1) === 2 && S.stepIndex(1, 3, 1) === 2 && S.stepIndex(0, 0, 1) === -1, 'stepIndex: sarar, boşta -1');
    const ms = [{ line: 1, col: 0, len: 1 }, { line: 5, col: 0, len: 1 }];
    ok(S.firstAtOrAfter(ms, 3) === 1 && S.firstAtOrAfter(ms, 0) === 0 && S.firstAtOrAfter(ms, 9) === 0 && S.firstAtOrAfter([], 0) === -1, 'firstAtOrAfter: görünür satırdan sonraki, yoksa başa sarar');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm commit türü, karşılaştırma ve terminal arama testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
