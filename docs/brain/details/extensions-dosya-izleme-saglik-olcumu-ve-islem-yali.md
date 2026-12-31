---
type: ayrinti
parent: extensions
purpose: Dosya izleme, sağlık ölçümü ve işlem yalıtımı (23.12.2026, ikinci tur) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Dosya izleme, sağlık ölçümü ve işlem yalıtımı (23.12.2026, ikinci tur)

> Üst aksiyon: [[actions/extensions|extensions]].

**1) Dar dosya izleme.** Ayar açık, klasör yerel + güvenilir ve **en az bir eklenti çalışırken** renderer `extsb:watch(true)` ister; ana süreç yalnız doğrulanmış kökün `.nova/extensions` ağacını (sembolik bağ/junction değilse, gerçek yol eşitliği) `fs.watch(recursive)` ile izler (`ext-sandbox.cjs`). Olaylar 150 ms birleştirilir; pencereye yalnız **eklenti klasör adı** (`NAME_RE`) ya da `*` gider (`extsb:changed {names}`): yol, dosya adı, içerik gitmez. Renderer (`extSandboxRuntime.ts` `onWatchEvent`) etkilenen çalışan eklentiyi **hemen** durdurur, paletten komutunu düşürür, klasörü yeniden tarar; özeti değişen eklenti onaysız kalır (yeniden onay + `oiExtChanged` bildirimi), aynı bayt yazıldıysa onaylı eklenti yeniden başlar. Kapı her olayda yeniden denetlenir (ayar/güven/uzak değişirse izleme kapanır); ayar kapanınca, klasör değişince ve eklenti kalmayınca izleyici kapanır. Odak tabanlı yakalama (`focus`) **kalır** (izleyici kurulamazsa ya da kaçırılırsa ikinci ağ). Gerçek Electron: yazmadan durmaya ~0,3-0,7 sn (odak olayı yok).
**2) Sağlık ölçümü (nabız) ve işlem yalıtımı.** `extSandboxPolicy.ts` (`assessHealth`, `hbTick`, `hbPong`, `hbSample`; saf, sahte saatle testli): saniyede bir `ping` → Worker `pong` (yalnız numara). Gecikme = Worker olay döngüsünün tıkalı olup olmadığı (CPU'yu boğma göstergesi, **komut dışı** sonsuz döngüyü de yakalar). Eşikler (`EXT_LIMITS`): gecikme ≥ 750 ms **iki ardışık ölçümde** → "bu eklenti yavaş" bildirimi (yanlış alarm koruması: uygulamanın kendi yükü tek ölçümde alarm vermez); 6 sn pong yok → `unresponsive` ile sonlandırma; uyku/askı sonrası (3 sn+ boşluk) sayaçlar sıfırlanır. **Bellek/CPU** ana süreçten `extsb:metrics` ile ölçülür: her eklenti **kendi konağında** (`nova-ext://frame-<ad>/frame.html`; protokol yalnız `frame` ve `frame-<ad>` konaklarını, aynı iki dosya + aynı CSP ile sunar) yüklendiği için Chromium onu ayrı işleme koyar (işlem yalıtımı bonusu: eklentiler birbirinin işlemini paylaşmaz); ana süreç `webContents.mainFrame.framesInSubtree` içinde `nova-ext-<ad>` adlı çerçevenin `osProcessId`'sini `app.getAppMetrics()` ile eşler (çalışma kümesi + CPU %). İşlem arayüzle ya da başka çerçeveyle paylaşılıyorsa ölçüm eklentiye atfedilemez → o eklenti listede olmaz, arayüz **"bellek ölçülemiyor"** der (değer uydurulmaz). Bellek ≥ 256 MB (işlem; boş çerçeve ~100 MB) → "çok bellek kullanıyor" uyarısı; ≥ 768 MB → `memory` ile sonlandırma. Paletteki **"Eklenti durumunu göster"** komutu (eklenti çalışırken) her eklenti için yanıt süresi, CPU % ve bellek MB gösterir.
**NET SINIR (belgelenen, uydurulmayan):** Chromium Worker/iframe için **sert bellek sınırı** vermez (web'de `resourceLimits` yok; Worker içinden `performance.memory` da yok: gerçek Electron'da denendi). Aşım **ölçümle ve SONRADAN** (örnekleme aralığı ≈ 1 sn) yakalanır: bir saniyeden hızlı büyüyen bellek, ölçüm gelmeden işlemin kendi OOM'una çarpabilir; o durumda yalnız o eklentinin işlemi çöker (ana arayüz ayrı işlemde, etkilenmez) ve çerçeve `crash` ile düşer. Senkron döngü içindeki bellek bombası yine 2 sn komut zaman aşımına bağlıdır. Eşikler deneysel ve ölçüme göre ayarlanabilir; garanti değildir.
- **Maliyet:** her eklenti kendi işlemi demektir (en çok 5): ~100 MB boş işlem. KVKK: ölçüm yalnız cihazda, yalnız eklenti adı + sayı; kaydedilmez, ağa gitmez.
- **Test:** birim `ext-sandbox.test.cjs` (nabız durum makinesi), `ext-sandbox-host.test.cjs` (Worker ping/pong, gerçek `fs.watch` ile izleme kapıları/debounce/ad süzgeci, `extsb:metrics` işlem eşlemesi, `frame-<ad>` konağı); gerçek Electron `E2E_ONLY=exthealth node scripts/e2e-live.cjs` (izleme, durum komutu, komut dışı döngü: yavaş uyarısı ~4 sn + sonlandırma ~7 sn, yavaş bellek sızıntısı: uyarı ~3,5 sn + sonlandırma ~10 sn, arayüz donmaz).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
