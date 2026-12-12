---
action: mcp
purpose: MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir
reads: [CLAUDE, PROJECT, STATE, security-kvkk, ai-assistant, settings, i18n]
writes: [CHANGELOG, DECISIONS, STATE, testing]
triggers: ["mcp", "model context protocol", "mcp sunucu", "araç sunucusu", "mcp.json"]
type: aksiyon
---
# Aksiyon: MCP istemcisi (04.12.2026)

IDE, VS Code'daki gibi **MCP istemcisi**dir: sunuculara bağlanır, araçlarını listeler ve yapay zekâ ajanına `mcp__<sunucu>__<araç>` adıyla verir. NovaCode ayrıca kapalı gelen, salt-okunur bir **MCP sunucusu** olarak da dışa açılabilir (aşağıda).

## Mimari
- `electron/mcp/mcp.cjs` (saf Node, Electron'a bağımlı değil; sabitler/ayrıştırma `mcp-config.cjs`, tek sunucu bağlantısı `mcp-server.cjs`): `McpManager` (yapılandırma, güven, yaşam döngüsü, rapor) + `McpServer` (tek bağlantı: stdio **ya da** Streamable HTTP). Yeni bağımlılık yok; JSON-RPC 2.0 elle yazıldı (protokol `2025-06-18`).
- IPC: `mcp:list/start/stop/restart/trust/logs/getConfig/saveConfig/report` + `mcp:event` (durum, `give-up`). Preload `mcp`, tipler `src/types.ts` (`McpServerInfo`).
- AI: `electron/ai/ai.cjs` `getMcp()` ile hazır sunucuların araçlarını `TOOLS`'a ekler; `runTool` (`electron/ai/ai-tools.cjs`) varsayılan dalı `mcp__` önekini `callFromAgent`'e yollar.
- Arayüz: Ayarlar → **MCP** (`McpSettings.tsx`): sunucu kartları (durum noktası, başlat/durdur/yeniden başlat, güven, araçlar, günlük), kullanıcı yapılandırması JSON düzenleyici (doğrular, kaydeder), tanı raporu kopyala. Metinler `uiTextMcp.ts` (8 dil).

## Yapılandırma
VS Code biçimi: `{"servers":{"ad":{"command","args","env","cwd"}}}` ya da uzak `{"url","headers"}`; `{"mcpServers":…}` de okunur. Kaynaklar: kullanıcı `<userData>/mcp.json` (arayüzden düzenlenir) ve proje `.vscode/mcp.json`, `.mcp.json`. `${env:AD}` ve `${workspaceFolder}` açılır. Sınırlar: en çok 16 sunucu, sunucu başına 128 araç, 50 arg.

## Güvenlik (gevşetilmez)
1. **Proje sunucusu güvenmeden çalışmaz.** Güven (klasör + ad + tanım özeti) `mcp-trust.json`'da; komut/arg/env/url değişirse güven düşer, sunucu durur. Yalnız kullanıcı eylemi (`mcp:trust`) güven verir.
2. **Alt süreç ortamı süzülür:** yalnız PATH vb. temel değişkenler + sunucuya yazılan `env`; ana süreç sırları geçmez.
3. Düz `http` yalnız yerel adreste; uzak `https`. Yönlendirme (redirect) kapalı.
4. **Araç onayı:** `readOnlyHint` olmayan her araç çağrısı kullanıcı onayı ister (özet + girdi önizlemesi); salt-okunur olanlar onaysız. Sampling/elicitation istekleri bilinçli reddedilir (onaysız model çağrısı yok).
5. Günlük ve rapor gizli değerlerden (verilen env/başlık değerleri, `sk-`/`ghp_`/Bearer kalıpları) temizlenir; stdout/stderr satırı ≤ 4 MB, sonuç 24 000 karakterle kesilir; araç açıklaması 1000 karakter (istem enjeksiyonu yüzeyi küçük tutulur).
6. KVKK: araç çağrısı girdileri/çıktıları kullanıcının tanımladığı sunucuya gider (uzak sunucuda yurt dışı aktarım olabilir; hukuki sebep kullanıcının açık yapılandırması, saklama sunucunun kendisindedir). Uygulama MCP verisini analitiğe/AI'ya kendiliğinden göndermez.

## Dayanıklılık ve "otomatik düzeltme"
- Beklenmedik kapanış/hata → geri çekilmeli yeniden bağlanma (1, 2, 4, 8, 16 sn; 5 deneme, 60 sn kararlı çalışınca sayaç sıfırlanır). Hak bitince `give-up` olayı, kartta uyarı.
- `notifications/tools/list_changed` araç listesini kendiliğinden yeniler; istek zaman aşımı 60 sn (başlangıç 30 sn) ve iptalde `notifications/cancelled`.
- Sorun **kendiliğinden issue açmaz** (dış gönderim ve KVKK nedeniyle): ayarlardaki "Tanı raporunu kopyala" gizli değerlerden temizlenmiş rapor üretir, kullanıcı issue'ya yapıştırır.

## Test
`scripts/tests/mcp.test.cjs` + `mcp-mock-server.cjs`: doğrulama, güven modeli, el sıkışma/sayfalama, hata/iptal/zaman aşımı, ortam süzme, günlük temizleme, çökme sonrası yeniden bağlanma, `list_changed`, HTTP (JSON+SSE, oturum, başlık açılımı, DELETE).

## Kaynaklar ve istemler (04.12.2026)
`resources/list` (+ `resources/templates/list`), `resources/read`, `prompts/list`, `prompts/get`; yalnız sunucu yetenek bildiriyorsa. Liste değişimi bildirimleri (`resources|prompts/list_changed`) dinlenir. Ajana iki genel araç eklenir: `mcp_read_resource {server, uri}` ve `mcp_get_prompt {server, name, arguments}` (ikisi de salt-okunur, onaysız; çıktı 24 000 karakterle kesilir, ikili içerik yalnız özetlenir). Arayüz: sunucu kartında kaynak/istem çipleri, istem argümanları (`ad=değer`), sonuç önizlemesi.

## OAuth 2.1 (04.12.2026) — `electron/mcp/mcp-oauth.cjs`, `electron/mcp/mcp-store.cjs`
Uzak sunucu 401 dönerse durum **`auth`** olur (tarayıcı **kendiliğinden açılmaz**); kullanıcı kartta "Giriş yap"a basar. Akış: `WWW-Authenticate resource_metadata` → korumalı kaynak üst verisi (RFC 9728) → yetkilendirme sunucusu üst verisi (RFC 8414; yoksa `/authorize` `/token` `/register` varsayılanları) → dinamik istemci kaydı (RFC 7591; yoksa yapılandırmada `oauth.clientId`) → **PKCE S256 + state** → yetki kodu → token (+ `resource`, RFC 8707). Yönlendirme dinleyicisi yalnız `127.0.0.1`, rastgele port, tek kullanımlık, 3 dk zaman aşımlı. Süresi dolan token yenileme token'ıyla yenilenir; reddedilirse silinir ve yeniden giriş istenir. `oauth: false` ile kapatılır, elle `Authorization` başlığı verilirse OAuth devreye girmez.
- **SSRF koruması:** keşfedilen uç noktalar https olmalı; sunucu yerel değilse özel ağ/loopback adresleri reddedilir (alan adı çözümlemesi yapılmaz: DNS rebinding bilinen sınır).
- **Token deposu:** tek şifreli dosya (`secret-mcp-oauth.bin`, Electron safeStorage). Şifreleme yoksa token yalnız bellekte kalır, diske düz metin yazılmaz. Token arayüze, günlüğe, rapora verilmez.
- KVKK: kullanıcının tanımladığı yetkilendirme sunucusuyla konuşulur (yurt dışı aktarım olabilir); saklanan veri token + istemci kimliği, hukuki sebep kullanıcının açık girişidir, "Çıkış yap" siler.

## NovaCode'u MCP sunucusu olarak açma (04.12.2026) — `electron/mcp/mcp-host.cjs`
Ayarlar → MCP → "NovaCode'u MCP sunucusu olarak aç" (**kapalı gelir**). Diğer araçlar/asistanlar (VS Code, Claude Desktop vb.) `http://127.0.0.1:<port>/mcp` adresine `Authorization: Bearer <token>` ile bağlanır; arayüz hazır istemci yapılandırmasını kopyalar.
- **Yalnız salt-okunur araçlar:** `workspace_info`, `list_dir`, `read_file`, `search_text`. Yazma/komut aracı **yoktur** (bilinçli; ajanla aynı `runTool` yol doğrulaması ve gizli dosya engeli kullanılır).
- Güvenlik: yalnız 127.0.0.1; sabit zamanlı token karşılaştırması; `Host` ve `Origin` doğrulaması (DNS rebinding/tarayıcı); gövde ≤ 1 MB; dakikada 120 istek; token yenilenince eskisi anında geçersiz; reddedilen denemeler ve çağrılar (araç adı + yol, içerik değil) etkinlik listesinde. Port 39517, doluysa rastgele.
- KVKK: dosya içerikleri yalnız bu bilgisayardaki, token'ı bilen programlara gider; ağdan erişilemez. Token `mcp-host.json`'da (0600) tutulur ve ayarlar ekranında gizli gösterilir.

## Hızlı kenar çubuğu (04.12.2026)
**Ayrıntılı satır (12.12.2026, kurucu isteği):** satır = logo (`McpBrandMark` + `resolveMcpBrand`: katalog kimliği, uzak adresin kayıtlı alan adı, stdio paket adı; dosya yolları yok sayılır; yoksa baş harf karosu) + köşede durum noktası + ad + proje rozeti + ikinci satırda araç sayısı/aşama/kısa durum. Açınca: **Neden** kutusu (`diagnoseMcp`/`classifyMcpError`, `src/services/mcpDiagnose.ts`: ana süreç hata metinlerini 21 nedene ayırır, her birine 8 dilde açıklama `uiTextMcpDx.ts` ve tek eylem: güven ver / giriş / yeniden dene (`mcp:restart`) / ayarlarda düzelt), ham hata metni, deneme sayısı; bilgi listesi (sunucu adı+sürüm+protokol, yerel/uzak (+SSE), komut/adres `safeTarget` ile maskeli: adreste sorgu/parça/kullanıcı bilgisi yok, komut satırında `--token=`, `--api-key X`, `ghp_`/`sk-` vb. ve 32+ karakterlik değerler •••; tanım yeri; uzak sunucuda giriş durumu); yetenekler (araç/kaynak/istem, salt okunur/yıkıcı sayıları, sampling/elicitation); araçlar işaretli (12 + "daha fazla"); eylemler Yeniden başlat, Bağlantıyı test et (`mcp:test`), Günlük (son 40 satır, ana süreçte zaten `scrub`'lı). Test: `mcp-diagnose.test.cjs` (62 denetim).
Etkinlik çubuğunda (Eklentiler'in altında) **MCP** simgesi (`PlugZap`) ve kenar çubuğu paneli (`McpPanel`): sunucu satırı = durum noktası + ad + araç sayısı + tek tıklık eylem (güven → başlat → durdur / giriş), satır açılınca durum, hata ve araç adları; üstte yenile ve "MCP ayarlarını aç"; altta NovaCode MCP sunucusu anahtarı. Rozet: ilgi bekleyen (güvensiz, giriş bekleyen, hatalı) varsa onların sayısı (sarı/kırmızı), yoksa çalışan sayısı (yeşil); devre dışı sunucular ilgi istemez. Görünüm menüsü ve komut paletinde de "MCP sunucuları" var. Yalnız Electron'da görünür (web sürümünde `mcp` API yok).
Mimari: saf mantık `src/services/mcpSummary.ts`; tek `mcp:event` aboneliği olan dış depo `src/services/mcpStore.ts` (`useSyncExternalStore`; durum değişince yalnız rozet/panel yeniden çizilir, `App` değil); `McpActivity.tsx` (simge+rozet), `McpPanel.tsx` (lazy). Analitik: `mcp` sekmesi izinli olay olmadığı için **sayılmaz** (KVKK kapsamı genişlemedi). Test: `scripts/tests/mcp-sidebar.test.cjs`.

## Sohbet paneli
MCP araç kartları "sunucu › araç" etiketi, fiş simgesi ve **MCP** rozetiyle görünür; durum şeridinde de aynı etiket.

## Açık işler
Sampling'de ses içeriği (yerel Ollama modelleri ses almıyor; açıkça reddedilir). MCP belirtiminde `resources/write` yoktur: kaynak yazma/düzenleme sunucunun **araçlarıyla** yapılır, bu yüzden ayrı bir özellik eklenmedi.

## Kalan boşluklar kapatıldı (04.12.2026, üçüncü tur)
- **Sampling görsel içerik:** `image/png|jpeg|gif|webp`, geçerli base64, en çok 4 görsel, ≤3 MB/görsel (stdio satır sınırının altında). Yerel modelde görsel desteği yoksa **onaydan önce** reddedilir (`sampleVision`, ad kalıbıyla seçim: llava, *-vision, *-vl, minicpm-v, gemma3 …). Onay penceresi görselin içeriğini değil türünü/boyutunu gösterir. Görsel yalnız yerel Ollama'ya (data URI) gider.
- **OAuth cihaz kodu (RFC 8628):** sunucu `device_authorization_endpoint` sunuyorsa "Cihaz koduyla giriş" düğmesi görünür. Kod ve doğrulama adresi kartta gösterilir (tarayıcı kendiliğinden açılmaz), `slow_down`/`authorization_pending`/`access_denied`/`expired_token` işlenir, süre ≤15 dk, aralık 1–60 sn, iptal edilebilir; adresler ağ korumasından geçer.
- **Şablonlu kaynak (URI şablonu):** `src/services/mcpTemplate.ts` (RFC 6570 sade alt küme: `{v}`, `{+v}`, `{#v}`, `{/v}`, `{?a,b}`, `{&a}`) ile değişkenler doldurulup somut adres okunur ve (destekliyorsa) canlı izlenir.

## Boşluklar kapatıldı (04.12.2026, ikinci tur)
- **Elicitation** (`elicitation/create`): sunucu başına `elicitation: true` (varsayılan kapalı). Her istek `McpAskDialog` formunda gösterilir (düz alanlar: metin, sayı, tamsayı, onay kutusu, seçenek). Parola/anahtar/token/kimlik gibi hassas alan istenemez (-32602); en çok 10 alan; dakikada 5 istek; 5 dk yanıt yoksa `cancel`; dönen değerler şemaya göre doğrulanır (tür, enum, zorunlu). Yanıt yalnız o sunucuya gider.
- **`${input:id}` + `inputs`** (VS Code uyumlu, `promptString`/`pickString`, `password`): değer sunucu **başlarken** sorulur (yalnız güvenilen sunucu), ortam/başlık/argümanlara açılır. Yalnız bellekte tutulur, diske yazılmaz, günlük ve rapordan temizlenir; iptal = yeniden denemesiz hata. `inputs` kaydedilirken korunur.
- **`resources/subscribe`**: sunucu `subscribe` destekliyorsa kaynak "Canlı izle" ile izlenir; `notifications/resources/updated` içeriği yeniler (en çok 20 abonelik, yeniden bağlanınca abonelikler yenilenir).
- **Editörde aç**: kaynak içeriği adsız bir editör sekmesine kopyalanır (`nova:open-text`); kaydedilene dek diske yazılmaz.
- **Streamable HTTP dinleme akışı**: bağlanınca GET + `text/event-stream` açılır (sunucu bildirimleri/istekleri), `Last-Event-ID` ile devam, 405'te sessizce bırakılır. Olay boyut sınırı artık olay başınadır (uzun ömürlü akış toplam bayttan kopmaz).
- **Düzeltme:** HTTP aktarımında sunucu isteklerine (ping, roots, sampling) yanıt hiç gönderilmiyordu; artık ayrı POST ile gider. `inputs` kullanıcı yapılandırmasını kaydederken düşüyordu; korunuyor.

## Sampling (04.12.2026) — kullanıcı onaylı
Sunucu `sampling/createMessage` ile istemcinin yerel modelinden yanıt isteyebilir. **Varsayılan kapalı**; sunucu başına `sampling: true` (Ayarlar → MCP onay kutusu, `mcp:setOption`) gerekir, yoksa yetenek bildirilmez ve istek -32601 döner. Etkinse **her istek** onay penceresine (`McpApprovalDialog`) düşer: sunucu adı + tam içerik önizlemesi; Esc/120 sn zaman aşımı = reddet; en çok 5 bekleyen onay. Sınırlar: ≤20 mesaj, ≤20000 karakter, yalnız metin (görsel/ses reddedilir), `maxTokens` ≤2048, dakikada 5 istek. Model yalnız yerel Ollama (`electron/ai/ai.cjs` `sampleOnce`); yanıt o MCP sunucusuna gider (KVKK: yurt dışına çıkmaz, sunucu senin tanımladığın program). Proje klasöründeki sunucuda ayar kullanıcı yapılandırmasına yazılamaz (güven parmak izine girer).

## Harici istemciye yazma araçları (04.12.2026)
NovaCode MCP sunucusu `writeTools` anahtarı açılırsa `write_file` ve `replace_in_file` sunar (`mcphost:writes`). Varsayılan kapalı ve listelenmez. Her çağrı onay penceresine düşer (`kind: host-write`); önce yol doğrulaması (çalışma klasörü dışı, `.env`/gizli dosya, `.git` engelli → kullanıcıya sorulmaz), onay mekanizması yoksa her zaman reddedilir. Komut çalıştırma aracı hiçbir koşulda yok.

## Ağ koruması (04.12.2026) — `electron/security/netguard.cjs`
OAuth ve MCP HTTP trafiği `createGuard().fetch` üzerinden geçer: ana makine adı çözülür, **herhangi bir** adres özel/loopback/link-local/CGNAT/multicast/ULA/IPv4-eşlemeli/NAT64/6to4/Teredo/dokümantasyon ise reddedilir; bağlantı çözülen IP'ye **sabitlenir** (DNS rebinding'e karşı); yönlendirme izlenmez. IP adresi/`localhost` yalnız kullanıcı bunu açıkça yazdıysa ya da `allowPrivateNetwork: true` ise serbest. Sınır: çözümle-sonra-sabitle istek başınadır.

## Dayanıklılık eklemeleri (04.12.2026)
HTTP kopmasında ve süresi dolan oturumda (404 + oturum kimliği) otomatik geri bağlanma (üstel bekleme); `type: "sse"` eski SSE aktarımı ve Streamable HTTP 400/404/405 verirse otomatik eski SSE'ye düşme (endpoint yalnız aynı origin).

## Bağlayıcılar sayfası ve plugin içe aktarma (09.12.2026)
Bağlayıcılar ve Eklentiler **bağımsız pencere** (`ConnectorsWindow.tsx` portal modal, `bg-black/55 backdrop-blur-md`; `ConnectorsHost.tsx` `nova:connectors` olayıyla açar, `App.tsx` + `AgentApp.tsx` köküne bağlı, Agent Window nav düğmesi olayı gönderir). Sol: Bağlayıcılar/Eklentiler sekmesi + kategoriler; sağ: arama + animasyonlu kartlar, bağlayıcı kartına tıklayınca ayrıntı (uzun 8 dilli `about`, resmi site, bağlanınca gerçek araç listesi). Katalog `src/services/connectorCatalog.ts` (11 uzak MCP; `desc`/`about` 8 dil, `site`, `brand`). Resmî logolar `src/assets/brands/*.svg` (Simple Icons CC0 v16.40.0, resmi renk `brandIcons.ts`, CSS mask + beyaz karo; Context7 logosuz → harf karosu). "Bağlan" = `connectorConfig.ts` ile kullanıcı `mcp.json`'a ekle (`mcp:saveConfig`) → `mcp:start` → durum `auth` ise `mcp:login`. GitHub belirteçle girer (`${input:github_pat}`, parola girdisi, diske yazılmaz). "Bağlantıyı kes" = çıkış + durdur + yapılandırmadan sil. Kataloğa ait olmayan sunucular "Özel" kart; "Özel bağlayıcı ekle" ad + https adres alır.
Eklentiler sekmesi = **gerçek zamanlı GitHub pazaryeri** (`electron/mcp/mcp-market.cjs`, IPC `mcp:marketList` / `mcp:marketResolve`): `.claude-plugin/marketplace.json` yalnız `api.github.com` contents API'sinden (anonim, token yok, `redirect:error`, 15 sn, ≤ 2 MB, 10 dk bellek önbelleği) okunur. Varsayılan `anthropics/claude-plugins-official` (~313 eklenti, kategorili); kullanıcı kendi `sahip/depo` pazaryerini ekler (localStorage `nova.market.repos`, en çok 10). Depo adı `REPO_RE` (nokta-yalnız parça `..` reddedilir), kaynak yalnız önbellekteki girdiden çözülür (arayüz adres veremez); kaynak türleri: göreli yol, `git-subdir`, `url` (yalnız github.com), satır içi `mcpServers`. Çözüm `.claude-plugin/plugin.json` + `.mcp.json`; yalnız https url sunucuları önerilir (komut, başlık/env, kullanıcı:parola atlanır; komut/beceri/kanca eklentileri için dürüst "uzak sunucu yok" mesajı). "Ekle" sunucuları `<eklenti>-<sunucu>` adıyla `addMany` + `saveConfig` + `start` (gerekirse `login`) yapar. Eski yerel klasör içe aktarma (`mcp-plugin.cjs`, `mcp:pluginScan`, `pickDir`) ve yerel "Eklentiler" sistemi (`agentPlugins.ts`, `AgentPlugins.tsx`, `plg*` anahtarları) kaldırıldı. KVKK: pazaryeri okuması anonim (GitHub, yurt dışı), kullanıcı verisi gitmez. Testler: `connectors.test.cjs`, `mcp-market.test.cjs` (sahte fetch + güvenlik).
Bağlı sayılma: `isLinked` = durum `ready` VE (OAuth yok / `signedIn` / belirteç girdisi); girişsiz `ready` (bazı sunucular initialize'ı girişsiz kabul eder) `needsLogin` → "Giriş yap" düğmesi, "Bağlı" filtresi/sayacı ve araç listesi gösterilmez. Logo gösterimi: `brandIcons.ts` SVG'yi `import.meta.glob(?raw)` ile alıp resmi rengi `fill` olarak gömer, data URI ile `<img>` (CSP `img-src data: https:` uyumlu). Eklenti kartında `githubAvatar(homepage)` ile GitHub sahibinin avatarı (`github.com/<sahip>.png`, anonim, `referrerPolicy=no-referrer`); yüklenemezse harf karosu.

- 10.12.2026: Girişsiz (OAuth) MCP "bağlı" sayılmaz; tek kural `isMcpLinked` (mcpSummary.ts), nokta rengi `mcpDotState`, katalog logosu `McpBrandMark`.

- 10.12.2026: `CustomizationsWindow` MCP sekmesi ana-detay oldu: satır `sel` seçer, sağda mevcut `McpDetail` (lazy; Genel bakış/Araçlar/Kaynaklar/İstemler/Güvenlik/Günlük) + logo/durum başlığı; `@3xl` altında liste/ayrıntı sırayla (geri oku). Yeni metin yok (mevcut anahtarlar).

- 10.12.2026: Supabase kataloğa `token: { input: 'supabase_pat' }` ile belirteç bağlayıcısı oldu (OAuth tarayıcı izni hesapta organizasyon yoksa tamamlanmıyordu; hata kodu arayüzde gizli kalıyordu, `cnSignInFail` genel). Eski OAuth'lu kayıt başlıkları içermez: kaldır + yeniden bağla. Doğrulanmadı: gerçek sbp_ belirteciyle uçtan uca (kullanıcı girer).

- 10.12.2026: Ajan araç çağrısı oturum izni: `McpManager.callFromAgent` onay bilgisine `server`, `mcpTool`, `destructive` ekler (`ai:approval` olayı → `Approval` tipi); renderer `src/services/mcpSessionAllow.ts` (Map<sohbetOturumu, Set<sunucu\0araç>>, bellek) ile `AIAssistant.tsx` içinde izinli + yıkıcı olmayan çağrıyı kendiliğinden onaylar (`api.approve`) ve kartta "otomatik · İzni kaldır" gösterir. Sampling/host-write onayları (`McpApprovalDialog`) kapsam DIŞI. Karar: DECISIONS.md 10.12.2026. Test: `mcp-session-allow.test.cjs`.

- 10.12.2026: Bağlanma iptali/aşamalar/test/geri alma: `McpServer.stage` (input|connect|tools; `setState` starting dışında temizler) `list()` ile `McpServerInfo.stage`; IPC `mcp:cancel` (sunucunun bekleyen `prompt`larını `askServer` eşlemesiyle kapatır + `stop`), `mcp:test` (`tools/list` süresini ölçer, veri değiştirmez). `mcpRemove.ts` kaldırma öncesi yapılandırma metnini bellekte 8 sn tutar (`getUndo/subscribeUndo/undoRemove`, `restoreServers` aynı adlı güncel kayda dokunmaz), `McpUndoToast.tsx` App + AgentApp kökünde. `McpApprovalDialog` yeniden stillendi (logo, z-245); oturum boyu otomatik izin KASITLI eklenmedi (sampling/yazma onayları her seferinde; veri güvenliği). Ajanın MCP araç çağrısı onayı AI modülündedir, burada değişmedi. Bağlayıcı ayrıntısında veri notu (`mcpDataNote`) ve Supabase self-hosted uyarısı (`mcpSelfHostSupabase`). Testler: `mcp-undo.test.cjs`.

- 10.12.2026: Belirteç rehberi: `src/services/tokenGuides.ts` (`tokenGuideFor(sunucuAdı)`: GitHub ayrıntılı 5 adım + izinler + "bu değil" notu, Supabase/Notion/Linear/Sentry/Vercel/Figma/Cloudflare/Asana için ad+sayfa+yol ve ortak 4 adımlık şablon, bilinmeyende şablon ve adres yok; hepsi 8 dil), `TokenGuideBody.tsx` (soru penceresi + Bağlayıcılar ayrıntısı ortak). "Sayfayı aç" = IPC `mcp:openTokenPage`, yalnız `electron/mcp/token-pages.cjs` sabit listesiyle BİREBİR eşleşen https adres (sorgu/benzer alan reddedilir; `token-guides.test.cjs` listeyle rehber adreslerinin aynı olduğunu denetler). Yeni rehber eklerken iki dosyayı birlikte güncelle. `McpAskDialog` yeniden tasarlandı (logo, animasyonlu adımlar, göster/gizle, önek uyarısı, dar ekranda alt alta düğmeler). Kaldır/onay: `window.confirm` yerine satır altı onay kutusu (AgentWindow, McpSettings, ConnectorsWindow); bağlantıyı kesme de onaylı. Sunucu: belirteçli (`def.inputs`) sunucu 401/403 verirse `inputVals` silinir, durum `error` ("belirteç reddedildi"), OAuth önerilmez (eskiden yanlış değer önbellekte kalıp tekrar gönderilirdi). `tools/list` ve `resources|prompts` paralel (`Promise.all`). Gizlilik: belirteç yalnız bellekte, rehber hiçbir ağ isteği atmaz.

- 10.12.2026: `mcp:event` `prompt` (belirteç/elicitation) `aiWindow()` ile görünür ajan penceresine gider; `McpAskDialog` yalnız `App.tsx`'te bağlıydı → Agent Window'da GitHub PAT istemi görünmez, 5 dk (`ELICIT.promptMs`) "Bağlanıyor…" kalırdı. `AgentApp.tsx` artık `McpAskDialog`'u da bağlar; z-index 240 (ConnectorsWindow 230'un üstünde). KURAL: MCP olayı dinleyen her kök pencereye soru penceresi bağlanmalı.

- 10.12.2026: Sunucu kaldırma: `src/services/mcpRemove.ts` (`removeMcpServers`: çıkış + durdur + `removeServer` ile tek `saveConfig`; yalnız `source === 'user'`, `isRemovable`; `isNotConnected` = hazır ve girişi tamam değil). Arayüz: sol liste (`AgentWindow.tsx`) satır başına çöp kutusu (iki tık onay) + "Bağlı olmayanları kaldır" (`window.confirm`), Ayarlar > MCP (`McpSettings.tsx`) kart düğmesi + toplu düğme. Metinler `uiTextMcp.ts` (`mcpRemove*`, 8 dil). Çalışma alanı sunucuları silinmez (dosyası proje içinde). Veri: yalnız yerel yapılandırma değişir, dışarı veri gitmez.

- 10.12.2026: Katalog: Atlassian (`/v1/mcp`) ve Asana (`/v2/mcp`; eski `/sse` 410 Gone) eklendi. Sunucu GitHub girişi testi: `syncserver-github.test.cjs`.

- 11.12.2026: OAuth yenilemesi (`mcp-oauth.cjs` `refresh`) yalnız invalid_grant/invalid_client/unauthorized_client/invalid_token ile kaydı siler; ağ/5xx hatasında kayıt kalır. Oturum süresi (ör. 30 gün) sunucunun refresh token ömrüne bağlıdır, istemci uzatamaz.
- 11.12.2026: `mcp-store.cjs` okuma hatasında boş haritayı diske yazmaz (eski hata: geçici safeStorage/çözme hatası sonraki yazımda tüm oturumları siliyordu); bozuk dosya `.bak` olarak yedeklenir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[settings]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[testing]]
- **İlgili notlar:** [[src/assets/brands/README|src/assets/brands/README]]
- **Kullanıcı belgesi:** [[Yapay-Zeka-Asistani]] · [[docs/wiki/AI-Assistant|AI-Assistant]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
