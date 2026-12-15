---
action: ui-design
purpose: Arayüz, tema, logo ve animasyon değişiklikleri
reads: [CLAUDE, PROJECT, i18n, settings, motion]
writes: [CHANGELOG, DECISIONS]
enforcedBy: [scripts/tests/sidebar-responsive.test.cjs, scripts/tests/stored-number.test.cjs, scripts/tests/layout-menu.test.cjs, scripts/tests/location-picker.test.cjs, scripts/tests/palettes.test.cjs]
triggers: ["tasarım", "tema", "logo", "renk", "animasyon", "arayüz"]
type: aksiyon
---
# Aksiyon: Arayüz ve tasarım

> **Ayrıntı notları (12.12.2026'da bölündü):** [[ui-bars]] (menü/başlık/sekme çubukları), [[ui-git-panel]] (Git paneli, durum çubuğu), [[ui-responsive]] (duyarlı düzen), [[ui-agent-window]] (Ajanlar penceresi). Kural, güvenlik sınırı ve doğrulama burada; konu ayrıntısı ayrıntı notunda.

> **17.11.2026:** Sekmeler `nova-tab`, köşe ölçeği `--r-sm/md/lg`, tema renk geçişi ve pencere girişi için bkz. [[motion]].

## Tasarım dili
- VS Code "Dark Modern" çizgisi: **düz yüzeyler, cam/bulanıklık/gölge yığını yok.** Gradient yalnız logoda.
- Jetonlar `src/style.css` içindeki `@theme`: nötrler `zinc-*` (50→950), vurgu `indigo-*` (logodaki indigo-menekşe), yüzeyler `nv-editor` `#1f1f1f`, `nv-side` `#181818`, `nv-input`, `nv-hover`, `nv-active`, `nv-border`.
- Yeni bileşende sabit hex kullanma; jeton sınıfı kullan (`bg-nv-side`, `border-nv-border`, `text-zinc-400`, `bg-indigo-600`).
- Yazı tipleri: sistem `Segoe UI Variable`, kod `Cascadia Code`. Dış font yüklenmez (gizlilik).

## Koyu / açık mod
- `<html data-theme="dark|light">`; açık mod `src/style.css` içindeki `:root[data-theme="light"]` bloğuyla **yalnız değişkenleri** değiştirir (zinc ölçeği ters çevrilir, `nv-*` yüzeyleri, `--hover-overlay`, `--selection`, `--ansi-*`). Bileşen kodu moda göre dallanmaz.
- Bu yüzden: renkleri **hex yazma**; `zinc-*`, `indigo-*`, `nv-*` ve `var(--ansi-N)` kullan. Beyaz/siyah gerekiyorsa `--color-zinc-50` (moda göre ters döner).
- Vurgu rengi kullanıcı ayarıdır (6 hazır renk); `indigo-*` jetonları çalışma zamanında yeniden yazılır (`applyAppearance`). Vurguya bağlı yüzeyler `color-mix()` ile türetilir (`--color-nv-active`).
- Terminal ve komut renklendirme `--ansi-0…15` değişkenlerini kullanır; paletler iki modda ayrı tanımlıdır. Monaco: `nova-dark`, `nova-light` (`editorTheme.ts`).
- Yeni bir yüzey/bileşen sonrası **iki modda da** kontrol et (kontrast ≥ 4.5:1).

## Düzen
Başlık çubuğu (36 px, özel; pencere düğmeleri sistemden) → etkinlik çubuğu (48 px) → kenar çubuğu → editör (sekmeler + yol göstergesi) → alt panel → durum çubuğu (22 px). Kısayol: Ctrl+B kenar çubuğu.

## Kenar çubuğu ve Gezgin (VS Code son sürüm uyumlu)
- Başlık: `GEZGİN` + `…` menüsü. Bölümler: **Açık düzenleyiciler** (sayaç rozeti, kapatma, kirli nokta) ve **çalışma alanı** (proje adı büyük harf; üzerine gelince Yeni dosya / Yeni klasör / Yenile / Hepsini daralt).
- Ağaç: 22 px (sıkı) veya 28 px (rahat) satır, dönen chevron, renkli dosya simgeleri, girinti kılavuzları, Git harfleri/noktaları. Açılıp kapanma `grid-template-rows` animasyonuyla.
- **Satır içi** oluşturma (Enter/Esc) ve yeniden adlandırma (F2); sağ tık menüsü (yeni, yeniden adlandır, sil, yolu kopyala); klavye: ↑ ↓ ← → Home End Enter F2 Del.
- Kenar çubuğu konumu (sol/sağ), etkinlik çubuğu, durum çubuğu, breadcrumb ve açık düzenleyiciler **ayarlarla** gizlenip gösterilebilir.
- Kenar çubuğu ve terminal paneli açılıp kapanırken **boyut animasyonlu**; sürüklerken geçiş kapanır (`<html data-resizing>`).

## Açılır menü ve geçişler
`PopupMenu` (`Menu.tsx`): `animate-menu` (120 ms), ↑/↓/Enter/Esc, dışarı tıklayınca kapanır, ekrandan taşmaz. Yeni listeler/menüler bunu kullanır.

## Boşluk disiplini
Gereksiz yer kaplayan öğeler yok: sürüm etiketi başlık çubuğunda değil (Hakkında/Karşılama'da), durum çubuğunda yalnız anlamlı bilgi (dal, hesap, kaydedilmedi, boşluk/kodlama/dil), terminal paneli varsayılan kapalı, tek satırlık boş durumlar.

## Hareket
Tüm geçiş, animasyon, hover ve gecikme kuralları ile jetonlar ([[motion]]) tek yerdedir; burada tekrar edilmez. Yeni etkileşimde önce oradaki yardımcı sınıfları kullan.

## Logo ve simgeler
- Kaynak: `public/logo.svg` (arka plansız; kod ayracı + yapay zekâ kıvılcımı, indigo→turkuaz). `public/favicon.svg` aynıdır. React: `src/components/Logo.tsx`.
- Uygulama simgesi `public/icon.png` (512, şeffaf): `npx electron scripts/make-icons.cjs`. Paketleme: `build.win.icon`.
- Logo değişirse `Logo.tsx`, `favicon.svg`, `icon.png` birlikte güncellenir.

## Dosya türü simgeleri
`FileTypeIcon.tsx`: uzantıya (ve `package.json`, `Dockerfile`, `.gitignore`… özel adlara) göre renkli rozet (TS, JS, PHP, PY, GO, RS… ~60 tür). Gezgin, sekmeler, palet ve arama sonuçlarında kullanılır. Yeni tür = `EXT`/`NAMES` tablosuna satır.

## Katman sırası (z-index) ve Ayarlar penceresi
- **Ayarlar ayrı bir pencere olarak açılır** (modal): arkaplan %65 siyah, pencere `min(1120px,100%) × min(780px,100%)` — ekranın dışına taşmaz (1360 px'te 1120×780, 720 px'te 681×561 ölçüldü), uygulamanın üstünde durur; altındaki görünüm (editör/karşılama) korunur. `Esc`, dışa tıklama veya ✕ kapatır; `Ctrl+,` aç/kapa. Kategoriler, kontroller ve tema aynı ayar sistemidir ([[settings]]); içerik `@container` ile pencere genişliğine uyar.
- **Tek z-index ölçeği** (yeni katman eklerken buraya uy, keyfi sayı yazma): `1` yapışkan başlıklar · `10` yerel üst katmanlar (panel içi) · `30` sağ paneller (dar pencerede editör üstü) · `50` açılış ekranı · `70` açılır menüler (portal ile `document.body`) · `150` Ayarlar penceresi · `200` komut paleti · `210` güncelleme penceresi.
- **Açılır menüler `document.body`'ye çizilir (portal):** kenar çubuğu gibi `overflow-hidden` ata öğeler menüyü kırpamaz.
- Modal arkaplanına `app-no-drag` verilir (başlık çubuğunun sürükleme alanı tıklamayı yutmasın).

## Çerçeve (üst çubuk, etkinlik şeridi, yan panel, editör, sağ paneller, alt çubuk)
- **Karar:** paneller ince 1 px kenarlıklı, hafif yuvarlak **kartlardır** (VS Code tarzı, sade). **Renkler, tema ve editör görünümü değişmez**: yüzey renkleri `nv-side`/`nv-editor`, kenarlık düz `nv-border` kalır. Degrade, yarı saydam kenarlık, hap zemin, renkli vurgu gibi stil değişikliği ekleme.
- **Ölçüler (esnek):** `--frame` (kart boşluğu, 6 px) ve `--frame-r` (köşe, 8 px); pencere < 760 px iken 2 px / 6 px. Kartlarda `mx/mt/m-[var(--frame)]`, `rounded-[var(--frame-r)]`, `border border-nv-border` kullan; sabit px yazma.
- **Düzen:** kök `bg-nv-side` (boşlukların rengi). Üst çubuk (`h-9`) ve alt çubuk (`h-6`) kartları; çalışma alanı `px/pt-[var(--frame)]`; etkinlik şeridi `w-11` kart (22 px simge, 38 px düğme); yan panel, editör sütunu (terminal dahil) ve sağ paneller (AI, önizleme) kart. Panel iç bileşenleri kendi dış kenarlığını taşımaz (ör. `AIAssistant` kökünde `border-l` yok): çerçeveyi `App.tsx` verir.
- **Sürükleme:** üst çubuk kartının üstündeki dar boşlukta `app-drag` şeridi vardır (pencere taşınabilsin). Sağ paneller dar ekranda (`compactRight`) editörün üstüne biner (`right/top-[var(--frame)]`).
- **Alt çubuk:** `@container`; ikincil bilgiler (girinti, UTF-8) `hidden @lg:inline-flex` ile dar genişlikte gizlenir.

## Logo gölgesi ve karşılama ekranı
- **Logo gölgesi (`<Logo shadow />`):** zemin/plaka yok; yalnız `filter: var(--logo-shadow)` (`.logo-shadow`). Koyu temada siyah, açık temada yumuşak gri gölge; jeton `style.css` içinde. Başlık çubuğundaki 18 px logo gölgesizdir. Kullanım: açılış (88), karşılama (60), boş editör (72). Logo **çizimi** ve ikon dosyaları değişmedi.
- **Arka plan eski haliyle kalır:** karşılama `bg-nv-editor`, açılış `bg-nv-side`. Izgara, parıltı, degrade zemin **yok**; ekleme.
- **Karşılama (`LandingPage.tsx`):** üstte logo + hızlı eylemler (`btn-primary` Klasör Aç, `btn-ghost` Yeni Dosya); solda Başlangıç ve Son açılanlar; sağda Keşfet kartları (`motion-card`) ve İpuçları. Hepsi kademeli `motion-rise` ile girer.
- **Sade kural:** düz yüzey, tek vurgu rengi, gölge yığını yok. Hareket kuralları ve yardımcı sınıflar: [[motion]]. Yeni metinler `welTips`, `welTip*` (8 dil, [[i18n]]); RTL için `text-start`, `ms-auto`.

## ✦ tamamlama menüsü (`CompletionMenu.tsx`)
- **Yüzey:** `bg-nv-side`, `border-nv-border`, `rounded-[var(--frame-r)]`, tek `shadow-xl`; katman `z-[70]` (açılır menü). Sabit hex ve `zinc-700/70` gibi yarı saydam kenarlık yok; açık/koyu modda kod aynı.
- **Hizalama ızgarası:** her satır `h-8`, yan boşluk `px-3.5`, etiket solda (`flex-1 truncate`), kontrol sağda **sabit sütunda** (`CTRL_W` = `w-[176px]`). Anahtar, segment ve kaydırıcı aynı sağ kenarda biter; kaydırıcı değeri `w-[44px]` `tabular-nums`. Yeni satır eklerken `Row` / `Range` kullan, kendi genişliğini verme.
- **Kontroller:** `Switch` 32×18; `Segmented` eşit genişlikli düğmeler (`auto-cols-fr`), seçili `bg-indigo-600 text-white`, boşta `text-zinc-400 hover:bg-nv-hover`, zemin `bg-nv-input`; üst başlıkta 32 px `bg-nv-active` simge karosu; gruplar `Divider` (1 px `nv-border`) ile ayrılır.
- **Alt düğmeler:** "Şimdi öner" ve "Tüm ayarlar" `h-9`, iki eşit yarı, ortalı simge+metin, aralarında 1 px ayraç; kapalıyken (`disabled`) `opacity-40`, hover yok. Altında kısayol satırı (`break-words`, dar kapta sarar).
- **Erişilebilirlik:** tüm düğmelerde `focus-visible` indigo halka, `role=switch|radio|dialog`, Esc kapatır.
- **Sınır:** panel `w-[400px] max-w-[calc(100vw-16px)]`, uzunsa içeride kayar; konum düğmenin üstü, ekrandan taşmaz. Yeni metin eklenmez (mevcut `cm*`/`set_*` anahtarları, 8 dil [[i18n]]).

## Dil adı (durum çubuğu)
Durum çubuğundaki dil, Monaco kimliği yerine resmi yazımıyla görünür (JavaScript, TypeScript, C#, F#, HTML…): `languageLabel()` (`src/services/lang.ts`). Tabloda olmayan kimlik için ilk harf büyütülür; yeni dil eklenince `LABELS` tablosuna da yazılır. Dil adları çevrilmez, i18n gerekmez.

## Erişilebilirlik
Simge düğmelerine `aria-label`/`title`; odak halkası `:focus-visible`; kontrast ≥ 4.5:1. Metinler [[i18n]] ile 8 dilde.

## Doğrulama
[[testing]] + uygulamayı çalıştırıp görsel kontrol (yalnız uygulamanın kendi penceresi; ekran yakalama başka pencereleri içermemeli).

## Geçmiş düzeltmeler
Tarihli düzeltmeler (17.11–09.12.2026: denetim dalgaları, yüzen arayüz, ayarlar bölmeleri, bağlayıcı simgesi): [[details/ui-design-gecmis|ui-design-gecmis]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[i18n]] · [[settings]] · [[motion]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]]
- **İlgili notlar:** [[src/assets/brands/README|src/assets/brands/README]]
- **Ayrıntı notları:** [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-responsive]]
- **Denetleyen testler:** `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`
- **Açık işler:** [[20261213-111647-codeql-baglanti-duzeltme-f96e|13.12.2026 · codeql-baglanti-duzeltme]]: düzeltme PR'ında CodeQL yeşili görülecek.
- **İlgili kararlar (tahmini):** [[DECISIONS#12.12.2026 — Obsidian kasası büyük notlar bölündü, karar günlüğü arşivlenir, not türü ve çalışma araçları|12.12.2026 — Obsidian kasası: büyük notlar bölündü, kar…]] · [[karar-2026-12#06.12.2026 — Otomatik arayüz duman testi (smoke ui)|06.12.2026 — Otomatik arayüz duman testi (smoke:ui)]] · [[karar-2026-12#04.12.2026 — Biçimlendirmede en küçük düzenleme, imleç ve kaydırma sabit; Ayarlar animasyonsuz|04.12.2026 — Biçimlendirmede en küçük düzenleme, imleç …]] · [[karar-2026-12#03.12.2026 — Ayara doğrudan yönlendirme, tüm dosya biçimlendirme, animasyonsuz gösterge|03.12.2026 — Ayara doğrudan yönlendirme, tüm dosya biçi…]] · [[karar-2026-11#18.11.2026 (yüzen arayüz)|18.11.2026 (yüzen arayüz)]]
- **Son sürümler (tahmini):** [[v1.20.0]] · [[v1.10.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
