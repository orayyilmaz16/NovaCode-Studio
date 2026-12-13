---
action: motion
purpose: Geçiş, animasyon, hover, after ve gecikme efektleri; tek hareket dili
reads: [CLAUDE, ui-design]
writes: [CHANGELOG, DECISIONS]
watches: [src/style.css]
enforcedBy: [scripts/tests/press-guard.test.cjs]
triggers: ["animasyon", "geçiş", "hover", "gecikme", "efekt", "hareket", "transition"]
type: aksiyon
---
# Aksiyon: Hareket ve etkileşim

**İlke:** sade, hızlı, anlamlı. Hareket durumu bildirir (hover, basma, giriş); süs için kullanılmaz. Düz yüzey, tek vurgu rengi, gölge yığını yok ([[ui-design]]). Arka plan, ızgara ve parıltı eklenmez.

## Jetonlar (`src/style.css`, `:root`)
| Jeton | Değer | Nerede |
|---|---|---|
| `--dur-fast` | 120 ms | basma, renk, kenarlık |
| `--dur-base` | 180 ms | hover kalkışı, ok kayması, alt çizgi |
| `--dur-slow` | 260 ms | panel, boyut, kaybolma |
| `--dur-enter` | 380 ms | sayfa/kart girişi |
| `--dur-loop` | 1600 ms | yalnız sürekli dönen "çalışıyor/üretiyor" göstergesi (sonsuz döngü); başka yerde kullanma |
| `--stagger` | 60 ms | kademeli girişte öğe başına gecikme |
| `--hover-delay` | 140 ms | ikincil bilgi hover sonrası gecikmesi |
| `--ease-out-soft` | cubic-bezier(.16,1,.3,1) | varsayılan eğri |
| `--ease-spring` | cubic-bezier(.34,1.4,.64,1) | yalnız küçük "geri tepme" |
| `--ease-inout` | cubic-bezier(.65,0,.35,1) | iki yönlü boyut, tema renk geçişi |
| `--r-sm` / `--r-md` / `--r-lg` | 4 / 6 / 8 px | köşe ölçeği: küçük öğe / düğme-sekme-girdi / menü-pencere |

Yeni geçişte sabit `ms` veya `cubic-bezier` yazma; jeton kullan. Süre 400 ms'yi geçmez.

