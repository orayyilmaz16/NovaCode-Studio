---
type: ayrinti
parent: performance
purpose: i18n dil parçalama (23.12.2026, ölçüm) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# i18n dil parçalama (23.12.2026, ölçüm)

> Üst aksiyon: [[actions/performance|performance]].

Sözlüklerde yalnız tr kalır, diğer 7 dil dil başına tembel parça olur (ayrıntı ve çalışma zamanı: [[i18n]]). `npm run build` ölçümü (raw / gzip, kB):
- Açılış `i18n` parçası: önce 305,33 / 107,85, sonra 51,43 / 18,17.
- Açılışta ön yüklenen dört sözlük parçası toplamı (`i18n`, `i18n-ai`, `i18n-theme`, `i18n-later`; `index.html` hepsini modulepreload eder): önce 939,79 / 342,45, sonra (tr tabanı) 155,44 / 54,21; yani tr kullanıcısı ≈288 kB gzip daha az indirir.
- Dil paketleri (etkin dil için açılışta iner): en ≈43,8 gzip, ru ≈55,9 gzip (en büyüğü); toplam açılış en için ≈98, ru için ≈110 kB gzip (eski 342).
- Ayrıştırma maliyeti: açılış sözlüğü artık 7/8 küçük; ek iş yalnız dil paketi `import()` + `Object.assign` (ölçülmedi; gerçek uygulamada denenmedi).
- Bulgu (eski, çözülmedi): `index` girişi `i18n-theme` ve `i18n-later` parçalarını yan etkili `import` ile statik çekiyor (sözlükleri statik içe aktaran bileşenler üzerinden), bu yüzden "tembel" parçalar da açılışta iniyor. Bölme bunu hafifletti; asıl tembelleştirme ayrı iştir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
