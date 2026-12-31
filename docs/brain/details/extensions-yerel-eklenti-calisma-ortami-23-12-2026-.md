---
type: ayrinti
parent: extensions
purpose: Yerel eklenti çalışma ortamı (23.12.2026, varsayılan KAPALI) (ana nottan taşındı, 30.12.2026)
---
# Yerel eklenti çalışma ortamı (23.12.2026, varsayılan KAPALI)

> Üst aksiyon: [[actions/extensions|extensions]].

Ayar `extSandbox` (Ayarlar → Eklentiler, varsayılan **kapalı**) açıkken çalışma klasöründeki `.nova/extensions/<ad>/` (`extension.json` + `main.js`) eklentileri yalıtılmış ortamda çalışır. Ayrıntı ve tehdit modeli: [[eklenti-api-tasarimi]]; güvenlik kuralı: [[security-kvkk]].
- **Mimari:** ana süreç `electron/workspace/ext-sandbox.cjs` (özel `nova-ext:` protokolü yalnız `frame.html` + `boot.js` sunar, başlıkla sıkı CSP; yükleyici yol/symlink/junction/boyut denetimi + SHA-256 özeti; onay deposu `userData/ext-consent.json`; IPC `extsb:*`) → arayüz `src/services/extSandboxHost.ts` (her eklenti için `<iframe sandbox="allow-scripts">` + Worker, yalnız JSON-dize postMessage RPC, tüm ileti `extSandboxPolicy.ts`'ten geçer) → `extSandboxRuntime.ts` (tarama, onay, başlatma, palet komutları; ayar kapalıyken yüklenmez) → `ExtSandboxUi.tsx` (onay penceresi + ileti bildirimi).
- **API yüzeyi:** `nova.commands.register(id, işleyici)` (yerel), `nova.window.showMessage(text)`, `nova.workspace.readActiveFileText()` (yalnız `workspace.read` izniyle). Başka yok: ağ, yazma, terminal, süreç, başka eklenti.
- **Kapılar:** güvenilmeyen klasör, uzak (SSH) çalışma alanı ve kapalı ayar ana süreçte reddedilir (renderer iddiasına güvenilmez). Onay: eklenti adı + sürüm + izinler + kod özeti gösterilir, açık tık şart, onay klasör+eklenti+özete bağlı saklanır; kod değişirse yeniden sorulur; yönetici/otomatik onay yok.
- **Sınırlar:** en çok 5 etkin eklenti, etkinleştirme 3 sn, komut 2 sn, ileti 64 KB, 100 ileti/sn, 8 bekleyen çağrı; ihlalde çerçeve kaldırılır ve eklenti oturum boyunca (aynı özetle) yeniden başlamaz.
- **Palet:** onaylı eklenti komutları `Başlık · ad`; onay bekleyenler `Eklentiyi etkinleştir: ad`; onaylı varsa `Bu klasördeki eklenti onaylarını kaldır`.
- **Test:** birim `ext-sandbox.test.cjs` (politika), `ext-sandbox-host.test.cjs` (protokol, yükleyici, onay, kapılar, Worker temizliği); gerçek Electron'da `E2E_ONLY=extsandbox node scripts/e2e-live.cjs` (ağ sızıntısı dinleyicisi, ham CSP sınaması + CSP'siz kontrol, sonsuz döngü/bellek, izin, güven). Open VSX VSIX'lerine dokunulmaz (yalnız tema).
- **Elle yazma yasak değil ama dikkat:** eklenti ekleyen kod `frame-src` dışında CSP'yi genişletmez (`script-src`/`connect-src` aynı).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
