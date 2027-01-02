---
action: shortcuts
purpose: Klavye kısayolları hızlı başvurusu (Ctrl+F1), "Başlarken" listesi, ekran okuyucu duyuruları ve yüksek kontrast
reads: [BRAIN, ui-design, settings, smart-welcome, i18n, security-kvkk]
watches: [src/services/keymapIo.ts, src/services/aiLive.ts, src/services/shortcutSheet.ts, src/components/ShortcutSheet.tsx, src/services/gettingStarted.ts, src/components/GettingStarted.tsx, src/services/announcer.ts, src/components/HelpLayer.tsx, src/services/keybindings.ts, src/services/shortcutHandler.ts, src/components/KeybindingsEditor.tsx, src/i18n/uiTextHelp.ts]
writes: [CHANGELOG, DECISIONS, AGENT]
enforcedBy: [scripts/tests/keymap-io.test.cjs, scripts/tests/ai-live.test.cjs, scripts/tests/keybinding-presets.test.cjs, scripts/tests/help-a11y.test.cjs, scripts/tests/keybindings.test.cjs]
triggers: ["kısayol", "hızlı başvuru", "başlarken", "ekran okuyucu", "aria-live", "yüksek kontrast", "forced-colors", "shortcut sheet", "getting started"]
type: aksiyon
status: güncel
---
# Aksiyon: Kısayol hızlı başvurusu, Başlarken, ekran okuyucu ve yüksek kontrast

23.12.2026'da eklendi (onboarding/yardım/erişilebilirlik denetimi). Hepsi cihaz içi; ağ, IPC, analitik yok. Ayarlar şemasına dokunmaz.

## Ne eksikti
- Kısayol düzenleyici (`KeybindingsEditor`) yalnız özelleştirilebilir komutları listeler; sabit tuşlar (F1, F5, F10/F11, Esc) hiçbir yerde toplu görünmüyordu ve "bir bakışta oku" ekranı yoktu. Karşılama ipuçları da tuşları sabit yazıyordu (kullanıcı değiştirse bile eski tuşu gösteriyordu).
- İlk kullanımda yönlendiren bir ilerleme listesi yoktu (karşılamada yalnız bağlantılar ve öneriler vardı).
- Ekran okuyucu için uygulama düzeyinde canlı bölge yoktu (sekme değişimi, kayıt sessizdi); `prefers-contrast` ve `forced-colors` (Windows Yüksek Karşıtlık) desteği yoktu.

## 1) Kısayol hızlı başvurusu
| Dosya | Görev |
|---|---|
| `src/services/shortcutSheet.ts` | Saf mantık: `buildSheet` (gruplama, arama), `GROUP_OF` (her komut bir grupta), `FIXED_ROWS` (sabit tuşlar) + açık/kapalı dış deposu |
| `src/components/ShortcutSheet.tsx` | Salt okunur pencere: `role=dialog`, `aria-modal`, odak tuzağı (`useFocusTrap`), arama (`type=search`), sonuç sayısı `aria-live` |
| `src/components/HelpLayer.tsx` | App'te tek satır; sayfayı ve "Kısayolları düzenle" ile `KeybindingsEditor`'ı açar |
- Açma: **Ctrl+F1** (özelleştirilebilir komut `shortcutSheet`), Komut Paleti, Yardım menüsü. Düz `F1` hâlâ palet (işleyici değiştirici tuş kontrolü yapar).
- Gösterilen tuşlar etkin eşlemedir (varsayılan + kullanıcı); özel olan "özel", değiştirilemeyen "sabit" etiketi alır. Kaldırılmış kısayol "yok" görünür.
- Karşılama (`LandingPage`) ipuçları ve bağlantı ipuçları artık etkin eşlemeyi gösterir; kısayol kaldırıldıysa tuş rozeti çizilmez (yanlış tuş yazılmaz).
- Yeni komut eklerken `GROUP_OF`'a grup yaz (editör komutları otomatik "edit"); test eksiği yakalar.

