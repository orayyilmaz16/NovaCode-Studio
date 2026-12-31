// Sesli yanıt okuma (G44): src/services/speak.ts + SpeakMsg bağlantısı. Çalıştırma: node scripts/tests/speak.test.cjs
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
    const S = await vite.ssrLoadModule('/src/services/speak.ts');
    const md = '<think>iç ses</think>\n# Başlık\n\n- **Kalın** madde\n1. sıralı\n> alıntı\n\n```ts\nconst gizli = 1;\n```\n\nSatır içi `kod` ve [bağlantı](https://x.example/a) ile https://y.example/b adresi.';
    const t = S.speechText(md);
    ok(!t.includes('iç ses') && !t.includes('gizli') && !t.includes('kod') && !t.includes('http') && !t.includes('#') && !t.includes('*'), 'düşünme, kod blokları, satır içi kod, adresler ve işaretler okunmaz', t);
    ok(t.includes('Başlık') && t.includes('Kalın madde') && t.includes('bağlantı') && t.includes('sıralı') && t.includes('alıntı'), 'düz metin korunur (bağlantı metni kalır)', t);
    ok(S.speechText('```js\nkapanmamış kod') === '' && S.speechText('') === '' && S.speechText(null) === '', 'kapanmamış kod çiti / boş / null güvenli');
    ok(S.speechText('a'.repeat(9000)).length === 4000, 'en çok 4000 karakter');
    const v = (name, lang, local) => ({ name, lang, localService: local });
    const voices = [v('Bulut TR', 'tr-TR', false), v('Yerel DE', 'de-DE', true), v('Yerel TR', 'tr_TR', true), v('Yerel EN', 'en-US', true)];
    ok(S.pickVoice(voices, 'tr').name === 'Yerel TR', 'yerel ses seçilir (alt çizgili dil kodu da), bulut sesi atlanır');
    ok(S.pickVoice([v('Bulut', 'fr-FR', false)], 'fr') === null && S.pickVoice(voices, 'ru') === null && S.pickVoice([], 'en') === null, 'yerel ses yoksa null (bulut sesine düşmez)');
    ok(S.langTag('az') === 'az' && S.langTag('xx') === 'en', 'dil etiketi');
    globalThis.window = {};
    ok(S.speechSupported() === false && S.speak('merhaba', 'tr') === 'unsupported', 'desteklenmeyen ortamda güvenli');
    let spoken = null; let cancelled = 0; const fakeVoices = [v('Yerel TR', 'tr-TR', true)];
    globalThis.SpeechSynthesisUtterance = function (txt) { this.text = txt; };
    globalThis.window = { speechSynthesis: { getVoices: () => fakeVoices, cancel: () => { cancelled++; }, speak: (u) => { spoken = u; } } };
    ok(S.speak('```x```', 'tr') === 'empty' && spoken === null, 'okunacak metin yoksa konuşmaz');
    ok(S.speak('Merhaba **dünya**', 'ru') === 'no-voice' && spoken === null, 'dile uyan yerel ses yoksa konuşmaz');
    ok(S.speak('Merhaba **dünya**', 'tr') === 'ok' && spoken.text === 'Merhaba dünya' && spoken.lang === 'tr-TR' && cancelled === 1 && S.isSpeaking() === true, 'konuşur; öncekini keser; durum açık');
    spoken.onend(); ok(S.isSpeaking() === false, 'bitince durum kapanır');
    S.speak('x y', 'tr'); S.stopSpeaking(); ok(S.isSpeaking() === false && cancelled === 3, 'durdur');
    delete globalThis.window; delete globalThis.SpeechSynthesisUtterance;
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/<SpeakMsg text=\{m\.text\} \/>/.test(ai) && /m\.text && !m\.streaming && <SpeakMsg/.test(ai), 'arayüz: yalnız biten yanıtta okuma düğmesi');
  const sm = rd('src/components/SpeakMsg.tsx');
  ok(/aria-pressed/.test(sm) && /aiSpeakNoVoice/.test(sm) && !/fetch|XMLHttp/.test(sm + rd('src/services/speak.ts')), 'erişilebilir düğme, uyarı metni, ağ çağrısı yok');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiSpeak', 'aiSpeakStop', 'aiSpeakNoVoice'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nspeak testleri geçti');
})();
