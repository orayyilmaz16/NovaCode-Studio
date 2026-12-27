---
action: ui-design
purpose: Arayüz, tema, logo ve animasyon değişiklikleri
reads: [CLAUDE, PROJECT, i18n, settings, motion]
watches: [src/components/AppStatusBar.tsx, src/components/AppFloatingPanels.tsx, src/components/AppHeader.tsx, src/components/AppOverlays.tsx, src/components/AppEditorColumn.tsx, src/components/AppSidebar.tsx, src/components/AppRightPanels.tsx, src/services/useAppEffects.ts, src/services/namedLayouts.ts, src/services/usePanelState.ts, src/services/testAnnounce.ts, src/components/ConfirmHost.tsx, src/services/confirmBridge.ts, src/services/radioNav.ts, src/App.tsx, src/components/AccordionMenu.tsx, src/components/AppDialogs.tsx, src/components/ChipSlider.tsx, src/components/customizationCats.ts, src/components/CustomizationsWindow.tsx, src/components/ErrorBoundary.tsx, src/components/LayoutMenu.tsx, src/components/LocationPicker.tsx, src/components/Logo.tsx, src/components/Menu.tsx, src/components/MenuBar.tsx, src/components/OutputPanel.tsx, src/components/PaneSwitcher.tsx, src/components/PortsPanel.tsx, src/components/RailSection.tsx, src/components/ResizableBody.tsx, src/components/ResizeHandle.tsx, src/components/StatusCursor.tsx, src/components/TaskPicker.tsx, src/components/TestPanel.tsx, src/components/ThinkingMenu.tsx, src/components/TokenGuideBody.tsx, src/components/TunnelDialog.tsx, src/components/TunnelHost.tsx, src/components/WhatsNew.tsx, src/components/WindowControls.tsx, src/main.tsx, src/services/appMenus.ts, src/services/cursorStore.ts, src/services/customizations.ts, src/services/environments.ts, src/services/exclusiveMenu.ts, src/services/formatConfig.ts, src/services/formatStatus.ts, src/services/habits.ts, src/services/monacoShim.ts, src/services/newProject.ts, src/services/panelLayout.ts, src/services/panelSections.ts, src/services/ports.ts, src/services/recentFolders.ts, src/services/session.ts, src/services/splitLayout.ts, src/services/tasks.ts, src/services/testParse.ts, src/services/testRunStore.ts, src/services/timeAgo.ts, src/services/tokenGuides.ts, src/services/useConsoleLogs.ts, src/services/useCustomizations.ts, src/services/useDictation.ts, src/services/useEvent.ts, src/services/useFocusTrap.ts, src/services/useHabits.ts, src/services/useResizableWidth.ts, src/services/useSessionPersistence.ts, src/services/useUsageTracking.ts, src/services/useWindowLayout.ts, src/services/whatsNew.ts, src/types.ts, src/components/ActivityBar.tsx, src/services/useTabGroups.ts, src/components/HelpLayer.tsx, src/services/announcer.ts]
writes: [CHANGELOG, DECISIONS]
enforcedBy: [scripts/tests/named-layouts.test.cjs, scripts/tests/test-announce.test.cjs, scripts/tests/confirm-dialog.test.cjs, scripts/tests/radio-nav.test.cjs, scripts/tests/sidebar-responsive.test.cjs, scripts/tests/stored-number.test.cjs, scripts/tests/layout-menu.test.cjs, scripts/tests/location-picker.test.cjs, scripts/tests/palettes.test.cjs, scripts/tests/help-a11y.test.cjs]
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

