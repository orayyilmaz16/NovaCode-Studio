---
type: ayrinti
parent: updates
purpose: Çökme günlüğünden sorun bildirme (30.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Çökme günlüğünden sorun bildirme (30.12.2026)

> Üst aksiyon: [[actions/updates|updates]].

Ayarlar → Hakkında → çökme günlüğüne **Sorun olarak bildir** düğmesi: `requestReportCrash(text)` mevcut "Sorun bildir" onay penceresini en yeni çökme kaydının özetiyle açar; kullanıcı onaylarsa taslak tarayıcıda `actual` alanı dolu açılır. Hiçbir şey kendiliğinden gitmez, yeni IPC yok.
- `fitCrash(info)` özeti kodlanmış adres bütçesine (`URL_BUDGET` 1990; ana sürecin dış adres sınırı 2048) satır satır kırpar; onay penceresi **tam bunu** gösterir, adrese tam bunu yazar. Eksik kalan ayrıntı için mevcut **Kopyala** düğmesi (tam günlük, panoya).
- **KVKK:** veri = en yeni çökme kaydı (sürüm, OS ailesi, hata adı/iletisi, en çok 12 yığın satırı; cihazda arındırılmış: yol→dosya adı, e-posta/kullanıcı adı silinir); amaç = hata giderme; hukuki sebep = kullanıcının açık eylemi (düğme + onay penceresi); alıcı GitHub (ABD, yurt dışı aktarım), issue **herkese açık** ve önbellekte kalabilir, onay penceresi bunu söyler; saklama = GitHub'da kullanıcının silmesine kadar. Yerel günlük saklaması değişmedi (30 kayıt/30 gün/100 KB).
- Metinler 8 dilde (`riCrashWhat`, `riCrashNote`, `aboutCrashReport`); test: `product-support.test.cjs`; wiki Privacy/Gizlilik TR+EN güncellendi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-bulgular]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
