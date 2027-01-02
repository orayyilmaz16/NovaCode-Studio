---
action: security-kvkk
purpose: IPC, dosya sistemi, token ve kişisel veriye dokunan her değişikliğin güvenlik ve KVKK kapısı
reads: [CLAUDE, AGENT, PROJECT, SECURITY, explorer, remote-ssh, ai-assistant, git-github, updates, extensions]
writes: [DECISIONS, CHANGELOG]
watches: [src/services/securityReport.ts, src/components/SecurityReportPanel.tsx, electron/security/net-log.cjs, src/components/NetActivityPanel.tsx, electron/security/secret-scan.cjs, src/services/localData.ts, src/components/LocalDataPanel.tsx, src/services/localStore.ts, electron/security/roots.cjs, electron/workspace/roots-ipc.cjs, src/components/WorkspaceRootsPanel.tsx, src/services/extSandboxPolicy.ts, src/services/extSandboxHost.ts, src/services/extSandboxRuntime.ts, electron/workspace/ext-sandbox.cjs, src/i18n/uiTextPrivacy.ts, electron/security/, electron-main.cjs, electron-preload.cjs, scripts/egress-scan.mjs, scripts/doc-secrets.mjs, src/components/TrustDialog.tsx, src/services/trustService.ts]
enforcedBy: [scripts/tests/security-report.test.cjs, scripts/tests/net-log.test.cjs, scripts/tests/secret-scan.test.cjs, scripts/tests/local-data.test.cjs, scripts/tests/storage-keys.test.cjs, scripts/tests/local-store.test.cjs, scripts/tests/agent-guard.test.cjs, scripts/tests/main-csp.test.cjs, scripts/tests/agent-egress-consent.test.cjs, scripts/tests/install-scripts.test.cjs, scripts/tests/pre-push-secrets.test.cjs, scripts/tests/trust-coverage.test.cjs, scripts/tests/ipc-input-report.test.cjs, scripts/tests/fuzz-security.test.cjs, scripts/tests/workspace-roots.test.cjs, scripts/tests/ext-sandbox.test.cjs, scripts/tests/ext-sandbox-host.test.cjs, scripts/tests/data-flow-summary.test.cjs, scripts/tests/external-url.test.cjs, scripts/tests/electron-hardening.test.cjs, scripts/tests/ipc-guard.test.cjs, scripts/tests/ipc-contract.test.cjs, scripts/tests/netguard.test.cjs, scripts/tests/paths.test.cjs, scripts/tests/secrets.test.cjs, scripts/tests/trust.test.cjs, scripts/tests/trust-dialog.test.cjs, scripts/tests/preload.test.cjs, scripts/tests/electron-misc.test.cjs, scripts/tests/egress.test.cjs, scripts/tests/doc-secrets.test.cjs]
triggers: ["ipc", "güvenlik", "kvkk", "token", "kişisel veri", "3. parti"]
type: aksiyon
status: güncel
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

## Ayrıntılar taşındı (24.12.2026)
Kod çalıştıran yerel eklenti (varsayılan KAPALI, açık kullanıcı onayı, çalışma alanı güveni gerekir), MCP, yerel çökme günlüğü, dış bağlantı ve IPC doğrulaması. Teknik kurallar bu notta kalır ve gevşetilmez. Ayrıntı: [[security-eklenti-mcp-turlar]].

## İkinci pencere (07.12.2026)
IPC koruması ana + Agent Window'u (aynı paket, ana çerçeve) kabul eder; ajan->ana istekleri beyaz listeli (`agent:to-main`), dosya yolu çalışma klasörü içinde olmalı. Eklenti yönergeleri yalnız yerel modele gider.

## Ana pencere (20.12.2026)

`BrowserWindow` en küçük boyutu 640×480 (yarım ekran bölme). Güvenlik ayarları (`sandbox`, `contextIsolation`, `nodeIntegration:false`) değişmedi.

