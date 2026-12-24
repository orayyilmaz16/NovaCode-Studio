// Sohbet içi arama (Ctrl+F): src/services/chatSearch.ts saf mantığı + ChatFind.tsx / AIAssistant.tsx bağları + 8 dil.
// Çalıştırma: node scripts/tests/chat-find.test.cjs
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
    const S = await vite.ssrLoadModule('/src/services/chatSearch.ts');
    ok(JSON.stringify(S.findRanges('Merhaba merhaba MERHABA', 'merhaba')) === '[[0,7],[8,15],[16,23]]', 'büyük/küçük harf yok sayılır');
    ok(S.findRanges('IŞIK ışık Işık İşik', 'ışık').length === 4, 'Türkçe I/ı/İ/i aynı sayılır');
    ok(S.findRanges('aaaa', 'aa').length === 2, 'çakışmayan eşleşmeler');
    ok(S.findRanges('abc', '').length === 0 && S.findRanges('abc', '   ').length === 0 && S.findRanges('', 'a').length === 0, 'boş sorgu/metin eşleşme vermez');
    ok(S.findRanges('x'.repeat(2000), 'x').length === S.FIND_MAX_MATCHES, 'eşleşme sayısı sınırlı');
    ok(S.cleanQuery('  ab  ') === 'ab' && S.cleanQuery('y'.repeat(500)).length === S.FIND_MAX_QUERY, 'sorgu kırpılır ve sınırlanır');
    const t = 'İstanbul';
    const r = S.findRanges(t, 'stan');
    ok(r.length === 1 && t.slice(r[0][0], r[0][1]) === 'stan', 'İ sonrası konumlar kaymaz (uzunluk korunur)', JSON.stringify(r));
    ok(S.stepIndex(-1, 3, 1) === 0 && S.stepIndex(-1, 3, -1) === 2 && S.stepIndex(2, 3, 1) === 0 && S.stepIndex(0, 3, -1) === 2 && S.stepIndex(1, 3, 1) === 2, 'sonraki/önceki başa-sona sarar');
    ok(S.stepIndex(0, 0, 1) === -1, 'eşleşme yokken -1');
    ok(S.counterText(0, 12) === '1 / 12' && S.counterText(-1, 0) === '', 'sayaç metni');

    // Satır içi sınırı aşan eşleşme: "mer" + "haba" ayrı düğümler (kalın), aynı blokta
    const B = {}, C = {};
    const parts = [{ text: 'say mer', block: B }, { text: 'haba dünya', block: B }, { text: 'haba', block: C }];
    const am = S.findAcrossParts(parts, 'merhaba');
    ok(am.length === 1 && am[0].startPart === 0 && am[0].startOffset === 4 && am[0].endPart === 1 && am[0].endOffset === 4, 'eşleşme düğüm sınırını aşar', JSON.stringify(am));
    ok(S.findAcrossParts([{ text: 'mer', block: B }, { text: 'haba', block: C }], 'merhaba').length === 0, 'eşleşme bloklar arasına taşmaz');
    ok(S.findAcrossParts([{ text: 'a', block: B }, { text: 'b', block: B }, { text: 'c', block: B }], 'abc').length === 1, 'üç düğümlü eşleşme');
    const one = S.findAcrossParts([{ text: 'abc abc', block: B }], 'abc');
    ok(one.length === 2 && one[1].startOffset === 4 && one[1].endOffset === 7, 'tek düğümde birden çok eşleşme');
    ok(S.findAcrossParts(Array.from({ length: 800 }, () => ({ text: 'x', block: B })), 'x').length === S.FIND_MAX_MATCHES, 'birleşik aramada da sınırlı');
    ok(S.findAcrossParts(parts, '  ').length === 0, 'boş sorgu');

    const find = rd('src/components/ChatFind.tsx');
    ok(/CSS as unknown as \{ highlights/.test(find) && /querySelectorAll\('\.ai-msg'\)/.test(find) && /createTreeWalker/.test(find) && /findAcrossParts/.test(find), 'ChatFind: CSS Özel Vurgu API\'si ile ileti metinlerini boyar');
    ok(!/innerHTML|dangerouslySetInnerHTML|insertAdjacentHTML/.test(find), 'ChatFind: DOM\'a HTML yazmaz');
    ok(/e\.key === 'Enter'/.test(find) && /e\.shiftKey \? -1 : 1/.test(find) && /e\.key === 'Escape'/.test(find), 'Enter sonraki, Shift+Enter önceki, Esc kapatır');
    ok(/aria-live="polite"/.test(find) && !/role="alert"/.test(find) && !/role="status"/.test(find), 'sayaç canlı bölgesi polite (alert/status değil)');
    ok(/aria-label=\{t\('aixFindPrev'\)\}/.test(find) && /aria-label=\{t\('aixFindNext'\)\}/.test(find) && /aria-label=\{t\('aixFindClose'\)\}/.test(find) && /role="search"/.test(find), 'düğmeler ve arama bölgesi erişilebilir adlı');
    ok(/scrolled\.current !== key/.test(find), 'akış sürerken görünüm eşleşmeye zorla kaydırılmaz');
    ok(!/fetch\(|XMLHttpRequest|electronAPI/.test(find + rd('src/services/chatSearch.ts')), 'KVKK: arama ağa/ana sürece bir şey göndermez');
    const ai = rd('src/components/AIAssistant.tsx');
    ok(/<ChatFind rootRef=\{scrollRef\}/.test(ai) && /e\.key\.toLowerCase\(\) === 'f'/.test(ai) && /e\.ctrlKey \|\| e\.metaKey/.test(ai) && /!e\.shiftKey/.test(ai), 'AIAssistant: Ctrl+F (Shift\'siz) arama çubuğunu açar');
    const css = rd('src/style.css');
    ok(/::highlight\(nova-chat-find\)/.test(css) && /::highlight\(nova-chat-find-cur\)/.test(css) && !/::highlight\(nova-chat-find[^}]*#[0-9a-f]{3,6}[^f]/i.test(css.replace(/color: #fff/g, '')), 'vurgu stilleri var, yeni renk uydurmaz (vurgu rengi jetonu)');
    const dict = rd('src/i18n/uiTextAiChat.ts');
    ok(['aixFind', 'aixFindPh', 'aixFindNone', 'aixFindPrev', 'aixFindNext', 'aixFindClose'].every((k) => new RegExp(`\\b${k}: \\{`).test(dict)), 'arama metinleri sözlükte');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nchat-find testleri geçti');
})();
