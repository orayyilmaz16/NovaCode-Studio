// Arama akıllı algoritma testleri: sorgu analizi, terim genişletme, sıralama (idf/kapsam/yakınlık/yol önceliği), öneri.
// Çalıştırma: node scripts/tests/search-smart.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/searchSmart.ts');

    // --- analyzeQuery
    const k = (q) => S.analyzeQuery(q).kind;
    ok(k('') === 'empty' && k('   ') === 'empty', 'boş sorgu: empty');
    ok(k('a') === 'short', 'tek karakter: short');
    ok(k('\\d+\\.\\d+') === 'regex' && k('foo.*bar') === 'regex' && k('(a|b)c') === 'regex', 'regex benzeri sorgular regex olarak sezilir');
    ok(S.analyzeQuery('^import').hints.includes('regex'), 'regex ipucu verilir');
    ok(k('src/components/App.tsx') === 'path' && k('FileTree.tsx') === 'path', 'yol / dosya adı sezilir');
    ok(S.analyzeQuery('FileTree.tsx').hints[0] === 'files', 'yol için dosya adı ipucu');
    ok(k('useState') === 'symbol' && S.analyzeQuery('handle_click').hints.includes('word'), 'camelCase/snake simge: word ipucu');
    ok(k('kullanıcı girişi nerede yapılıyor') === 'natural' && S.analyzeQuery('how is auth handled').hints[0] === 'ai', 'doğal dil: AI ipucu ilk');
    ok(k('user login') === 'phrase' && S.analyzeQuery('user login').hints.join() === 'smart', 'iki sözcük: smart ipucu');
    ok(k('dosyayı kaydet') === 'natural', 'ASCII dışı iki sözcük doğal dil sayılır');
    ok(k('a  b') !== 'regex', 'düz metin regex sanılmaz');
    ok(k('price $') === 'phrase' || k('price $') === 'regex', 'sonda $ regex olabilir (kararlı sonuç döner)');

    // --- tokenize / fold
    ok(S.tokenize('getUserName').join() === 'get,user,name', 'camelCase bölünür');
    ok(S.tokenize('save_file-name').join() === 'save,file,name', 'snake/kebab bölünür');
    ok(S.tokenize('where is the login').join() === 'login', 'dolgu sözcükleri atılır');
    ok(S.tokenize('Kullanıcı girişi nerede').join() === 'kullanıcı,girişi', 'Türkçe dolgu atılır, sözcükler korunur', S.tokenize('Kullanıcı girişi nerede').join());
    ok(S.tokenize('aa aa AA').length === 1, 'tekrarlar atılır');
    ok(S.fold('İstanbul ŞÇĞÖÜ ığ') === 'istanbul scgou ig', 'fold: aksan ve İ/ı katlanır', S.fold('İstanbul ŞÇĞÖÜ ığ'));

    // --- expandTerms
    const e1 = S.expandTerms('kullanıcı girişi doğrulama');
    ok(e1.length <= 8 && e1.length >= 4, 'terim sayısı 4..8', e1.join());
    ok(e1.includes('user') && e1.includes('login'), 'TR→EN çeviri: kullanıcı→user, giriş→login', e1.join());
    ok(new Set(e1.map((x) => x.toLowerCase())).size === e1.length, 'terimler tekrarsız');
    const e2 = S.expandTerms('user login');
    ok(e2[0] === 'user' && e2[1] === 'login', 'özgün sözcükler önce');
    ok(e2.includes('userLogin') && e2.includes('user_login'), 'camel/snake birleşik biçimler eklenir', e2.join());
    ok(e2.includes('auth') || e2.includes('signin'), 'eş anlamlı eklenir', e2.join());
    ok(S.expandTerms('FileTree')[0] === 'FileTree', 'tek sözcüklü simge olduğu gibi ilk terim');
    ok(S.expandTerms('FileTree').includes('file') && S.expandTerms('FileTree').includes('tree'), 'camelCase simge parçalarıyla da aranır');
    ok(S.expandTerms('x').length === 0, 'çok kısa sorgu terim üretmez');
    ok(S.expandTerms('a'.repeat(200)).every((t) => t.length <= 60) , 'çok uzun terim elenir');
    ok(S.expandTerms('the and of').length >= 1, 'yalnız dolgu sözcüğü olan sorgu boş kalmaz (özgün metin)');
    ok(S.expandTerms('hata', 3).length <= 3, 'üst sınır parametresi uygulanır');
    ok(S.expandTerms('ornek dosya').includes('file'), 'aksansız Türkçe de çevrilir');

    // --- buildTermMatcher
    const mt = S.buildTermMatcher(['user', 'userLogin', 'a.b']);
    ok(mt && 'userLogin and a.b'.match(mt).join() === 'userLogin,a.b', 'uzun terim önce eşleşir, noktalar kaçırılır', mt && 'userLogin and a.b'.match(mt).join());
    ok(S.buildTermMatcher([]) === null && S.buildTermMatcher(['x']) === null, 'terim yoksa null');

    // --- rankResults
    const H = (rel, line, t, text = 'x') => ({ path: 'C:/p/' + rel, rel, line, text, t });
    // terim 0: "login" (nadir), terim 1: "user" (her yerde)
    const hits = [
      H('src/auth/login.ts', 10, [0, 1]), H('src/auth/login.ts', 12, [0]), H('src/auth/login.ts', 40, [1]),
      H('src/ui/Profile.tsx', 5, [1]), H('src/ui/Card.tsx', 7, [1]), H('src/ui/List.tsx', 9, [1]), H('src/ui/Row.tsx', 3, [1]),
      H('docs/notes.md', 1, [0, 1]), H('package-lock.json', 3, [0, 1]), H('dist/app.js', 1, [0, 1])
    ];
    const r = S.rankResults({ hits, termCount: 2 });
    ok(r[0].rel === 'src/auth/login.ts', 'nadir + yakın + kapsamlı dosya en üstte', r.map((x) => x.rel).join());
    ok(r.findIndex((g) => g.rel === 'package-lock.json') > r.findIndex((g) => g.rel === 'src/ui/Profile.tsx') || r.find((g) => g.rel === 'package-lock.json').score < r[0].score * 0.3, 'kilit dosyası güçlü cezalı');
    ok(r.find((g) => g.rel === 'dist/app.js').score < r.find((g) => g.rel === 'src/auth/login.ts').score * 0.3, 'dist çıktısı güçlü cezalı');
    ok(r.find((g) => g.rel === 'docs/notes.md').score < r.find((g) => g.rel === 'src/auth/login.ts').score, 'belge, kaynaktan düşük');
    ok(r[0].rank === 1 && r.every((g) => g.rank > 0 && g.rank <= 1), 'rank 0..1, birincisi 1');
    ok(r.every((x, i) => i === 0 || r[i - 1].score >= x.score), 'azalan puan sırası');
    ok(r[0].hits[0].line === 10, 'dosya içinde en çok terimi olan satır önde', JSON.stringify(r[0].hits.map((h) => h.line)));
    ok(r[0].terms[0] === 0, 'dosyanın terimleri idf’e göre sıralı (nadir olan önde)', r[0].terms.join());
    // yakınlık: aynı terimler yakın satırda vs uzak
    const near = S.rankResults({ hits: [H('a.ts', 10, [0]), H('a.ts', 12, [1]), H('b.ts', 10, [0]), H('b.ts', 300, [1])], termCount: 2 });
    ok(near[0].rel === 'a.ts', 'terimler yakın satırlardaysa dosya öne geçer', near.map((x) => x.rel).join());
    // dosya adı eşleşmesi
    const nm = S.rankResults({ hits: [H('x/auth.ts', 1, [0]), H('x/other.ts', 1, [0])], names: [{ path: 'C:/p/x/auth.ts', rel: 'x/auth.ts', t: [0] }], termCount: 1 });
    ok(nm[0].rel === 'x/auth.ts' && nm[0].nameTerms === 1, 'dosya adında geçen terim bonus alır');
    // boost
    const bo = S.rankResults({ hits: [H('a.ts', 1, [0]), H('b.ts', 1, [0])], termCount: 1, boost: (p) => (p.endsWith('b.ts') ? 4 : 0) });
    ok(bo[0].rel === 'b.ts', 'çalışma alanı boost’u (sık açılan) eşitliği bozar');
    ok(S.rankResults({ hits: [], termCount: 3 }).length === 0, 'boş girdi boş çıktı');
    const big = [];
    for (let i = 0; i < 20000; i++) big.push(H('f' + (i % 500) + '.ts', i, [i % 3]));
    const t0 = Date.now();
    S.rankResults({ hits: big, termCount: 3 });
    ok(Date.now() - t0 < 1500, '20.000 isabet 1.5 sn altında sıralanır', String(Date.now() - t0));
    ok(S.rankResults({ hits: [H('a.ts', 1, [9])], termCount: 2 }).length === 1, 'sınır dışı terim indeksi çökertmez');

    // --- suggestRecent
    const rec = ['useState hook', 'fetchUser', 'user login flow', 'zzz'];
    ok(S.suggestRecent('usr lg', rec).includes('user login flow'), 'bulanık öneri: usr lg → user login flow', S.suggestRecent('usr lg', rec).join());
    ok(!S.suggestRecent('fetchUser', rec).includes('fetchUser'), 'aynısı önerilmez');
    ok(S.suggestRecent('u', rec).length === 0, 'tek karakterde öneri yok');
    ok(S.suggestRecent('use', rec, 1).length === 1, 'limit uygulanır');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm arama akıllı algoritma testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
