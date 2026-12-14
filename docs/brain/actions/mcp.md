---
action: mcp
purpose: MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir
reads: [CLAUDE, PROJECT, STATE, security-kvkk, ai-assistant, settings, i18n]
writes: [CHANGELOG, DECISIONS, STATE, testing]
watches: [electron/mcp/, src/components/McpPanel.tsx, src/services/mcpStore.ts]
enforcedBy: [scripts/tests/mcp.test.cjs, scripts/tests/mcp-account.test.cjs, scripts/tests/mcp-diagnose.test.cjs, scripts/tests/mcp-host.test.cjs, scripts/tests/mcp-linked.test.cjs, scripts/tests/mcp-market.test.cjs, scripts/tests/mcp-oauth.test.cjs, scripts/tests/mcp-session-allow.test.cjs, scripts/tests/mcp-sidebar.test.cjs, scripts/tests/mcp-template.test.cjs, scripts/tests/mcp-transport.test.cjs, scripts/tests/mcp-undo.test.cjs, scripts/tests/token-guides.test.cjs, scripts/tests/connectors.test.cjs]
triggers: ["mcp", "model context protocol", "mcp sunucu", "araç sunucusu", "mcp.json"]
type: aksiyon
---
# Aksiyon: MCP istemcisi (04.12.2026)

