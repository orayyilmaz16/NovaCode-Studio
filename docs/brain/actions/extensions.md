---
action: extensions
purpose: Eklenti mağazası (Open VSX): arama, yükleme, güncelleme, kaldırma; tema katkısı
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, STATE]
watches: [electron/ai/ext-agent-tools.cjs, src/services/extensionsService.ts, electron/workspace/ext.cjs, src/components/ExtensionsPanel.tsx, src/services/extSandboxPolicy.ts, src/services/extSandboxHost.ts, src/services/extSandboxRuntime.ts, src/services/extSandboxStore.ts, src/services/useExtSandbox.ts, src/components/ExtSandboxUi.tsx, src/i18n/uiTextExtSandbox.ts, electron/workspace/ext-sandbox.cjs, electron/workspace/ext-signature.cjs, src/services/extSignature.ts, src/i18n/uiTextExtSig.ts, scripts/nova-ext.mjs, src/i18n/uiTextExtApi.ts]
enforcedBy: [scripts/tests/ext-agent-tools.test.cjs, scripts/tests/ext-health-summary.test.cjs, scripts/tests/ext-search-modes.test.cjs, scripts/tests/extensions.test.cjs, scripts/tests/ext-sandbox.test.cjs, scripts/tests/ext-sandbox-host.test.cjs, scripts/tests/ext-signature.test.cjs, scripts/tests/ext-api-tuning.test.cjs]
triggers: ["eklenti", "extension", "marketplace", "mağaza", "vsix", "open vsx", "tema yükle"]
type: aksiyon
status: güncel
---
# Aksiyon: Eklenti mağazası

Kenar çubuğunda **Eklentiler** (`Ctrl+Shift+X`, yapboz simgesi). İki sekme: **Yüklü** (güncelleme denetimi, "Tümünü güncelle", kaldır, tema uygula) ve **Mağaza** (arama, sayfalama).

## Kaynak ve kapsam (dürüst sınır)
- **Kaynak: Open VSX** (open-vsx.org, Eclipse Foundation). Microsoft VS Code Marketplace yalnız Microsoft ürünlerine lisanslıdır; NovaCode'da kullanılmaz.
- **Desteklenen:** yalnız renk temaları (`contributes.themes`). Kod parçacıkları (snippet) uygulamadan kaldırıldığı için desteklenmez.
- **Desteklenmeyen:** kod çalıştıran eklentiler (VS Code eklenti sunucusu yok). Teması olmayan eklenti yüklenmez (`runs-code` / `nothing-supported`); hem kod hem tema içerenin yalnız tema kısmı çalışır (`partial`).

## Mimari
| Parça | Dosya | Görev |
|---|---|---|
| Ana süreç | `electron/workspace/ext.cjs` | Open VSX arama/ayrıntı, `.vsix` indirme, bellekte ZIP okuma (`zlib`, yeni bağımlılık yok), JSONC ayrıştırma, `userData/extensions/<ns.ad>.json` kaydı, güncelleme denetimi |
| Köprü | `electron-preload.cjs`, `src/types.ts` | `ext.search/list/install/uninstall/checkUpdates` |
| İstemci | `src/services/extensionsService.ts` | Depo (useSyncExternalStore), VS Code teması → Monaco teması dönüştürücü (`SCOPE_MAP`) |
| Arayüz | `src/components/ExtensionsPanel.tsx` | Mağaza/yüklü listeleri |
| Tema bağı | ayar `extTheme` (gizli), `EditorArea.tsx` | Etkin eklenti teması; yerleşik tema seçilince (`editorTheme`) temizlenir |

