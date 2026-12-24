// Terminal çıktısında sarılmış satır araması (mantıksal satır birleştirme + tampon konumu çevirisi), bölünmüş terminal bağı ve eklenti kod-değişim izleme bağı.
// Çalıştırma: node scripts/tests/terminal-wrap-split.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/terminalSearch.ts');
    // 10 sütunluk terminalde "0123456789abcdefghij12" üç satıra sarılır; ardından ayrı bir satır
    const rows = [
      { text: '0123456789', wrapped: false }, { text: 'abcdefghij', wrapped: true }, { text: '12   ', wrapped: true },
      { text: 'ikinci   ', wrapped: false }, { text: '', wrapped: false },
    ];
    const L = S.joinWrapped(rows);
    ok(L.length === 3 && L[0].text === '0123456789abcdefghij12' && L[1].text === 'ikinci' && L[2].text === '', 'sarılmış satırlar tek mantıksal satırda, sondaki boşluk kırpılır');
    ok(JSON.stringify(L[0].rows) === '[0,1,2]' && JSON.stringify(L[0].starts) === '[0,10,20]' && JSON.stringify(L[1].rows) === '[3]', 'parça satırları ve başlangıç ofsetleri doğru');
    // sınırı kesen eşleşme: "89ab" iki tampon satırına yayılır
    const r = S.findInLines(L.map((l) => l.text), '89ab');
    ok(r.matches.length === 1 && r.matches[0].line === 0 && r.matches[0].col === 8 && r.matches[0].len === 4, 'sarılma sınırını kesen sorgu bulunur (satır satır aramada kaçardı)');
    const raw = S.findInLines(rows.map((x) => x.text), '89ab');
    ok(raw.matches.length === 0, 'kontrol: ham tampon satırlarında aynı sorgu bulunamıyordu');
    ok(JSON.stringify(S.toBufferPos(L[0], 8)) === '{"row":0,"col":8}' && JSON.stringify(S.toBufferPos(L[0], 10)) === '{"row":1,"col":0}' && JSON.stringify(S.toBufferPos(L[0], 21)) === '{"row":2,"col":1}', 'ofset tampon satır/sütununa çevrilir (parça sınırı sonraki satırın başı)');
    ok(S.logicalIndexOfRow(L, 1) === 0 && S.logicalIndexOfRow(L, 3) === 1 && S.logicalIndexOfRow(L, 99) === 2 && S.logicalIndexOfRow([], 0) === 0, 'görünür satırdan mantıksal satır sırası');
    ok(S.joinWrapped([]).length === 0, 'boş tampon');
    ok(S.joinWrapped([{ text: 'x', wrapped: true }])[0].text === 'x', 'ilk satır sarılmış işaretli olsa da kaybolmaz');

    // Arayüz bağları (kaynak denetimi): bölme düğmesi PTY'ye bağlı, bölme kapanınca kalkar, odak eşi etkinleştirir
    const term = read('src/components/Terminal.tsx');
    ok(/data-term-split/.test(term) && /tmSplitMenu/.test(term) && /oiUnsplit/.test(term), 'terminal başlığında bölme düğmesi var');
    ok(/active\?\.kind === 'pty'[\s\S]{0,200}data-term-split|data-term-split/.test(term) && /rect=\{rects/.test(term), 'bölünmüş düzen PtyView\'e rect olarak geçer');
    ok(/lay && lay\.ids\.includes\(id\)\) commitRef\.current\(removePane\(lay, id\)/.test(term), 'bölmeden biri kapanınca düzenden çıkar (tek kalırsa bölme kalkar; düzen klasöre göre saklanır)');
    const pty = read('src/components/PtyView.tsx');
    ok(/readLogical/.test(pty) && /toBufferSpan/.test(pty) && /logicalAt/.test(pty), 'PtyView arama ve bağlantılar sarılmış satırları mantıksal satırda işler');
    ok(/isWrapped/.test(read('src/services/terminalBuffer.ts')), 'tampon okuyucu isWrapped bilgisini kullanır');
    ok(/textarea\?\.addEventListener\('focus'/.test(pty), 'PtyView odak olayı bölünmüş görünümde etkin oturumu değiştirir');

    // Eklenti çalışırken kod değişimi: odak dinleyicisi yalnız ayar açıkken, özet karşılaştırması, durdur + yeniden onay
    const rt = read('src/services/extSandboxRuntime.ts');
    ok(/addEventListener\('focus', onFocus\)/.test(rt) && /removeEventListener\('focus', onFocus\)/.test(rt), 'odak dinleyicisi eklenir ve ayar kapanınca kaldırılır');
    ok(/if \(!o\.enabled\) \{ setWatch\(false\)/.test(rt), 'ayar kapalıyken izleme yok');
    ok(/CHECK_GAP_MS/.test(rt) && /signature\(sc\.items\) === scanSig/.test(rt), 'denetim aralığı sınırlı, imza aynıysa iş yok');
    ok(/await syncExtSandbox\(o\)/.test(rt) && /oiExtChanged/.test(rt), 'değişimde her şey durdurulup yeniden taranır, kullanıcıya bildirilir');

    // Sözlük: 8 dil dolu
    const D = await vite.ssrLoadModule('/src/i18n/uiTextExtSandbox.ts');
    const T = await vite.ssrLoadModule('/src/i18n/uiTextTerm.ts');
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    ok(Object.values(D.EXTSB_TEXT).every((e) => langs.every((l) => typeof e[l] === 'string' && e[l].trim())), 'uiTextExtSandbox: tüm metinler 8 dilde dolu');
    ok(['oiUnsplit', 'oiSplitOff', 'oiSplitMax'].every((k) => langs.every((l) => typeof T.TERM_TEXT[k]?.[l] === 'string' && T.TERM_TEXT[k][l].trim())), 'uiTextTerm: bölme metinleri 8 dilde dolu');
    ok(langs.every((l) => D.EXTSB_TEXT.oiExtChanged[l].includes('{name}')), 'oiExtChanged her dilde {name} yer tutucusunu taşır');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTerminal sarılmış arama, bölme ve eklenti izleme testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
