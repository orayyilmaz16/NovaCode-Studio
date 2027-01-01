---
action: settings
purpose: Ayarlar sistemi: yeni ayar eklemek, tema/yazı tipi/editör davranışları, kalıcılık ve gizli değerler
reads: [CLAUDE, PROJECT, STATE, i18n, ui-design]
writes: [CHANGELOG, DECISIONS, STATE]
watches: [src/components/AppStatusBar.tsx, src/services/settings.ts, src/components/SettingsPage.tsx, src/components/KeybindingsEditor.tsx, src/services/editorTheme.ts, src/services/keybindings.ts, src/services/SettingsContext.tsx, src/services/settingsNav.ts, src/services/settingsSearch.ts, src/services/palettes.ts, src/services/settingsModified.ts, src/components/ThemeIo.tsx, src/services/themeIo.ts, src/services/settingsDiff.ts, src/components/WorkspaceSettingsIo.tsx, src/services/workspaceSettings.ts, electron/workspace/workspace-settings.cjs, src/components/ThemeGallery.tsx]
enforcedBy: [scripts/tests/power-saver.test.cjs, scripts/tests/statusbar-items.test.cjs, scripts/tests/theme-edit.test.cjs, scripts/tests/settings-migrate.test.cjs, scripts/tests/settings-search.test.cjs, scripts/tests/settings-selectors.test.cjs, scripts/tests/formatter.test.cjs, scripts/tests/keybindings.test.cjs, scripts/tests/services.test.cjs, scripts/tests/settings-modified.test.cjs, scripts/tests/theme-io.test.cjs, scripts/tests/settings-diff.test.cjs, scripts/tests/workspace-settings.test.cjs, scripts/tests/theme-slots.test.cjs]
triggers: ["ayar", "tema", "light", "dark", "yazı tipi", "font", "ayarlar sayfası"]
type: aksiyon
status: güncel
---
# Aksiyon: Ayarlar

