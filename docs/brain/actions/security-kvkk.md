---
action: security-kvkk
purpose: IPC, dosya sistemi, token ve kişisel veriye dokunan her değişikliğin güvenlik ve KVKK kapısı
reads: [CLAUDE, AGENT, PROJECT, SECURITY, explorer, remote-ssh, ai-assistant, git-github, updates, extensions]
writes: [DECISIONS, CHANGELOG]
watches: [src/services/extSandboxPolicy.ts, src/services/extSandboxHost.ts, src/services/extSandboxRuntime.ts, electron/workspace/ext-sandbox.cjs, src/i18n/uiTextPrivacy.ts, electron/security/, electron-main.cjs, electron-preload.cjs, scripts/egress-scan.mjs, scripts/doc-secrets.mjs, src/components/TrustDialog.tsx, src/services/trustService.ts]
enforcedBy: [scripts/tests/ext-sandbox.test.cjs, scripts/tests/ext-sandbox-host.test.cjs, scripts/tests/data-flow-summary.test.cjs, scripts/tests/external-url.test.cjs, scripts/tests/electron-hardening.test.cjs, scripts/tests/ipc-guard.test.cjs, scripts/tests/ipc-contract.test.cjs, scripts/tests/netguard.test.cjs, scripts/tests/paths.test.cjs, scripts/tests/secrets.test.cjs, scripts/tests/trust.test.cjs, scripts/tests/trust-dialog.test.cjs, scripts/tests/preload.test.cjs, scripts/tests/electron-misc.test.cjs, scripts/tests/egress.test.cjs, scripts/tests/doc-secrets.test.cjs, scripts/tests/ipc-input-report.test.cjs]
triggers: ["ipc", "güvenlik", "kvkk", "token", "kişisel veri", "3. parti"]
type: aksiyon
---
# Aksiyon: Güvenlik ve KVKK kapısı

