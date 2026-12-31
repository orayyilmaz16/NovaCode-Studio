---
type: ayrinti
parent: updates
purpose: Tam pencere güncelleme ekranı (28.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Tam pencere güncelleme ekranı (28.12.2026)

> Üst aksiyon: [[actions/updates|updates]].

Kullanıcı "İndir ve güncelle"ye basınca ana süreç durumda `foreground: true` yapar (arka plan/otomatik indirmede false; hata, yeni denetim, kurulum başlamama bekçisi ve `none` onu kapatır). Arayüzde `UpdateScreen.tsx` (`AppOverlays`, z-260) yalnız `foreground && (downloading|installing)` iken görünür: açılış ekranıyla aynı dil (`nv-side` zemin, logo, ince çubuk), arkada soluk editör iskeleti, 3 adım (İndiriliyor → Doğrulanıyor → Kuruluyor, editör yeniden açılacak), yüzde, MB/MB, hız ve kalan süre (hız verisinden). İlerleme çubuğundaki parlama `--dur-loop` jetonunu kullanır, `prefers-reduced-motion`da durur. İndirme sırasında "Arka planda sürdür" ile gizlenir; kurulum başlayınca gizlenemez. **Sınır:** kurulum başlayınca editör kapanır (sessiz NSIS `/S`); kapanma ile yeniden açılma arasındaki aralığı editör çizemez, o aralık için ayrı bir pencere gerekir (karar bekliyor). Test: `update.test.cjs` (foreground kuralları). Arayüz otomatik çizim testi yok; görsel kontrol gerçek güncellemede yapılır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
