---
action: security-kvkk
purpose: IPC, dosya sistemi, token ve kişisel veriye dokunan her değişikliğin güvenlik ve KVKK kapısı
reads: [CLAUDE, AGENT, PROJECT, SECURITY]
writes: [DECISIONS, CHANGELOG]
watches: [electron/security/, electron-main.cjs, electron-preload.cjs]
enforcedBy: [scripts/tests/electron-hardening.test.cjs, scripts/tests/ipc-guard.test.cjs, scripts/tests/ipc-contract.test.cjs, scripts/tests/netguard.test.cjs, scripts/tests/paths.test.cjs, scripts/tests/secrets.test.cjs, scripts/tests/trust.test.cjs, scripts/tests/trust-dialog.test.cjs, scripts/tests/preload.test.cjs, scripts/tests/electron-misc.test.cjs]
triggers: ["ipc", "güvenlik", "kvkk", "token", "kişisel veri", "3. parti"]
type: aksiyon
---
# Aksiyon: Güvenlik ve KVKK kapısı

## Teknik kurallar (gevşetilmez)
1. `contextIsolation` açık, `nodeIntegration` kapalı, `webSecurity` açık. Renderer'a Node erişimi verilmez.
2. IPC'de gelen her yol/argüman doğrulanır: `isValidPath`, depo içi yol çözümleme (`path.relative`), dal adı `BRANCH_RE`.
3. Kabuk çalıştırma yok: `execFile`/`spawn` + argüman dizisi. Terminal kabuğu kullanıcının kendi komutlarıdır; uygulama komutu kendisi üretmez.
4. Gizli bilgi (token, anahtar, sunucu IP'si) koda, commit'e, loga, çıktıya yazılmaz; yer tutucu `<API_KEY>`. Token yalnız ana süreçte, şifreli.
5. HTML basılan yerde `dompurify`; terminal çıktısı React span'i (HTML yok).
6. Gizli değerler `localStorage`'a yazılmaz; `electron/security/secrets.cjs` izin listeli anahtarlarla şifreli saklar. Ayar içe aktarma/dışa aktarma gizli değer içermez.
7. Dış ağ: yalnız `github.com`, `api.github.com` (allowlist) ve kullanıcının girdiği `wss://` adresi.

## KVKK sorusu listesi (her yeni veri akışı için yanıtla)
Veri nedir? Amaç? Hukuki sebep? Saklama süresi? Yurt dışına aktarım var mı? Kullanıcı nasıl geri alır/siler?

| Akış | Veri | Amaç / sebep | Saklama | Yurt dışı |
|---|---|---|---|---|
| GitHub girişi | Kullanıcı adı, ad, avatar, erişim token'ı | Kimlik doğrulama, canlı depo durumu / kullanıcının açık işlemi | Cihazda, token şifreli; çıkışta silinir | GitHub (ABD) |
| PR / depo yayınlama | PR başlığı-gövdesi, depo adı, commit'ler | Kullanıcının istediği işlem | GitHub'da | GitHub (ABD) |
| Ortak düzenleme | Dosya içeriği | Kullanıcının ayarladığı sunucuya senkron | Kullanıcının sunucusunda | Kullanıcının seçimi |
| Son klasörler | Klasör yolları | Kolay erişim | Yerelde (`userData`) | Yok |
| Ayarlar | Tercihler | Kişiselleştirme | Yerelde (`localStorage`); dışa aktarım kullanıcının dosyası | Yok |
| AI kişiselleştirme ve akıllı başlık | Yanıt tarzı/ton/seviye, profil notu (≤300), dile özel not (yalnız eşleşen, ≤200); başlık/öneri için sohbetin ilk iletisi (≤600) ve yanıt başı (≤1200, gizli değerler maskeli) | Yanıtı kullanıcıya uydurma; sohbet başlığı ve devam önerisi / kullanıcının açık tercihi (`aiSmartInsight` kapatılabilir) | Tercihler yerelde (`localStorage`); istekler saklanmaz | Yok (yalnız yerel Ollama, loopback) |
| Uzak çalışma alanı (SSH) | Sunucu adı/adresi/portu, kullanıcı adı, anahtar dosya yolu, sunucu parmak izi; (saklanmaz) parola/parola cümlesi; uzak dosya içeriği | Kullanıcının istediği uzak bağlantı ve düzenleme | Profil ve parmak izi yerelde (`userData`), silinebilir; parola yalnız bellekte; dosya içeriği diske yazılmaz | Yalnız kullanıcının seçtiği sunucu (şifreli SSH); NovaCode'un 3. partisi yok |
| Ortak düzenleme token'ı | Sunucu token'ı | Kullanıcının sunucusuna kimlik | Yerelde, şifreli (`safeStorage`); düz metin yok | Yok (yalnız kullanıcının sunucusuna gider) |

| Anonim kullanım sayacı | Sürüm, işletim sistemi, dil, izinli olay sayaçları (kimlik/IP/içerik yok) | Ürün istatistiği; açık rıza, varsayılan kapalı | İstemcide en çok 1 gün; sunucuda günlük toplam 400 gün | Yalnız toplama sunucusunun ülkesi (kimliksiz) |

Analitik/çerez/3. parti servis eklenecekse önce kullanıcıya sor, rıza olmadan yükleme. Anonim sayaç ayrıntısı: [[analytics]].

## Dosya sistemi IPC kuralları (güncel)
Ana süreçte yazan/silen/taşıyan her işleyici yolu doğrular: `fs:createFile`, `fs:createFolder`, `fs:deleteItem`, `fs:renameItem` yalnız açık çalışma klasörünün **içinde**; `fs:writeFile` çalışma klasörü içinde veya kullanıcının "Dosya Aç" diyaloğuyla seçtiği dosyalarda; taşıma/yeniden adlandırma hedefin üzerine yazmaz. Yeni dosya IPC'si eklerken `insideWorkspace()` / `writable()` kullan. Ayrıntı: [[explorer]].

## Git IPC kuralları (genişletme)
Yeni Git kanalları ref/etiket/SHA/stash indeksini ana süreçte doğrular (`REF_RE`, var olan ref, `-` ile başlayanlar reddedilir); fark okuma çalışma ağacı dosyasını realpath ile depo içinde denetler. Ayrıntı: [[source-control]].

## Dış istek envanteri (güncel)
| Servis | Ne zaman | Ne gider | Not |
|---|---|---|---|
| Hugging Face | Yerleşik model indirme (tek sefer) | Yalnız dosya isteği (IP) | Kullanıcı verisi yok; konak denetimli |
| Open VSX / Eclipse CDN | Eklenti arama/indirme | Arama sözcüğü, IP | Kullanıcı verisi yok; konak denetimli |
| Seçilen AI sağlayıcı (Anthropic/OpenAI/Ollama uzak) | Kullanıcı sohbet gönderince | Mesaj, bağlam kodu | Varsayılan yerleşik: hiçbiri |
| Anonim sayaç (rıza varsa) | Günde en çok bir kez toplu sayaç | Yalnız ana süreçten, kendi toplama sunucumuza (adres boşsa hiçbir şey gitmez); kimlik/IP kaydı yok |
| Dikte (OpenAI uyumlu) | Mikrofon kullanılınca ve açık rıza varsa | Ses | Yerel adreste yerelde kalır |
| GitHub (güncelleme) | Güncelleme denetimi / sürüm notları | IP, uygulama sürümü, platform | Kullanıcı isteğiyle veya "açılışta denetle" ayarıyla; kişisel veri yok |
| GitHub | Git/GitHub paneli | Kimlik doğrulama, repo işlemleri | Kullanıcı eylemiyle |
| AI kod tamamlama | Yazarken (ayar açıkken) | İmleç çevresindeki kod → yerel Ollama | 127.0.0.1; `.env`/anahtar dosyaları gönderilmez; saklanmaz |
| Dil sunucusu (LSP) | Python/Rust/Go... dosyası açılınca | Dosya içeriği yerel sunucu sürecine | Yerelde kalır; ağ yok; sunucu yalnız kullanıcının PATH'inden |
| Hata ayıklayıcı / PTY | Kullanıcı başlatınca | Yerel süreç | Yalnız çalışma klasöründe; 127.0.0.1; veri çıkmaz |
| Uzak sunucu (SSH/SFTP) | Kullanıcı "Uzak sunucuya bağlan" deyince | Kimlik bilgisi (parola/anahtar), dosya içeriği, terminal akışı | Yalnız kullanıcının girdiği adres:port; parmak izi onaylı; ayrıntı [[remote-ssh]] |

## Uzak çalışma alanı (23.11.2026)
SSH/SFTP bağlantısı yalnız ana süreçte (`electron/remote/ssh.cjs`); renderer `ssh://<ana>/<yol>` sanal yolu görür, kimlik bilgisi görmez. Parola kaydedilmez; parmak izi ilk bağlantıda onaylanır, değişirse bağlantı reddedilir; özel anahtar yalnız ana sürecin diyalogundan; her işlem uzak kökün içinde (sözcüksel + realpath). Uzak klasörde yerel git/LSP/arama/AI araçları kapalıdır (yerel çalışma klasörü boş). Ayrıntı ve sınırlar: [[remote-ssh]].

## Çıktı
Raporda ayrıca belirt; karar alındıysa [[DECISIONS]]. Güvenlik açığı bildirimi süreci: [[SECURITY]].

## IPC yol kuralları (2026-11)
`fs:readFile` / `fs:readDir` / `fs:readDataUrl` ve git/GitHub depo yolları `withinWorkspace` ile yalnız açık çalışma klasöründe (veya "Dosya Aç" ile onaylanan dosyada) çalışır; yıkıcı işlemler `insideWorkspace` (kök hariç). Önizleme sandbox'ında `allow-same-origin` açılmaz.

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

## MCP (04.12.2026)
Proje klasöründeki MCP sunucusu kullanıcı güvenmeden çalıştırılmaz (tanım değişirse güven düşer); alt süreç ortamı süzülür; araç çağrıları onaya bağlıdır; günlük/rapor gizli değerlerden temizlenir. Araç verisi kullanıcının tanımladığı sunucuya gider. Ayrıntı: [[mcp]].

**MCP genişlemesi (04.12.2026):** OAuth token'ları yalnız şifreli depoda (safeStorage), uç noktalarda SSRF denetimi; NovaCode MCP sunucusu kapalı gelir, yalnız 127.0.0.1 + token + Host/Origin denetimi, yalnız okuma. Ayrıntı: [[mcp]].

**MCP sampling, yazma araçları, ağ koruması (04.12.2026):** ikisi de varsayılan kapalı, açıkken her istek kullanıcı onaylı; model yalnız yerel; OAuth ve MCP HTTP trafiği DNS çözümü + adres sabitleme + özel ağ yasağından geçer. Ayrıntı: [[mcp]].

**MCP elicitation ve `${input:…}` (04.12.2026):** elicitation varsayılan kapalı, her istek formla sorulur, hassas alan reddedilir; yanıt yalnız ilgili sunucuya gider (kişisel veri yazmamaları için pencerede uyarı var). `${input:…}` değerleri yalnız bellekte, günlükten temizlenir. Ayrıntı: [[mcp]].

## Yerel çökme günlüğü (06.12.2026)
Veri: hata türü, zaman, sürüm, işletim sistemi, kısaltılmış ileti ve yığın. Amaç: çökme tanılama. Hukuki sebep: meşru menfaat (hizmetin güvenliği ve sürekliliği), veri cihazdan çıkmadığı için aktarım yok. Saklama: 30 kayıt / 30 gün / 100 KB, kullanıcı Ayarlar → Hakkında'dan siler. Yurt dışı aktarım yok. Temizleme kuralları (yol, e-posta, URL sorgusu, belirteç) `electron/app/crashlog.cjs` içinde test edilir; yeni alan eklenirse önce [[qa-automation]] ve PRIVACY.md güncellenir.

## İkinci pencere (07.12.2026)
IPC koruması ana + Agent Window'u (aynı paket, ana çerçeve) kabul eder; ajan->ana istekleri beyaz listeli (`agent:to-main`), dosya yolu çalışma klasörü içinde olmalı. Eklenti yönergeleri yalnız yerel modele gider.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[PROJECT]] · [[SECURITY]]
- **Yazar:** [[DECISIONS]] · [[CHANGELOG]]
- **Kullanıcı belgesi:** [[Gizlilik-ve-Guvenlik]] · [[Privacy-and-Security]]
- **Denetleyen testler:** `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`
- **İzlediği kod:** `electron/security/`, `electron-main.cjs`, `electron-preload.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Harita:** [[MAP]]
<!-- vault:links:end -->
