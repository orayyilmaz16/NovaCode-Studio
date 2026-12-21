---
type: ayrinti
parent: ui-design
purpose: Arayüz tasarımı aksiyonunun tarihli düzeltmeleri: denetim dalgaları, yüzen arayüz, kenar çubuğu boşluğu, ayarlar bölmeleri
---
# Arayüz tasarımı: geçmiş düzeltmeler

> Üst aksiyon: [[actions/ui-design|ui-design]] (kurallar ve doğrulama orada). Bu not o aksiyonun tarihli ayrıntı bölümleridir; yeni kural üst aksiyona yazılır.

## Denetim düzeltmeleri (17.11.2026)
Gölge yığınları sadeleştirildi (tek odak halkası); AI avatarları düz `indigo`; `text-zinc-600` metinler `zinc-500`; FileTree bölüm başlıkları `role=button` + `aria-expanded` + Enter/Space. Ajan modu violet kullanımları 18.11.2026'da indigo'ya çekildi. Kalan: `origin-left` fiziksel.

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
**Bölünmüş editör:** en çok 2 grup (sağa `Ctrl+\`, alta `Ctrl+Alt+\`), her grubun kendi sekmeleri; aynı dosya iki grupta aynı Monaco modelini paylaşır; sekme sürükleyerek gruba taşıma; ayırıcı oranı `nova.split.ratio`; 860 px altında gruplar yığılır; oturumda `Session.split`; ortak düzenleme yalnız ilk grupta. Mantık `src/services/splitLayout.ts` (saf). **Veri kaybı önlemleri:** kaydedilmemiş sekme ve pencere kapanışında Kaydet/Kaydetme/İptal (`app:close-request`/`app:close-response`), "Diskte yok" ve "Diskte değişti" çubukları, oturum geri yükleme (`session.ts`, yalnız yerel, onaylı), `Ctrl+Shift+T`, kök ve panel `ErrorBoundary`. **Performans:** içerik editör modelinde, 250 ms toplu bildirim; `key`'siz tek editör; imleç/tanı/tamamlama/LSP durumları `StatusCursor` altında; `EditorArea` memo; günlük en çok 500 satır.

Kapanış: renderer onay penceresi açılınca `closePending()` (`app:close-pending`) ile ana sürecin 5 sn zamanlayıcısını durdurur; yanıtsız/çökmüş renderer için eski zaman aşımı korunur. Ayarlar > Kısayollar `KeybindingsEditor`. Bundle bütçesi (JS 600 KB, gzip 200 KB) dar: yeni eager metin/statik import eklerken [[ci-cd]] bütçesine bak.

## Tip ve sınıf denetimi, AI panel menüleri (18.11.2026)
`tsconfig.json` artık `strict` + `noUnusedLocals/Parameters` (CLAUDE.md kuralı 8 ile uyumlu); CI `tsc` bunu zorlar. Tailwind 4 kanonik sınıflar: eş `w-N h-N` → `size-N`, `!x` → `x!`, `break-words` → `wrap-break-word`, `[overflow-wrap:anywhere]` → `wrap-anywhere`. **Panel içi açılır menüler** (`ModelMenu`, `ThinkingMenu`) düğmeye değil giriş kartına (`relative`) göre konumlanır (`absolute bottom-full inset-x-0` / `start-0 w-[min(268px,100%)]`); panel kökü `overflow-hidden` olduğundan düğmeye göre konumlanan geniş menü dar panelde kesiliyordu. Fiziksel `left-/right-` yerine `start-/end-` kullan.

## Yüzen arayüz (18.11.2026, kurucu talimatı)
VS Code'un yüzen kart havası: `--frame` 8 px, `--frame-r` 10 px (dar pencerede 3/7), tüm kartlara (başlık, etkinlik şeridi, kenar çubuğu, editör sütunu, önizleme, AI paneli, durum çubuğu) `.float-card`: **tek** yumuşak gölge `--float-shadow` (`0 2px 12px`, koyu .28 / açık .09). Bu, "gölge yığını yok" kuralının bilinçli ve sınırlı istisnasıdır: kart başına tek katman, menü/pencerede ek gölge yok. Sekmeler: üst köşeler `--r-lg` (8 px), aralık `gap-0.5`, sekme çubuğu 38 px ve yan boşluklu. Renkler ve tema değişmedi.

## Kenar çubuğu boşluğu ve sekme ipucu (18.11.2026)
Kenar çubuğu ile editör arası boşluk 4 → 8 px (tutamaç 6 px + `.sidebar-gap`); tüm `ResizeHandle`'lar (önizleme, AI, bölünmüş editör, terminal) aynı 6 px ve ince ortalı çizgi. Sekme ipucu tema uyumlu `HoverTip` (yukarıdaki "Kenar çubuğu geçişi" bölümü, [[motion]]).

## Ayarlar: kategori içi bölmeler (04.12.2026)
Ayarlar sayfasında her özellik kendi bölmesinde: küçük büyük harfli indigo başlık + ayar sayısı, altında `--r-lg` köşeli, düz yüzeyli, tek çerçeveli kutu (gölge yok). Üstte atlama çipleri (ikiden çok bölme varsa), hepsi animasyonsuz. Ayrıntı ve bölme listesi: [[settings]].

## Bağlayıcılar ve eklentiler simgesi (09.12.2026)
Lucide `Plug` yerine özgün çizim `src/components/ConnectorsIcon.tsx` (uygulama karesi + bağlı eklenti parçası, tek renk, düz çizgi). Yan gezinmede ve pencere başlığında (indigo tile) kullanılır; hizmet logoları resmi marka olarak kalır.

## ✦ tamamlama menüsü (`CompletionMenu.tsx`)
- **Yüzey:** `bg-nv-side`, `border-nv-border`, `rounded-[var(--frame-r)]`, tek `shadow-xl`; katman `z-[70]` (açılır menü). Sabit hex ve `zinc-700/70` gibi yarı saydam kenarlık yok; açık/koyu modda kod aynı.
- **Hizalama ızgarası:** her satır `h-8`, yan boşluk `px-3.5`, etiket solda (`flex-1 truncate`), kontrol sağda **sabit sütunda** (`CTRL_W` = `w-[176px]`). Anahtar, segment ve kaydırıcı aynı sağ kenarda biter; kaydırıcı değeri `w-[44px]` `tabular-nums`. Yeni satır eklerken `Row` / `Range` kullan, kendi genişliğini verme.
- **Kontroller:** `Switch` 32×18; `Segmented` eşit genişlikli düğmeler (`auto-cols-fr`), seçili `bg-indigo-600 text-white`, boşta `text-zinc-400 hover:bg-nv-hover`, zemin `bg-nv-input`; üst başlıkta 32 px `bg-nv-active` simge karosu; gruplar `Divider` (1 px `nv-border`) ile ayrılır.
- **Alt düğmeler:** "Şimdi öner" ve "Tüm ayarlar" `h-9`, iki eşit yarı, ortalı simge+metin, aralarında 1 px ayraç; kapalıyken (`disabled`) `opacity-40`, hover yok. Altında kısayol satırı (`break-words`, dar kapta sarar).
- **Erişilebilirlik:** tüm düğmelerde `focus-visible` indigo halka, `role=switch|radio|dialog`, Esc kapatır.
- **Sınır:** panel `w-[400px] max-w-[calc(100vw-16px)]`, uzunsa içeride kayar; konum düğmenin üstü, ekrandan taşmaz. Yeni metin eklenmez (mevcut `cm*`/`set_*` anahtarları, 8 dil [[i18n]]).

## Logo gölgesi ve karşılama ekranı
- **Logo gölgesi (`<Logo shadow />`):** zemin/plaka yok; yalnız `filter: var(--logo-shadow)` (`.logo-shadow`). Koyu temada siyah, açık temada yumuşak gri gölge; jeton `style.css` içinde. Başlık çubuğundaki 18 px logo gölgesizdir. Kullanım: açılış (88), karşılama (60), boş editör (72). Logo **çizimi** ve ikon dosyaları değişmedi.
- **Arka plan eski haliyle kalır:** karşılama `bg-nv-editor`, açılış `bg-nv-side`. Izgara, parıltı, degrade zemin **yok**; ekleme.
- **Karşılama (`LandingPage.tsx`):** üstte logo + hızlı eylemler (`btn-primary` Klasör Aç, `btn-ghost` Yeni Dosya); solda Başlangıç ve Son açılanlar; sağda Keşfet kartları (`motion-card`) ve İpuçları. Hepsi kademeli `motion-rise` ile girer.
- **Sade kural:** düz yüzey, tek vurgu rengi, gölge yığını yok. Hareket kuralları ve yardımcı sınıflar: [[motion]]. Yeni metinler `welTips`, `welTip*` (8 dil, [[i18n]]); RTL için `text-start`, `ms-auto`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ui-design]]
- **Kardeş notlar:** [[ui-agent-window]] · [[ui-bars]] · [[ui-git-panel]] · [[ui-responsive]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
