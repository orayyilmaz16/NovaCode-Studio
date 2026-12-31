// Sembol bağlamı (G19): src/services/symbolRefs.ts (seçim/sözcük, sınıflandırma, biçim, arama çağrısı), @refs bağlantısı, 8 dil. Çalıştırma: node scripts/tests/symbol-refs.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const calls = [];
    globalThis.window = { setTimeout, clearTimeout, electronAPI: { search: { text: async (o) => { calls.push(o); return { results: [
      { path: '/a', rel: 'src/a.ts', line: 3, text: 'export function loadUser(id) {' },
      { path: '/b', rel: 'src/b.ts', line: 1, text: "import { loadUser } from './a';" },
      { path: '/b', rel: 'src/b.ts', line: 9, text: '  const u = loadUser(5);' },
      { path: '/c', rel: 'src/c.ts', line: 2, text: "const { loadUser } = require('./a');" },
      { path: '/c', rel: 'src/c.ts', line: 7, text: 'await loadUser(1)' },
    ], truncated: false }; } } } };
    const R = await vite.ssrLoadModule('/src/services/symbolRefs.ts');
    ok(R.validIdent('loadUser') && R.validIdent('$x') && R.validIdent('ünite') && !R.validIdent('a') && !R.validIdent('a b') && !R.validIdent('x.y') && !R.validIdent('1abc') && !R.validIdent('a'.repeat(61)), 'ad doğrulaması');
    ok(R.pickSymbol('loadUser', 'x') === 'loadUser' && R.pickSymbol('', 'imlecSozcuk') === 'imlecSozcuk' && R.pickSymbol('birden fazla kelime', 'x') === '' && R.pickSymbol('', '') === '', 'seçim tek ad ise o; seçim varsa ama ad değilse imleç sözcüğüne düşmez');
    const out = await R.gatherRefs('', 'loadUser');
    ok(calls.length === 1 && calls[0].query === 'loadUser' && calls[0].regex === false && calls[0].wholeWord === true && calls[0].caseSensitive === true, 'arama: düz metin (regex değil), tam sözcük');
    ok(/Symbol: loadUser/.test(out) && /Definitions:\nsrc\/a\.ts:3 /.test(out), 'tanım bulunur');
    ok(/Imported by \(2 files\):\nsrc\/b\.ts\nsrc\/c\.ts/.test(out), 'içe aktaran dosyalar (import + require), tekrarsız', out);
    ok(/Used at \(2\):\nsrc\/b\.ts:9 .*\nsrc\/c\.ts:7 /.test(out), 'kullanımlar tanım/import hariç');
    ok(await R.gatherRefs('rastgele metin', 'x') === '' && calls.length === 1, 'geçersiz seçimde arama yapılmaz');
    window.electronAPI.search.text = async () => ({ results: [], truncated: false, error: 'x' });
    ok(await R.gatherRefs('loadUser', '') === '', 'arama hatasında boş');
    window.electronAPI.search.text = async () => ({ results: [], truncated: false });
    ok(await R.gatherRefs('loadUser', '') === '', 'isabet yoksa boş');
    const many = Array.from({ length: 60 }, (_, i) => ({ rel: `f${i}.ts`, line: i, text: `x(loadUser${i % 2 ? '' : ''})` }));
    const big = R.formatRefs('loadUser', R.classifyRefs(many, 'loadUser'));
    ok(big.split('\n').length <= R.REFS_MAX_USES + 4 && /… \+35/.test(big), 'kullanım listesi sınırlı');
  } finally { await vite.close(); }
  ok(/'refs', 'code'\]/.test(rd('src/services/contextMentions.ts')) && /selection\|library\|refs/.test(rd('src/services/contextMentions.ts')), '@refs anması tanınır');
  ok(/id === 'refs'\) body = await gatherRefs\(getSelectedText\(\), getWordAtCursor\(\)\)/.test(rd('src/components/AIAssistant.tsx')) && /'refs', 'aiCtxRefsHint'/.test(rd('src/components/ComposerPicker.tsx')), 'toplama ve seçici');
  const txt = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts'); const i = txt.indexOf('  aiCtxRefsHint: {'); const b = txt.slice(i, txt.indexOf('\n  },', i) + 1);
  ok(i > 0 && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)), 'metin 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nsymbol-refs testleri geçti');
})();