## Ağ ve hata ayıklama
- İstekler `net.request` ile yapılır (Chromium ağ yığını): **sistem proxy'si, VPN ve kurumsal sertifikalara uyar** (Node düz `fetch`'i proxy'yi görmez; bazı ağlarda "internet hatası"nın nedeni buydu). Her yönlendirme tek tek denetlenir (`httpGet`); `net.fetch` yönlendirme sonrası adresi bildirmediği için kullanılmaz.
- Ağ hatasında bir kez yeniden denenir. Hata türleri arayüzde ayrılır: `offline` (internet/proxy/güvenlik duvarı), `timeout`, `http-<kod>`, `failed`; mağazada **Tekrar dene** düğmesi vardır. Günlükte (`Open VSX arama hatası:`) gerçek ileti görünür.
- **Ayrıntı sayfası:** bir eklentiye tıklayınca VS Code'daki gibi açıklama (README), değişiklikler (changelog), yayıncı, sürüm, indirme, puan, lisans, kategori, depo bağlantısı, yükle/güncelle/kaldır ve tema uygula (`ext:details`; `Markdown.tsx` güvenli çizer).
- **VS Code Marketplace (marketplace.visualstudio.com) kullanılmaz:** hizmet şartları yalnız Microsoft ürünlerine izin verir. Open VSX aynı eklentilerin çoğunu açık ve izinli sunar.

## Güvenlik ve KVKK
- Yalnız `https://open-vsx.org` (API) ve indirme yönlendirmesi için `openvsx.eclipsecontent.org`; her yönlendirme adımında konak denetlenir. İstekte kişisel veri yok (arama sözcüğü ve IP hariç; Eclipse Foundation, AB/ABD altyapısı).
- `.vsix` diske **açılmaz**; yalnız gereken girdiler bellekte okunur (zip-slip yok). Sınırlar: 30 MB paket, 5 MB girdi, 5000 girdi, 12 tema.
- Kimlik doğrulaması (`/^[A-Za-z0-9_.-]{1,80}$/`, `..` yok), kayıt yolu yalnız `userData/extensions`.
- Renk değerleri `#RGB/#RRGGBB(AA)` regex'iyle süzülür.
- Mağaza simgeleri open-vsx.org'dan `<img referrerpolicy="no-referrer">` ile yüklenir (3. parti istek; panel altındaki not bunu belirtir).

## Doğrulama
`electron` taklit edilerek (`app.getPath`, `ipcMain`) gerçek Open VSX'e karşı: arama, tema (Dracula) yükleme, eski sürümde güncelleme denetimi, kaldırma, geçersiz kimlik reddi. Yeni bir katkı türü (ör. simge teması) eklenirse `parseVsix` + dönüştürücü + panel + bu dosya güncellenir.

## Ayarlar ve tema seçici entegrasyonu
`autoUpdateExtensions` (12 sn sonra + 6 saatte bir, ayar `extAutoUpdate`); `BUILTIN_THEMES` + `listExtThemes` tek kaynak; paletin `theme` modu (Ctrl+Shift+P → "Renk temasını seç…") ok tuşlarıyla canlı önizler, Esc geri alır.

**Ayar çizimi (P-13, 29.11.2026):** bu bileşen `useSettings()` yerine `useSettingValue(id)` / `useSettingsActions()` kullanır; yalnız kendi ayarı değişince yeniden çizilir (kaydırıcı sürüklerken). Yeni ayar okuyan kod aynı yolu izler.

## Yerel eklenti çalışma ortamı (23.12.2026, varsayılan KAPALI)
Ayrıntı: [[details/extensions-yerel-eklenti-calisma-ortami-23-12-2026-|Yerel eklenti çalışma ortamı (23.12.2026, varsayılan KAPALI)]] (taşındı 30.12.2026).

## Çalışırken kod değişimi algısı (23.12.2026)
Ayrıntı: [[details/extensions-calisirken-kod-degisimi-algisi-23-12-202|Çalışırken kod değişimi algısı (23.12.2026)]] (taşındı 30.12.2026).

