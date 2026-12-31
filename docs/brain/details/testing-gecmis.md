---
type: ayrinti
parent: testing
purpose: Test geçmiş bölümleri (eski tarihli kararlar ve ölçümler)
status: güncel
---
# testing: geçmiş ayrıntılar

> Üst aksiyon: [[actions/testing|testing]] (kurallar ve doğrulama orada). Bu not o aksiyonun eski tarihli bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Hızlı ön kontrol: `npm run test:changed` (16.12.2026)
`npm test -- --changed [--base <ref>]`: `git diff <base>...HEAD` + çalışma ağacı + izlenmeyen dosyalar → o dosyalara **başvuran** testler (test metninde yol ya da dosya adı geçer) ve değişen yolu `watches` ile izleyen aksiyonların `enforcedBy` testleri. **Güvenli taraf:** bir dosyanın hiçbir teste bağı kanıtlanamıyorsa (ya da `package-lock.json`, `tsconfig`, `vite.config` değiştiyse) hepsi koşar; yalnız belge değişince belge/kasa testleri koşar. Bu bir ön kontroldür: geçişli bağımlılıkları (A değişti, A'yı kullanan B'nin testi) görmez, tam koşu `npm test` ve CI'dadır. Saf yardımcılar `selectChanged`/`gitChanged` testlidir (`run-tests.test.cjs`). Kararsız test geçmişi: tam koşu sonunda `node_modules/.cache/nova-test-flaky.json`'a son 100 koşu yazılır (`recordRun`/`flakyStats`); kasa bekçisi ≥ 2 kez kararsız kalanı bilgi bölümünde listeler (yalnız yerel makine, CI kalıcı değil; filtreli/`--changed` koşu yazmaz). Eklenen testler: `ipc-input-report.test.cjs`, `render-bench.test.cjs` (saf yardımcılar, tarayıcısız), `session-restore.test.cjs` (oturum geri yükleme), `open-items.test.cjs`, birleşmiş dalı taşıma (`autocommit.test.cjs`).

## Kaynak metin testleri ve taşınan kod (22.12.2026)
`layout-menu` ve `mcp-sidebar` testleri App.tsx kaynağında örüntü arar; kod `src/services/useShellListeners.ts` ve `src/components/ActivityBar.tsx`'e taşınınca bu dosyalar da okunur (örüntü aynı, yer değişti). Bölme yaparken önce bu iki testi çalıştır.

## Örtülü pencere ve e2e dalgalanması (22.12.2026)
`e2e:live` Ctrl+S denetimi iki kez tek seferlik kırıldı: teşhis çıktısında editör metni boştu, çünkü Chromium başka pencerenin altında kalan pencereyi çizmeyi durduruyordu. `e2e-live.cjs` ve `obsidian-live.mjs` artık çizimi sürdüren bayraklarla açılır; ardışık koşular temiz. Yeni bir canlı doğrulama betiği yazılırsa aynı bayraklar eklenir.

## e2e: gezgin panosu senaryosu (22.12.2026)
`E2E_ONLY=explorer` senaryosu gerçek uygulamada sağ tık menüsünden Kopyala/Kes/Yapıştır/Çoğalt'ı ve Ctrl'lu/Ctrl'suz sürükle-bırakı dener (dosya sistemi sonuçları doğrulanır). Ağaç öğeleri **tam yola** (`title` özniteliği) göre seçilir: açılan klasörün içindeki aynı adlı dosya yanlış öğeyi hedefleyip yanlış pozitif verebilir (ilk taslakta olan buydu). `E2E_DEBUG=1` sayfa konsolunu çıktıya yansıtır. Sayfada çalışan kodlara yol/etiket gibi değerler **koda gömülmez**: `app.call(fn, ...args)` ile değer olarak geçer (CodeQL `js/bad-code-sanitization` ilk taslakta `JSON.stringify` gömmesini yakaladı, düzeltildi; susturulmadı).

## Test kararlılığı (22.12.2026)
`vault.test.cjs` "gerçek depo denetimi hızlı" eşiği 10 sn'den 30 sn'ye çıkarıldı: tek başına ~2 sn sürer, tam paket paralel koşarken 20 sn görüldü (iki kez ilk denemede düştü). Eşik O(n²) gerilemesini yine yakalar. e2e gezgin senaryosunda `rightClickPick` menü öğesini bekler, animasyon bittikten sonra konumu yeniden ölçer ve bir kez yeniden dener; 4 ardışık koşuda 28/28 (önceki sürümde menü animasyonu yüzünden adımlar rastgele düşüyordu).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[testing]]
- **Kardeş notlar:** [[elle-test-rehberi]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
