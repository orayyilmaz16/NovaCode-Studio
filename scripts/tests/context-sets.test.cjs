// Bağlam setleri (G24): src/services/contextSets.ts + /ctx komutları. Çalıştırma: node scripts/tests/context-sets.test.cjs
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
    const C = await vite.ssrLoadModule('/src/services/contextSets.ts');
    const r1 = C.saveSet([], 'Giriş Hatası!', '@src/login.ts @src/auth.ts\nGiriş neden başarısız?', 5);
    ok(r1.ok && r1.sets.length === 1 && r1.sets[0].name === 'giris-hatasi' && !r1.replaced, 'kaydet: ad slug olur');
    const r2 = C.saveSet(r1.sets, 'giris-hatasi', 'yeni metin @a.ts', 9);
    ok(r2.ok && r2.replaced && r2.sets.length === 1 && r2.sets[0].text === 'yeni metin @a.ts' && r2.sets[0].savedAt === 9, 'aynı ad: üzerine yazılır');
    ok(C.saveSet([], '', 'x').error === 'name' && C.saveSet([], '!!!', 'x').error === 'name', 'adsız reddedilir');
    ok(C.saveSet([], 'a', '   ').error === 'empty', 'boş metin reddedilir');
    const tok = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
    ok(C.saveSet([], 'a', 'şu anahtarı kullan ' + tok).error === 'secret', 'gizli değer izi olan metin kaydedilmez');
    const full = Array.from({ length: 20 }, (_, i) => ({ name: 's' + i, text: 'x', savedAt: 1 }));
    ok(C.saveSet(full, 'yeni', 'x').error === 'full' && C.saveSet(full, 's3', 'güncel').ok, 'en çok 20 set; var olan güncellenebilir');
    ok(C.saveSet([], 'a', 'x'.repeat(5000)).sets[0].text.length === 2000 && C.saveSet([], 'a'.repeat(80), 'x').sets[0].name.length <= 30, 'metin 2000, ad 30 karakterle sınırlı');
    ok(C.findSet(r2.sets, 'Giriş Hatası').name === 'giris-hatasi' && C.findSet(r2.sets, 'yok') === undefined && C.findSet(r2.sets, '') === undefined, 'bul: ad aynı kurala göre eşleşir');
    ok(C.removeSet(r2.sets, 'GIRIS-HATASI').length === 0 && C.removeSet(r2.sets, 'baska').length === 1, 'sil');
    // depolama: bozuk veriyi eler
    const store = {};
    globalThis.window = { localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } };
    C.storeSets(r2.sets);
    ok(C.loadSets().length === 1 && C.loadSets()[0].name === 'giris-hatasi', 'depolama gidiş-dönüş');
    store[C.CTX_KEY] = JSON.stringify([{ name: '../x', text: 'a' }, { name: 'ok', text: 'b' }, { name: 'ok', text: 'c' }, { name: 'bos', text: '  ' }, 5, null, { name: 'ab', text: 7 }]);
    ok(C.loadSets().length === 1 && C.loadSets()[0].text === 'b', 'bozuk/yinelenen/geçersiz kayıtlar elenir');
    store[C.CTX_KEY] = '{bozuk'; ok(C.loadSets().length === 0, 'bozuk JSON → boş liste');
    delete globalThis.window;
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/name === 'ctx' \|\| name === 'ctx-save' \|\| name === 'ctx-del'/.test(ai) && /saveSet\(sets, nm, lastUser/.test(ai) && /setInput\(f\.text\)/.test(ai), 'komutlar: kaydet (son kullanıcı iletisi), yükle (giriş kutusuna), sil');
  const lib = rd('src/services/promptLibrary.ts');
  ok(/'ctx', 'ctx-save', 'ctx-del'/.test(lib), 'komut adları ayrılmış (kullanıcı şablonu ezemez)');
  ok(/'ctx-save', 'ctx', 'ctx-del'/.test(rd('src/components/ComposerPicker.tsx')), 'seçicide listelenir');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiSlashCtxSave', 'aiSlashCtx', 'aiSlashCtxDel', 'aiCtxSetSaved', 'aiCtxSetLoaded', 'aiCtxSetDeleted', 'aiCtxSetList', 'aiCtxSetNone', 'aiCtxSetMissing', 'aiCtxSetBad'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ncontext-sets testleri geçti');
})();
