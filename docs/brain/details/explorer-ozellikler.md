---
type: ayrinti
parent: explorer
purpose: Gezgin özellik listesi ve davranış ayrıntıları
status: güncel
---
# Gezgin: özellik ayrıntıları

> Üst aksiyon: [[actions/explorer|explorer]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Özellikler
- **Araç çubuğu (başlıkta, hep görünür):** Yeni dosya, Yeni klasör, Yenile, Filtrele, Görünüm seçenekleri (…). Klasör yokken soluk (`aria-disabled`) ve ipucu "Önce bir klasör aç" ([[ui-design]] kapalı düğme kuralı).
- **Filtre (Ctrl+F, ağaç odaktayken):** ada göre alt dize eşleşmesi, eşleşme vurgulanır, üst klasörler otomatik açılır, sonuç sayısı gösterilir; `Esc` temizler/kapatır. Eşleşen klasörün çocukları süzülmeden görünür.
- **Görünüm seçenekleri menüsü (✓ işaretli):** sıralama (klasörler önce / dosyalar önce / karışık / türe göre), gizli dosyaları göster, klasörleri sıkıştır (`a / b / c` tek satır), etkin dosyayı göster, girinti çizgileri, açık düzenleyiciler, Git durumu, simge stili (renkli rozet / sade tek renk), satır yüksekliği (sıkı 22 / rahat 28 / geniş 34 px). Her seçenek bir **ayardır** (`settingsSchema.json` → kategori `files`); menüden değiştirmek ayarlar sayfasındakiyle aynıdır, anında uygulanır ve saklanır.
- **Etkin dosyayı göster (`treeAutoReveal`):** sekme değişince/dosya açılınca üst klasörler açılır ve satıra kaydırılır (yalnız etkin dosya değişince; kullanıcının elle daralttığını sürekli geri açmaz).
- **Sürükle-bırak taşıma:** satır sürüklenip klasör satırına (ya da boş alana = kök) bırakılır; kapalı klasör üstünde 700 ms beklerse açılır; hedef vurgulanır. Geçersiz hedefler (zaten orada, klasörü kendi içine) vurgulanmaz/yapılmaz. Açık sekmeler yeni yola taşınır (`App.tsx` → `handleMove`).
- **Bağlam menüsü:** yeni dosya/klasör, yeniden adlandır (F2), sil (Del), yolu/göreli yolu kopyala, **Dosya gezgininde göster**, **Terminalde aç** (etkin kabuğa uygun `cd` — `terminalBridge` `cd` eylemi).
- **Açık düzenleyiciler:** hover'da "Tümünü kapat" (kaydedilmemiş varsa onay), kaydedilmemiş nokta, etkin satırda vurgu çubuğu.
- **Boş durumlar:** klasör yoksa ikonlu kart + Klasör/Dosya Aç düğmeleri + **Son açılanlar** (5); klasör boşsa "Yeni dosya/klasör"; filtre sonuçsuzsa mesaj.
- Çalışma alanı başlığı **yapışkan** (uzun ağaçta kayarken görünür).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[explorer]]
- **Kardeş notlar:** [[explorer-gecmis]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
