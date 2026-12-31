---
type: ayrinti
parent: updates
purpose: Yenilikler karşılaması (06.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Yenilikler karşılaması (06.12.2026)

> Üst aksiyon: [[actions/updates|updates]].

Güncellemeden sonraki ilk açılışta `WhatsNew.tsx` penceresi açılır. Mantık `src/services/whatsNew.ts`: `nova.lastSeenVersion` (yerel depo) ile `__APP_VERSION__` karşılaştırılır; `decide` → `first` (ilk kurulum: yalnız kaydet, gösterme), `show`, `same` (aynı/geri giden sürüm). Notlar derlemede gömülür (`import.meta.glob('release-notes/v*.md', ?raw)`, tembel parçalar): **ağ isteği yok**, çevrimdışı çalışır. İki dilli dosyadan arayüz diline göre bölüm seçilir (tr/az → Türkçe, diğerleri English). (önceki görülen, güncel] aralığındaki en çok 5 sürüm gösterilir; en yeni açık, eskiler katlanır. Önce `markSeen`, sonra notlar yüklenir: çökme/yeniden açılışta tekrarlanmaz. Çözümleme penceresi (oturum geri yükleme, analitik onayı, güncelleme penceresi) açıkken bekler. Ayar: `whatsNewOnUpdate` (varsayılan açık; pencerede onay kutusu + Ayarlar → Hakkında). Yalnız masaüstü uygulamasında (`window.electronAPI`). KVKK: saklanan tek veri son görülen sürüm numarası (cihazda, kişisel veri değil, ağa gitmez). Test: `scripts/tests/whats-new.test.cjs`. Not: geliştirme sunucusunda StrictMode efekti iki kez çalıştırır; yükleme sonucu iptal bayrağıyla atılmaz (aksi halde pencere hiç çıkmazdı).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
