---
type: ayrinti
parent: performance
purpose: Performans aksiyonunun tarihli ölçüm kayıtları: komut paleti memo denemesi, Monaco ayıklama kararı, ölçüm tekrarı
status: güncel
---
# Performans: tarihli ölçümler (Aralık 2026)

> Üst aksiyon: [[actions/performance|performance]] (bütçeler ve kurallar orada). Bu not tarihli ölçüm ve kararların kaydıdır; yeni kural üst aksiyona yazılır. Karar günlüğü: [[DECISIONS]]. Bekçi testleri: `perf.test.cjs`, `render-bench.test.cjs`.

## Komut paleti memo denemesi (18.12.2026, geri alındı)
Satırları `memo` ile ayırmak ölçüldü: yeni `nav` senaryosu (20 ok tuşu) 361 → 446 çizim (kötüleşti), çünkü eski kod zaten `useMemo` ile aynı JSX öğelerini yeniden kullanıp React'in eleme yolundan yararlanıyor. Değişiklik geri alındı; `nav` senaryosu bekçi olarak kaldı (taban: 23 commit / 361 çizim). Ders: ölçmeden `memo` ekleme. Statik "ölü kod" taraması CommonJS/yerel çağrılarda 1.693 yanlış pozitif verdi, kopya fonksiyon taraması (AST) boş çıktı: ikisi de eyleme dönüşmedi.

## Monaco dil paketi ayıklama ölçümü (18.12.2026): yapılmaz
`public/vs` 25 MB: `ts.worker` 7,0 MB, `editor` çekirdeği 2,5 MB, `toggleHighContrast` 1,3 MB, `css/html/json.worker` 2,2 MB; tek tek dil dosyaları (`basic-languages`: python, go, rust, sql, …) birkaç KB. Ayıklanabilir ve kullanıcı için anlamlı pay yok (TypeScript işçisi JS/TS desteği için şart), tek tek dil silmek yalnız işlev kaybettirir. Karar: dokunulmaz; açık iş kapatıldı. Bkz [[testing]].

## Ölçüm tekrarı (19.12.2026)
`render-bench` çizim/commit SAYAR (süre ölçmez), bu yüzden "makine yüksüzken tekrar al" ihtiyacı yoktur: 37 Chrome/VS Code işlemi açıkken alınan sonuç tabanla birebir aynı (load 8/548, sidebar 16/815, palette 9/1098, nav 23/361, resize 10/820, drag 12/492; idle ve mouse 0). Açılış JS'i 6.704 KB (tavan 8.179, taban 6.527: +%2,7, yeni servis/şablon kodu), ana paket bütçesi içinde. Süre ölçümü gerektiren iş çıkarsa (ör. açılış ms) ayrıca yüksüz makine şartı konur.

## Paket boyutu ve test süresi (23.12.2026, ölçüm)
**Paket:** açılışta yüklenen ana parçalar: `index` 393 kB (gzip 124), `i18n` 304 kB (gzip 107; 8 dilin ortak metinleri), `react-vendor` 210 kB (gzip 65); `PtyView`, `babel`, `markdown`, `estree`, `i18n-later`, `i18n-theme` tembel parçalardır. **Dil parçalama yapıldı (23.12.2026):** kullanılmayan diller açılışta inmez; derleme zamanı dönüştürücüsü (`scripts/vite-i18n-split.mjs`) sözlüklerde yalnız tr bırakır. Açılış `i18n` parçası 51 kB (gzip 18); sayılar: [[performance]] "i18n dil parçalama". **Test süresi:** `npm test` ≈ 65–85 sn; koşucu zaten paralel ve en yavaş önce (`orderBySlowest`), alt sınırı en uzun test belirler (`ports` ≈ 34 sn, `git-branchops` ≈ 25 sn, gerçek port ve gerçek git); bu ikisi bölünmeden süre belirgin düşmez. Hızlı ön kontrol: `npm test -- --changed`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Komut paleti sanallaştırma: gerekmiyor (21.12.2026)
Önceki notta "görünür pencere sanallaştırma ~%50 kazanç" tahmini vardı; kodu okuyunca yanlış çıktı: palet sonuçları zaten `slice(0, 50)` ile en çok **50 satır** çiziyor (satır yüksekliği 28 px), boş sorguda da aynı sınır. Sanallaştırılacak uzun liste yok; 1.098 çizimin kaynağı satır sayısı değil, açılışta kurulan ağaç (ikon sarmalayıcıları + `Terminal` simgesi). Sanallaştırma eklenmedi; kaydırma/klavye seçimi riski alınmadı.

## Komut paleti: satır memo'su denemesi (21.12.2026, geri alındı)
- **Profil (`render-bench --json`, palette senaryosu: 9 commit, 1.098 çizim):** en çok çizilen `Anonymous` (ikon sarmalayıcıları) 446, `Terminal` (palet komut satırı ikonu) 180, `ErrorBoundary`/`LazyPanel` 44. 180 = ~20 komut satırı × 9 commit.
- **Deneme:** satır ayrı `memo` bileşene çıkarıldı (kararlı işleyiciler, görünen alanlara göre karşılaştırma). Sonuç **kötüleşti**: 1.098 → 1.278 (+180 `PaletteRow`), `Terminal` 180 aynı kaldı.
- **Çıkarım:** satırlar yeniden çizilmiyor, her açılışta **yeniden kuruluyor** (palet koşullu bağlanıyor; `memo` yalnız aynı fiber'ın yeniden çizimini keser). Gerçek kazanç ancak açılışta çizilen satır sayısını azaltmakla gelir (görünür pencere sanallaştırma: ~10 satır görünür, 20–50 çiziliyor). Kazanç ~%50 olurdu ama kaydırma/seçim davranışı riski var; bütçe içinde olduğu için yapılmadı. Geri alındı, kod değişmedi.

## Sözlüğü dile göre bölme: ölçüldü, yapılmadı (21.12.2026)
- Kritik yoldaki `i18n` parçası 287 kB (gzip 100 kB); `i18n-later` 311 kB, `i18n-theme` 185 kB, `i18n-ai` 120 kB. Hepsinin birlikte ayrıştırma maliyeti ~40 ms (Node ile `new Function` ölçümü, yaklaşık). Masaüstünde dosya diskten okunur, ağ maliyeti yoktur; yalnız web sürümünde gzip kazancı (≈100 kB → ≈13 kB) görülür.
- Maliyet: `t()` eşzamanlı çalışıyor; dil değişimi ve ilk çizim asenkron yükleme ister, yüzlerce test sözlük kaynağını doğrudan okur (regex), her `{tr, en, …}` kaydı derleme zamanı dönüşümü ister. Masaüstü öncelikli üründe kazanç küçük, risk büyük: **yapılmadı**. Web sürümü öncelik kazanırsa yeniden bakılır (Vite eklentisiyle derleme zamanı bölme).