## Yardımcı sınıflar (`@layer components`)
- `motion-press`: renk/kenarlık geçişi, basınca `scale(.97)`. Tüm tıklanabilir satır ve düğmeler.
- `motion-card`: kenarlık vurguya döner, zemin `nv-side`, 1 px kalkar, basınca geri iner. Kartlar için.
- `motion-rise` + `style={{ '--i': n }}`: kademeli giriş (`--i × --stagger + 80 ms`).
- `motion-arrow`: üst `.group` hover/odakta ok yana kayar; RTL'de aynalanır.
- `motion-hint`: kısayol/yol gibi ikincil bilgi; `.group` hover'ında `--hover-delay` sonra tam görünür.
- `motion-underline`: `::after` çizgisi hover'da soldan (RTL'de sağdan) çizilir.
- `btn-primary`, `btn-ghost`: sade düğmeler (32 px, düz zemin, basma geri bildirimi).
- `logo-shadow`: logoya temaya uyan gölge (koyu: siyah, açık: yumuşak gri).
- `nova-tab` (+ `nova-tab-close`): editöre bitişik sekme (18.11.2026). Üst köşeler `--r-lg`, sekme çubuğun tam yüksekliğinde; çubuğun alt çizgisi `after` ile çizilir ve etkin sekme (`aria-selected`, editör zemini) üstünden geçerek çizgiyi keser: sekme editörle birleşik görünür. Üstte vurgu çizgisi (`::before`) ortadan açılır; zemin/renk/kenarlık `--dur-base`.
- `ai-commit-btn` (+ `ai-icon-spark/stop/done`, `ai-field`) (29.11.2026): Git panelindeki yapay zekâ commit düğmesi. Durum `data-state` ile gelir (`unavailable`, `empty`, `blocked`, `ready`, `busy`, `done`); renk geçişi `motion-press`, pasiften aktife `aiReadyPop` (`--dur-enter`, `--ease-spring`, dolgu `backwards`: basma geri bildirimi ezilmesin), üretirken `aiThink` (`--dur-loop`, sonsuz; üzerine gelince/odaklanınca durdurma simgesine geçer), bitince `aiDonePop` onay işareti, mesaj kutusu `ai-field[data-writing]` sönükleşir ve yer tutucu `aiPulse` ile atar. Yalnız `transform`/`opacity`. Açık temada renkler koyu indigo/yeşil (kontrast). Durum kararı saf işlevde: `src/services/aiCommitButton.ts`.
- `fmt-btn` (+ `fmt-ico`, `fmt-label`) (04.12.2026): durum çubuğu biçimlendirici geri bildirimi. Hareket **yalnız küçük simge ve metindedir**; editör, imleç ve kaydırma asla hareket etmez. Durum `data-state` ile gelir (`off`, `idle`, `busy`, `done`, `clean`, `error`): `busy` simge `fmtPulse` (`--dur-loop`, yalnız opacity), `done`/`clean` onay `fmtPop` (`--dur-base`, `--ease-spring`), metin `fmtLabelIn` (opacity), hata sabit. Simgeler üst üste yığılı ve opacity/transform ile çapraz solar. `data-motion="off"` ve azaltılmış hareket hepsini durdurur. 03.12.2026'daki "tamamen animasyonsuz" kararının yerine geçer (kurucu: tetiklenince güzel ve görünür geri bildirim). Ayarlara yönlendirilen satır (`.settings-row[data-flash]`) 2,2 sn sabit vurgu alır.
- AI paneli (04.12.2026): `ai-seg` (+ `ai-seg-btn`; `data-mode` ile `::before` hapı `--dur-slow` kayar, RTL aynalı), `ai-msg` (`aiMsgIn`, opacity+translateY 6 px, `--dur-base`), `ai-msg-bot::after` (hover'da ince vurgu çizgisi), `ai-quick` (hover'da kenarlık + `::after` alt çizgi soldan/RTL'de sağdan çizilir, 1 px kalkış, `motion-rise` ile kademeli giriş), `ai-chip` (seçime özel öneri hapı), `ai-ctx-chip` (bağlam önizleme; `aiCtxIn`, `::before` durum noktası, `.is-off` kesikli). Yalnız transform/opacity ve jetonlar.
- `au-*` (08.12.2026): Ajan penceresi Otomasyonlar ekranı. `au-in` (kademeli giriş, `--i`), `au-card`/`au-lift` (hover kalkışı), `au-switch`+`au-thumb` (anahtar, `--ease-spring`), `au-act[data-done]` (çalıştırınca onay simgesi çapraz solar), `au-item[data-leaving]` (silme çıkışı, 200 ms sonra kayıt silinir), `au-form-wrap` (`rail-collapse` ile kayarak açılan form), `au-chip` (sıklık seçimi). Yalnız transform/opacity; azaltılmış hareket hepsini kapatır.
- `rs-*` (08.12.2026): sol şerit kategorileri (`RailSection`): `rs` kart (açılınca vurgu kenarı), `rs-tile`, `rs-count` (sayı değişince `rsCount` pop), `rs-group-h`/`rs-rule` (tarih/alt grup başlığı), `rs-row-in` (kademeli satır girişi), `rs-item::before` (hover şeridi; ok=yeşil, hata=kırmızı). Sohbetler `aiGroup*` anahtarlarıyla gün gruplarına ayrılır.
- `aw-new` / `aw-nav` (08.12.2026): sol şerit Yeni oturum ve Otomasyonlar düğmeleri (hover'da simge döner, `aria-pressed` yan şerit). `RailSection` gövdesi `data-settled`: `rail-collapse` açılırken `overflow:hidden`, 300 ms sonra kaydırma açılır (scrollbar titremesi yok), kaydırma çubuğu ince (`scrollbar-width: thin`); `scrollbar-gutter` kullanılmaz (hover zemininin yanında boş şerit bırakıyordu).
- `animate-editor-in`: yalnız opaklık, `--dur-base`; sekme değişince editör içeriği yumuşakça belirir. Düzen kaymaz.
- `animate-dialog`: pencere/palet girişi (`translateY(-6px) scale(.985)` → yok). Komut paleti kullanır. **Ayarlar penceresi animasyonsuzdur** (04.12.2026): arka perde, pencere, sayfa ve kategori geçişinde fade yok; açılış ve kategori değişimi anlık, titreme yapmaz.
- Eski sınıflar durur: `animate-fade-in`, `animate-sidebar-in`, `animate-panel-up`, `animate-tab-in`, `animate-menu`, `icon-btn`, `ab-item`, `status-item`.

- `lp-*` (09.12.2026): konum menüsü. `lp-row` (`lpRowIn`, opacity+translateY 4 px, gecikme `--i × --stagger / 3`, `--i` en çok 10), `lp-sec` kategori başlığı (ok `--dur-base` döner, RTL aynalı), menü `animate-menu`.
## Tema geçişi (koyu ↔ açık)
`SettingsContext.applyAppearance` tema **gerçekten değişince** (ilk yükleme hariç) `<html data-theme-fading>` koyar, 320 ms sonra kaldırır. `style.css` bu özniteliğle yalnız renk özelliklerini (`background-color`, `color`, `border-color`, `fill`, `stroke`) `--dur-slow` + `--ease-inout` ile geçirir; konum/boyut animasyonlarına dokunmaz. `data-motion="off"` ve `prefers-reduced-motion` iken çalışmaz. Monaco temasını kendisi değiştirir, bu geçişe dahil değildir. Bu, kural 2'nin (yalnız transform/opacity) bilinçli istisnasıdır: kısa ömürlü ve yalnız renk.

## Sekmeler ve editör
Sekme çubuğu `scroll-smooth`; etkin sekme çubuk dışında kalırsa `scrollIntoView({inline:'nearest'})` ile görünür alana gelir (`EditorArea.tsx`). Yeni sekme soldan hafif kayarak (`tabIn`) girer. Monaco: `roundedSelection`, `cursorSmoothCaretAnimation`, `smoothScrolling` ve `cursorBlinking: smooth` açık (ayarlardan kapatılabilir).

## Kurallar
1. **Önce yardımcıyı kullan**, yoksa jetonla yeni yardımcı ekle ve bu dosyayı güncelle.
2. Yalnız `transform` ve `opacity` animasyonla (istisna: tema renk geçişi, yukarıda); `width/height/top/left` animasyonu yalnız mevcut panel boyutlandırmasında.
3. Hover'a bağlı öğe klavye odağında da aynı görünür (`:focus-visible`).
4. Sürüklerken geçiş kapanır (`<html data-resizing>`).
5. `prefers-reduced-motion` ve `data-motion="off"` tüm süreleri sıfırlar (`style.css`); bunu bozma. Anlam yalnız harekette taşınmaz.
6. Tek yönlü, RTL uyumlu: `translateX` yönü `:dir(rtl)` ile aynalanır; `ms-/me-/text-start` kullan.
7. Gecikme yalnız ikincil bilgi içindir; ana eylem tepkisi gecikmeden başlar.

## Doğrulama
`npx tsc --noEmit`, uygulamada koyu/açık mod, Ayarlar → Animasyonlar kapalı, `prefers-reduced-motion` ve Arapça ile bak. Bkz. [[testing]].

## Denetim düzeltmeleri (17.11.2026)
`style.css` ve bileşenlerdeki sabit ms değerleri jetonlara çevrildi (`duration-(--dur-*)`); jetonda karşılığı olmayan süreler en yakın jetona veya `--dur-enter × n` ya da `--stagger` katına gitti. Açılış ekranı hazır olunca ~560 ms'de kapanır.

## Etkinlik çubuğu (18.11.2026)
`.ab-item` (40 px yuvarlak düğme): hover'da zemin `color-mix` ile %8 (`--dur-base`), etkinde %12; simge `--ease-spring` ile 1 px yukarı + 1,08 ölçek, basınca 0,9; etkin göstergesi (`::before`) ortadan `scaleY` (`--dur-slow`). **Gecikmeli ipucu** `::after` + `data-tip`: hover/`:focus-visible`'dan `--hover-delay` (140 ms) sonra 4 px yana kayarak belirir, basınca anında kapanır; RTL'de aynalanır. Yalnız transform/opacity/renk animasyonlanır; `data-motion="off"` ve reduced-motion süreleri sıfırlar.

## Kenar çubuğu geçişi, tutamaç çizgisi ve sekme ipucu (18.11.2026)
- **Kenar çubuğu açılıp kapanma:** `.sidebar-shell` genişliği `--dur-slow` + `--ease-inout`; içindeki kart aynı sürede yana kayıp solar (`data-open="false"` → `opacity:0`, `translateX(∓14px)`; `data-side` ve RTL'ye göre yön). Editörle arasındaki 8 px boşluk (`.sidebar-gap`) da aynı eğriyle daralır: tutamaç koşullu çizilirken oluşan zıplama kalktı. Sürüklerken (`data-resizing`) hepsi anında.
- **Tutamaç çizgisi (`ResizeHandle`):** tutamaç 6 px; ortada ince `.resize-line` hover'dan `--hover-delay` sonra %55 belirir (`scale`+`opacity`), basınca %90. Eski tam dolgulu renk değişimi kalktı.
- **Sekme ipucu (`HoverTip.tsx`, `useHoverTip`):** yerel `title` kutusu yerine 420 ms gecikmeli, `tipIn` ile yumuşak beliren, editör yüzeyi/kenarlığı ve `--float-shadow` kullanan ipucu (dosya adı + klasör yolu); `overflow` kırpmasın diye portal ile `body`'ye (`z-[70]`) çizilir, kaydırma/blur/sürükleme/tıklamada kapanır, klavye odağında da görünür.

## Sekme (18.11.2026)
Etkin sekmenin üst vurgu çizgisi (`::before` + `scaleX`) kaldırıldı; etkin sekme yalnız editör zeminiyle (kenarlıksız) birleşir, renk/zemin geçişi `--dur-base` + `--ease-out-soft`. Sekme listesinin sol boşluğu sıfır (ilk sekme karta bitişik, `pe-1.5` yalnız sağda).

## Etkinlik çubuğu taşma düzeltmesi (21.11.2026)
`.ab-item` 40 px (kartın 46 px iç genişliğinde her yanda 3 px pay). Sol gösterge çizgisi (`::before`) düğmenin içinde: `inset-inline-start: 3px`, `top/bottom: 12px`, 2 px, dört köşe yuvarlak; böylece seçiliyken düğme zemininin dışına taşmaz.

**Kök neden:** kök yazı boyutu 13 px olduğundan `w-12` etkinlik çubuğu kartını 39 px yapıyordu; 40 px düğme kartın dışına taşıyordu. Kart artık sabit `w-[48px]` (rem'e bağlı değil).

## Duyarlı düzen: sekme çubuğu (21.11.2026)
Editör sütunu `flex-col`; sekme çubuğu (`h-[38px]`) ve yol çubuğu (`h-[22px]`) `shrink-0`, Monaco kabı `min-h-0`. Aksi halde yükseklik azalınca (dar/kısa pencere, Monaco'nun dev iç yüksekliği) başlık satırları 14/8 px'e ezilip kırpılıyordu. 420, 768 ve 360 px genişlikte web önizlemede ölçüldü.

## Alt panel sekme geçişi (22.11.2026)
`animate-pane-in` (`paneIn`): içerik `--pane-dir` (±1) yönünde 12 px kayarak ve solarak girer, `--dur-base`; RTL'de `--pane-flip: -1` ile aynalanır. Kayan sekme hapı (`Terminal.tsx`) `transform` + `width` geçirir: kural 2'nin bilinçli istisnası (tek küçük öğe, içerik düzenini etkilemez; hap ölçüsü sekme genişliğine uymalı, `scaleX` köşeyi bozardı). Süreler jeton; `data-motion="off"` ve reduced-motion sıfırlar.

## Ayarlar kategori ve çip geçişi (04.12.2026)
`SettingsPage`: kategori içeriği `settings-pane` (yalnız opaklık, `--dur-slow`), bölmeler `settings-group` (`panelUp`, `--i` × `--stagger`, en çok 6 basamak) ile sırayla yükselir; pencerenin kendisi hâlâ animasyonsuz açılır (kararlılık). Kategori düğmesi `settings-cat`: etkin öğede `inset-inline-start` vurgu çizgisi `scaleY` + `--ease-spring` ile büyür (RTL güvenli). Çip `settings-chip`: hover zemin, basınca `scale(.96)`; tıklayınca `goGroup` yumuşak kaydırır (reduced-motion / `data-motion="off"` ise anında) ve ulaşılan bölmenin başlığı `data-hit` ile bir kez parlar. Kategori değişince `main` başa kayar. `.settings-row[data-flash]` zemini `--dur-slow` ile solar. Hepsi jeton; sabit ms yok.

## Ayar arama kutusu (04.12.2026)
`.settings-search`: odakta arama simgesi vurgulanır (`scale` + renk, `--dur-base`/`--ease-spring`; Tailwind `translate` ile çakışmasın diye `transform` değil `scale` özelliği), sağdaki sayaç/temizle/`/` ipucu `settingsFade` ile solarak girer. Sonuç listesi `settings-pane` + sıralı `settings-group`; filtre çipi seçiliyse `data-on` (çerçeve + zemin). Vurgu `<mark class="settings-mark">`. Süreler jeton, reduced-motion/`data-motion=off`'ta kapalı.

**Arama çubuğu hap biçimi (04.12.2026):** `.settings-search` küçük başlar (220 px), odakta ya da içi doluyken 340 px'e `max-width` ile genişler (`--dur-slow`; tek küçük öğe için bilinçli istisna, içerik düzenini etkilemez). Girdi tam yuvarlak (`border-radius: 9999px`), kenarlıksız yumuşak zemin; üzerine gelince koyulaşır, odakta editör zeminine ve vurgu kenarlığına geçer. Hepsi jeton süresi; reduced-motion/`data-motion=off`'ta anlık.

## Kural: `motion-press` yalnız tek başına basılan öğede (04.12.2026)
`.motion-press:active { transform: scale(0.97) }`. `:active` üst öğelere de uygulanır; içinde düğme/menü olan kapsayıcıda kullanılırsa basma anında kapsayıcı küçülür, düğmeler kayar ve mouseup başka öğeye düşer (tıklama kaybolur). Sohbet listesi işlemleri bu yüzden çalışmıyordu (başlık çubuğu, AI yazı kutusu, üst çubuk grubu düzeltildi). Koruma: `scripts/tests/press-guard.test.cjs` kapsayıcı etiketlerinde sınıfı yasaklar.

- Agent Window kartları (08.12.2026): `.aw-card` (koyu gri kart, üst kenar vurgusu = düz yansıma, hover'da kenar belirginleşir; `--dur-base`), `.aw-card-in` (`awCardIn`, opacity+translateY 10 px, `--dur-enter`, kademe `--stagger`; `prefers-reduced-motion`'da kapalı). Şerit kapanınca `margin-inline` de sıfırlanır (kart boşluğu kalmaz).

- `.aw-act` (08.12.2026): Agent Window etkinlik çubuğu düğmesi; hover rengi/zemini `--dur-fast/--dur-base`, basınca `scale(.94)`, etkin göstergesi `::before` `scaleY` `--ease-spring`. Panel içeriği sekme değişince `aw-view` ile belirir. Hareket azaltmada kapalı.

- Agent Window geçişleri (08.12.2026): `.aw-term`/`.aw-term-side` `data-open` ile opacity+kayma+boyut; `.rail-collapse` (RailSection) `grid-template-rows 0fr→1fr`; kapalıyken `inert`. Yalnız jeton, `prefers-reduced-motion` kapatır.

- `cn-*` (09.12.2026): Bağlayıcılar sayfası. `cn-card` (`cnCardIn`, opacity+translateY 8 px+scale, `--dur-slow`, gecikme `--i × --stagger / 2`, `--i` ≤ 14), `cn-pane` (sekme geçişi, `--dur-base`, RTL aynalı), `cn-chip` (`data-active`), `cn-tab` (altı çizgi `scaleX`, `--dur-base`). Kartlar `motion-card` hover kalkışını kullanır.

- `mx-*` (10.12.2026): MCP sunucu ayrıntı paneli (`McpDetail.tsx`, Ayarlar → MCP). Panel `rail-collapse` ile kayarak açılır/kapanır (kapanınca 320 ms sonra bileşen kaldırılır); sekmeler `cn-tab` + `cn-pane`, satırlar `aw-in` (`--i` ≤ 10), araç/istem kartları `mx-tool` (`rail-collapse` ile ayrıntı, `mx-chev` döner), sayaç kartı `mx-stat` (hover kalkışı), `mx-switch`+`mx-thumb` (`--ease-spring`, RTL aynalı), `mx-kind`/`mx-badge` (yeşil=salt okunur, sarı=onay ister, kırmızı=geri alınamaz). Yalnız transform/opacity/renk; azaltılmış hareket kapatır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[ui-design]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]]
- **Denetleyen testler:** `press-guard.test.cjs`
- **İzlediği kod:** `src/style.css` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **İlgili kararlar (tahmini):** [[karar-2026-12#08.12.2026 — Agent Window geçişleri ve duyarlılık|08.12.2026 — Agent Window geçişleri ve duyarlılık]] · [[karar-2026-12#04.12.2026 — Biçimlendirmede en küçük düzenleme, imleç ve kaydırma sabit; Ayarlar animasyonsuz|04.12.2026 — Biçimlendirmede en küçük düzenleme, imleç …]] · [[karar-2026-12#04.12.2026 — Prettier TypeScript eklentisi için gecikmeli parça bütçesi|04.12.2026 — Prettier TypeScript eklentisi için gecikme…]] · [[karar-2026-12#04.12.2026 — Ayarlarda kategori/çip geçişleri yumuşatıldı|04.12.2026 — Ayarlarda kategori/çip geçişleri yumuşatıl…]] · [[karar-2026-12#03.12.2026 — Ayara doğrudan yönlendirme, tüm dosya biçimlendirme, animasyonsuz gösterge|03.12.2026 — Ayara doğrudan yönlendirme, tüm dosya biçi…]]
- **Son sürümler (tahmini):** [[v1.21.0]] · [[v1.20.0]] · [[v1.19.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
