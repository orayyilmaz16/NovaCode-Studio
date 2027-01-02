---
action: preview
purpose: HTML/SVG/Markdown önizleme, yerel sunucu önizleme, Çalıştır (F5) ve çalıştırma ayarları
reads: [CLAUDE, PROJECT, STATE, security-kvkk, settings, i18n]
writes: [CHANGELOG, DECISIONS, STATE, settings]
watches: [src/services/mdTools.ts, src/services/previewAssets.ts, src/services/previewUrl.ts, src/services/diagramExport.ts, src/services/mdExport.ts, src/components/Preview.tsx, electron/workspace/preview.cjs, src/components/Markdown.tsx, src/services/previewKind.ts, src/components/MdPreviewTools.tsx, src/services/mdOutline.ts, src/services/editorBridge.ts, src/services/mdBlocks.ts, src/components/MdCodeBlock.tsx, src/components/MdTable.tsx]
enforcedBy: [scripts/tests/md-tools.test.cjs, scripts/tests/preview-assets.test.cjs, scripts/tests/preview-url.test.cjs, scripts/tests/diagram-export.test.cjs, scripts/tests/md-export.test.cjs, scripts/tests/preview-csp.test.cjs, scripts/tests/md-outline.test.cjs, scripts/tests/md-blocks.test.cjs]
triggers: ["önizleme", "preview", "localhost", "F5", "çalıştır", "iframe", "sandbox"]
type: aksiyon
status: güncel
---
# Aksiyon: Önizleme ve Çalıştır

## Önizleme (`src/components/Preview.tsx`, `src/services/previewKind.ts`)
- Tür: `html` / `svg` / `md` / css-js (kardeş `index.html`'e bakar). `.html` açılınca panel kendiliğinden açılır (ayar `previewAutoOpen`; dosya başına bir kez, genişlik ≥1100, başka sağ panel yoksa).
- HTML: `DOMParser` ile yerel CSS/JS/görsel/yazı tipi diskten gömülür (editördeki kaydedilmemiş içerik önceliklidir); 350 ms debounce ile yeniden kurulur, dosya izleyici diskteki değişimde yeniler.
- **Güvenlik:** iframe `sandbox` içinde `allow-same-origin` YOK; köprü betiği yalnız konsol/hata/bağlantı tıklamasını iletir. Disk okuma `fs:readDataUrl` (yalnız çalışma klasörü/onaylı dosya, uzantı izin listesi, ≤4 MB).
- Yerel sunucu: Terminal çıktısındaki `localhost` adresi `nova:localhost` olayıyla yakalanır; yalnız loopback adresleri önizlenir ("Önizle" çipi).

## Varlık önbelleği, paralel okuma ve sertleştirme (30.12.2026)
- **Önbellek:** `src/services/previewAssets.ts` (`createAssetCache`, `mapLimit`). HTML önizleme her yeniden kurulumda (350 ms debounce) CSS/JS/görsel/yazı tipini yeniden okuyup base64'lüyordu (20 görsel × 500 KB ≈ 40 ms disk + 13 MB IPC kopyası, sırayla beklenerek). Artık yol başına tek okuma (uçuştaki istek paylaşılır), okumalar ≤ 6 paralel, `fs:watch-change` gelince önbellek TAMAMEN boşalır; editördeki kaydedilmemiş içerik önbelleğe hiç girmez; bulunamayan/hatalı okuma saklanmaz. Test: `preview-assets.test.cjs`.
- **Adres doğrulayıcılar:** `src/services/previewUrl.ts` (`safeExternalUrl`, `safeLocalUrl`): `Preview.tsx`'teki iki kopya birleşti; kontrol karakteri/boşluk/ters bölü yok, kimlik bilgisi yok, çıktı kararlı, ≤ 2048. Tohumlu fuzz: `preview-url.test.cjs`.
- **Yanıt başlığı:** `nova-preview:` yanıtı `permissions-policy` ile kamera, mikrofon, konum, USB/seri/HID/Bluetooth, ödeme, pano okuma, ekran yakalama, MIDI, XR'ı kapatır (önizlenen sayfa izin penceresi açıp kullanıcıyı yanıltamaz).
- **Ana pencere izinleri:** istek işleyicisine ek olarak yoklama (`setPermissionCheckHandler`) ve cihaz (`setDevicePermissionHandler` → hep ret) işleyicileri; yalnız ana sayfa için tam ekran + mikrofon (dikte).

## Çalıştır
- Menü: Açık dosyayı çalıştır (F5), Önizleme, Çalıştırma ve önizleme ayarları. npm/cargo/dotnet komutu YOKTUR (bilinçli sadeleştirme).
- Kaydedilmiş dosya terminalde çalışır (`terminalBridge.runCommandFor`, `{file}`/`{dir}` şablonu; ayarlar `runCommand*`); kaydedilmemiş JS sandbox iframe'de (`runSandboxed`), `new Function` kullanılmaz.
- Ayarlar kategorisi `run`: `previewAutoOpen`, `runSaveBefore`, `runClearTerminal`, `runCommandNode/Ts/Python/Go/Php`.

## Doğrulama
Gerçek Electron + CDP ile uçtan uca: otomatik açılma, gömme, sandbox, canlı yenileme, konsol rozeti, localhost yakalama, F5.

## Denetim düzeltmeleri (17.11.2026)
Bağlantı açma yalnız gerçek tıklamadan (`isTrusted`), 1,5 sn hız sınırlı, yalnız https (loopback'te http), kimlik bilgisiz. URL kipinde `allow-same-origin` kaldırıldı, `referrerPolicy=no-referrer`; köprü mesajları yalnız `srcDoc` çerçevesinden kabul edilir. Köprü hata metinleri 8 dilde (`pvBridge*`).

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
Önizleme içeriği `preview:put` ile ana süreçte kısa ömürlü (128 bit rastgele kimlik, en çok 16 kayıt, 1 saat, 8 MB) bellek deposuna konur ve `nova-preview://<kimlik>/` ile sunulur; `preview:drop` siler. Yanıt başlıkları: gevşek önizleme CSP'si, `no-store`, `nosniff`, `no-referrer`. Yalnız `localhost` ve `127.0.0.1` URL kipi (`[::1]` CSP'de geçersiz olduğu için kalktı). Electron dışında eski `srcDoc` yoluna düşer (yalnız salt tarayıcı dev). Test: `preview-csp.test.cjs`.

## Gerçek uygulamada doğrulama (21.12.2026)
Markdown önizlemesinden "HTML olarak dışa aktar" gerçek Electron'da (yalıtılmış profil, CDP, geçici klasör) sürüldü: dosya iniyor, `<script>` yok, `onerror` yalnız kaçışlı metin, CSP `default-src 'none'`. Bu sırada başlıkların `<div>` çizildiği bulundu; `Markdown.tsx` artık anlamsal `h1`-`h6` üretir (dışa aktarılan HTML'in `h1-h3` stilleri de işler). Snippet içe/dışa aktarma yerel dosya seçici gerektirdiğinden otomatik sürülemedi.