## Dosya izleme, sağlık ölçümü ve işlem yalıtımı (23.12.2026, ikinci tur)
Ayrıntı: [[details/extensions-dosya-izleme-saglik-olcumu-ve-islem-yali|Dosya izleme, sağlık ölçümü ve işlem yalıtımı (23.12.2026, ikinci tur)]] (taşındı 30.12.2026).

## Eklenti imzası (24.12.2026)
Ed25519 + `SIGNATURE.json` doğrulama (`ext-signature.cjs`), yerel TOFU, yerel değişiklik tespiti, imzasız "geliştirici modu" rozeti, `npm run nova-ext`. Mağaza ertelendi; imza zararsızlık garantisi değil. Ayrıntı: [[eklenti-imza-uygulama]], karar: [[eklenti-imza-magaza-tasarimi]].

## İkinci tur (24.12.2026)
Bellek eşiği ayarları, eklenti bazında "yavaş" yok-say, palet "Eklenti şablonu oluştur", `workspace.search` izni: ayrıntı `docs/brain/details/eklenti-api-tasarimi.md` §11.

## Eklenti şablon türleri (24.12.2026)
Ayrıntı: [[details/extensions-eklenti-sablon-turleri-24-12-2026|Eklenti şablon türleri (24.12.2026)]] (taşındı 30.12.2026).

## Güven özeti (EK1, 01.01.2027)
Yüklü eklenti kartında tek satır: kaynak (Open VSX), yayıncı (ad alanı), yükleme tarihi (GG.AA.YYYY) ve "yalnız tema, kod çalıştırmaz" (kısmen desteklenenlerde "yalnız tema kısmı etkin"). `trustSummary` yalnız yerel kayıttan kurulur, ağa gitmez, yeni veri toplamaz. Eklenti sandbox'ındaki imza/izin ayrıntısı onay kutusunda kalır.

## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]]
- **Ayrıntı notları:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]]
- **Denetleyen testler:** `ext-agent-tools.test.cjs`, `ext-health-summary.test.cjs`, `ext-search-modes.test.cjs`, `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `ext-signature.test.cjs`, `ext-api-tuning.test.cjs`
- **İzlediği kod:** `electron/ai/ext-agent-tools.cjs`, `src/services/extensionsService.ts`, `electron/workspace/ext.cjs`, `src/components/ExtensionsPanel.tsx`, `src/services/extSandboxPolicy.ts`, `src/services/extSandboxHost.ts`, `src/services/extSandboxRuntime.ts`, `src/services/extSandboxStore.ts`, `src/services/useExtSandbox.ts`, `src/components/ExtSandboxUi.tsx`, `src/i18n/uiTextExtSandbox.ts`, `electron/workspace/ext-sandbox.cjs`, `electron/workspace/ext-signature.cjs`, `src/services/extSignature.ts`, `src/i18n/uiTextExtSig.ts`, `scripts/nova-ext.mjs`, `src/i18n/uiTextExtApi.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[security-kvkk]] (kod ×4, test ×2) · [[i18n]] (kod ×3) · [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×1)
- **İlgili kararlar (tahmini):** [[DECISIONS#26.12.2026 — Eklenti ajan araçlarına şema katmanı (G61)|26.12.2026 — Eklenti ajan araçlarına şema katmanı (G61)]] · [[karar-2026-12#26.12.2026 — Eklenti ajan araçları (G61) `agent.tool` izni, her çağrıda onay, yalnız düz metin (yeni bağımlılık yok, veri cihazdan çıkmaz)|26.12.2026 — Eklenti ajan araçları (G61): `agent.tool` …]] · [[karar-2026-12#24.12.2026 — Eklenti imzası yerel doğrulama çekirdeği + yerel TOFU + `nova-ext` aracı; mağaza ertelendi, geliştirici modu kalır (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Eklenti imzası: yerel doğrulama çekirdeği …]] · [[karar-2026-12#24.12.2026 — Eklenti API ikinci tur bellek eşiği ayarı, "yavaş" yok-say, şablon (nova-ext init), workspace.search (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Eklenti API ikinci tur: bellek eşiği ayarı…]] · [[karar-2026-12#23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işlem yalıtımı; gerçek OpenSSH e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işl…]]
- **Son sürümler (tahmini):** [[v1.38.0]] · [[v1.37.0]]
- **Harita:** [[MAP]]


Eklenti ajan araçları (`agent.tool` izni, `nova.agent.registerTool`, her çağrıda onay): [[eklenti-ajan-araclari]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]]
- **Ayrıntı notları:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]]
- **Denetleyen testler:** `ext-agent-tools.test.cjs`, `ext-health-summary.test.cjs`, `ext-search-modes.test.cjs`, `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `ext-signature.test.cjs`, `ext-api-tuning.test.cjs`
- **İzlediği kod:** `electron/ai/ext-agent-tools.cjs`, `src/services/extensionsService.ts`, `electron/workspace/ext.cjs`, `src/components/ExtensionsPanel.tsx`, `src/services/extSandboxPolicy.ts`, `src/services/extSandboxHost.ts`, `src/services/extSandboxRuntime.ts`, `src/services/extSandboxStore.ts`, `src/services/useExtSandbox.ts`, `src/components/ExtSandboxUi.tsx`, `src/i18n/uiTextExtSandbox.ts`, `electron/workspace/ext-sandbox.cjs`, `electron/workspace/ext-signature.cjs`, `src/services/extSignature.ts`, `src/i18n/uiTextExtSig.ts`, `scripts/nova-ext.mjs`, `src/i18n/uiTextExtApi.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[security-kvkk]] (kod ×4, test ×2) · [[i18n]] (kod ×3) · [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×1)
- **Son devir notları:** [[20270101-101027-ek1-guven-ozeti-5fff|01.01.2027 · ek1-guven-ozeti]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#26.12.2026 — ai Eklenti ajan araçlarına şema katmanı (G61)|26.12.2026 — [ai  Eklenti ajan araçlarına şema katmanı …]] · [[karar-2026-12#26.12.2026 — ai Eklenti ajan araçları (G61) `agent.tool` izni, her çağrıda onay, yalnız düz metin (yeni bağımlılık yok, veri cihazdan çıkmaz)|26.12.2026 — [ai  Eklenti ajan araçları (G61): `agent.t…]] · [[karar-2026-12#24.12.2026 — eklenti Eklenti imzası yerel doğrulama çekirdeği + yerel TOFU + `nova-ext` aracı; mağaza ertelendi, geliştirici modu kalır (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [eklenti  Eklenti imzası: yerel doğrulama …]] · [[karar-2026-12#24.12.2026 — performans Eklenti API ikinci tur bellek eşiği ayarı, "yavaş" yok-say, şablon (nova-ext init), workspace.search (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [performans  Eklenti API ikinci tur: belle…]] · [[karar-2026-12#23.12.2026 — test Eklenti dosya izleme, sağlık ölçümü ve işlem yalıtımı; gerçek OpenSSH e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — [test  Eklenti dosya izleme, sağlık ölçümü…]]
- **Son sürümler (tahmini):** [[v1.44.47]] · [[v1.44.14]] · [[v1.38.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## macOS izleyici gürültüsü ve CodeQL düzeltmesi (30.12.2026)
- Gece testi (macOS) `ext-sandbox-host`: macOS FSEvents, izlenen `.nova/extensions` klasörünün kendisi için çıplak `extensions` adıyla da olay veriyordu; `extsb:changed` adlarına eklenti gibi karışıyordu. `startWatch` darwin'de klasörün kendi adını atlar. macOS'ta yerelde denenemedi; kanıt bir sonraki gece koşusu (Windows/macOS testleri).
- `memory-soak-desktop.cjs`: koda yol gömen seçici kalıbı (CodeQL `js/bad-code-sanitization`) kaldırıldı; hiçbir değer koda gömülmez.