## 2) Başlarken listesi
`src/services/gettingStarted.ts` (+ `GettingStarted.tsx`, karşılamada `SmartWelcome` üstünde). 6 adım: klasör aç, yeni dosya, AI, Git, terminal, kısayollara göz at. Adıma tıklamak eylemi çalıştırır ve adımı tamamlar; yuvarlak onay kutusu (`role=checkbox`, `aria-checked`) elle işaretler/geri alır; ilerleme çubuğu `role=progressbar` ve metinle ("2/6 adım tamam") verilir; "Rehberi gizle" ile kapanır, yerine "Başlarken rehberini göster" bağlantısı kalır.
- **KVKK:** veri = kapalı listedeki adım kimlikleri + "gizli" bayrağı. Amaç: ilerlemeyi hatırlamak. Yer: yalnız bu cihaz (`localStorage`, `nova.gettingStarted.v1`); ağa/3. tarafa/yurt dışına aktarım yok. Hukuki sebep: kullanıcının kendi eylemiyle oluşan, kimliksiz yerel tercih (KVKK m. 5/2-f meşru menfaat, `smart-welcome` ile aynı denge; kişisel veri sayılabilecek içerik yok). Saklama: sürekli, kullanıcı gizler; depolamayı silmek sıfırlar. Alışkanlık deposundan (`habits`) bağımsızdır.

## 3) Ekran okuyucu duyuruları (`src/services/announcer.ts`)
Görünmeyen iki canlı bölge (`polite` = `role=status`, `assertive` = `role=alert`) `HelpLayer` içinde. `diffAnnouncement` saf karardır: etkin sekme değişti ("Etkin sekme: x"), kirli→temiz **ve gerçek kayıt** ("Kaydedildi: x"; `useSaveFile` başarılı yazmada `noteSaved(id)` işaretler, `takeSaved` 5 sn içinde bir kez tüketir; Ctrl+Z ile temize dönmek sessizdir), son sekme kapandı. İlk çizimde sessizdir. Aynı cümle art arda gelirse sona görünmez boşluk eklenir (yeniden okunur). Başka yerden: `announce(metin, 'polite'|'assertive')` (metin `t()` ile 8 dilde olmalı). Dosya adı yalnız ekran okuyucuya gider; kaydedilmez, gönderilmez.

## 4) Yüksek kontrast (`src/style.css` sonu)
Ayar anahtarı yok, işletim sistemi ayarına uyar. `prefers-contrast: more`: kenarlık jetonu koyulaşır (koyu/açık tema ayrı), odak halkası 2 px. `forced-colors: active`: odak halkası `Highlight`, `kbd` kenarlıklı, zeminle çizilen öğeler (ilerleme dolgusu, onay kutusu, anahtar) `Highlight` ile görünür kalır. Yeni gölge/renk/animasyon yok.

## Gerçek Electron'da denenmedi
Pencere açılışı, Ctrl+F1'in Monaco odaktayken çalışması, NVDA/Narrator okuması ve Windows Yüksek Karşıtlık görünümü yalnız kodla/sunucu tarafı çizimle doğrulandı; ana oturumda elle denenmeli.

## Bilinçli yapılmadı
Ayarlar sayfasında ayrı anahtar (şema yasak; ipucu rehberi tek tıkla gizlenir), hata mesajı yeniden yazımı (kapsam geniş, ayrı iş), uzaktan analitik (KVKK).

