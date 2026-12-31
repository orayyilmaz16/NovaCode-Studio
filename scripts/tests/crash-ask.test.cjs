// Çökme günlüğü analizi (G51): src/services/crashAsk.ts + ai-prompts 'crash-log' + Ayarlar bağlantısı. Çalıştırma: node scripts/tests/crash-ask.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const P = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
(async () => {
  ok(Object.prototype.hasOwnProperty.call(P.CODE_ASK, 'crash-log') && /uydurma/.test(P.CODE_ASK['crash-log']) && /Dil: Türkçe/.test(P.buildExplainPrompt('crash-log', 'tr')), 'ai istemi: yalnız günlüğe dayan, uydurma yok, dil seçimi');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/crashAsk.ts');
    ok(C.hideHome('C:\\Users\\ayse\\AppData\\x.js') === 'C:\\Users\\<USER>\\AppData\\x.js' && C.hideHome('c:/users/Ali Veli/x') !== 'c:/users/Ali Veli/x' && C.hideHome('/home/mehmet/proj/a.js') === '/home/<USER>/proj/a.js' && C.hideHome('/Users/zeynep/a') === '/Users/<USER>/a', 'ev dizini kullanıcı adı gizlenir (Windows/macOS/Linux)');
    ok(C.hideHome('/usr/local/lib/node') === '/usr/local/lib/node' && C.hideHome('C:\\Program Files\\x') === 'C:\\Program Files\\x', 'ilgisiz yollar değişmez');
    const tok = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
    const raw = `[2026-12-25] uncaughtException TypeError: x is undefined\n  at C:\\Users\\ayse\\app\\main.js:10\n  token=${tok}\n`;
    const c = C.buildCrashContext(raw);
    ok(c && !c.text.includes(tok) && !c.text.includes('ayse') && c.text.includes('TypeError') && !c.cut, 'bağlam: sır maskelenir, kullanıcı adı gizlenir, hata metni korunur', c && c.text);
    ok(C.buildCrashContext('') === null && C.buildCrashContext('   \n ') === null && C.buildCrashContext(null) === null, 'boş günlük → null');
    const long = Array.from({ length: 800 }, (_, i) => `satir ${i} hata ayrintisi burada`).join('\n');
    const lc = C.buildCrashContext(long);
    ok(lc.cut && lc.text.length <= 6000 && lc.text.includes('satir 799') && !lc.text.includes('satir 0 ') && /^satir \d+/.test(lc.text), 'uzun günlük: en yeni kayıtlar, satır sınırında kesilir');
    let seen = '';
    const r1 = await C.analyzeCrash(raw, async (ctx) => { seen = ctx; return { ok: true, text: 'olası neden' }; });
    ok(r1.ok && r1.text === 'olası neden' && !seen.includes(tok) && !seen.includes('ayse'), 'analiz: modele temizlenmiş bağlam gider');
    let called = 0;
    const r2 = await C.analyzeCrash('', async () => { called++; return { ok: true, text: 'x' }; });
    ok(!r2.ok && r2.error === 'empty' && called === 0, 'boş günlükte model çağrılmaz');
    ok((await C.analyzeCrash('x', async () => ({ ok: false, error: 'no-model' }))).error === 'no-model', 'model hatası iletilir');
    ok((await C.analyzeCrash(long, async () => ({ ok: true, text: 'a' }))).cut === true, 'kesilme bilgisi iletilir');
  } finally { await vite.close(); }
  const sp = rd('src/components/SettingsPage.tsx');
  ok(/analyzeCrash\(await api\.text\(\)\)/.test(sp) && /data-crash-analyze/.test(sp) && /data-crash-result/.test(sp) && !/dangerouslySetInnerHTML/.test(rd('src/services/crashAsk.ts')), 'ayarlar: analiz düğmesi, düz metin sonuç');
  const h = rd('electron/ai/ai.cjs');
  ok(/hasOwnProperty\.call\(CODE_ASK, r\.kind\)/.test(h) && /scrubSecrets\(String\(r\.context/.test(h), 'ai:explain: tür beyaz listesi ve ana süreçte sır temizliği');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aboutCrashAnalyze', 'aboutCrashBusy', 'aboutCrashPrivacy'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ncrash-ask testleri geçti');
})();
