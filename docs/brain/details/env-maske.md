---
type: ayrinti
parent: editor-tools
purpose: .env dosyalarında değerleri editörde maskeleme (7. iş yükü G73): kapsam, güvenlik sınırı, açık işler
status: güncel
---
# .env değer maskesi

> Üst aksiyon: [[actions/editor-tools|editor-tools]]. Liste: [[is-yuku-7-tur]] G73. Test: `scripts/tests/env-mask.test.cjs`. Kod: `src/services/envMask.ts`.

`.env`, `.env.*` ve `*.env` dosyalarında her `ANAHTAR=değer` satırının **değer kısmı** editörde gri çubukla kapanır (`nova-env-masked`, saydam metin + düz arka plan; gölge/animasyon yok). Tırnaklı değerde tırnaklar da kapanır; yorum satırı, boş değer, `=` olmayan satır ve tırnaksız değerin ` #yorum` kuyruğu kapanmaz. **Varsayılan maskeli**; palette 'Gizli değerleri göster/gizle' oturum boyunca açar/kapar (kalıcı saklanmaz, yeniden açılışta yine maskeli) ve ekran okuyucuya duyurur.

**Sınır (önemli):** yalnız görsel koruma. Seçip kopyalama değeri yine verir; dosya içeriği, diske yazılan metin, git farkı ve dosya arama değişmez. Modele/ajana yol zaten kapalı: gizli dosyalar `aiContext.SECRET_FILE_RE` ve ana süreç koruması ile hiç gönderilmez. Bu yüzden maske ekran paylaşımı/omuz üstü sızıntısına karşıdır, erişim denetimi değildir.

KVKK/güvenlik: yeni veri, ağ ya da IPC yok; değerler hiçbir yerde saklanmaz, günlüğe ya da sohbete girmez.

Açık (G73'ün kalanı): terminale yalnız seçili değişkenleri verme; ajanın görmediği 'gizli' etiketi (şu an dosya adına göre); değer başına ayrı açma; Git farkı ve arama sonuçlarında maske yok.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[editor-tools]]
- **Kardeş notlar:** [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-p3-turu-01-01-2027]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[sonraki-duzenleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