## Değişen dosya gezintisi kısayolları (24.12.2026)
`changedNext` Ctrl+Alt+PageDown, `changedPrev` Ctrl+Alt+PageUp (Git'te değişen sonraki/önceki dosya). `keybindings.COMMANDS` kaydı olduğundan Kısayollar editöründe değiştirilir/kaldırılır, çakışma denetimi ve hızlı başvuru ("gezinme" grubu) otomatik; işleyici `nova:changed-nav` olayını gönderir. Test: `editor-nav4.test.cjs`.

## Ön ayarlar: JetBrains ve Sublime (24.12.2026)
Kısayol düzenleyicisine **Ön ayar** seçici eklendi: Varsayılan (VS Code), JetBrains, Sublime Text. Ön ayar yalnız bir geçersiz kılma tablosudur (`presetOverrides`); uygulanınca mevcut özel atamaların **yerine geçer**, önceki atamalar bellekte tutulur ve "Geri al" ile geri gelir (tek adım). Her ön ayar `sanitizeOverrides` ile süzülür (atanabilir, bilinen komut), sabit tuşlara (`RESERVED`) dokunmaz ve uygulandığında hiçbir birleşim iki komutta birden kalmaz (JetBrains'te Ctrl+D satır çoğaltır, çoklu seçim Alt+J'ye taşınır). Kord (Ctrl+K …) ve Vim kipi kapsam dışı (modal düzenleme kısayol tablosu değildir). Veri yalnız cihazdaki `localStorage`. Test: `keybinding-presets.test.cjs`; gerçek Electron: `E2E_ONLY=kbpreset`.

## Kısayol haritası içe/dışa aktarma (KS8, 02.01.2027)
Kısayol düzenleyicide "Dışa aktar" (`novacode-keymap.json`, yalnız kullanıcının kendi geçersiz kılmaları) ve "İçe aktar". İçe aktarmada dosya 64 KB ile sınırlı, `kind: keymap` şartı, her girdi `sanitizeOverrides` ile süzülür (bilinmeyen komut, geçersiz ya da ayrılmış tuş atılır); uygulanınca mevcut ön ayar bildirimindeki "geri al" çalışır. Çakışma uyarısı ve ön ayarlar (varsayılan, JetBrains, Sublime) zaten vardı. Veri yalnız kullanıcının seçtiği dosyaya yazılır/dosyadan okunur, ağa gitmez. Test: `keymap-io.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[ui-design]] · [[settings]] · [[smart-welcome]] · [[i18n]] · [[security-kvkk]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[AGENT]]
- **Denetleyen testler:** `keymap-io.test.cjs`, `ai-live.test.cjs`, `keybinding-presets.test.cjs`, `help-a11y.test.cjs`, `keybindings.test.cjs`
- **İzlediği kod:** `src/services/keymapIo.ts`, `src/services/aiLive.ts`, `src/services/shortcutSheet.ts`, `src/components/ShortcutSheet.tsx`, `src/services/gettingStarted.ts`, `src/components/GettingStarted.tsx`, `src/services/announcer.ts`, `src/components/HelpLayer.tsx`, `src/services/keybindings.ts`, `src/services/shortcutHandler.ts`, `src/components/KeybindingsEditor.tsx`, `src/i18n/uiTextHelp.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[settings]] (kod ×2, test ×1) · [[smart-welcome]] (kod ×2, test ×1) · [[ui-design]] (kod ×2, test ×1) · [[i18n]] (kod ×1)
- **Son devir notları:** [[20270102-061859-ks8-aktar-d69a|02.01.2027 · ks8-aktar]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#23.12.2026 — arayüz Yardım ve erişilebilirlik kısayol hızlı başvurusu, Başlarken listesi, ekran okuyucu duyuruları, yüksek kontrast|23.12.2026 — [arayüz  Yardım ve erişilebilirlik: kısayo…]]
- **Son sürümler (tahmini):** [[v1.44.69]] · [[v1.36.0]] · [[v1.24.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Ajan çıktısı erişilebilirliği (G79)
Sohbet akışında **canlı bölge yok**: akan yanıt ekran okuyucuya okutulmaz. Yalnız iki kısa duyuru (`announcer`): yeni onay bekliyor (özet ≤ 80 karakter, `assertive`) ve yanıt bitti. Klavye: sohbet paneli odağındayken **Alt+Y** onay, **Alt+N** ret (en eski bekleyen onay). Alt+Y yalnız düşük riskli düzenleme (`write_file`, `replace_in_file`, `edit_lines`) ve yıkıcı olmayan MCP onaylarında çalışır; komut, riskli ya da yıkıcı eylem yalnız düğmeyle onaylanır (duyuru bunu söyler). Ret her zaman klavyeyle. Düğmelerde `aria-keyshortcuts`. Açık: gerçek ekran okuyucuyla (NVDA/Narrator) elle denenmedi; Alt+Y/N yeniden atanamaz.
