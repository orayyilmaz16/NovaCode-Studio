---
type: ayrinti
parent: security-kvkk
purpose: 17.11 denetim düzeltmeleri (iki dalga), bağımlılık override'ları ve Graphify GitHub App süreci
status: güncel
---
# Güvenlik: denetim düzeltmeleri geçmişi

> Üst aksiyon: [[actions/security-kvkk|security-kvkk]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Denetim düzeltmeleri (17.11.2026)
Kaynak: [[BACKLOG]] S-xx. Pencere `sandbox:true`; `will-navigate`/`will-attach-webview` engelli, dış bağlantı yalnız https ve kimlik bilgisiz. fs işleyicileri gerçek yol (symlink/junction) çözer (`electron/security/paths.cjs`, test `paths.test.cjs`), Windows alternatif veri akışı reddedilir. `secrets:get` yalnız `collabToken` verir, AI anahtarı için `secrets:has` (boolean). Git her çağrıda `core.fsmonitor=false`, `core.pager=cat`, `protocol.ext.allow=never`, ssh için `GIT_SSH_COMMAND`. Debug/LSP alt süreçleri ortam izin listesiyle (`safeEnv`) başlar. Ajan: `.git/` yazma reddi, güvenilir klasör kaydı (`userData/ai-trust.json`), uzak sağlayıcıya ilk gönderimde açık rıza ve ana süreçte anahtar kalıbı temizleme, özel taban adresi onaylı izin listesi. KVKK: `ai-trust.json` (klasör yolları, rıza, adresler) yerel, yurt dışı aktarım yok; rıza/güveni geri alan arayüz henüz yok (açık iş). Ortak düzenleme: oda adı rastgele kimlik + göreli yol özeti, mutlak yol/dosya adı sunucuya gitmez; token `Sec-WebSocket-Protocol` ile. Kalan: CSP geniş (`unsafe-eval`, `https:`; önizleme iframe'i üst CSP'yi miras alır), klasör güven penceresi git hook'ları/LSP için yok, model SHA-256 değerleri boş, whisper ilk kullanımda sabitlenir.

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
**Çalışma klasörü güveni** (`electron/security/trust.cjs`, `ai-trust.json` deposu): güvenilmeyen klasör kısıtlı modda açılır: LSP ve hata ayıklayıcı başlamaz (`trust-required`), git yalnız okuma komutları (status/log/diff/show…), hook tetikleyen komutlar güven ister, `core.hooksPath` boş dizine, `filter.*` ve `credential.helper` boşaltılır. Pencere: "Güven" / "Kısıtlı modda aç"; durum çubuğunda "Kısıtlı mod" rozeti. Ayarlar > Güven ve rıza: güvenilen klasörler, AI sağlayıcı rızaları, izinli adresler için yalnız **geri alma** (yönetici adına rıza verilmez). **İlk açılış ve varsayılan (12.12.2026, kurucu kararı):** pencerede birincil düğme ve otomatik odak "Kısıtlı modda aç" ("Güvenli" etiketi; Enter/Esc güven vermez), "Güven" ikincil. Pencere kısıtlı modda açık/kapalı yetenekleri listeler (`TrustAccess`, Ayarlar ile ortak). Kısıtlı seçimi `localStorage` `nova.trust.restricted` (yalnız klasör yolu, en çok 200, cihazda; güven VERMEZ, yalnız ilk soruyu susturur) ile hatırlanır; güven verilince unutulur. Ayarlar → Güven ve rıza → **Açık klasör**: durum, Güven / **Kısıtlı moda al** (`trust:restrict`, onaylı). IPC: `trust:status|grant|restrict|list|revoke` (`restrict` de yalnız açık klasöre, argüman yok sayılır), olay `trust:changed`; `trust:grant` yalnız açık çalışma klasörüne. Entegre terminal kullanıcının kendi kabuğu olduğundan kısıtlanmaz. **Önizleme ayrı köken** (`nova-preview://`, `electron/workspace/preview.cjs`): uygulamanın CSP'si `script-src 'self'` (eval ve satır içi betik yok), `connect-src` yalnız `ws:/wss:` (kullanıcının sync sunucusu) ve `self/data/blob`, `frame-src nova-preview: localhost`; önizlenen sayfa kendi gevşek CSP'siyle çalışır, uygulamaya erişemez. Kalan: `style-src 'unsafe-inline'` (React/Monaco), `img-src https:` (eklenti simgeleri). Yerel model indirmeleri SHA-256 ile doğrulanır. **KVKK — yerel geçmiş** (`userData/local-history`): kullanıcının dosya içerikleri, amaç kurtarma, hukuki sebep açık ayar (varsayılan açık, kapatınca silinir), dosya başına 30 sürüm ve klasör başına 150 MB, yurt dışı aktarım yok; gizli içerikli dosyalar da düz metin saklanır, kullanıcı silebilir. Oturum dosyası (sekme yolları, taslaklar) yalnız `localStorage`, ağa gitmez.

**Gizlilik politikası:** herkese açık metin kökte `PRIVACY.md`; envanter değişince (yeni dış istek, analitik adresi) o dosya da güncellenir.

## Bağımlılık açığı override'ları (02.12.2026)
`package.json` `overrides`: `minimatch@^9/^10` → 11.0.10, `tar` → ^8.0.5. Yeni advisory çıkınca `npm audit` ve Dependabot'a bak; override'ı elle sabitliyorsan sürümü güncel tut. Detay: `DECISIONS.md` 02.12.2026.

## Geliştirme süreci: Graphify GitHub App'i (02.12.2026)
Graphify, repoya kurulu bir **GitHub App'i** (`graphify-labs[bot]`); uygulamanın (NovaCode Studio) kodunda değil, yalnız PR sürecinde çalışır. Her PR'da yapay zekâ incelemesi yorumu bırakır ve kod grafiği, statik kontrol ve birleştirme kontrolü ("Graphify Formal Verification", sonucu NEUTRAL = engellemez) çalıştırır.
- **Veri:** PR diff'i ve repo kaynak kodu. Repo public, kod zaten herkese açık; gizli dosya (`.env`, anahtar) commit edilmez, gitleaks tarar. Kullanıcı verisi, üye kaydı veya kişisel veri bu akışta yoktur. NovaCode Studio kullanıcılarının kodu/içeriği Graphify'a gitmez.
- **Amaç / hukuki sebep:** kod kalitesi ve güvenlik incelemesi; meşru menfaat (KVKK m.5/2-f). **Graphify bilgileri** (kaynak: graphify.com/privacy ve /subprocessors, ikisi de "Kasım 2026"; GitHub App'in bu şirketin ürünü olduğu varsayıldı, App sayfasından teyit edilecek):
  - **Saklama:** içerik silinene veya hesap kapanana kadar; sonra aktif sistemlerden en geç 30 gün, yedeklerden +7 gün. İşletim logları ve kullanım telemetrisi en çok 12 ay. PR içeriği için ayrı kural yazılı değil.
  - **Konum / yurt dışı aktarım:** AWS, ABD (Drive verisi için açıkça yazılı; kod için genel konum belirtilmemiş). Alt işleyiciler: OpenAI, Anthropic (yapay zekâ çıkarımı), AWS, Vercel, Cloudflare, Auth0, Stripe, Vanta, PostHog, Datadog, Sentry, Slack, Google Workspace; ülke yazılı değil. Aktarım mekanizması (SCC vb.) sayfalarda yok; yurt dışı aktarım var kabul edilir.
  - **Eğitim:** "kodunuz üzerinde model eğitmiyoruz"; OpenAI ve Anthropic API şartlarında da eğitim yok (şirket beyanı).
  - **Haklar:** silme/erişim talebi graphify.com/contact üzerinden; süre ve e-posta yazılı değil. **DPA** "talep üzerine" veriliyor.
  - **Eksikler:** KVKK'ya özel madde, hukuki sebep ve App'in izin kapsamı yazılı değil. **DPA talebi 02.12.2026'da e-postayla gönderildi** (DPA, aktarım mekanizması, kod için konum, PR saklaması, App izinleri, silme kanalı); yanıt bekleniyor, gelince bu bölüm doldurulur. Açık iş: App izinlerini GitHub → Settings → Applications'tan kontrol eder.
- **Kural:** private repoya veya gerçek kişisel veri içeren dosyaya App izni verilmez; App izinleri yalnız bu repo ve en az gerekli (PR okuma + yorum/check yazma). Gizli bir değer yanlışlıkla commit edilirse önce anahtar yenilenir. Copilot incelemesi kota dolunca atlanır (hata değil); Graphify incelemesi geçerli kalır. Bu bir inceleme yardımıdır, insan onayının yerine geçmez.
- `PRIVACY.md` değişmez: o metin uygulamanın veri akışını anlatır, geliştirme aracı değil.

İlgili: [[docs/brain/actions/audit|audit]] · [[docs/brain/actions/ci-cd|ci-cd]]

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[security-kvkk]]
- **Kardeş notlar:** [[coklu-klasor]] · [[electron-guvenlik-denetimi]] · [[github-app-oauth-degerlendirme]] · [[kvkk-veri-envanteri-taslak]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
