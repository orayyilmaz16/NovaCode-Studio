---
type: ayrinti
parent: security-kvkk
purpose: Electron güvenlik kontrol listesi maddesi maddesine koddaki gerçek duruma karşı (PROJE-YOL-HARITASI C7); boşluklar madde olarak açıldı
status: güncel
---
# Electron güvenlik denetimi (31.12.2026)

> Üst aksiyon: [[actions/security-kvkk|security-kvkk]]. Kaynak: resmî Electron güvenlik kontrol listesi, koddaki gerçek ayarlarla karşılaştırıldı (`electron-main.cjs`, `index.html`, `package.json`). Yol haritası: [[PROJE-YOL-HARITASI]] C7, C14, C15.

| Kontrol | Durum | Kanıt |
|---|---|---|
| Yalnız güvenilir içerik yükle | tamam | Üretimde `file:` ile kendi `dist/index.html`; geliştirmede yalnız `DEV_ORIGIN` (`isAppUrl`) |
| `nodeIntegration` kapalı | tamam | `webPreferences.nodeIntegration: false` |
| `contextIsolation` açık | tamam | `contextIsolation: true` |
| Sandbox | tamam | `sandbox: true`; preload yalnız `electron` kullanır |
| `webSecurity` açık | tamam | `webSecurity: true` |
| CSP | kısmen | `index.html` meta CSP var (`object-src 'none'`, `base-uri 'self'`, `form-action 'none'`); gevşek yerler: `style-src 'unsafe-inline'` (Monaco/React gerektirir), `img-src https:` (C14: yalnız open-vsx.org simgeleri gerekli), `connect-src ws: wss:` (ortak düzenleme sunucusu, adres kullanıcıdan) |
| İzin istekleri | tamam | `setPermissionRequestHandler` yalnız ana sayfa ve yalnız tam ekran/mikrofon (ses); `setPermissionCheckHandler`, `setDevicePermissionHandler` aynı politika; ajan penceresinde ayrı işleyici |
| Gezinti | tamam | `will-navigate` uygulama dışı adresi engeller, yalnız https dış bağlantıya gider; `setWindowOpenHandler` her zaman `deny` |
| `webview` | tamam | `will-attach-webview` her zaman engelli |
| Önizleme/eklenti yalıtımı | tamam | Ayrı köken `nova-preview:` ve `nova-ext:` şemaları, eklenti için başlıkla sıkı CSP |
| Fuses | kısmen | `onlyLoadAppFromAsar`, `enableEmbeddedAsarIntegrityValidation`, `enableCookieEncryption` açık, `enableNodeOptionsEnvironmentVariable` kapalı. `RunAsNode` ve `nodeCliInspect` hata ayıklayıcı için açık (S-29 bilinçli); ek sıkılaştırma C15 |
| IPC gönderen doğrulaması | tamam | IPC kapısı ve inceleme listesi testli (`ipc-guard`, `ipc-contract`, `ipc-input-report`) |
| Gizli bilgi | tamam | `safeStorage`; anahtar renderer'a verilmez (S-09) |
| Güncelleme imzası | açık | Kod imzalama yok (S-04, kurucu işi B1); `latest.yml` SHA-512 + SLSA provenans |

## Boşluklar
1. **C14** Ana pencere CSP `img-src https:` her https görsele izin verir; kodda uzak görseli yalnız eklenti mağazası simgeleri (`https://open-vsx.org/`) kullanıyor (`ext.cjs`). Konağa daraltmak saldırı yüzeyini ve olası izleme görseli riskini kapatır; önizleme (`nova-preview:`) kendi CSP'sinde ayrı kalır.
2. **C15** `grantFileProtocolExtraPrivileges` ve `nodeCliInspect` fuse'ları: `file:` yüklemesi gerektiği için ilki kapatılamaz olabilir; ölç, kapatılabilenleri kapat, kalanını gerekçeyle yaz.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[coklu-klasor]] · [[github-app-oauth-degerlendirme]] · [[kvkk-veri-envanteri-taslak]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
