---
type: ayrinti
parent: performance
purpose: Açılış paketi (ilk render) ölçümü: hangi modüller ilk yüklemeye giriyor, tembelleştirilenler ve ölçülen kazanç (24.12.2026)
status: güncel
---
# Performans: açılış paketi (ilk render) ölçümü

> Üst aksiyon: [[actions/performance|performance]] (bütçeler ve kurallar orada). Bu not 24.12.2026 ölçümünün ayrıntısıdır.

## Yöntem
`npm run build` (Vite 8 / Rolldown) çıktısındaki `dist/index.html` içindeki `script` + `modulepreload` + `stylesheet` bağlantıları açılışta indirilen kümedir. Aynı derleme `--sourcemap` ile (geçici klasöre) alındı; `source-map-js` ile her üretilmiş parça aralığı kaynak dosyaya yazıldı (ham, küçültülmüş bayt). Yeni bağımlılık yok (`source-map-js` zaten postcss ile gelir). Gerçek Electron açılış süresi (`perf:startup`) bu turda **ölçülmedi** (bu oturumda Electron çalıştırma izni yoktu); kazanç bayt olarak verilir, süre tahmini yazılmaz.

## Ölçüm (açılışta inen küme)
| | Ham JS+CSS | Gzip | Not |
|---|---|---|---|
| Önce | 1141,0 KB | 341,5 KB | 47 dosya (JS 934 KB + CSS 207 KB) |
| Sonra | 1113,2 KB | 333,4 KB | −27,8 KB ham (−%2,4), −8,1 KB gzip |

`check-bundle` bütçeleri (JS 700 KB tek parça, gzip 230 KB, CSS 260 KB) geçiyor; en büyük açılış parçası `index` 273 KB (gzip 83).

## Açılış kümesindeki en büyük kaynaklar (önceki ölçüm, ham KB)
react-dom 201 · lucide-react 52 · `App.tsx` 51 · `FileTree.tsx` 33 · dompurify 30 · `EditorArea.tsx` 26 · `whatsNew.ts` 13 · `appMenus.ts` 10 · **`DbView.tsx` 9** · `settings.ts` 9 · `FileTypeIcon.tsx` 8 · `UpdateDialog.tsx` 8 · **`DiffHunks.tsx` 7** · **`NotebookView.tsx` 7 (+ `notebook.ts` 4)**.

## Tembelleştirilenler (EditorArea, yalnız ilgili sekme türü açılınca iner)
`NotebookView` (+`notebook.ts`), `DbView` (SQLite), `DiffHunks` (fark sekmesi satır grupları): üçü de koşullu çizilen dallardı; `React.lazy` + `Suspense fallback={null}` (mevcut `DataViewer` kalıbı). Toplam −27,3 KB ham. Davranış değişmedi; ilk açılışta bir kerelik küçük bir parça indirmesi olur (yerel disk).

## Tembelleştirilmeyenler ve neden (aday listesi)
- **`FileTree` (33 KB):** klasör açılmadan (karşılama ekranı) gerekmez ama kenar çubuğu, filtre ve 20+ testin kaynak taramasıyla bağlı; App'te Suspense gerekir (App satır bütçesi sıfır). Efor M, risk orta.
- **`WhatsNew` + `UpdateDialog` (+ `Markdown` + dompurify, toplam ≈ 60 KB):** yalnız güncelleme/yenilik sonrası görünür; ama `UpdateIndicator` aynı dosyada ve `Markdown` iki yerden statik: önce `UpdateIndicator`ı ayrı dosyaya almak gerekir ("ürün/güncelleme" alanı, bu turda dokunulmadı). Efor S–M.
- **`lucide-react` (52 KB):** simge başına içe aktarma zaten ağaç sallanıyor; küçültmek için simge kümesini daraltmak ürün kararı.
- **`react-dom` (201 KB):** kaçınılmaz.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
