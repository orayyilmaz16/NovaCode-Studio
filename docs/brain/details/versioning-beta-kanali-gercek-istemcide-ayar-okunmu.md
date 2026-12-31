---
type: ayrinti
parent: versioning
purpose: Beta kanalı gerçek istemcide: ayar okunmuyordu (28.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Beta kanalı gerçek istemcide: ayar okunmuyordu (28.12.2026)

> Üst aksiyon: [[actions/versioning|versioning]].

Kurulu 1.43.0'da Ayarlar → Güncelleme kanalı = Beta seçiliyken `v1.43.1-beta.1` bulunmadı. Neden: `updateService.checkForUpdates` kanalı `loadSettings().updateChannel` diye okuyordu, ama `loadSettings()` `{ values }` döndürür; değer hep `undefined`, yani `beta:false` gidiyor, uygulama kararlıyı denetliyordu (v1.36'dan beri; ana süreç ve `update.test.cjs` `beta` bayrağını doğru işlediği için testler yakalamadı). Düzeltme: `isBetaChannel()` (`loadSettings().values.updateChannel`), `reportIssue.ts` aynı; test `update-channel.test.cjs`. **Ders:** beta/kararlı yolunu uçtan uca (ayar → IPC bayrağı) sına; yalnız ana süreci sınamak yetmez. Beta güncellemeyi denemek için istemcinin düzeltmeli bir sürümde olması gerekir (1.43.0 ve `1.43.1-beta.1` hatalı).

### Gerçek istemcide doğrulandı (28.12.2026)
Kararlı `v1.43.1` (düzeltmeli) kurulduktan sonra kanal Beta yapıldı; `v1.43.2-beta.1` ön sürümü Güncelle'de teklif edildi, indirildi, kuruldu ve sürüm `1.43.2-beta.1` göründü (kullanıcı doğruladı). Kararlı kanalın betayı görmediği ayrıca denenmedi (`/releases/latest` = v1.43.1). **Ders:** beta dalına değişiklik parçası/sürüm notu eklenince `vault` testi üretilmiş blokları eskimiş sayar; beta dalında `npm run brain` çalıştırıp commit'le, yoksa kalite işi düşer ve Release çıkmaz (etiket silinip yeniden atıldı).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[versioning]]
- **Kardeş notlar:** [[marka-taramasi]] · [[versioning-beta-kanali-23-12-2026]] · [[versioning-bulut-etiket]] · [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
