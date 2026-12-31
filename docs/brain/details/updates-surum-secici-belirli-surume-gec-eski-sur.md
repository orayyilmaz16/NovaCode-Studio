---
type: ayrinti
parent: updates
purpose: Sürüm seçici: belirli sürüme geç, eski sürüme dön (28.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Sürüm seçici: belirli sürüme geç, eski sürüme dön (28.12.2026)

> Üst aksiyon: [[actions/updates|updates]].

Güncelleme penceresi → **Sürümler** sekmesi (yalnız kurulu uygulamada). `update:versions` GitHub'dan en çok 40 yayını okur (`api.github.com`, kişisel veri yok; kullanıcı sekmeyi açınca); kararlı kanalda yalnız kararlı sürümler, beta kanalında ön sürümler de listelenir (taslak ve `X.Y.Z[-beta.N]` dışı etiketler elenir). `update:switch` seçilen sürümü katı biçimle (`^\d+\.\d+\.\d+(-beta\.\d+)?$`) doğrular, sağlayıcıyı **o sürümün kendi Release klasörüne** (`github.com/<OWNER>/<REPO>/releases/download/vX.Y.Z`, kanal dosyası `latest.yml` ya da `beta.yml`) sabitler, `allowDowngrade` açar ve normal denetimi çalıştırır; adres yalnız sabit OWNER/REPO'dan kurulur (rastgele adres yok). Sonuç normal `available` durumudur, `downgrade: true` ise pencere "Eski sürüme dönülecek" uyarısı ve "İndir ve geri dön" düğmesi gösterir; indirme ve sessiz kurulum mevcut akışla (SHA-512 doğrulaması dahil). Sonraki normal `update:check` kaynağı GitHub sağlayıcısına geri alır ve geri sürümü kapatır (`restoreFeed`). Neden Atom/`/releases/latest` değil: o akış hep en yeniyi verir; belirli sürüm için tek güvenilir adres sürümün kendi yayın klasörüdür. **Kullanıcı verisi** (userData) güncellemeyle silinmez ama eski sürüm yeni ayarları tanımayabilir (pencere bunu söyler). Testler: `update.test.cjs` (liste süzme, geçersiz sürüm reddi, kaynak/kanal, downgrade bayrağı, kaynağın geri alınması), `update-channel.test.cjs` (kanal bayrağı, `cmpVersion`). **Açık:** NSIS sessiz kurulumun eski sürümü üstüne yazması gerçek makinede denenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
