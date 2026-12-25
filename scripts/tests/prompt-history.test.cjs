// İstem sürümleme (G78): src/services/promptHistory.ts + PromptLibrary bağlantıları. Çalıştırma: node scripts/tests/prompt-history.test.cjs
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
    const H = await vite.ssrLoadModule('/src/services/promptHistory.ts');
    let h = H.pushVersion({}, 'p1', 'ilk metin', 1);
    h = H.pushVersion(h, 'p1', 'ikinci', 2);
    ok(H.versionsOf(h, 'p1').map((v) => v.text).join('|') === 'ikinci|ilk metin', 'en yeni başta');
    ok(H.pushVersion(h, 'p1', 'ikinci', 3) === h && H.pushVersion(h, 'p1', '  ', 3) === h && H.pushVersion(h, '', 'x', 3) === h, 'aynı/boş metin ve boş kimlik eklenmez');
    let big = {}; for (let i = 0; i < 15; i++) big = H.pushVersion(big, 'p', 'v' + i, i);
    ok(H.versionsOf(big, 'p').length === 10 && H.versionsOf(big, 'p')[0].text === 'v14', 'en çok 10 sürüm');
    let many = {}; for (let i = 0; i < 55; i++) many = H.pushVersion(many, 'id' + i, 'x', i);
    ok(Object.keys(many).length === 50 && !('id0' in many) && 'id54' in many, 'en çok 50 şablon izlenir; en eski etkinlik düşer');
    ok(H.versionsOf(H.dropHistory(h, 'p1'), 'p1').length === 0 && H.dropHistory(h, 'yok') === h, 'silme');
    ok(H.versionsOf({}, 'z').length === 0, 'bilinmeyen şablon boş');
    ok(H.pushVersion({}, 'p', 'a'.repeat(9000), 1).p[0].text.length === 8000, 'metin 8000 karakterle sınırlı');
    const n = H.normalizeHistory({ ok1: [{ text: 'a', at: 1 }, { text: ' ', at: 2 }, { text: 5, at: 3 }, null], '../x': [{ text: 'a', at: 1 }], bos: [], b2: 'x', __proto__: { text: 'z' } });
    ok(Object.keys(n).join() === 'ok1' && n.ok1.length === 1 && !({}).text, 'normalize: bozuk kayıt/kimlik/prototip elenir');
    ok(Object.keys(H.normalizeHistory(null)).length === 0 && Object.keys(H.normalizeHistory([])).length === 0 && Object.keys(H.normalizeHistory('x')).length === 0, 'yanlış türler boş döner');
    const store = {};
    globalThis.window = { localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } };
    H.storeHistory(h); ok(H.versionsOf(H.loadHistory(), 'p1').length === 2, 'depolama gidiş-dönüş');
    store[H.HIST_KEY] = '{x'; ok(Object.keys(H.loadHistory()).length === 0, 'bozuk JSON → boş');
    delete globalThis.window;
  } finally { await vite.close(); }
  const pl = rd('src/components/PromptLibrary.tsx');
  ok(/pushVersion\(loadHistory\(\), prev\.id, prev\.text/.test(pl) && /prev\.text !== r\.item\.text/.test(pl), 'kaydet: yalnız metin değiştiyse eski sürüm saklanır (başarılı doğrulamadan sonra)');
  ok(/dropHistory\(loadHistory\(\), id\)/.test(pl), 'silinen şablonun geçmişi silinir');
  ok(/data-prompt-history/.test(pl) && /setText\(v\.text\)/.test(pl), 'geri yükleme düzenleme kutusuna koyar (kendiliğinden kaydetmez)');
  const tx = rd('src/i18n/uiTextAiChat.ts');
  ok(['aipHistory', 'aipRestore'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nprompt-history testleri geçti');
})();