## Şablon klasöre yazma ve gizli değer sezgisi (23.12.2026)
Yeni IPC `ai:commandWrite` (ipc-guard altında; yalnız ana çerçeve): yalnız güvenilen çalışma klasörüne `.nova/commands/<ad>.md` yazar. Girdi doğrulaması `electron/ai/command-file.cjs` içindedir (ad deseni, ayrılmış adlar, metin boyutu/NUL, sembolik bağ ve dosya engeli, `overwrite === true`, atomik yazma); renderer yol göndermez, yanıtta mutlak yol yoktur. Renderer'daki `secretScan.ts` sezgisi (anahtar/parola/belirteç/özel anahtar/.env) şablon kaydederken uyarır, klasöre yazmayı ve ayar dışa aktarmada metin ayarlarını engeller; bulunan değer hiçbir yere yazılmaz. Ayar farkı dışa aktarma kimlik/rıza/sunucu ayarlarını hiç yazmaz. Veri cihazdan çıkmaz.

## Güvenilmez test adından komut kurma (HD3, 01.01.2027)
"Yalnız başarısızları çalıştır": test adları test çıktısından gelir (güvenilmez). Renderer komut göndermez, yalnız `{runner, names}` yollar; komutu ana süreç `testrun-filter.cjs` kurar, adlarda yalnız harf/rakam/boşluk/`_.-` kalır (kabuk metakarakteri giremez). `.editorconfig` (ED3) yalnız yerelde, `fs:readFile` yol doğrulamasıyla okunur. Kişisel veri akışı yok.

## Yerel verilerim paneli (GV2, 01.01.2027)
Ayarlar > Hakkında > "Yerel verilerim": cihazdaki `nova*` yerel depo kayıtlarının özeti (adet, boyut, tercih/içerik; **değerler gösterilmez**), dışa aktar (varsayılan yalnız tercihler; içerik sınıfı ancak kutu işaretlenirse), "İçeriği sil" (tercihler kalır), "Hepsini sil" (onay + yeniden yükleme). Sınıf `scripts/storage-keys.json`'dan; bilinmeyen anahtar ihtiyatla içerik. Başka uygulamanın anahtarlarına dokunmaz. KVKK: veri yalnız cihazda, dışa aktarma kullanıcının indirdiği dosya (ağ yok); m.11 (silme/erişim) için yerel karşılık. Ana süreç dosyaları (oturum, güven, çökme günlüğü) kapsam dışı: çökme günlüğünün kendi silme düğmesi var. Test: `local-data.test.cjs`.

## Commit öncesi gizli bilgi taraması (GV3, 01.01.2027)
`electron/security/secret-scan.cjs`: sahnelenmiş (sahne boşsa izlenen dosyaların çalışma ağacı) farkta **eklenen** satırlarda bilinen kalıplar aranır (özel anahtar başlığı, AWS, GitHub, Slack, Google, Stripe, JWT, uzun değerli `api_key/secret/token/password` atamaları; yer tutucu ve `process.env` başvuruları hariç). IPC `git:secretScan` yalnız **dosya, satır, kural adı** döner: gizli değer yanıta, günlüğe, arayüze girmez. Panel commit öncesi listeyi gösterip onay ister; kullanıcı yine de commit edebilir, tarama hatası commit'i engellemez. Tamamen yerel, ağ yok, yeni veri saklanmaz. Sınırlar: "hepsini commit et" yolunda yeni (izlenmeyen) dosyalar da taranır (≤ 300 dosya, ≤ 512 KB/dosya, ≤ 2 MB toplam; gizli dosya adları hariç, commitAll ile aynı kural); onaydan sonra commit öncesi yeniden taranır; yanlış pozitif/negatif olabilir (bu bir güvenlik garantisi değil, ek uyarıdır; gitleaks CI'da ayrıca çalışır).