## Markdown içindekiler ve eşzamanlı kaydırma (23.12.2026)
Markdown önizleme başlığında iki düğme (`MdPreviewTools.tsx`): **Editörle birlikte kaydır** (varsayılan açık, tercih `nova.preview.mdSync`) ve **İçindekiler** (başlık listesi, girintili; tıklayınca önizleme o başlığa kayar, Esc/dışarı tık kapatır).
- **İşaretler:** `Markdown.tsx` her bloğa `data-md-line` (1 tabanlı kaynak satırı), her başlığa `data-md-h` (çizilme sırası) yazar; dışa aktarılan HTML bu öznitelikleri taşımaz (`EXPORT_PURIFY` yasaklar). Başlık tespiti `mdOutline.ts` `extractHeadings` ile çizici aynı kuralı izler (kod çiti dışında `#{1,6} `).
- **Kaydırma:** `editorBridge.onEditorScroll` etkin Monaco'nun `onDidScrollChange` olayını dinler (üstte görünen satır + sona gelindi mi); önizleme blok konumları arasında doğrusal ara değerle (`scrollTopForLine`) kayar, kare başına bir kez (rAF). Tek yönlü (editör → önizleme), döngü yok; kısa belgede (satır 1 görünür) sona atlamaz. Ters yön (önizleme → editör) yok.
- **KVKK:** her şey cihaz içi, ağ/analitik yok. Test: `md-outline.test.cjs`. Gerçek Electron'da elle denenmedi (bölünmüş editörde odak değişimi, uzun belgede akıcılık).

