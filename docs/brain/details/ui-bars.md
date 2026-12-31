---
type: ayrinti
parent: ui-design
purpose: Menü çubuğu, başlık çubuğu, üst çubuk bölgeleri, sekme çubuğu ve etkinlik çubuğu tasarım ayrıntıları
status: güncel
---
# Arayüz: menü, başlık, sekme ve etkinlik çubukları

> Üst aksiyon: [[ui-design]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Menü çubuğu
Başlık çubuğunda Dosya / Düzenle / Seçim / Görünüm / Git / Çalıştır / Terminal / Yardım (`MenuBar.tsx`; tanımlar `App.tsx` → `menus`). Açılır menü `PopupMenu`'dür (animasyonlu, kısayol gösterir, ↑↓ Enter Esc); biri açıkken fare başka başlığa geçince menü de geçer. Başlık arama kutusu esnek genişliktedir (üst üste binmez). Editör eylemleri `editorBridge.runEditorAction` ile Monaco'ya gider. **Çalıştır** menüsü: `terminalBridge.runCommandFor` uzantıya göre komut üretir (`node`, `python`, `go run`, `php`, `npx tsx`, `java`, `ruby`, `bash`…) ve `nova:term` olayıyla entegre terminalde çalıştırır; ayrıca `npm run dev/build/test`, `go run .`, `cargo run`, `dotnet run`. Yeni menü öğesi = `menus` + [[i18n]] (8 dil).

## Başlık çubuğu ve düğme durumları
- **Üç bölgeli ızgara:** sol (logo + menü) · orta (arama/proje kutusu) · sağ (düğmeler). Orta sütun `minmax(130px, min(360|460px, 100% − yan ihtiyaç))`; yan bölgeler `1fr` olduğu için arama kutusu **pencereye göre tam ortada** kalır (ölçüm: sapma 0, 720–1360 px). Sağ bölge pencere denetimlerinden önce biter (`paddingRight` 146 px, Electron).
- **Kompakt menü:** pencere < 1280 px iken menü başlıkları tek **Menü** düğmesinde toplanır (düğme → grup listesi → grubun menüsü); aksi halde 8 başlık yan yana. Dar kapta başlıklar yatay kayar.
- **Kapalı düğme kuralı:** projesiz/dosyasız işe yaramayan düğme **soluk** (`aria-disabled`, opaklık .35) görünür, **tıklayınca bir şey yapmaz**, ama fare üzerinde gezinebilir ve `title` ipucu nedenini söyler ("Önce bir klasör aç", "Yalnız HTML dosyalarında kullanılır"). Gerçek `disabled` kullanılmaz (fare olaylarını yutar). Şu an: *Önizleme* (HTML dosyası yoksa), *Terminal* ve *Ara* (klasör yoksa); menülerde aynı kural (`F`/`D` yardımcıları). Klasör/dosya açılınca otomatik etkinleşir. Kısayollar (`Ctrl+\`` , `Ctrl+Shift+F`) de aynı koşula uyar.
- Yeni düğme eklerken: işe yaraması bir duruma bağlıysa `dis(koşul, ipucu)` (App.tsx) kullan; CSS `.icon-btn[aria-disabled]` / `.ab-item[aria-disabled]` (`style.css`).

## Başlık çubuğu: Fluent gruplama (23.11.2026)
Üst çubuk üç bölge: sol (logo · `hdr-sep` · menü başlıkları `h-7 rounded-md`), orta (dolgulu arama hapı `bg-white/[0.05]`, solda yapay zekâ bölmesi), sağ (iki `hdr-group` kapsülü: klasör/önizleme/ayarlar ve kenar çubuğu/alt panel; `hdr-sep`; pencere denetimleri). `hdr-btn` 30×24, etkinde `indigo-500/24` zemin; `hdr-sep` 1×16 px, `zinc-50` %14. Menü başlıkları genişlediği için tek `Menü` düğmesine geçiş eşiği 1280 → 1340 px. Kapat düğmesi çerçeve köşesine uyar (`rounded-e`). Gölge/degrade eklenmedi (kural 9).

### Başlık çubuğu: duyarlılık (23.11.2026)
Başlık çubuğu `@container` olup `grid` yerine `flex` kullanır: sol ve sağ bölge `flex-1 basis-0`, orta bölge ortalı. Kap sorguları başlık genişliğine bakar (kök yazı 13 px olduğundan `@xl` ≈ 468 px, `@3xl` ≈ 624 px): `< @xl` arama yalnız simge (`w-9`) ve yapay zekâ bölmesi gizli; `< @3xl` klasör/önizleme/ayarlar grubu gizli (eylemler menü ve kısayollarda durur); `<= 380 px` ayırıcı ve düğme boşlukları daralır. Kenar çubuğu ve alt panel düğmeleri her zaman görünür. **Tuzak:** katmansız `.hdr-group { display }` Tailwind `hidden`'ı ezdiği için `display` sınıftan gelir. Menü başlıkları `vw < 1340` altında tek `Menü` düğmesine toplanır. 360/520/640/900/1500 px'te web önizlemede doğrulandı.

## Üst çubuk bölgeleri (23.11.2026)
Sol (logo + menü) `flex-1 basis-0 min-w-0` ilk küçülür; orta arama hapı `shrink`, genişlik `clamp(180px,24cqw,340px)` (`@xl` altında yalnız simge); sağ bölge `min-w-fit` ve içi `shrink-0`: düğmeler ve pencere denetimleri hiçbir genişlikte taşmaz/kırpılmaz.

**Üst çubuk üç ayrı kart (23.11.2026, kurucu isteği):** `header` düz kapsayıcı (`gap-[var(--frame)]`); sol (logo+menü), orta (arama+AI) ve sağ (düğmeler+pencere denetimleri) her biri `float-card border border-nv-border bg-nv-side rounded-[var(--frame-r)]`. Editör temasında `minimapSlider.*`, `scrollbar.shadow` ve `editorOverviewRuler.*` renkleri açıkça tanımlı (varsayılan beyazımsı kaydırıcı kalktı).

**İçeriği kadar kart (23.11.2026):** sol ve sağ kart `flex-1` değil; aralarındaki `flex-1` boşluklar kartsızdır (sürükleme alanı). Orta kart iki boşluğun arasında kalır.

**Sağ bölge AI düğmesi (28.11.2026):** Sağ kartta (`hdr-group inline-flex`) terminal düğmesinin yanında `Sparkles` simgeli AI aç/kapa düğmesi var; `toggleAI` ile sağ paneli açıp kapatır, `aria-pressed` ve `data-active` ile durum gösterir. Sol üstteki AI düğmesi (`hidden @xl:flex`) korundu.

**Tam ortalı arama (23.11.2026):** `header` `grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)]`: sol kart `justify-self-start`, sağ kart `justify-self-end`, orta arama kartı `auto` sütunda geometrik merkezde. Önceki `flex-1` boşluk elemanları kalktı.

**Pencereli görünümde küçültme (23.11.2026):** `App.tsx` `markWindowed` pencere tam ekran değilse (`outerWidth < screen.availWidth - 8`) `<html data-win="windowed">` koyar ve menüyü kompakt (tek "Menü" düğmesi) yapar; `style.css` bu durumda `.hdr-btn` 24×20 (simge 13 px), `.hdr-sep`/`.hdr-group` sıkı, `.wc-btn` 34 px, `.mb-btn` (MenuBar düğmeleri) 24 px yükseklik/11,5 px yazı yapar. Tam ekranda eski boyutlar.

**Kompakt Menü akordeonu (25.11.2026):** Pencereli görünümde `MenuBar` kompakt modu artık `AccordionMenu.tsx` açar (eski: grup listesi → ayrı menü). Gruplar satır içi açılır, aynı anda tek grup açık; geçiş `--dur-base` jetonuyla grid-satır animasyonu; düğmede dönen ok. Normal (geniş) başlık çubuğu `PopupMenu` ile aynı kaldı.

**Üst menü başlık durumları (25.11.2026):** Geniş `MenuBar` başlıkları kullanılabilirse `zinc-100`, tüm öğeleri kapalıysa (dosya/klasör yok) `zinc-600`, açıkken beyaz + `bg-white/10` + altta animasyonlu indigo çizgi. Geçiş `--dur-base` / `--ease-out-soft`.

## Sekme çubuğu: yeni sekme (+) düğmesi yok (23.11.2026)
Sekme çubuğunda yeni sekme (+) düğmesi bulunmaz (kurucu isteği). Yeni dosya Ctrl+N, Dosya menüsü, komut paleti veya karşılama/boş editör ekranındaki "Yeni dosya" ile açılır; sekme çubuğuna yeni düğme eklenmez.

## Editör içi duyarlılık: sekme çubuğu (18.11.2026)
Sorun: dar editörde (AI/önizleme paneli veya kenar çubuğu açıkken) `shrink-0` eylem düğmeleri (bölme, kaydet, kopyala, indir, önizleme, Çalıştır) tüm genişliği yiyip sekme listesini 0 px'e düşürüyordu; koyu temada pasif sekmeler zeminle aynı renk olduğundan da ayırt edilmiyordu. Çözüm (`EditorArea.tsx`): sekme listesi `min-w-[96px]` (en az bir sekme hep görünür); editör kabı `@container` olduğundan `@md` (448 px) altında bölme/kaydet/kopyala/indir/önizleme/ortak çalışma etiketi gizlenir ve tek bir **"⋯" menüsüne** (`PopupMenu`, `edMore`) toplanır, Çalıştır yalnız simge kalır. Pasif sekmeler `bg-zinc-50/5` ile zeminden ayrışır (tüm koyu paletlerde doğrulandı: midnight, forest, orchid, ember, atlas, ink).

**Sekme görünümü (18.11.2026):** üst çizgi yok, sol boşluk yok; etkin sekme `bg-nv-editor` kenarlıksız, pasif sekme `bg-zinc-50/4`, üst köşeler `--r-lg`.

**Sekme–editör bağlantısı (18.11.2026):** seçili sekmenin alt sol/sağ köşelerinde içbükey 6 px yuvarlama (`.nova-tab[aria-selected]::before/::after`, `radial-gradient`, `--color-nv-editor`); sekme editör yüzeyine akarak bağlanır, RTL'de aynalanır.
Etkin sekme çubukta görünür alana `scrollTo` ile 12 px paylı kaydırılır (`scrollIntoView` giriş animasyonunun ölçeğinden etkilenip sağ yuvarlamayı kırpıyordu); listenin sonunda 8 px boşluk (`w-2`) kalır.

**Etkinlik çubuğu ölçeği (18.11.2026, son):** simge 24 px (eski boyut), düğme 42 px, şerit 48 px (eski 50 → yalnız simge–kenarlık boşluğu azaldı: iç genişlik 46, düğme 42). Dar ekranda kenar çubuğu bindirme ofseti 50 px.

**Kenar çubuğu–editör boşluğu (18.11.2026):** 8 → 12 px (`.sidebar-gap`, tutamaç ortada); diğer tutamaçlar 6 px kalır.

**Boşluk düzeltmesi (18.11.2026):** kenar çubuğu kapalıyken etkinlik çubuğu ile editör arası boşluk artık 10 px (2 px + sabit 8 px `.sidebar-gap`; önceden 2 px'ti), açıkken kenar çubuğu–editör boşluğu 12 → 8 px. `.sidebar-gap` genişliği sabit (dar ekranda 4 px), tutamaç yalnız açıkken çizilir.

## Menüler: kapalı öğe tonu (25.11.2026)
Kapalı (`disabled`) menü öğeleri, kısayolları ve tamamı kapalı kategori başlıkları `text-zinc-700` (koyu, neredeyse siyah) çizilir; eski `opacity-40`/`zinc-600` kalktı. Yer: `AccordionMenu.tsx` (kompakt Menü), `Menu.tsx` (`PopupMenu`), `MenuBar.tsx` (başlıklar). Kapalı öğe hâlâ tıklanmaz; ipucu (`hint`) üzerine gelince görünür.

### Tamamı kapalı kategori (25.11.2026)
`allOff(grup)` doğruysa kategori başlığı etkileşimsizdir: `AccordionMenu` satır listesine hiç girmez (ok tuşlarıyla atlanır), `disabled` + `tabIndex=-1` + `pointer-events-none`, `toggle` yok sayar; `MenuBar` başlığı `disabled`, tıklama ve üzerine gelerek menü geçişi (`onMouseEnter`) kapalı. Tekil kapalı öğeler tıklanmaz ama `title` ipucu için işaretçi olayları açık kalır.

## Etkinlik çubuğu: normal simge, dar kenar boşluğu (18.11.2026)
Şerit 50 → 44 px, düğme 48 → 38 px, simge 22 px (`strokeWidth` 1,5; ilk denemedeki 18 px fazla küçük bulundu); yalnız yan boşluklar azaldı, rozet/nokta/avatar (22 px) orantılı. Etkinlik çubuğunda yerel `title` yerine `data-tip` kullanılır (çift ipucu olmasın); `dis()` yalnız şerit dışındaki düğmelerde. Hareket: [[motion]] "Etkinlik çubuğu".

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-agent-window]] · [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] · [[ui-design-gecmis]] · [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] · [[ui-git-panel]] · [[ui-onay-roving-kontrast]] · [[ui-responsive]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