> **Ayrıntı notları (12.12.2026'da bölündü):** [[settings-tema]] (renk temaları, yazı tipleri, görünüm), [[settings-bicimlendirme]] (Prettier, gelişmiş arama, bölmeler, seçici erişim). Kural, güvenlik sınırı ve doğrulama burada; konu ayrıntısı ayrıntı notunda.

Ayarlar **gerçek zamanlıdır**: değiştiği an arayüze, editöre ve terminale yansır; bu cihazda otomatik kaydedilir. Sunucu yoktur; hiçbir ayar dışarı gönderilmez.

> **Not:** Ayarlar sayfası artık uygulamanın üstünde ayrı bir pencere (modal) olarak açılır; ayrıntı ve katman sırası: [[ui-design]] → *Katman sırası ve Ayarlar penceresi*. Gezgin seçenekleri (`tree*`) için bkz. [[explorer]].

## Yeni ayarlar (12.11.2026)
`terminalMode` (terminal: pty/classic), `lspEnabled` (editor: dil sunucuları, varsayılan açık), `aiCompletion*` (ai kategorisi, grup `grpAiCompletion`: 12 ayar, bkz. [[actions/ai-assistant|ai-assistant]]).

## Mimari
| Parça | Dosya | Görev |
|---|---|---|
| **Şema (tek kaynak)** | `src/services/settingsSchema.json` | Kategoriler, her ayarın kimliği, türü, varsayılanı, aralığı/seçenekleri, görünürlük koşulu |
| Çekirdek | `src/services/settings.ts` | Doğrulama (`sanitizeValue`), yükleme/kaydetme, vurgu paletleri, yazı tipi tabloları, `toMonacoOptions` |
| Bağlam | `src/services/SettingsContext.tsx` | `useSettings()`; tema/vurgu/yazı tipi/yakınlaştırma/hareket/dil/pencere başlığı uygulama (`applyAppearance`) |
| Sayfa | `src/components/SettingsPage.tsx` | VS Code tarzı tam sayfa: kategori listesi, arama, kontroller, canlı Monaco önizleme, kısayollar, hakkında/yedek |
| Gizli değer | `src/services/useCollabToken.ts` + `electron/security/secrets.cjs` | Ortak düzenleme token'ı yalnız ana süreçte şifreli saklanır |
| Dil | `src/i18n/uiText.ts` (`setUiLang`) | Dil ayarı render sırasında uygulanır |

Ayar listesinin güncel hali: [[AYARLAR]] (STATE'te özeti) (şemadan üretilir).

## Yeni ayar eklemek (adım adım)
1. `settingsSchema.json` içine satır ekle: `id`, `category`, `type` (`toggle|select|slider|text|accent`), `default`; `slider` için `min/max/step/unit`, `select` için `options` (`labelKey` veya düz `label`). Koşullu görünüm: `showWhen: { id, equals }`.
2. i18n ([[i18n]]): `set_<id>` etiketi (8 dil); `desc: true` ise `setDesc_<id>`; seçenek `labelKey`'leri de 8 dilde.
3. **Uygula**: ayarı tüketen yerde `useSettings().values.<id>` oku. Editör davranışıysa `toMonacoOptions` içine ekle (Monaco canlı günceller). Görünümse `applyAppearance` içinde CSS değişkeni/özniteliği ayarla.
4. `npm run brain:check` (şema + i18n doğrular) ve `npm run brain` ([[STATE]] yenile).
5. [[CHANGELOG]] Unreleased (tr + en).

Doğrulama kuralları şemadan gelir: bilinmeyen anahtar atılır, seçenek dışı değer varsayılana döner, sayı aralığa kırpılır, metin uzunluğa kesilir. İçe aktarılan dosya da aynı süzgeçten geçer.

## Editör
Tüm editör ayarları `toMonacoOptions(values)` ile Monaco `options`'ına gider; tema `resolveEditorTheme` ile (`auto` → `nova-dark`/`nova-light`). Özel yazı tipi alanı `safeFontFamily` ile süzülür (CSS enjeksiyonu yok).

## Yerleşim ayarları
`sidebarPosition`, `activityBarVisible`, `statusBarVisible`, `aiButtonVisible`, `menuBarVisible`, `centeredLayout`, `quickInputPosition`, `layoutDensity` (hepsi Düzeni özelleştir penceresinden de yönetilir, `LayoutMenu.tsx`), `showBreadcrumbs`, `showOpenEditors`, `treeDensity`, `treeIndentGuides` `App.tsx` / `FileTree.tsx` / `EditorArea.tsx` içinde okunur. Terminal: `terminalFontSize`, `terminalLineHeight`, `terminalScrollback`, `terminalCursor`, `defaultShell` (`Terminal.tsx`).

## Kayıt ve otomasyon davranışları
`autoSave` (`afterDelay` / `onFocusChange`), `formatOnSave`, `trimTrailingWhitespace`, `insertFinalNewline`: `App.tsx` içinde `handleSaveFile` ve otomatik kayıt efektleri.
**Kayıtta biçimlendirme (`formatOnSave`, varsayılan kapalı):** `handleSaveFile(file, manual = true)` içinde, `manual` ve etkin sekme ise `editorBridge.formatActiveDocument()` Monaco `editor.action.formatDocument` eylemini çalıştırıp son metni döndürür; `null` dönerse (biçimlendirici yok / hata / 3 sn zaman aşımı) dosya olduğu gibi kaydedilir. Dönüşüm sırası: biçimlendir → `trimTrailingWhitespace` → `insertFinalNewline`. Otomatik kayıt (`afterDelay`, `onFocusChange`) ve Çalıştır öncesi kayıt `manual=false` geçer, biçimlendirmez. 1 MB üstü dosyada atlanır. Biçimlendirici kapsamı Monaco'ya bağlıdır (JS/TS, JSON, CSS/SCSS/LESS, HTML); diğer diller için LSP biçimlendirmesi varsa o devreye girer ([[lsp]]). Etiket ve açıklama: `set_formatOnSave`, `setDesc_formatOnSave` (8 dil). Git aralıkları: `GitPanel.tsx` (`gitStatusInterval`, `gitAutoFetch`, `gitFetchInterval`).

## Gizlilik / KVKK
Ayarlar yalnız `localStorage` (`nova.settings.v1`) içinde, cihazda. Token `localStorage`'a **yazılmaz**; eski sürümden kalan düz metin token ilk açılışta şifreli depoya taşınıp silinir. Dışa aktarılan JSON token içermez. Bkz. [[security-kvkk]].

## Doğrulama
[[testing]]: `tsc`, `npm run brain:check`, uygulamayı **ayrı profille** (`--user-data-dir`) çalıştırıp ayarı değiştirip etkisini ölç (ör. Monaco `getRawOptions()`, `data-theme`, CSS değişkeni).

## Yeni kategoriler
`run` (Çalıştır ve önizleme: previewAutoOpen, runSaveBefore, runClearTerminal, runCommand*) ve `extensions` (extAutoUpdate + tema seçici/yüklü eklenti listesi, `ExtensionsSettings`). Tema seçimi anında uygulanır (`useActiveEditorTheme`).

## Denetim düzeltmeleri (17.11.2026)
Ayar bağlamı seçicili: `useSettingValue(id)` ve `useSettingsActions()` (`useSettings()` korunur). Büyük dosyada (>2 MB veya >20k satır) `toMonacoOptionsForFile` minimap/folding/parantez renklendirmeyi kapatır. `applyAppearance` `html.lang` ve `html.dir` (ar → rtl) yazar.

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
Yeni ayarlar: `localHistory` (varsayılan açık), `localHistoryMax` (5-30). Kullanıcı snippet'leri: `.nova/snippets.json` (çalışma klasörü) ve `userData/snippets.json` (genel); doğrulama, 256 KB / 500 snippet sınırı; palet "Snippet ekle/düzenle". Kısayol özelleştirme: `src/services/keybindings.ts` katalog ve çözümleme, geçersiz kılmalar `nova.keybindings.v1` (yalnız cihazda), çakışma denetimi, sabit kısayollar (Ctrl+C/V/X/Z/Y/A, F1, F5, F10, F11, Esc); `KeybindingsEditor` palet ve Ayarlar'da. Monaco içi varsayılan bağlama kaldırılmaz, eski tuş yakalama aşamasında yutulur. Ayarlar > Güven ve rıza ve oda kimliği alanı: [[security-kvkk]].

**Ayar çizimi (P-13):** `useSettings()` kaldırıldı; tüketiciler `useSettingValue` / `useSettingsSlice(KEYS, select)` / `useSettingsActions` / `useResolvedMode` kullanır.

## "Değiştirilenler" görünümü (23.12.2026)
Ayarlar başlığındaki **Değiştirilenler (N)** düğmesi tüm kategorilerde yalnız varsayılandan farklı ayarları kategoriye göre gruplayıp listeler; arama kutusuyla birlikte çalışır (arama yalnız değişenler içinde). Görünüm açıkken **Listelenenleri varsayılana döndür (N)** onay sorar ve her ayar için mevcut `reset(id)` çağrılır (yeni şema anahtarı yok, `resetAll` ayrıdır). Mantık `src/services/settingsModified.ts` (`modifiedIds`, `keepModified`); sayfa yalnız küme değişince çizilir (`useSettingsSlice`). Kategori/sonuç seçilince ya da dışarıdan yönlendirilince görünüm kapanır. Metinler `uiTextAiTools.ts` (`sx*`). Test: `settings-modified.test.cjs`. Veri yalnız cihazdaki ayarlardır.

## Yeni ayar: treeChangedOnly (23.12.2026)
Dosyalar → Gezgin: **Gezginde yalnız değişen dosyalar** (`treeChangedOnly`, toggle, varsayılan kapalı). Etiket/açıklama `set_treeChangedOnly` / `setDesc_treeChangedOnly` `uiTextEdExplorer.ts` içinde (8 dil). Okuma `FileTree.tsx`; depo değilse ağaç budanmaz (bkz. [[explorer]]).

## Tema dışa/içe aktarma ve "yalnız değişenleri dışa aktar" (23.12.2026, ikinci tur)
- **Tema (`themeIo.ts`, `ThemeIo.tsx`, `palettes.ts`):** Ayarlar > Görünüm'de **Temayı dışa aktar** etkin renk temasını (seçili palet, `auto`'da Nova Koyu/Açık tohumu) `nova-theme-<ad>.json` olarak indirir (`{app, kind:'theme', version:1, name, palette}`). **Tema dosyası aç** dosyayı okur: boyut ≤ 16 KB, JSON, tür, ad (≤ 32 karakter), renkler (yalnız `#rrggbb`; sözdizimi renkleri `rrggbb`), mod yönü (koyu temada zemin metinden koyu), **metin/zemin kontrastı ≥ 4.5:1** (altı reddedilir, `contrast`); sözdizimi/vurgu rengi zeminde < 3:1 ise **uyarı** (engellemez). Yalnız bilinen alanlar alınır (fazlası atılır, prototip kirlenmez). Geçerli tema **uygulanmadan önce** küçük sahte editörle önizlenir; "Özel tema olarak uygula" `setCustomPalette` + `colorTheme = 'custom'` yapar (`nova.theme.custom.v1`, tek kayıt, depodan okurken yeniden doğrulanır). Monaco teması `nova-custom` canlı yeniden tanımlanır; `SettingsContext` özel tema sürümünü izler. Şemada `custom` seçeneği yalnız kayıtlı özel tema varsa kartlarda listelenir. Bozuk dosya uygulamaya dokunmaz.
- **Ayar farkı (`settingsDiff.ts`):** Hakkında > **Yalnız değişenleri dışa aktar** varsayılandan farklı ayarları `novacode-settings-diff.json` (`kind:'settings-diff'`) yazar. **Asla yazılmaz:** `analyticsEnabled`, `collabEnabled/ShowName/Url`, `aiPersonaProfile`, kimliği `token|secret|passw|api key|credential|auth` içerenler ve değeri gizli bilgiye benzeyen metin ayarları (atlananların sayısı bildirilir). İçe aktarma (`importJson`) fark dosyasını **mevcut ayarların üzerine** uygular, dosyada olmayan ayara dokunmaz, yasak listedekileri ve gizli değer taşıyan metni yok sayar, değerler şemaya göre sınırlanır (rıza dosyadan gelmez, KVKK).
- **KVKK:** veri = renk değerleri ve ayar seçimleri; amaç = taşınabilirlik; hukuki sebep = açık eylem; dosya kullanıcının diskine iner, ağa gitmez. Testler: `theme-io`, `settings-diff`, `palettes`. Gerçek Electron'da denenmedi: dosya seçici/indirme, Monaco'nun açık editörde canlı tema yenilemesi (`defineTheme` aynı adı yeniden tanımlayınca etkin temayı tazeler varsayımı).


## Çalışma alanı ayarı ve tema galerisi (24.12.2026)
Ayrıntı: [[ai-ayar-onizleme-uc]]. `.nova/settings.json` yalnız güvenilen klasöre yazılır/okunur (`workspace-settings.cjs`); rıza/kimlik/sunucu/anahtar **ve** komut çalıştıran, talimat, eklenti, güncelleme ayarları (`WS_BLOCKED`) ne yazılır ne uygulanır; uygulama her zaman onaylıdır ve şemadan doğrulanır. Özel tema 5 yuvadır (`custom`…`custom5`); yeni yuva = `palettes.ts` + şema seçeneği. Ayarlar sayfasındaki onaylar `ConfirmDialog` kullanır.

### Tema canlı düzenleyici (24.12.2026)
Ayarlar > Görünüm > "Temayı düzenle": etkin temadan başlar; 4 yüzey (editör, yan çubuk, gövde metni, vurgu) + 7 sözdizimi jetonu için yerel renk girdisi (`<input type="color">`, yeni bağımlılık yok), her değişimde sahte editör önizlemesi ve renk başına kontrast oranı güncellenir (`setPaletteColor`, `checkPalette`, `colorContrast` in `themeIo.ts`). Kural içe aktarmayla aynıdır (ortak `checkPalette`): metin kontrastı < 4,5 ya da mod/zemin uyumsuzluğu kaydı engeller; zayıf jeton/vurgu (< 3) uyarıdır. Kaydetme mevcut 5 özel yuvaya (dolu yuvaya yazmadan önce onay) ve ad 32 karakter. Veri cihazdan çıkmaz. Test: `theme-edit.test.cjs`.

## Ayar aramasında eşanlamlılar (KS1, 01.01.2027)
`settingsSearch.ts` içinde `SYNONYM_GROUPS`: "font" ↔ "yazı tipi", "autosave" ↔ "otomatik kayıt", "prettier" ↔ "biçimlendir", "wrap" ↔ "satır kaydır" gibi TR/EN çapraz gruplar (katlanmış terimler). Doğrudan eşleşme önce gelir; eşanlamlı eşleşme 0,6 çarpanıyla daha düşük puanlanır. Yalnız yerelde, yeni arayüz metni yok. Test: `settings-search.test.cjs`.

## Durum çubuğu öğeleri (KS7, 01.01.2027)
Ayarlar > Görünüm: son commit, girinti, kodlama, satır yazarı (blame) ve satır sonu (LF/CRLF) öğeleri ayrı ayrı kapatılabilir (`stShowLastCommit/Indent/Encoding/Blame/Eol`, varsayılan açık; yalnız `false` gizler, eski kullanıcıda değişiklik yok). İmleç, dil, biçimlendirici, dal, uzak, güncelleme gibi durum bildiren öğeler hep görünür. Test: `statusbar-items.test.cjs`.

## Güç tasarrufu modu (PF6, 01.01.2027)
Ayarlar > Görünüm > Güç tasarrufu: Otomatik (varsayılan; yalnız pildeyken), Açık, Kapalı. Açıkken `html[data-power-save="1"]` animasyon ve geçişleri kapatır (`style.css`); içerik ve işlev aynı. Ana süreç `powerMonitor.isOnBatteryPower()` ve `on-battery`/`on-ac` olaylarını yalnız ana pencereye iletir; yalnız ikili durum okunur, cihazdan çıkmaz. Arka plan yoklamasını azaltma (ör. git, dosya izleme) kapsam dışı. Test: `power-saver.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[i18n]] · [[ui-design]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]]
- **Kullanıcı belgesi:** [[Kisayollar]] · [[docs/wiki/Shortcuts|Shortcuts]]
- **Ayrıntı notları:** [[settings-bicimlendirme]] · [[settings-tema]]
- **Denetleyen testler:** `power-saver.test.cjs`, `statusbar-items.test.cjs`, `theme-edit.test.cjs`, `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs`, `workspace-settings.test.cjs`, `theme-slots.test.cjs`
- **İzlediği kod:** `src/components/AppStatusBar.tsx`, `src/services/settings.ts`, `src/components/SettingsPage.tsx`, `src/components/KeybindingsEditor.tsx`, `src/services/editorTheme.ts`, `src/services/keybindings.ts`, `src/services/SettingsContext.tsx`, `src/services/settingsNav.ts`, `src/services/settingsSearch.ts`, `src/services/palettes.ts`, `src/services/settingsModified.ts`, `src/components/ThemeIo.tsx`, `src/services/themeIo.ts`, `src/services/settingsDiff.ts`, `src/components/WorkspaceSettingsIo.tsx`, `src/services/workspaceSettings.ts`, `electron/workspace/workspace-settings.cjs`, `src/components/ThemeGallery.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/shortcuts|shortcuts]] (kod ×2, test ×1) · [[collab-invite]] (kod ×1) · [[ui-design]] (kod ×1)
- **Son devir notları:** [[20270101-123307-pf6-guc-tasarrufu-bc50|01.01.2027 · pf6-guc-tasarrufu]] · [[20270101-122009-ks7-durum-ogeleri-d1d7|01.01.2027 · ks7-durum-ogeleri]] · [[20270101-075539-ks1-esanlam-0777|01.01.2027 · ks1-esanlam]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — ai AI/ayar/önizleme üçüncü tur satır satır kabul, Ollama yöneticisi, çalışma alanı ayarı, tema yuvaları, uygulama içi onay (yeni bağımlılık yok)|24.12.2026 — [ai  AI/ayar/önizleme üçüncü tur: satır sa…]] · [[karar-2026-12#23.12.2026 — ai Yapay zekâ/ayarlar/önizleme ikinci tur sohbette arama, parametreli şablon, iletiden şablon, şablonu klasöre yaz, tema dışa/içe aktarma, ayar farkı, Markdown tablo/görev/kopyala, önizleme→editör kaydırma (veri cihazdan çıkmaz)|23.12.2026 — [ai  Yapay zekâ/ayarlar/önizleme ikinci tu…]] · [[karar-2026-12#23.12.2026 — genel Editör/gezgin/terminal ikinci tur diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet (yeni bağımlılık/IPC/ayar yok, veri cihazdan çıkmaz)|23.12.2026 — [genel  Editör/gezgin/terminal ikinci tur:…]] · [[karar-2026-12#20.12.2026 — kasa Gerçek Obsidian ile tuval doğrulaması, tema tuvalleri|20.12.2026 — [kasa  Gerçek Obsidian ile tuval doğrulama…]] · [[karar-2026-12#04.12.2026 — arayüz Biçimlendirmede en küçük düzenleme, imleç ve kaydırma sabit; Ayarlar animasyonsuz|04.12.2026 — [arayüz  Biçimlendirmede en küçük düzenlem…]]
- **Son sürümler (tahmini):** [[v1.44.43]] · [[v1.44.15]] · [[v1.19.13]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