## Tablo, görev listesi, kod kopyala ve ters kaydırma (23.12.2026, ikinci tur)
- **Tablo (`mdBlocks.ts`, `Markdown.tsx`):** GFM tablosu (başlık + ayırıcı satır, sütun sayısı eşit; `:--`, `:-:`, `--:` hizası; `\|` hücre içinde kalır; en çok 24 sütun, 500 satır; eksik hücre doldurulur, fazlası atılır). Yalnız React öğeleri (`table/thead/tbody/th/td`), `align` özniteliği + ekranda `text-align`; satır içi biçim hücrelerde çalışır, HTML basılmaz.
- **Görev listesi:** `- [ ]` / `- [x]` salt okunur onay kutusu (`disabled readOnly`, erişilebilir ad "Tamamlandı/Yapılmadı"), tamamlananın üstü çizilir; numaralı listede görev kutusu yoktur. Önizleme dosyayı değiştirmez.
- **Kod bloğu "kopyala" (`MdCodeBlock.tsx`):** sağ üstte düğme (fare/klavye odağıyla görünür), panoya yalnız blok metni.
- **Dışa aktarma temizliği (`mdExport.ts`):** onay kutuları ☑/☐ metnine çevrilir (input DOMPurify'da yasak), "kopyala" düğmeleri atılır, tablo/görev stili sayfaya eklenir; DOMPurify yolu ve `EXPORT_PURIFY` değişmedi (tablo öğeleri serbest, `align` kalır, `class/style` atılır). Test: `md-blocks.test.cjs` (react-dom/server ile gerçek çizim + sahte DOM ile `previewToBody`).
- **Önizleme → editör ters kaydırma (`MdPreviewTools.tsx`, `mdOutline.ts`, `editorBridge.scrollEditorToLine`):** eşzamanlı kaydırma açıkken önizlemede üstte görünen bloğun kaynak satırı (`lineForScrollTop`, `scrollTopForLine`in tersi, kesirli satır) editörün en üstüne anında getirilir; önizleme sonuna inilince editör de sona gider. **Döngü önleyici kaynak bayrağı** (`mdScrollGuard`, 160 ms): bir taraf programatik kaydırılınca o tarafın olayları yankı sayılıp geri yansıtılmaz, kullanıcı kaydırması etkilenmez. Imleç ve odak değişmez. Aynı tercih (`nova.preview.mdSync`) iki yönü birden açar/kapatır.
- **Bilinen sınır:** çok uzun belgede her kaydırma karesinde blok konumları DOM'dan ölçülür (rAF ile kare başına bir kez); gerçek Electron'da akıcılık ve bölünmüş editörde hangi editörün kaydırılacağı (etkin editör) elle denenmedi.

## Dipnot ve tablo sıralama (24.12.2026)
Markdown önizlemede `[^ad]` dipnotları (numaralı üst simge + "Dipnotlar" bölümü, geri dön düğmesi) ve tablo başlığına tıklayınca sütun sıralama (`MdTable.tsx`, yalnız ekranda, `aria-sort`) vardır. Dipnot tanım satırları boşaltılır (satır numarası/kaydırma eşlemesi bozulmaz); HTML dışa aktarmada düğmeler atılır, metin kalır. Matematik için yeni bağımlılık yok. Ayrıntı: [[ai-ayar-onizleme-uc]].

## Diyagram dışa aktarma (24.12.2026)
Sohbet ve Markdown önizlemesindeki Mermaid diyagramının üstüne gelince (ya da klavyeyle odaklanınca) **SVG** ve **PNG** düğmeleri çıkar. Çıktı zaten DOMPurify'dan geçmiş SVG'dir (betik/`foreignObject` yok); PNG `diagramExport.svgToPng` ile 2× ölçekte, koyu zeminle (`#181818`) tuvale çizilir (tuval kirlenmez: veri URL'si), boyut 64..8192 px aralığına sıkıştırılır. Dosya adı diyagram türünden (`diagram-flowchart.svg`). Tamamen yerel: ağ yok, veri cihazdan çıkmaz. Test: `diagram-export.test.cjs`.

## Markdown araçları (GR5, 02.01.2027)
Markdown dosyasında sağ tık/palet: "içindekiler ekle" (imleç yerine, başlıklardan GitHub biçimli bağlantılı liste; kod çiti içi atlanır, yinelenen başlığa -1 eki, en çok 4 seviye) ve seçili tabloyu hizala (GFM; hizalama işaretleri korunur, tablo değilse metne dokunulmaz). Saf metin dönüşümü (`mdTools.ts`), ağ/dosya yok. Kapsam dışı: görsel yapıştırma (çalışma alanına dosya yazar: ayrı güvenlik tasarımı) ve Mermaid önizleme. Test: `md-tools.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[settings]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[settings]]
- **Kullanıcı belgesi:** [[Editor-ve-Gezgin]] · [[Editor-and-Explorer]]
- **Denetleyen testler:** `md-tools.test.cjs`, `preview-assets.test.cjs`, `preview-url.test.cjs`, `diagram-export.test.cjs`, `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs`
- **İzlediği kod:** `src/services/mdTools.ts`, `src/services/previewAssets.ts`, `src/services/previewUrl.ts`, `src/services/diagramExport.ts`, `src/services/mdExport.ts`, `src/components/Preview.tsx`, `electron/workspace/preview.cjs`, `src/components/Markdown.tsx`, `src/services/previewKind.ts`, `src/components/MdPreviewTools.tsx`, `src/services/mdOutline.ts`, `src/services/editorBridge.ts`, `src/services/mdBlocks.ts`, `src/components/MdCodeBlock.tsx`, `src/components/MdTable.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (kod ×1) · [[text-buffer]] (kod ×1)
- **Son devir notları:** [[20270102-053713-gr5-markdown-e6e8|02.01.2027 · gr5-markdown]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#26.12.2026 — ai Yeniden düzenleme tarifleri (G35) tarif yalnız alan doldurur, uygulama mevcut önizleme akışında (yeni bağımlılık yok, veri cihazdan çıkmaz)|26.12.2026 — [ai  Yeniden düzenleme tarifleri (G35): ta…]] · [[karar-2026-12#24.12.2026 — ai AI/ayar/önizleme üçüncü tur satır satır kabul, Ollama yöneticisi, çalışma alanı ayarı, tema yuvaları, uygulama içi onay (yeni bağımlılık yok)|24.12.2026 — [ai  AI/ayar/önizleme üçüncü tur: satır sa…]] · [[karar-2026-12#23.12.2026 — ai Yapay zekâ/ayarlar/önizleme ikinci tur sohbette arama, parametreli şablon, iletiden şablon, şablonu klasöre yaz, tema dışa/içe aktarma, ayar farkı, Markdown tablo/görev/kopyala, önizleme→editör kaydırma (veri cihazdan çıkmaz)|23.12.2026 — [ai  Yapay zekâ/ayarlar/önizleme ikinci tu…]] · [[karar-2026-12#23.12.2026 — ai Yapay zekâ/ayarlar/önizleme kayıtlı istem şablonları, Ayarlar "Değiştirilenler", Markdown içindekiler + eşzamanlı kaydırma (veri cihazdan çıkmaz)|23.12.2026 — [ai  Yapay zekâ/ayarlar/önizleme: kayıtlı …]] · [[karar-2026-12#23.12.2026 — güvenlik Yerel eklenti çalışma ortamı uygulandı `nova-ext ` protokolü + sandbox iframe + Worker, ayar varsayılan KAPALI|23.12.2026 — [güvenlik  Yerel eklenti çalışma ortamı uy…]]
- **Son sürümler (tahmini):** [[v1.44.17]] · [[v1.40.0]] · [[v1.39.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Markdown'ı HTML olarak dışa aktar (21.12.2026)
- **Ne:** Markdown önizlemesinin araç çubuğundaki indir düğmesi, çizilmiş önizleme DOM'unu kopyalar (Mermaid SVG dahil), `https` bağlantı düğmelerini "metin (adres)" düz metnine çevirir (DOM'dan okunan metin href olarak yazılmaz; CodeQL `js/xss-through-dom` uyarısı bu yüzden bu biçime geçildi, yazdırılınca adres görünür), DOMPurify ile temizler ve **betiksiz, CSP'li (`default-src 'none'; style-src 'unsafe-inline'; img-src data:`) tek dosya HTML** olarak indirir (Blob; yeni IPC ve yeni bağımlılık yok, DOMPurify tembel yüklenir). PDF için tarayıcıdaki "Yazdır → PDF" kullanılır (yazdırma biçimi dahil).
- **Güvenlik:** `EXPORT_PURIFY` betik, çerçeve, form, düğme, `foreignObject`, `base/meta`, `class/style/id` atar; yalnız `https` ve `data:image` bağlantısı kalır. Gerçek DOM ile sınandı (jsdom, proje dışı geçici kurulum): betik, olay işleyicisi, `javascript:` ve `data:text/html` bağlantısı temizlendi. Uzak `https` görseli kalsa da CSP `img-src data:` yüklemeyi engeller; önizleme zaten görsel çizmez.
- **KVKK:** veri = kullanıcının kendi Markdown dosyası; amaç = dışa aktarma; hukuki sebep = kullanıcının açık eylemi; hiçbir yere gönderilmez, uygulama saklamaz (dosyayı kullanıcı kaydeder). Test: `md-export.test.cjs`.
