---
type: ayrinti
parent: security-kvkk
purpose: Kod çalıştıran yerel eklenti, MCP, çökme günlüğü ve dış bağlantı doğrulaması ayrıntıları
status: güncel
---
# Güvenlik: eklenti, MCP ve dış bağlantı tur ayrıntıları

> Üst aksiyon: [[actions/security-kvkk|security-kvkk]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## MCP (04.12.2026)
Proje klasöründeki MCP sunucusu kullanıcı güvenmeden çalıştırılmaz (tanım değişirse güven düşer); alt süreç ortamı süzülür; araç çağrıları onaya bağlıdır; günlük/rapor gizli değerlerden temizlenir. Araç verisi kullanıcının tanımladığı sunucuya gider. Ayrıntı: [[mcp]].

**MCP genişlemesi (04.12.2026):** OAuth token'ları yalnız şifreli depoda (safeStorage), uç noktalarda SSRF denetimi; NovaCode MCP sunucusu kapalı gelir, yalnız 127.0.0.1 + token + Host/Origin denetimi, yalnız okuma. Ayrıntı: [[mcp]].

**MCP sampling, yazma araçları, ağ koruması (04.12.2026):** ikisi de varsayılan kapalı, açıkken her istek kullanıcı onaylı; model yalnız yerel; OAuth ve MCP HTTP trafiği DNS çözümü + adres sabitleme + özel ağ yasağından geçer. Ayrıntı: [[mcp]].

**MCP elicitation ve `${input:…}` (04.12.2026):** elicitation varsayılan kapalı, her istek formla sorulur, hassas alan reddedilir; yanıt yalnız ilgili sunucuya gider (kişisel veri yazmamaları için pencerede uyarı var). `${input:…}` değerleri yalnız bellekte, günlükten temizlenir. Ayrıntı: [[mcp]].

## Yerel çökme günlüğü (06.12.2026)
Veri: hata türü, zaman, sürüm, işletim sistemi, kısaltılmış ileti ve yığın. Amaç: çökme tanılama. Hukuki sebep: meşru menfaat (hizmetin güvenliği ve sürekliliği), veri cihazdan çıkmadığı için aktarım yok. Saklama: 30 kayıt / 30 gün / 100 KB, kullanıcı Ayarlar → Hakkında'dan siler. Yurt dışı aktarım yok. Temizleme kuralları (yol, e-posta, URL sorgusu, belirteç) `electron/app/crashlog.cjs` içinde test edilir; yeni alan eklenirse önce [[qa-automation]] ve PRIVACY.md güncellenir.

## Dış bağlantı ve IPC doğrulaması (14.12.2026)
- **`shell.openExternal`:** adres tek yerde (`electron/security/external-url.cjs` → `safeHttpsUrl`) ayrıştırılır: yalnız `https`, kimlik bilgisi yok, kontrol karakteri/ters bölü yok, `hosts` verilirse ana makine birebir listede (alt alan adı ya da benzer ad geçmez). Tarayıcıya ham metin değil NORMALLEŞMİŞ adres verilir. Beş çağrı yeri (ana süreç, güncelleme, GitHub, MCP belirteç sayfası) bunu kullanır; `electron-hardening.test.cjs` her `openExternal` öncesinde `safeHttpsUrl(` arar. GitHub `github:openExternal` önceden ham `startsWith` ile denetliyordu.
- **IPC gönderen:** `ipc-guard.cjs` `ipcMain.handle/on/once`'ı sarar, her kanalda ana çerçeve + uygulama adresi doğrulanır (tek yerde, ilk kayıttan önce). `audit-scan` bu yüzden işleyici başına `SEC-IPC-NOEVT` bildirmez; guard kurulu değilse bildirir.

## Kod çalıştıran yerel eklenti (23.12.2026, uygulandı, varsayılan KAPALI)
Eklenti kodu düşman sayılır. Ayar `extSandbox` varsayılan **kapalı**; kapalıyken manifest bile okunmaz, çerçeve kurulmaz, `nova-ext:` işleyicisi kayıtlı olmaz. Kurallar: varsayılan izin yok (yalnız `workspace.read`), ağ/yazma/terminal izni tanımlı değil; güvenilmeyen klasörde ve uzak (SSH) alanda çalışmaz (ana süreç reddeder); onay eklenti başına, kod özetine (SHA-256) bağlı, yalnız kullanıcı penceresinden, yönetici/otomatik onay yok; kod değişince yeniden onay.
- **Yalıtım:** `nova-ext:` protokolü (ana süreç) yalnız iki sabit dosya sunar, başlıkla CSP: `default-src 'none'; script-src nova-ext:; worker-src blob:; connect-src 'none'; img/style/font/media/frame/object 'none'; form-action 'none'; sandbox allow-scripts`. Çerçeve `sandbox="allow-scripts"` (allow-same-origin YOK, opak köken), eklenti kodu çerçevenin Worker'ında çalışır; Worker önyüklemesi izin listesi dışı globalleri siler (ikinci katman). Ebeveyn ↔ çerçeve yalnız JSON dizesi; her ileti `extSandboxPolicy.ts`'ten geçer.
- **CSP:** uygulamanın CSP'sinde TEK değişiklik `frame-src`'e `nova-ext:` (kurucu onayı 23.12.2026); `script-src 'self'`, `connect-src`, `default-src` aynı. Geliştirme için `NOVA_DEV_PORT` yalnız paketlenmemiş sürümde geçerlidir (izinli kaynak paketli uygulamada genişlemez).
- **Yeni IPC (6):** `extsb:enable | scan | approve | revoke | load | canRead`. Hepsi ipc-guard altında (yalnız ana çerçeve); her biri ayar açık + klasör güvenilir + yerel kapısından geçer; yol girdisi yalnız `extsb:canRead`te (`isValidPath` + `insideWorkspace` + `SECRET_FILE`), eklenti adı `NAME_RE` ile, özet 64 hex ile doğrulanır. `ipc:girdi` işaretleri: `typeof`/`test(` denetimleri gövdede.
- **KVKK:** veri = klasör yolu + eklenti adı/sürümü + kod özeti (yerel `ext-consent.json`, 0600, kullanıcı geri alana dek; kod içeriği saklanmaz); amaç = onayın hatırlanması; hukuki sebep = kullanıcının açık onayı (yönetici adına verilemez, yalnız geri alınır); yurt dışı aktarım YOK. Etkin dosya metni eklentiye yalnız `workspace.read` izniyle ve yalnız bellekte gider; çerçeve ağa çıkamadığı için (`connect-src 'none'`, gerçek Electron'da dinleyiciyle doğrulandı) cihazdan çıkmaz; AI/analitik/eklenti yazarının sunucusu yok; NovaCode eklenti kullanımını sayaçlara yazmaz. Eklenti ağ izni eklenirse ayrı karar + KVKK değerlendirmesi şart.
- **Bilinen sınır:** yalıtım yalnız gerçek Electron'da kanıtlanır (`E2E_ONLY=extsandbox`); bellek bombası ve sonsuz döngü ayrı işlemde (OOPIF) çalışır ve 2-3 sn zaman aşımıyla sonlanır, ancak kısa süre CPU/bellek tüketebilir. Eklenti kaynağı imzasızdır, onay penceresi bunu söyler.
Ayrıntı: [[eklenti-api-tasarimi]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[coklu-klasor]] · [[electron-guvenlik-denetimi]] · [[github-app-oauth-degerlendirme]] · [[kvkk-veri-envanteri-taslak]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-ipc-kanallari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
