// Ayar araması testleri: aksan/ı-İ duyarsızlık, VE mantığı, puan sırası, kaba eşleşme, vurgu aralıkları, hız.
// Çalıştırma: node scripts/tests/settings-search.test.cjs
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/settingsSearch.ts');
    const e = (id, label, desc = '', group = '', catLabel = 'Dosyalar', order = 0) => ({ id, category: 'files', label, desc, group, catLabel, order });
    const idx = S.buildIndex([
      e('formatOnSave', 'Kaydederken biçimlendir', 'Ctrl+S ile kod düzenlenir', 'Kod biçimlendirme', 'Dosyalar', 0),
      e('autoSave', 'Otomatik kaydet', 'Değişiklikleri kendiliğinden yazar', 'Kaydetme', 'Dosyalar', 1),
      e('fontSize', 'Yazı tipi boyutu', '', 'Yazı tipi', 'Editör', 2),
      e('wordWrap', 'Satır kaydırma', 'Uzun satırları sarar', '', 'Editör', 3),
      e('IŞIK', 'Işık Teması', '', '', 'Görünüm', 4),
    ]);
    const ids = (q) => S.searchIndex(idx, q).map((h) => h.entry.id);

    ok(S.fold('İıŞşĞğÜüÖöÇç') === 'iissgguuoocc', 'fold: Türkçe harfler katlanır', S.fold('İıŞşĞğÜüÖöÇç'));
    ok(S.fold('Kaydet').length === 6 && S.fold('İstanbul').length === 8, 'fold uzunluğu korur');
    ok(ids('kayde').includes('autoSave') && ids('kayde').includes('formatOnSave'), 'başlıkta geçen kelime bulunur');
    ok(ids('KAYDETME')[0] === 'autoSave', 'grup adı eşleşir (kaydetme)', ids('KAYDETME').join());
    ok(ids('isik tema')[0] === 'IŞIK', 'aksan/ı duyarsız ve çok kelimeli', ids('isik tema').join());
    ok(ids('kayde bicim').join() === 'formatOnSave', 'VE: her kelime eşleşmeli', ids('kayde bicim').join());
    ok(ids('format on save')[0] === 'formatOnSave', 'camelCase kimlik kelimelerine bölünür', ids('format on save').join());
    ok(ids('frmt').length === 0 && ids('bcmlndr')[0] === 'formatOnSave', 'kaba (sıralı harf) eşleşme 3+ harfte çalışır', ids('bcmlndr').join());
    ok(ids('zzzz').length === 0 && ids('   ').length === 0, 'eşleşme yok / boş sorgu boş döner');
    ok(ids('kayde').length === 2, 'sıralama kararlı');
    ok(ids('otom')[0] === 'autoSave', 'başlık başı ilk sırada', ids('otom').join());
    ok(ids('dosyalar').length === 2, 'kategori adıyla da bulunur', ids('dosyalar').join());
    ok(ids('sarar')[0] === 'wordWrap', 'açıklamada geçen kelime bulunur');

    const r = S.highlightRanges('Kaydederken biçimlendir', S.tokenize('kayd bicim'));
    ok(JSON.stringify(r) === '[[0,4],[12,17]]', 'vurgu aralıkları özgün metne oturur', JSON.stringify(r));
    ok(JSON.stringify(S.highlightRanges('İş İşi', S.tokenize('is'))) === '[[0,2],[3,5]]', 'vurgu İ içeren metinde de oturur')
    ok(S.highlightRanges('abc', []).length === 0, 'kelime yoksa vurgu yok');

    // Hız: 200 kayıt × 300 sorgu < 400 ms
    const big = S.buildIndex(Array.from({ length: 200 }, (_, i) => e('id' + i, 'Ayar başlığı numara ' + i, 'Açıklama metni ' + i, 'Grup ' + (i % 7), 'Kategori', i)));
    const t0 = process.hrtime.bigint();
    // KS1: eşanlamlı ve çapraz dil araması
    ok(ids('font')[0] === 'fontSize' && ids('font').includes('fontSize'), 'eşanlamlı: "font" → Yazı tipi boyutu', JSON.stringify(ids('font')));
    ok(ids('autosave').includes('autoSave'), 'eşanlamlı: "autosave" → Otomatik kaydet', JSON.stringify(ids('autosave')));
    ok(ids('prettier').includes('formatOnSave') && ids('wrap').includes('wordWrap'), 'eşanlamlı: "prettier" ve "wrap" doğru ayarı bulur');
    ok(ids('yazı tipi')[0] === 'fontSize', 'doğrudan eşleşme eşanlamlıdan önce gelir');
    const direct = S.searchIndex(idx, 'kaydet').find((h) => h.entry.id === 'autoSave').score;
    const viaSyn = S.searchIndex(idx, 'autosave').find((h) => h.entry.id === 'autoSave').score;
    ok(viaSyn < direct, 'eşanlamlı eşleşme doğrudan eşleşmeden düşük puanlı', `${viaSyn} < ${direct}`);
    ok(ids('zzzqqq').length === 0, 'eşanlamlısı olmayan anlamsız sorgu sonuç vermez');
    for (let i = 0; i < 300; i++) S.searchIndex(big, i % 2 ? 'ayar numara' : 'aciklama 1');
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    ok(ms < 400, `200 kayıtta 300 arama hızlı (${ms.toFixed(0)} ms)`, String(ms));
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm ayar arama testleri geçti');
})().catch((err) => { console.error(err); process.exit(1); });