## Dil adı (durum çubuğu)
Durum çubuğundaki dil, Monaco kimliği yerine resmi yazımıyla görünür (JavaScript, TypeScript, C#, F#, HTML…): `languageLabel()` (`src/services/lang.ts`). Tabloda olmayan kimlik için ilk harf büyütülür; yeni dil eklenince `LABELS` tablosuna da yazılır. Dil adları çevrilmez, i18n gerekmez.

## Erişilebilirlik
Simge düğmelerine `aria-label`/`title`; odak halkası `:focus-visible`; kontrast ≥ 4.5:1. Metinler [[i18n]] ile 8 dilde.
- **Ekran okuyucu duyuruları (23.12.2026):** `src/services/announcer.ts` + `HelpLayer.tsx`: etkin sekme değişince ve kayıtta görünmeyen canlı bölgeye kısa cümle. Yeni durum bildirimi `announce(t('...'))` ile (8 dil).
- **Yüksek kontrast:** `style.css` sonunda `prefers-contrast: more` ve `forced-colors: active` blokları (ayar yok, OS'a uyar). Yeni zeminle-çizilen öğe (dolgu, anahtar) forced-colors'ta kaybolur: `Highlight` ile görünür kılan kuralı oraya ekle.
- **Kısayol hızlı başvurusu** (Ctrl+F1) ve Başlarken listesi: [[docs/brain/actions/shortcuts|shortcuts]].

## Doğrulama
[[testing]] + uygulamayı çalıştırıp görsel kontrol (yalnız uygulamanın kendi penceresi; ekran yakalama başka pencereleri içermemeli).

## Geçmiş düzeltmeler
Tarihli düzeltmeler (17.11–09.12.2026: denetim dalgaları, yüzen arayüz, ayarlar bölmeleri, bağlayıcı simgesi): [[details/ui-design-gecmis|ui-design-gecmis]].

## Geçmiş ayrıntılar
Eski tarihli bölümler [[docs/brain/details/ui-design-gecmis|ui-design-gecmis]] notuna taşındı (içerik değişmedi). Kurallar ve güncel kararlar bu notta kalır.

## Onay köprüsü, roving tabindex, kontrast (24.12.2026)
`window.confirm` kalmadı: bileşenler `useConfirm`, düz servisler `askConfirm` (`confirmBridge.ts`, `HelpLayer` içindeki `ConfirmHost`); işleyici yoksa onay VERİLMEZ. `role="radio"` grupları `radioNav.ts` ile tek Tab durağı + ok tuşları. Seçili satır/ayar sayacı kontrastı ve açık tema vurgu tonları AA'ya çekildi (yeni renk yok). Ayrıntı: [[details/ui-onay-roving-kontrast|ui-onay-roving-kontrast]].

### Test koşusu duyuruları (24.12.2026)
Test paneli koşusu ekran okuyucuya duyurulur (`testAnnounce.ts` + `testRunStore.ts`): başlama (izleme modunda susar), **geçti (n test)**, **kırıldı (f / n)** ve **çöktü (kod)** acil (assertive), **durduruldu** nazik. Yalnız sayı ve görev etiketi (60 karakter) okunur; test çıktısı/hata metni duyuruya girmez, hiçbir yere gönderilmez. Kayıt (`anSaved`) ve terminalde başarısız komut (`tsFailAnnounce`) duyuruları zaten vardı. Test: `test-announce.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[i18n]] · [[settings]] · [[motion]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]]
- **İlgili notlar:** [[src/assets/brands/README|src/assets/brands/README]]
- **Ayrıntı notları:** [[ui-agent-window]] · [[ui-bars]] · [[ui-design-gecmis]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]]
- **Denetleyen testler:** `named-layouts.test.cjs`, `test-announce.test.cjs`, `confirm-dialog.test.cjs`, `radio-nav.test.cjs`, `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs`
- **İzlediği kod:** `src/components/AppStatusBar.tsx`, `src/components/AppFloatingPanels.tsx`, `src/components/AppHeader.tsx`, `src/components/AppOverlays.tsx`, `src/components/AppEditorColumn.tsx`, `src/components/AppSidebar.tsx`, `src/components/AppRightPanels.tsx`, `src/services/useAppEffects.ts`, `src/services/namedLayouts.ts`, `src/services/usePanelState.ts`, `src/services/testAnnounce.ts`, `src/components/ConfirmHost.tsx`, `src/services/confirmBridge.ts`, `src/services/radioNav.ts`, `src/App.tsx`, `src/components/AccordionMenu.tsx`, `src/components/AppDialogs.tsx`, `src/components/ChipSlider.tsx`, `src/components/customizationCats.ts`, `src/components/CustomizationsWindow.tsx`, `src/components/ErrorBoundary.tsx`, `src/components/LayoutMenu.tsx`, `src/components/LocationPicker.tsx`, `src/components/Logo.tsx`, `src/components/Menu.tsx`, `src/components/MenuBar.tsx`, `src/components/OutputPanel.tsx`, `src/components/PaneSwitcher.tsx`, `src/components/PortsPanel.tsx`, `src/components/RailSection.tsx`, `src/components/ResizableBody.tsx`, `src/components/ResizeHandle.tsx`, `src/components/StatusCursor.tsx`, `src/components/TaskPicker.tsx`, `src/components/TestPanel.tsx`, `src/components/ThinkingMenu.tsx`, `src/components/TokenGuideBody.tsx`, `src/components/TunnelDialog.tsx`, `src/components/TunnelHost.tsx`, `src/components/WhatsNew.tsx`, `src/components/WindowControls.tsx`, `src/main.tsx`, `src/services/appMenus.ts`, `src/services/cursorStore.ts`, `src/services/customizations.ts`, `src/services/environments.ts`, `src/services/exclusiveMenu.ts`, `src/services/formatConfig.ts`, `src/services/formatStatus.ts`, `src/services/habits.ts`, `src/services/monacoShim.ts`, `src/services/newProject.ts`, `src/services/panelLayout.ts`, `src/services/panelSections.ts`, `src/services/ports.ts`, `src/services/recentFolders.ts`, `src/services/session.ts`, `src/services/splitLayout.ts`, `src/services/tasks.ts`, `src/services/testParse.ts`, `src/services/testRunStore.ts`, `src/services/timeAgo.ts`, `src/services/tokenGuides.ts`, `src/services/useConsoleLogs.ts`, `src/services/useCustomizations.ts`, `src/services/useDictation.ts`, `src/services/useEvent.ts`, `src/services/useFocusTrap.ts`, `src/services/useHabits.ts`, `src/services/useResizableWidth.ts`, `src/services/useSessionPersistence.ts`, `src/services/useUsageTracking.ts`, `src/services/useWindowLayout.ts`, `src/services/whatsNew.ts`, `src/types.ts`, `src/components/ActivityBar.tsx`, `src/services/useTabGroups.ts`, `src/components/HelpLayer.tsx`, `src/services/announcer.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/shortcuts|shortcuts]] (kod ×2, test ×1) · [[docs/brain/actions/ai-assistant|ai-assistant]] (test ×1) · [[editor-tools]] (kod ×2) · [[smart-welcome]] (test ×1)
- **Açık işler:** [[20261226-073223-is-yuku-7-dilim-44-8c3c|26.12.2026 · is-yuku-7-dilim-44]]: ad verme/yeniden adlandırma yok; sekme grupları, bölünmüş editör, panel genişlikleri kayd…
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — Terminal dördüncü tur isteğe bağlı kabuk entegrasyonu (OSC 133), başarısız komutu yapay zekâya sorma (açık onaylı), bölme düzeni saklama, renkli HTML kopyası|24.12.2026 — Terminal dördüncü tur: isteğe bağlı kabuk …]] · [[karar-2026-12#24.12.2026 — Görüntüleyici araçları CSV kopyalama/sütun genişliği, JSON değer kopyalama + JSONPath, görsel renk seçici + EXIF (GPS gizli), defter Markdown/HTML dışa aktarma (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Görüntüleyici araçları: CSV kopyalama/sütu…]] · [[karar-2026-12#23.12.2026 — Kod çalıştıran eklenti API'si yalnız tasarım ve saf politika katmanı; çalıştırma ortamı ertelendi|23.12.2026 — Kod çalıştıran eklenti API'si: yalnız tasa…]] · [[karar-2026-12#12.12.2026 — Obsidian kasası büyük notlar bölündü, karar günlüğü arşivlenir, not türü ve çalışma araçları|12.12.2026 — Obsidian kasası: büyük notlar bölündü, kar…]] · [[karar-2026-12#06.12.2026 — Otomatik arayüz duman testi (smoke ui)|06.12.2026 — Otomatik arayüz duman testi (smoke:ui)]]
- **Son sürümler (tahmini):** [[v1.20.0]] · [[v1.10.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Adlandırılmış düzenler (G67)
Palette (`>`) 'Düzen: …' komutları: hazır **Odak** (her şey kapalı), **İnceleme** (Git kenar çubuğu), **Hata ayıklama** (hata ayıklama sekmesi + terminal), 'Mevcut düzeni kaydet' (ad otomatik 'Düzen N') ve kayıtlı her düzen için uygula/sil. Kaydedilen: kenar çubuğu açık/sekme, alt terminal açık/büyütülmüş, sağ panel (yalnız bayraklar; yol/içerik yok), `nova.layouts.v1` (localStorage, ≤20 düzen, ad ≤30). Komutlar `nova:layout-*` olayları yollar; durum `usePanelState` içinde (App.tsx'e dokunmadan). Açık: ad verme/yeniden adlandırma yok (otomatik ad); sekme grupları, bölünmüş editör ve panel genişlikleri kaydedilmez; palette listesi her açılışta yeniden okunur.
