---
action: extensions
purpose: Eklenti mağazası (Open VSX): arama, yükleme, güncelleme, kaldırma; tema katkısı
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, STATE]
watches: [src/services/extensionsService.ts, electron/workspace/ext.cjs, src/components/ExtensionsPanel.tsx, src/services/extSandboxPolicy.ts, src/services/extSandboxHost.ts, src/services/extSandboxRuntime.ts, src/services/extSandboxStore.ts, src/services/useExtSandbox.ts, src/components/ExtSandboxUi.tsx, src/i18n/uiTextExtSandbox.ts, electron/workspace/ext-sandbox.cjs, electron/workspace/ext-signature.cjs, src/services/extSignature.ts, src/i18n/uiTextExtSig.ts, scripts/nova-ext.mjs]
enforcedBy: [scripts/tests/extensions.test.cjs, scripts/tests/ext-sandbox.test.cjs, scripts/tests/ext-sandbox-host.test.cjs, scripts/tests/ext-signature.test.cjs]

watches: [src/services/extensionsService.ts, electron/workspace/ext.cjs, src/components/ExtensionsPanel.tsx, src/services/extSandboxPolicy.ts, src/services/extSandboxHost.ts, src/services/extSandboxRuntime.ts, src/services/extSandboxStore.ts, src/services/useExtSandbox.ts, src/components/ExtSandboxUi.tsx, src/i18n/uiTextExtSandbox.ts, src/i18n/uiTextExtApi.ts, electron/workspace/ext-sandbox.cjs]
enforcedBy: [scripts/tests/extensions.test.cjs, scripts/tests/ext-sandbox.test.cjs, scripts/tests/ext-sandbox-host.test.cjs, scripts/tests/ext-api-tuning.test.cjs]
triggers: ["eklenti", "extension", "marketplace", "mağaza", "vsix", "open vsx", "tema yükle"]
type: aksiyon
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
Ayar `extSandbox` (Ayarlar → Eklentiler, varsayılan **kapalı**) açıkken çalışma klasöründeki `.nova/extensions/<ad>/` (`extension.json` + `main.js`) eklentileri yalıtılmış ortamda çalışır. Ayrıntı ve tehdit modeli: [[eklenti-api-tasarimi]]; güvenlik kuralı: [[security-kvkk]].
- **Mimari:** ana süreç `electron/workspace/ext-sandbox.cjs` (özel `nova-ext:` protokolü yalnız `frame.html` + `boot.js` sunar, başlıkla sıkı CSP; yükleyici yol/symlink/junction/boyut denetimi + SHA-256 özeti; onay deposu `userData/ext-consent.json`; IPC `extsb:*`) → arayüz `src/services/extSandboxHost.ts` (her eklenti için `<iframe sandbox="allow-scripts">` + Worker, yalnız JSON-dize postMessage RPC, tüm ileti `extSandboxPolicy.ts`'ten geçer) → `extSandboxRuntime.ts` (tarama, onay, başlatma, palet komutları; ayar kapalıyken yüklenmez) → `ExtSandboxUi.tsx` (onay penceresi + ileti bildirimi).
- **API yüzeyi:** `nova.commands.register(id, işleyici)` (yerel), `nova.window.showMessage(text)`, `nova.workspace.readActiveFileText()` (yalnız `workspace.read` izniyle). Başka yok: ağ, yazma, terminal, süreç, başka eklenti.
- **Kapılar:** güvenilmeyen klasör, uzak (SSH) çalışma alanı ve kapalı ayar ana süreçte reddedilir (renderer iddiasına güvenilmez). Onay: eklenti adı + sürüm + izinler + kod özeti gösterilir, açık tık şart, onay klasör+eklenti+özete bağlı saklanır; kod değişirse yeniden sorulur; yönetici/otomatik onay yok.
- **Sınırlar:** en çok 5 etkin eklenti, etkinleştirme 3 sn, komut 2 sn, ileti 64 KB, 100 ileti/sn, 8 bekleyen çağrı; ihlalde çerçeve kaldırılır ve eklenti oturum boyunca (aynı özetle) yeniden başlamaz.
- **Palet:** onaylı eklenti komutları `Başlık · ad`; onay bekleyenler `Eklentiyi etkinleştir: ad`; onaylı varsa `Bu klasördeki eklenti onaylarını kaldır`.
- **Test:** birim `ext-sandbox.test.cjs` (politika), `ext-sandbox-host.test.cjs` (protokol, yükleyici, onay, kapılar, Worker temizliği); gerçek Electron'da `E2E_ONLY=extsandbox node scripts/e2e-live.cjs` (ağ sızıntısı dinleyicisi, ham CSP sınaması + CSP'siz kontrol, sonsuz döngü/bellek, izin, güven). Open VSX VSIX'lerine dokunulmaz (yalnız tema).
- **Elle yazma yasak değil ama dikkat:** eklenti ekleyen kod `frame-src` dışında CSP'yi genişletmez (`script-src`/`connect-src` aynı).