## Gizlilik panosu: ağ etkinliği (GV1, 01.01.2027)
Ayarlar > Hakkında'da pencerenin bu oturumdaki dış istekleri: yalnız **ana bilgisayar adı**, sayı ve son zaman. Yol, sorgu, başlık, gövde, IP, kimlik kaydedilmez; yalnız bellekte (en çok 200 ana bilgisayar), diske yazılmaz, ağa gitmez, kapanınca silinir; "Kaydı temizle" düğmesi var. `net-log.cjs` `session.webRequest.onBeforeRequest` gözlemcisidir ve isteği her zaman olduğu gibi geçirir. Yerel adresler ve http/https/ws/wss dışı şemalar sayılmaz. **Kapsam sınırı (arayüzde yazılı):** yalnız pencere istekleri; ana süreçteki Node istekleri (güncelleme kontrolü, AI sağlayıcı, MCP/OAuth, git, eklenti mağazası) görünmez, "tüm ağ trafiği" iddiası yapılmaz. Kişisel veri: ana bilgisayar adları kullanım izi sayılabilir, bu yüzden oturumla sınırlı ve cihazdan çıkmaz. Test: `net-log.test.cjs`.

## Güvenlik tanı raporu (GV9, 01.01.2027)
Ayarlar > Hakkında > "Rapor oluştur": sürümler (uygulama, Electron, Chromium, Node), `getLastWebPreferences()` ile **gerçek** pencere ayarları (nodeIntegration, contextIsolation, sandbox, webSecurity), sayfadaki CSP'nin özeti ve güvenilen klasör **sayısı**; kopyalanabilir metin. Yol, klasör adı, kullanıcı adı, anahtar yok; yalnız yerelde üretilir, ağa gitmez. Sabit "güvenli" iddiası yok: okunamayan değer "bilinmiyor", riskli değer ⚠. Fuse durumu okunmaz (çalışma zamanında güvenilir okuma yolu yok). Test: `security-report.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[PROJECT]] · [[SECURITY]] · [[explorer]] · [[remote-ssh]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[git-github]] · [[updates]] · [[extensions]]
- **Yazar:** [[DECISIONS]] · [[CHANGELOG]]
- **Kullanıcı belgesi:** [[Gizlilik-ve-Guvenlik]] · [[Privacy-and-Security]]
- **Ayrıntı notları:** [[coklu-klasor]] · [[electron-guvenlik-denetimi]] · [[github-app-oauth-degerlendirme]] · [[kvkk-veri-envanteri-taslak]] · [[security-denetim-gecmisi]] · [[security-dis-istekler]] · [[security-eklenti-mcp-turlar]] · [[security-ipc-kanallari]]
- **Denetleyen testler:** `security-report.test.cjs`, `net-log.test.cjs`, `secret-scan.test.cjs`, `local-data.test.cjs`, `storage-keys.test.cjs`, `local-store.test.cjs`, `agent-guard.test.cjs`, `main-csp.test.cjs`, `agent-egress-consent.test.cjs`, `install-scripts.test.cjs`, `pre-push-secrets.test.cjs`, `trust-coverage.test.cjs`, `ipc-input-report.test.cjs`, `fuzz-security.test.cjs`, `workspace-roots.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`
- **İzlediği kod:** `src/services/securityReport.ts`, `src/components/SecurityReportPanel.tsx`, `electron/security/net-log.cjs`, `src/components/NetActivityPanel.tsx`, `electron/security/secret-scan.cjs`, `src/services/localData.ts`, `src/components/LocalDataPanel.tsx`, `src/services/localStore.ts`, `electron/security/roots.cjs`, `electron/workspace/roots-ipc.cjs`, `src/components/WorkspaceRootsPanel.tsx`, `src/services/extSandboxPolicy.ts`, `src/services/extSandboxHost.ts`, `src/services/extSandboxRuntime.ts`, `electron/workspace/ext-sandbox.cjs`, `src/i18n/uiTextPrivacy.ts`, `electron/security/`, `electron-main.cjs`, `electron-preload.cjs`, `scripts/egress-scan.mjs`, `scripts/doc-secrets.mjs`, `src/components/TrustDialog.tsx`, `src/services/trustService.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[extensions]] (kod ×4, test ×2) · [[docs/brain/actions/ai-assistant|ai-assistant]] (test ×2) · [[i18n]] (kod ×1)
- **Açık işler:** [[20261231-195103-proje-g4d-7a1e|31.12.2026 · proje-g4d]]: G4 okuma tarafı ve ~35 çağrı, AYARLAR bağlama; G1 sekme durumu; G2; G3 kalan. · [[20261231-153152-proje-dalga-6-hazirlik-3508|31.12.2026 · proje-dalga-6-hazirlik]]: C15 fuse paketli denemesi, I11 ajan penceresi gezintisi. · [[20261231-103837-proje-dalga-3b-0174|31.12.2026 · proje-dalga-3b]]: ajan penceresi arayüz gezintisi (I11) yapılmadı. · [[20261231-100646-proje-dalga-3a-c126|31.12.2026 · proje-dalga-3a]]: ana pencerede eklenti simgeleri ve GitHub avatarı gerçek uygulamada gözle denenmedi; smok…
- **Son devir notları:** [[20270101-120846-gv9-tani-raporu-f6d3|01.01.2027 · gv9-tani-raporu]] · [[20270101-111809-gv1-ag-etkinligi-a8db|01.01.2027 · gv1-ag-etkinligi]] · [[20270101-080547-gv3-gizli-tarama-a3d9|01.01.2027 · gv3-gizli-tarama]]
- **İlgili kararlar (tahmini):** [[DECISIONS#02.01.2027 — güvenlik güvenlik Ortak oturum (OR1) adım 4 owner rolü ve atma onaylandı|02.01.2027 — [güvenlik  güvenlik Ortak oturum (OR1) adı…]] · [[DECISIONS#02.01.2027 — güvenlik güvenlik Ortak oturum (OR1) davet sunucuda `POST /invite`, varsayılan salt-okunur + 24 saat, paylaşılan belirteç geriye dönük kalır|02.01.2027 — [güvenlik  güvenlik Ortak oturum (OR1): da…]] · [[DECISIONS#31.12.2026 — güvenlik Dalga 3 push öncesi gizli bilgi kapısı her zaman açık, CSP görsel konakları daraltıldı|31.12.2026 — [güvenlik  Dalga 3: push öncesi gizli bilg…]] · [[DECISIONS#31.12.2026 — kvkk Üst belge tutarlılığı (Dalga 9–10)|31.12.2026 — [kvkk  Üst belge tutarlılığı (Dalga 9–10)]] · [[DECISIONS#31.12.2026 — ci Yeni üretilen tuvaller iş akışı, bot PR, karar zaman çizelgesi, dış istek (Dalga 3)|31.12.2026 — [ci  Yeni üretilen tuvaller: iş akışı, bot…]]
- **Son sürümler (tahmini):** [[v1.44.52]] · [[v1.44.16]] · [[v1.33.3]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Veri akışı özeti (21.12.2026)
- **Ne:** Ayarlar → Güven sayfasının üstünde, açık ayarlara göre verinin nereye gidebileceğini gösteren salt okunur özet: anonim sayaç (`analyticsEnabled`, varsayılan kapalı), ortak düzenleme (`collabEnabled`), güncelleme denetimi (`updateAutoCheck`), yerel geçmiş (`localHistory`) ve yapay zekâ notu. Metinler `src/i18n/uiTextPrivacy.ts` (8 dil); bileşen `SettingsPage.tsx` `DataFlowSummary`. Test: `data-flow-summary.test.cjs`.
- **KVKK:** yeni veri toplanmaz ve saklanmaz; yalnız mevcut ayar değerleri okunur, ekranda gösterilir (şeffaflık yükümlülüğüne destek). Ayar değiştirmez; rızayı yalnız kullanıcı Ayarlar'dan yönetir. Aktarım yok.

Çoklu klasör çalışma alanı (ek kökler, yol doğrulamasının kök kümesine genişlemesi): [[coklu-klasor]].
