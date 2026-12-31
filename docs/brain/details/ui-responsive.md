---
type: ayrinti
parent: ui-design
purpose: Telefon, tablet ve masaüstü kırılımları, duyarlı kenar çubuğu ve duyarlılık kuralları
status: güncel
---
# Arayüz: duyarlı düzen

> Üst aksiyon: [[ui-design]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Duyarlı (responsive) kurallar
- **Pencere:** Electron en az 980×660; web daha küçük olabilir. Tasarım 720×600'e kadar bozulmamalı.
- **Paneller:** pencere < 1100 px iken sağ paneller (AI, önizleme) editörün **üstüne biner** (`absolute right-0`, gölge); kenar çubuğu en çok pencerenin %34'ü; AI paneli en çok %40 (üst sınır 720). Genişlikler yine sürüklenir.
- **Konteyner sorguları:** panelin kendi genişliğine göre uyum için Tailwind `@container` + `@md:` `@lg:` `@2xl:` kullan (pencereye göre değil). Ayarlar sayfası: dar kapta kategori listesi üstte yatay sekme şeridi olur, kontrol etiketin altına iner; editör sekme çubuğu: kopyala/indir ve "Çalıştır" etiketi gizlenir.
- **Taşma kuralları:** esnek çocuklarda `min-w-0`; kayan kaplarda `min-h-0` + `overflow-y-auto overflow-x-hidden`; etiket/düğme metni `whitespace-nowrap` + `truncate`; uzun içerik `break-words [overflow-wrap:anywhere]`; kod blokları kendi içinde yatay kayar.
- **CSS katmanı:** `.icon-btn`, `.status-item` `@layer components` içindedir. Katmansız CSS Tailwind yardımcılarını (`hidden`, `w-*`) **ezer**; yeni özel sınıfları katmana koy.
- **Menü:** kapalı öğe `aria-disabled` + soluk + `title` ipucu (neden kapalı); fare üzerinde gezinebilir. Uzun menü `max-h` ile kayar; menü çubuğu dar pencerede yatay kayar (tekerlek yatay çevrilir).

## Duyarlı düzen: telefon / tablet / masaüstü (18.11.2026)
Gerçek tarayıcıda (CDP ile 360, 390, 768, 1024, 1440 px) ekran görüntüsüyle doğrulandı; hiçbir genişlikte yatay taşma yok (`scrollWidth == clientWidth`). Eşikler (`App.tsx`): `vw < 760` **`compactLeft`**: kenar çubuğu editörü ezmez, etkinlik şeridinin yanında üstüne biner (`absolute z-30`, genişlik `min(sidebarWidth, 320, vw-96)`), arkasına tıklamak veya dosya seçmek kapatır (`bg-black/30` perde), tutamaç/boşluk yok, telefonda kapalı başlar; `vw < 1100` `compactRight`: AI/önizleme paneli üstüne biner; `vw < 1280` menü tek "Menü" düğmesi. Kök yükseklik `h-dvh` (mobil adres çubuğu), `viewport-fit=cover`, `overscroll-behavior: none`. Sekme çubuğu eylem düğmeleri `@container` ile (`@md`) kademeli gizlenir. Yeni düzende bu eşiklere ve ekran görüntüsü kontrolüne uy.

## Duyarlı kenar çubuğu (04.12.2026)
Kenar çubuğu iç kapsayıcısı `@container/sp` (App.tsx); genişlik 180–560 px, tutamaç çift tık/Home = 256 px, ← → (Shift: 48 px) ile boyutlandırılır. Paneller viewport değil **kapsayıcı genişliğine** göre uyar (`@min-[240px]/sp:` …): <240 px dar (başlık `ps-3`, araç düğmeleri 24 px, mod seçici yalnız simge, sayaçlar kısa `n·f`), ≥240 px normal, ≥300 px klasör yolu görünür, ≥420 px sonuç satırı 2 satıra kadar sarılır ve dolgular genişler. Kurallar: başlıklar `min-w-0 truncate`, mantıksal dolgu (`ps-/pe-/ms-`, RTL), sabit px genişlik yok, her simge-yalnız düğmede `aria-label`. Test: `scripts/tests/sidebar-responsive.test.cjs` (sınıf sözleşmesi + tutamaç mantığı; gerçek piksel ölçümü değil). Yeni panel eklerken aynı kalıbı kullan.

**Ortak bölüm (`src/components/SidebarSection.tsx`, 04.12.2026):** Kenar çubuğunda açılır/kapanır içerik için tek bileşen: `id` (kalıcılık anahtarı `panel.bölüm`), `title`, `count`, `actions`, `defaultOpen`. Durum `nova.sidebar.sections.v1` (yerel, en çok 60), kapalıyken `inert`+`aria-hidden`, yükseklik `grid-template-rows` geçişi, eylemler hover **veya** `group-focus-within` ile görünür. Kullananlar: MCP (`mcp.servers`), Arama (`search.recent`, `search.files`). Git (`Section`), Debug (`Section`), Gezgin (başlıklar) kendi bölümlerini korur; aynı görsel kurallara uyar. Yeni panelde bölüm gerekiyorsa `SidebarSection` kullan, kopyalama.

- Başlık sağ kutusu: gri düğme grupları ve pencere düğmeleri çerçeveden içeride, yuvarlak (`--frame-r` ile orantılı); tam boy yapışık hover dolgusu yok.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-agent-window]] · [[ui-bars]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
