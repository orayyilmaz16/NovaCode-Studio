---
type: ayrinti
parent: ui-design
purpose: Katman sırası (z-index) ve Ayarlar penceresi (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Katman sırası (z-index) ve Ayarlar penceresi

> Üst aksiyon: [[actions/ui-design|ui-design]].

- **Ayarlar ayrı bir pencere olarak açılır** (modal): arkaplan %65 siyah, pencere `min(1120px,100%) × min(780px,100%)` — ekranın dışına taşmaz (1360 px'te 1120×780, 720 px'te 681×561 ölçüldü), uygulamanın üstünde durur; altındaki görünüm (editör/karşılama) korunur. `Esc`, dışa tıklama veya ✕ kapatır; `Ctrl+,` aç/kapa. Kategoriler, kontroller ve tema aynı ayar sistemidir ([[settings]]); içerik `@container` ile pencere genişliğine uyar.
- **Tek z-index ölçeği** (yeni katman eklerken buraya uy, keyfi sayı yazma): `1` yapışkan başlıklar · `10` yerel üst katmanlar (panel içi) · `30` sağ paneller (dar pencerede editör üstü) · `50` açılış ekranı · `70` açılır menüler (portal ile `document.body`) · `150` Ayarlar penceresi · `200` komut paleti · `210` güncelleme penceresi.
- **Açılır menüler `document.body`'ye çizilir (portal):** kenar çubuğu gibi `overflow-hidden` ata öğeler menüyü kırpamaz.
- Modal arkaplanına `app-no-drag` verilir (başlık çubuğunun sürükleme alanı tıklamayı yutmasın).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-agent-window]] · [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