## Çalışırken kod değişimi algısı (23.12.2026)
`extSandboxRuntime.ts`: ayar açıkken pencere `focus` olayında (en çok 1,5 sn'de bir) `extsb:scan` yeniden çalışır ve klasör imzası (`dir:digest`) son taramayla karşılaştırılır. Çalışan bir eklentinin özeti değiştiyse eklenti durdurulur (`syncExtSandbox` her şeyi durdurup yeniden tarar), değişen eklenti onaysız kalır ("Etkinleştir" komutu döner = yeniden onay) ve kullanıcıya bildirim gider (`oiExtChanged`, `uiTextOpenItems.ts`). Değişmeyen eklentilerin onayı korunur ve yeniden başlar; değişim yoksa iş ve bildirim yok. Ana süreç zaten her yüklemede özeti doğrular (`extsb:load`), bu yalnız çalışan eklentiyi de kapsar. Ayar kapanınca dinleyici kaldırılır. Gerçek Electron: `E2E_ONLY=extsandbox` adım 11b. **Sınır (güncellendi, aşağıdaki "Dosya izleme" bölümü):** odak tabanlı yakalama ikinci ağ olarak kalır; çalışırken dosya izleme eklendi. Sert bellek sınırı mümkün değil (ölçüme dayalı sonlandırma var); imza altyapısı hâlâ yok.

## Dosya izleme, sağlık ölçümü ve işlem yalıtımı (23.12.2026, ikinci tur)
**1) Dar dosya izleme.** Ayar açık, klasör yerel + güvenilir ve **en az bir eklenti çalışırken** renderer `extsb:watch(true)` ister; ana süreç yalnız doğrulanmış kökün `.nova/extensions` ağacını (sembolik bağ/junction değilse, gerçek yol eşitliği) `fs.watch(recursive)` ile izler (`ext-sandbox.cjs`). Olaylar 150 ms birleştirilir; pencereye yalnız **eklenti klasör adı** (`NAME_RE`) ya da `*` gider (`extsb:changed {names}`): yol, dosya adı, içerik gitmez. Renderer (`extSandboxRuntime.ts` `onWatchEvent`) etkilenen çalışan eklentiyi **hemen** durdurur, paletten komutunu düşürür, klasörü yeniden tarar; özeti değişen eklenti onaysız kalır (yeniden onay + `oiExtChanged` bildirimi), aynı bayt yazıldıysa onaylı eklenti yeniden başlar. Kapı her olayda yeniden denetlenir (ayar/güven/uzak değişirse izleme kapanır); ayar kapanınca, klasör değişince ve eklenti kalmayınca izleyici kapanır. Odak tabanlı yakalama (`focus`) **kalır** (izleyici kurulamazsa ya da kaçırılırsa ikinci ağ). Gerçek Electron: yazmadan durmaya ~0,3-0,7 sn (odak olayı yok).
**2) Sağlık ölçümü (nabız) ve işlem yalıtımı.** `extSandboxPolicy.ts` (`assessHealth`, `hbTick`, `hbPong`, `hbSample`; saf, sahte saatle testli): saniyede bir `ping` → Worker `pong` (yalnız numara). Gecikme = Worker olay döngüsünün tıkalı olup olmadığı (CPU'yu boğma göstergesi, **komut dışı** sonsuz döngüyü de yakalar). Eşikler (`EXT_LIMITS`): gecikme ≥ 750 ms **iki ardışık ölçümde** → "bu eklenti yavaş" bildirimi (yanlış alarm koruması: uygulamanın kendi yükü tek ölçümde alarm vermez); 6 sn pong yok → `unresponsive` ile sonlandırma; uyku/askı sonrası (3 sn+ boşluk) sayaçlar sıfırlanır. **Bellek/CPU** ana süreçten `extsb:metrics` ile ölçülür: her eklenti **kendi konağında** (`nova-ext://frame-<ad>/frame.html`; protokol yalnız `frame` ve `frame-<ad>` konaklarını, aynı iki dosya + aynı CSP ile sunar) yüklendiği için Chromium onu ayrı işleme koyar (işlem yalıtımı bonusu: eklentiler birbirinin işlemini paylaşmaz); ana süreç `webContents.mainFrame.framesInSubtree` içinde `nova-ext-<ad>` adlı çerçevenin `osProcessId`'sini `app.getAppMetrics()` ile eşler (çalışma kümesi + CPU %). İşlem arayüzle ya da başka çerçeveyle paylaşılıyorsa ölçüm eklentiye atfedilemez → o eklenti listede olmaz, arayüz **"bellek ölçülemiyor"** der (değer uydurulmaz). Bellek ≥ 256 MB (işlem; boş çerçeve ~100 MB) → "çok bellek kullanıyor" uyarısı; ≥ 768 MB → `memory` ile sonlandırma. Paletteki **"Eklenti durumunu göster"** komutu (eklenti çalışırken) her eklenti için yanıt süresi, CPU % ve bellek MB gösterir.
**NET SINIR (belgelenen, uydurulmayan):** Chromium Worker/iframe için **sert bellek sınırı** vermez (web'de `resourceLimits` yok; Worker içinden `performance.memory` da yok: gerçek Electron'da denendi). Aşım **ölçümle ve SONRADAN** (örnekleme aralığı ≈ 1 sn) yakalanır: bir saniyeden hızlı büyüyen bellek, ölçüm gelmeden işlemin kendi OOM'una çarpabilir; o durumda yalnız o eklentinin işlemi çöker (ana arayüz ayrı işlemde, etkilenmez) ve çerçeve `crash` ile düşer. Senkron döngü içindeki bellek bombası yine 2 sn komut zaman aşımına bağlıdır. Eşikler deneysel ve ölçüme göre ayarlanabilir; garanti değildir.
- **Maliyet:** her eklenti kendi işlemi demektir (en çok 5): ~100 MB boş işlem. KVKK: ölçüm yalnız cihazda, yalnız eklenti adı + sayı; kaydedilmez, ağa gitmez.
- **Test:** birim `ext-sandbox.test.cjs` (nabız durum makinesi), `ext-sandbox-host.test.cjs` (Worker ping/pong, gerçek `fs.watch` ile izleme kapıları/debounce/ad süzgeci, `extsb:metrics` işlem eşlemesi, `frame-<ad>` konağı); gerçek Electron `E2E_ONLY=exthealth node scripts/e2e-live.cjs` (izleme, durum komutu, komut dışı döngü: yavaş uyarısı ~4 sn + sonlandırma ~7 sn, yavaş bellek sızıntısı: uyarı ~3,5 sn + sonlandırma ~10 sn, arayüz donmaz).

## Eklenti imzası (24.12.2026)
Ed25519 + `SIGNATURE.json` doğrulama (`ext-signature.cjs`), yerel TOFU, yerel değişiklik tespiti, imzasız "geliştirici modu" rozeti, `npm run nova-ext`. Mağaza ertelendi; imza zararsızlık garantisi değil. Ayrıntı: [[eklenti-imza-uygulama]], karar: [[eklenti-imza-magaza-tasarimi]].

## İkinci tur (24.12.2026)
Bellek eşiği ayarları, eklenti bazında "yavaş" yok-say, palet "Eklenti şablonu oluştur", `workspace.search` izni: ayrıntı `docs/brain/details/eklenti-api-tasarimi.md` §11.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]]
- **Ayrıntı notları:** [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]]
- **Denetleyen testler:** `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`
- **İzlediği kod:** `src/services/extensionsService.ts`, `electron/workspace/ext.cjs`, `src/components/ExtensionsPanel.tsx`, `src/services/extSandboxPolicy.ts`, `src/services/extSandboxHost.ts`, `src/services/extSandboxRuntime.ts`, `src/services/extSandboxStore.ts`, `src/services/useExtSandbox.ts`, `src/components/ExtSandboxUi.tsx`, `src/i18n/uiTextExtSandbox.ts`, `electron/workspace/ext-sandbox.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[security-kvkk]] (kod ×4, test ×2) · [[i18n]] (kod ×1)
- **Açık işler:** [[20261223-191231-eklenti-izleme-saglik-ssh-e2e-1651|23.12.2026 · eklenti-izleme-saglik-ssh-e2e]]: SSH anahtar-dosyası girişi ve SSH arama kutuları gerçek Electron arayüzünde sürülmedi (ya… · [[20261223-163127-eklenti-calisma-ortami-fac3|23.12.2026 · eklenti-calisma-ortami]]: sert bellek sınırı yok (yalnız zaman aşımı + ayrı işlem); Open VSX VSIX'leri bu yola bağl…
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işlem yalıtımı; gerçek OpenSSH e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işl…]] · [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Yerel eklenti çalışma ortamı uygulandı `nova-ext ` protokolü + sandbox iframe + Worker, ayar varsayılan KAPALI|23.12.2026 — Yerel eklenti çalışma ortamı uygulandı: `n…]] · [[DECISIONS#23.12.2026 — Kod çalıştıran eklenti API'si yalnız tasarım ve saf politika katmanı; çalıştırma ortamı ertelendi|23.12.2026 — Kod çalıştıran eklenti API'si: yalnız tasa…]] · [[karar-2026-12#12.12.2026 — Sohbette `/` araçları sunucuya göre, `@` eklentileri listeler; MCP kenar çubuğu ayrıntılı|12.12.2026 — Sohbette `/` araçları sunucuya göre, `@` e…]]

- **Ayrıntı notları:** [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]]
- **Denetleyen testler:** `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `ext-signature.test.cjs`
- **İzlediği kod:** `src/services/extensionsService.ts`, `electron/workspace/ext.cjs`, `src/components/ExtensionsPanel.tsx`, `src/services/extSandboxPolicy.ts`, `src/services/extSandboxHost.ts`, `src/services/extSandboxRuntime.ts`, `src/services/extSandboxStore.ts`, `src/services/useExtSandbox.ts`, `src/components/ExtSandboxUi.tsx`, `src/i18n/uiTextExtSandbox.ts`, `electron/workspace/ext-sandbox.cjs`, `electron/workspace/ext-signature.cjs`, `src/services/extSignature.ts`, `src/i18n/uiTextExtSig.ts`, `scripts/nova-ext.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[security-kvkk]] (kod ×4, test ×2) · [[i18n]] (kod ×2)
- **Açık işler:** [[20261224-083755-eklenti-imza-8d50|24.12.2026 · eklenti-imza]]: onay penceresi, palet komutları ve çalışırken değişim bildirimi gerçek Electron'da denenm… · [[20261223-191231-eklenti-izleme-saglik-ssh-e2e-1651|23.12.2026 · eklenti-izleme-saglik-ssh-e2e]]: SSH anahtar-dosyası girişi ve SSH arama kutuları gerçek Electron arayüzünde sürülmedi (ya… · [[20261223-163127-eklenti-calisma-ortami-fac3|23.12.2026 · eklenti-calisma-ortami]]: sert bellek sınırı yok (yalnız zaman aşımı + ayrı işlem); Open VSX VSIX'leri bu yola bağl…
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Eklenti imzası yerel doğrulama çekirdeği + yerel TOFU + `nova-ext` aracı; mağaza ertelendi, geliştirici modu kalır (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Eklenti imzası: yerel doğrulama çekirdeği …]] · [[DECISIONS#23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işlem yalıtımı; gerçek OpenSSH e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işl…]] · [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Yerel eklenti çalışma ortamı uygulandı `nova-ext ` protokolü + sandbox iframe + Worker, ayar varsayılan KAPALI|23.12.2026 — Yerel eklenti çalışma ortamı uygulandı: `n…]] · [[DECISIONS#23.12.2026 — Kod çalıştıran eklenti API'si yalnız tasarım ve saf politika katmanı; çalıştırma ortamı ertelendi|23.12.2026 — Kod çalıştıran eklenti API'si: yalnız tasa…]]

- **Denetleyen testler:** `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `ext-api-tuning.test.cjs`
- **İzlediği kod:** `src/services/extensionsService.ts`, `electron/workspace/ext.cjs`, `src/components/ExtensionsPanel.tsx`, `src/services/extSandboxPolicy.ts`, `src/services/extSandboxHost.ts`, `src/services/extSandboxRuntime.ts`, `src/services/extSandboxStore.ts`, `src/services/useExtSandbox.ts`, `src/components/ExtSandboxUi.tsx`, `src/i18n/uiTextExtSandbox.ts`, `src/i18n/uiTextExtApi.ts`, `electron/workspace/ext-sandbox.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[security-kvkk]] (kod ×4, test ×2) · [[i18n]] (kod ×2)
- **Açık işler:** [[20261224-085442-eklenti-api-ikinci-tur-b14f|24.12.2026 · eklenti-api-ikinci-tur]]: workspace.search sonuçları yalnız düz metin (regex/dosya adı araması yok); eşik ayarı ser… · [[20261223-191231-eklenti-izleme-saglik-ssh-e2e-1651|23.12.2026 · eklenti-izleme-saglik-ssh-e2e]]: SSH anahtar-dosyası girişi ve SSH arama kutuları gerçek Electron arayüzünde sürülmedi (ya… · [[20261223-163127-eklenti-calisma-ortami-fac3|23.12.2026 · eklenti-calisma-ortami]]: sert bellek sınırı yok (yalnız zaman aşımı + ayrı işlem); Open VSX VSIX'leri bu yola bağl…
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Eklenti API ikinci tur bellek eşiği ayarı, "yavaş" yok-say, şablon (nova-ext init), workspace.search (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Eklenti API ikinci tur: bellek eşiği ayarı…]] · [[DECISIONS#23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işlem yalıtımı; gerçek OpenSSH e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Eklenti dosya izleme, sağlık ölçümü ve işl…]] · [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Yerel eklenti çalışma ortamı uygulandı `nova-ext ` protokolü + sandbox iframe + Worker, ayar varsayılan KAPALI|23.12.2026 — Yerel eklenti çalışma ortamı uygulandı: `n…]] · [[DECISIONS#23.12.2026 — Kod çalıştıran eklenti API'si yalnız tasarım ve saf politika katmanı; çalıştırma ortamı ertelendi|23.12.2026 — Kod çalıştıran eklenti API'si: yalnız tasa…]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
