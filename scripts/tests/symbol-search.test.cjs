// Çalışma alanı sembol arama (G63): src/services/symbolSearch.ts + gerçek ana süreç aramasıyla uçtan uca + palet/kısayol bağlantıları.
// Çalıştırma: node scripts/tests/symbol-search.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-sym-'));
  try {
    const Y = await vite.ssrLoadModule('/src/services/symbolSearch.ts');
    ok(Y.validSymbolQuery('Foo') && Y.validSymbolQuery('get_user$') && Y.validSymbolQuery('Çağrı') && !Y.validSymbolQuery('a') && !Y.validSymbolQuery('a.b') && !Y.validSymbolQuery('(x)+') && !Y.validSymbolQuery('a b') && !Y.validSymbolQuery('x'.repeat(61)), 'sorgu doğrulama: yalnız ad karakterleri, 2–60');
    ok(Y.symbolRegex('a.*') === null && Y.symbolRegex('x') === null && typeof Y.symbolRegex('User') === 'string', 'ifade enjeksiyonu reddedilir');
    const P = Y.parseSymbolLine;
    ok(P('export class UserService {').name === 'UserService' && P('export class UserService {').kind === 'class', 'sınıf');
    ok(P('async function* gen() {').name === 'gen' && P('def load_user(id):').name === 'load_user' && P('func Run() {').name === 'Run', 'işlev kalıpları (JS üreteç, Python, Go)');
    ok(P('const userStore = createStore();') === null && P('const getUser = async (id) => {').name === 'getUser' && P('const Foo = class {').name === 'Foo' && P('let handler = function () {').name === 'handler', 'const/let/var yalnız işlev ya da sınıf atanıyorsa tanım');
    ok(P('pub fn parse_line(x: &str)').name === 'parse_line' && P('type UserId = string').kind === 'type' && P('interface IUser {').kind === 'interface', 'Rust fn, TS type/interface');
    ok(P('user = function_call()') === null && P('x = 1') === null, 'ilgisiz satırlar tanım sayılmaz');
    const hits = [
      { path: '/p/a.ts', rel: 'a.ts', line: 3, text: 'export class UserService {' },
      { path: '/p/b.ts', rel: 'b.ts', line: 1, text: 'function user() {}' },
      { path: '/p/c.ts', rel: 'c.ts', line: 9, text: 'const userStore = createStore();' },
      { path: '/p/d.ts', rel: 'd.ts', line: 2, text: 'function getUserName() {}' },
      { path: '/p/b.ts', rel: 'b.ts', line: 7, text: 'function user() {}' },
    ];
    const r = Y.rankSymbols(hits, 'user');
    ok(r.map((x) => x.name).join() === 'user,UserService,getUserName', 'sıralama: tam > ön ek > içerir; aynı ad+dosya tekrarı ve tanım olmayan satır atılır', r.map((x) => x.name).join());
    // gerçek aramayla uçtan uca (ana süreç searchText, 'u' bayraksız ifade)
    fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'src', 'svc.ts'), 'export class PaymentService {}\nexport function payInvoice() {}\nconst payTotal = (a) => a;\nconst payLabel = "x";\n');
    fs.writeFileSync(path.join(tmp, 'src', 'x.py'), 'def pay_user(a):\n    return a\n');
    fs.writeFileSync(path.join(tmp, 'src', 'notes.md'), 'class PaymentNotes\n');
    const S = require(path.join(root, 'electron/workspace/search.cjs'));
    const res = await S.searchText(tmp, { query: Y.symbolRegex('pay'), regex: true, caseSensitive: false, include: Y.SYM_INCLUDE });
    ok(!res.error, 'ana süreç ifadeyi kabul eder (riskli ifade değil)', JSON.stringify(res.error));
    const rk = Y.rankSymbols(res.results, 'pay');
    const names = rk.map((x) => x.name).sort().join();
    ok(names === 'PaymentService,payInvoice,payTotal,pay_user', 'uçtan uca: sınıf, işlev, ok işlevi, Python def; atama ve .md dosyası yok', names);
    const un = await S.searchText(tmp, { query: Y.symbolRegex('Çağrı'), regex: true, caseSensitive: false, include: Y.SYM_INCLUDE });
    ok(!un.error, 'ASCII dışı sorgu da geçerli ifade üretir');
  } finally { await vite.close(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* */ } }
  const cp = rd('src/components/CommandPalette.tsx');
  ok(/mode === '#'/.test(cp) && /validSymbolQuery\(q\)/.test(cp) && /searchSymbols\(q\)/.test(cp) && /onOpenAt \? onOpenAt\(s\.path, s\.line\)/.test(cp), 'palet: # kipi, doğrulama, arama, satıra aç');
  ok(/id: 'symbolSearch'.*def: 'Ctrl\+T'/.test(rd('src/services/keybindings.ts')) && /case 'symbolSearch': return go\(\(\) => setPalette\('#'\)\)/.test(rd('src/services/shortcutHandler.ts')), 'Ctrl+T kısayolu bağlı');
  const need = { 'src/i18n/uiText.ts': ['cmdSymbolSearch'], 'src/i18n/uiTextThemeOpts.ts': ['cpSymHint', 'cpHintSymbol'] };
  ok(Object.entries(need).every(([f, ks]) => ks.every((k) => { const tx = rd(f); const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); })), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nsymbol-search testleri geçti');
})();