> **Ayrıntı notları (12.12.2026'da bölündü):** [[mcp-baglayicilar]] (Bağlayıcılar sayfası, plugin içe aktarma), [[mcp-protokol]] (kaynaklar/istemler, OAuth 2.1, sampling, sunucu olarak açma, ağ koruması), [[mcp-gecmis]] (hızlı kenar çubuğu, kapatılan boşluklar). Kural, güvenlik sınırı ve doğrulama burada; konu ayrıntısı ayrıntı notunda.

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
4a. **Oturum izni (14.12.2026):** "bu oturumda bu araca izin ver" yalnız sunucunun `destructiveHint=false` ya da `readOnlyHint` bildirdiği araçlarda sunulur; `destructiveHint` bildirmeyen araç (`unannotated`) MCP şartnamesinin varsayılanıyla yıkıcı sayılır. Sohbet silinince o sohbetin izinleri bellekten silinir (`sessionAllowClear`). Bedeli: açıklama bildirmeyen sunucularda izin düğmesi çıkmaz (her çağrıda onay).
4b. **Giriş hatası (14.12.2026):** `mcp:login` hata kodu `signInErrorKey` ile zaman aşımı / tarayıcı açılamadı / istemci kaydı yok mesajına eşlenir; bilinmeyen kod genel mesaja düşer (sunucu metni arayüze sızmaz).
5. Günlük ve rapor gizli değerlerden (verilen env/başlık değerleri, `sk-`/`ghp_`/Bearer kalıpları) temizlenir; stdout/stderr satırı ≤ 4 MB, sonuç 24 000 karakterle kesilir; araç açıklaması 1000 karakter (istem enjeksiyonu yüzeyi küçük tutulur).
6. KVKK: araç çağrısı girdileri/çıktıları kullanıcının tanımladığı sunucuya gider (uzak sunucuda yurt dışı aktarım olabilir; hukuki sebep kullanıcının açık yapılandırması, saklama sunucunun kendisindedir). Uygulama MCP verisini analitiğe/AI'ya kendiliğinden göndermez.

## Dayanıklılık ve "otomatik düzeltme"
- Beklenmedik kapanış/hata → geri çekilmeli yeniden bağlanma (1, 2, 4, 8, 16 sn; 5 deneme, 60 sn kararlı çalışınca sayaç sıfırlanır). Hak bitince `give-up` olayı, kartta uyarı.
- `notifications/tools/list_changed` araç listesini kendiliğinden yeniler; istek zaman aşımı 60 sn (başlangıç 30 sn) ve iptalde `notifications/cancelled`.
- Sorun **kendiliğinden issue açmaz** (dış gönderim ve KVKK nedeniyle): ayarlardaki "Tanı raporunu kopyala" gizli değerlerden temizlenmiş rapor üretir, kullanıcı issue'ya yapıştırır.

## Durdurma ve yeniden deneme (12.12.2026)
`stop()` her çağrıda `gen` sayacını artırır; `start()` denemesi başladığında sayaç değerini alır ve bekleyen istek reddedilince/`resolveInputs` dönünce sayaç değiştiyse sonucu **yok sayar** (bağlanırken "durdur" eskiden durumu `error` yapıyordu). Çöken sunucuda `fail()` iki yoldan gelir (süreç `exit` + `start()` `catch`); yeniden deneme zamanlayıcısı kurulmadan önce öncekini iptal eder ve geri çağrı `wantRun`/`gen` kontrol eder (eskiden sızan zamanlayıcı, kullanıcı durdurduktan sonra sunucuyu yeniden başlatıyordu). Testler: `mcp.test.cjs` ("bağlanırken durdurulan…", "durdur→yeniden başlat…", "çöken sunucu durdurulunca…"); üçü de düzeltme olmadan düşer.

## Test
`scripts/tests/mcp.test.cjs` + `mcp-mock-server.cjs`: doğrulama, güven modeli, el sıkışma/sayfalama, hata/iptal/zaman aşımı, ortam süzme, günlük temizleme, çökme sonrası yeniden bağlanma, `list_changed`, HTTP (JSON+SSE, oturum, başlık açılımı, DELETE).

## Sohbet paneli
MCP araç kartları "sunucu › araç" etiketi, fiş simgesi ve **MCP** rozetiyle görünür; durum şeridinde de aynı etiket.

## Bağlı hesap bilgisi (14.12.2026)
Bağlanınca (`ready`), sunucunun araç listesinde salt-okunur (`readOnlyHint: true`), zorunlu girdisiz ve adı `get_me` / `whoami` / `get_current_user` / `get_authenticated_user` / `current_user` olan bir araç varsa **bir kez, arka planda** çağrılır (`electron/mcp/mcp-account.cjs`, 8 sn zaman aşımı). Çıktı JSON ise yalnız `login`, `username`, `user_name`, `handle`, `name` alanı (iç içe `user`/`data`/`viewer` dahil) okunur, en çok 80 karakter, kontrol karakteri ve `<>` temizlenir; **e-posta ve diğer alanlar okunmaz**, serbest metin gösterilmez. Değer `info.account` olarak yalnız bellekte durur: diske yazılmaz, günlüğe düşmez, yapay zekâya gönderilmez, yeniden bağlanınca sıfırlanır. Arayüz: ayrıntı panelinde "Bağlı hesap" satırı (`McpDetail.tsx`, `mxLblAccount`). Hata ya da araç yoksa satır görünmez, bağlantı etkilenmez.
**KVKK:** veri = hesap kullanıcı adı; amaç = hangi hesapla bağlı olduğunu göstermek; hukuki sebep = kullanıcının kendi bağlantısı (ek rıza gerekmez, yeni aktarım yok); saklama = yalnız bellek, oturum boyunca; yurt dışı aktarım = yeni yok (istek zaten kullanıcının bağlandığı sunucuya gider, yeni dış adres açılmadı, `egress` envanteri değişmedi). Test: `scripts/tests/mcp-account.test.cjs`.

## Açık işler
Sampling'de ses içeriği (yerel Ollama modelleri ses almıyor; açıkça reddedilir). MCP belirtiminde `resources/write` yoktur: kaynak yazma/düzenleme sunucunun **araçlarıyla** yapılır, bu yüzden ayrı bir özellik eklenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[settings]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[testing]]
- **İlgili notlar:** [[src/assets/brands/README|src/assets/brands/README]]
- **Kullanıcı belgesi:** [[Yapay-Zeka-Asistani]] · [[docs/wiki/AI-Assistant|AI-Assistant]]
- **Ayrıntı notları:** [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]]
- **Denetleyen testler:** `mcp.test.cjs`, `mcp-account.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs`
- **İzlediği kod:** `electron/mcp/`, `src/components/McpPanel.tsx`, `src/services/mcpStore.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261214-114653-mcp-gercek-belirtec-497f|14.12.2026 · mcp-gercek-belirtec]]: ayrıntı panelinde Bağlı hesap satırının gerçek GitHub sunucusunda göründüğünü bir kez göz… · [[20261214-112846-mcp-bagli-hesap-6c5c|14.12.2026 · mcp-bagli-hesap]]: gerçek GitHub belirteciyle uçtan uca deneme (eski-00) kullanıcıda; gerçek GitHub MCP sunu… · [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]]: CodeQL uyarılarının main'de kapandığı PR birleşince panelden görülecek; eski-00 (gerçek G… · [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]]: arka plan tam koşuda yük altında zamanlama hâlâ gözlenmeli; Obsidian'da gözle denenmedi.
- **İlgili kararlar (tahmini):** [[DECISIONS#14.12.2026 — MCP bağlı hesap bilgisi sunucunun kendi salt-okunur "ben kimim" aracından (hesap sorgusu yerine)|14.12.2026 — MCP: bağlı hesap bilgisi sunucunun kendi s…]] · [[DECISIONS#14.12.2026 — MCP yıkıcılık bildirmeyen araç yıkıcı sayılır; sohbet silinince izin temizlenir; giriş hata kodu anlamlı mesaj|14.12.2026 — MCP: yıkıcılık bildirmeyen araç yıkıcı say…]] · [[DECISIONS#12.12.2026 — Kararsız `mcp` testi iki gerçek MCP hatasını gösterdi; koşucuya "kararsız" raporu|12.12.2026 — Kararsız `mcp` testi iki gerçek MCP hatası…]] · [[DECISIONS#12.12.2026 — Sohbette `/` araçları sunucuya göre, `@` eklentileri listeler; MCP kenar çubuğu ayrıntılı|12.12.2026 — Sohbette `/` araçları sunucuya göre, `@` e…]] · [[DECISIONS#10.12.2026 (Ajan MCP araç çağrısında "bu oturumda bu araca izin ver")|10.12.2026 (Ajan MCP araç çağrısında "bu oturumda bu ar…]]
- **Son sürümler (tahmini):** [[v1.26.1]] · [[v1.26.0]] · [[v1.25.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