> **Ayrıntı notu (13.12.2026'da bölündü):** [[security-denetim-gecmisi]] (denetim düzeltmeleri, bağımlılık override, Graphify). Kural ve doğrulama bu notta kalır.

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
> **Otomatik denetim (14.12.2026):** koddaki her `https://konak` [[security-dis-istekler]] listesinde olmalı, yoksa `egress.test.cjs` CI'ı kırar (yeni dış istek = önce buraya ve KVKK etkisine yaz). Belgelerde gizli bilgi taraması: `npm run docs:secrets` ([[obsidian-bekci]]).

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

## MCP (04.12.2026)
Proje klasöründeki MCP sunucusu kullanıcı güvenmeden çalıştırılmaz (tanım değişirse güven düşer); alt süreç ortamı süzülür; araç çağrıları onaya bağlıdır; günlük/rapor gizli değerlerden temizlenir. Araç verisi kullanıcının tanımladığı sunucuya gider. Ayrıntı: [[mcp]].

**MCP genişlemesi (04.12.2026):** OAuth token'ları yalnız şifreli depoda (safeStorage), uç noktalarda SSRF denetimi; NovaCode MCP sunucusu kapalı gelir, yalnız 127.0.0.1 + token + Host/Origin denetimi, yalnız okuma. Ayrıntı: [[mcp]].

**MCP sampling, yazma araçları, ağ koruması (04.12.2026):** ikisi de varsayılan kapalı, açıkken her istek kullanıcı onaylı; model yalnız yerel; OAuth ve MCP HTTP trafiği DNS çözümü + adres sabitleme + özel ağ yasağından geçer. Ayrıntı: [[mcp]].

**MCP elicitation ve `${input:…}` (04.12.2026):** elicitation varsayılan kapalı, her istek formla sorulur, hassas alan reddedilir; yanıt yalnız ilgili sunucuya gider (kişisel veri yazmamaları için pencerede uyarı var). `${input:…}` değerleri yalnız bellekte, günlükten temizlenir. Ayrıntı: [[mcp]].

## Yerel çökme günlüğü (06.12.2026)
Veri: hata türü, zaman, sürüm, işletim sistemi, kısaltılmış ileti ve yığın. Amaç: çökme tanılama. Hukuki sebep: meşru menfaat (hizmetin güvenliği ve sürekliliği), veri cihazdan çıkmadığı için aktarım yok. Saklama: 30 kayıt / 30 gün / 100 KB, kullanıcı Ayarlar → Hakkında'dan siler. Yurt dışı aktarım yok. Temizleme kuralları (yol, e-posta, URL sorgusu, belirteç) `electron/app/crashlog.cjs` içinde test edilir; yeni alan eklenirse önce [[qa-automation]] ve PRIVACY.md güncellenir.

## İkinci pencere (07.12.2026)
IPC koruması ana + Agent Window'u (aynı paket, ana çerçeve) kabul eder; ajan->ana istekleri beyaz listeli (`agent:to-main`), dosya yolu çalışma klasörü içinde olmalı. Eklenti yönergeleri yalnız yerel modele gider.

## Dış bağlantı ve IPC doğrulaması (14.12.2026)
- **`shell.openExternal`:** adres tek yerde (`electron/security/external-url.cjs` → `safeHttpsUrl`) ayrıştırılır: yalnız `https`, kimlik bilgisi yok, kontrol karakteri/ters bölü yok, `hosts` verilirse ana makine birebir listede (alt alan adı ya da benzer ad geçmez). Tarayıcıya ham metin değil NORMALLEŞMİŞ adres verilir. Beş çağrı yeri (ana süreç, güncelleme, GitHub, MCP belirteç sayfası) bunu kullanır; `electron-hardening.test.cjs` her `openExternal` öncesinde `safeHttpsUrl(` arar. GitHub `github:openExternal` önceden ham `startsWith` ile denetliyordu.
- **IPC gönderen:** `ipc-guard.cjs` `ipcMain.handle/on/once`'ı sarar, her kanalda ana çerçeve + uygulama adresi doğrulanır (tek yerde, ilk kayıttan önce). `audit-scan` bu yüzden işleyici başına `SEC-IPC-NOEVT` bildirmez; guard kurulu değilse bildirir.

## Ana pencere (20.12.2026)

`BrowserWindow` en küçük boyutu 640×480 (yarım ekran bölme). Güvenlik ayarları (`sandbox`, `contextIsolation`, `nodeIntegration:false`) değişmedi.

## Kod çalıştıran yerel eklenti (23.12.2026, uygulandı, varsayılan KAPALI)
Eklenti kodu düşman sayılır. Ayar `extSandbox` varsayılan **kapalı**; kapalıyken manifest bile okunmaz, çerçeve kurulmaz, `nova-ext:` işleyicisi kayıtlı olmaz. Kurallar: varsayılan izin yok (yalnız `workspace.read`), ağ/yazma/terminal izni tanımlı değil; güvenilmeyen klasörde ve uzak (SSH) alanda çalışmaz (ana süreç reddeder); onay eklenti başına, kod özetine (SHA-256) bağlı, yalnız kullanıcı penceresinden, yönetici/otomatik onay yok; kod değişince yeniden onay.
- **Yalıtım:** `nova-ext:` protokolü (ana süreç) yalnız iki sabit dosya sunar, başlıkla CSP: `default-src 'none'; script-src nova-ext:; worker-src blob:; connect-src 'none'; img/style/font/media/frame/object 'none'; form-action 'none'; sandbox allow-scripts`. Çerçeve `sandbox="allow-scripts"` (allow-same-origin YOK, opak köken), eklenti kodu çerçevenin Worker'ında çalışır; Worker önyüklemesi izin listesi dışı globalleri siler (ikinci katman). Ebeveyn ↔ çerçeve yalnız JSON dizesi; her ileti `extSandboxPolicy.ts`'ten geçer.
- **CSP:** uygulamanın CSP'sinde TEK değişiklik `frame-src`'e `nova-ext:` (kurucu onayı 23.12.2026); `script-src 'self'`, `connect-src`, `default-src` aynı. Geliştirme için `NOVA_DEV_PORT` yalnız paketlenmemiş sürümde geçerlidir (izinli kaynak paketli uygulamada genişlemez).
- **Yeni IPC (6):** `extsb:enable | scan | approve | revoke | load | canRead`. Hepsi ipc-guard altında (yalnız ana çerçeve); her biri ayar açık + klasör güvenilir + yerel kapısından geçer; yol girdisi yalnız `extsb:canRead`te (`isValidPath` + `insideWorkspace` + `SECRET_FILE`), eklenti adı `NAME_RE` ile, özet 64 hex ile doğrulanır. `ipc:girdi` işaretleri: `typeof`/`test(` denetimleri gövdede.
- **KVKK:** veri = klasör yolu + eklenti adı/sürümü + kod özeti (yerel `ext-consent.json`, 0600, kullanıcı geri alana dek; kod içeriği saklanmaz); amaç = onayın hatırlanması; hukuki sebep = kullanıcının açık onayı (yönetici adına verilemez, yalnız geri alınır); yurt dışı aktarım YOK. Etkin dosya metni eklentiye yalnız `workspace.read` izniyle ve yalnız bellekte gider; çerçeve ağa çıkamadığı için (`connect-src 'none'`, gerçek Electron'da dinleyiciyle doğrulandı) cihazdan çıkmaz; AI/analitik/eklenti yazarının sunucusu yok; NovaCode eklenti kullanımını sayaçlara yazmaz. Eklenti ağ izni eklenirse ayrı karar + KVKK değerlendirmesi şart.
- **Bilinen sınır:** yalıtım yalnız gerçek Electron'da kanıtlanır (`E2E_ONLY=extsandbox`); bellek bombası ve sonsuz döngü ayrı işlemde (OOPIF) çalışır ve 2-3 sn zaman aşımıyla sonlanır, ancak kısa süre CPU/bellek tüketebilir. Eklenti kaynağı imzasızdır, onay penceresi bunu söyler.
Ayrıntı: [[eklenti-api-tasarimi]].

## Şablon klasöre yazma ve gizli değer sezgisi (23.12.2026)
Yeni IPC `ai:commandWrite` (ipc-guard altında; yalnız ana çerçeve): yalnız güvenilen çalışma klasörüne `.nova/commands/<ad>.md` yazar. Girdi doğrulaması `electron/ai/command-file.cjs` içindedir (ad deseni, ayrılmış adlar, metin boyutu/NUL, sembolik bağ ve dosya engeli, `overwrite === true`, atomik yazma); renderer yol göndermez, yanıtta mutlak yol yoktur. Renderer'daki `secretScan.ts` sezgisi (anahtar/parola/belirteç/özel anahtar/.env) şablon kaydederken uyarır, klasöre yazmayı ve ayar dışa aktarmada metin ayarlarını engeller; bulunan değer hiçbir yere yazılmaz. Ayar farkı dışa aktarma kimlik/rıza/sunucu ayarlarını hiç yazmaz. Veri cihazdan çıkmaz.


<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[PROJECT]] · [[SECURITY]] · [[explorer]] · [[remote-ssh]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[git-github]] · [[updates]] · [[extensions]]
- **Yazar:** [[DECISIONS]] · [[CHANGELOG]]
- **Kullanıcı belgesi:** [[Gizlilik-ve-Guvenlik]] · [[Privacy-and-Security]]
- **Ayrıntı notları:** [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-ipc-kanallari]]
- **Denetleyen testler:** `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs`
- **İzlediği kod:** `src/services/extSandboxPolicy.ts`, `src/services/extSandboxHost.ts`, `src/services/extSandboxRuntime.ts`, `electron/workspace/ext-sandbox.cjs`, `src/i18n/uiTextPrivacy.ts`, `electron/security/`, `electron-main.cjs`, `electron-preload.cjs`, `scripts/egress-scan.mjs`, `scripts/doc-secrets.mjs`, `src/components/TrustDialog.tsx`, `src/services/trustService.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[extensions]] (kod ×4, test ×2) · [[i18n]] (kod ×1)
- **Açık işler:** [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: eski-00 (gerçek GitHub belirteci) ve eski-01 (hesap sorgusu) kullanıcı girdisi gerektirir…
- **İlgili kararlar (tahmini):** [[karar-2026-12#18.12.2026 — Şablonlar, davet, ajan panosu, Dev Container (dar kapsam, güvenlik öncelikli)|18.12.2026 — Şablonlar, davet, ajan panosu, Dev Contain…]] · [[karar-2026-12#16.12.2026 — Otonom sistem sıkılaştırma açık yamalama, PR güvenlik kapıları, taze dal, açık iş doğrulama, CI açılış ölçümü, hızlı test, bildirim zinciri|16.12.2026 — Otonom sistem sıkılaştırma: açık yamalama,…]] · [[karar-2026-12#14.12.2026 — Kasa bekçisi haftalık otonom rapor, belge gizli bilgi taraması, dış istek (KVKK) envanteri testi|14.12.2026 — Kasa bekçisi: haftalık otonom rapor, belge…]] · [[karar-2026-12#13.12.2026 — Test sırası en yavaştan; bölme sonrası yetim işaret koruması; taslak akışı denendi|13.12.2026 — Test sırası en yavaştan; bölme sonrası yet…]] · [[karar-2026-11#28.11.2026 (GitHub oturumu yenileme token'ı)|28.11.2026 (GitHub oturumu: yenileme token'ı)]]
- **Son sürümler (tahmini):** [[v1.33.3]] · [[v1.27.2]] · [[v1.27.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Veri akışı özeti (21.12.2026)
- **Ne:** Ayarlar → Güven sayfasının üstünde, açık ayarlara göre verinin nereye gidebileceğini gösteren salt okunur özet: anonim sayaç (`analyticsEnabled`, varsayılan kapalı), ortak düzenleme (`collabEnabled`), güncelleme denetimi (`updateAutoCheck`), yerel geçmiş (`localHistory`) ve yapay zekâ notu. Metinler `src/i18n/uiTextPrivacy.ts` (8 dil); bileşen `SettingsPage.tsx` `DataFlowSummary`. Test: `data-flow-summary.test.cjs`.
- **KVKK:** yeni veri toplanmaz ve saklanmaz; yalnız mevcut ayar değerleri okunur, ekranda gösterilir (şeffaflık yükümlülüğüne destek). Ayar değiştirmez; rızayı yalnız kullanıcı Ayarlar'dan yönetir. Aktarım yok.
