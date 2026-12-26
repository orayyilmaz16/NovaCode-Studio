---
action: mcp
purpose: MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir
reads: [CLAUDE, PROJECT, STATE, security-kvkk, ai-assistant, settings, i18n]
writes: [CHANGELOG, DECISIONS, STATE, testing]
watches: [electron/mcp/mcp-ide-server.cjs, src/components/IdeMcpPanel.tsx, electron/mcp/, src/components/McpPanel.tsx, src/services/mcpStore.ts, src/components/ConnectorsHost.tsx, src/components/ConnectorsIcon.tsx, src/components/ConnectorsWindow.tsx, src/components/McpActivity.tsx, src/components/McpApprovalDialog.tsx, src/components/McpAskDialog.tsx, src/components/McpBrandMark.tsx, src/components/McpDetail.tsx, src/components/McpSettings.tsx, src/components/McpUndoToast.tsx, src/components/McpWindow.tsx, src/services/connectorCatalog.ts, src/services/connectorConfig.ts, src/services/mcpDiagnose.ts, src/services/mcpRemove.ts, src/services/mcpSessionAllow.ts, src/services/mcpSignInError.ts, src/services/mcpSummary.ts, src/services/mcpTemplate.ts]
enforcedBy: [scripts/tests/mcp-ide-server.test.cjs, scripts/tests/mcp-tool-policy.test.cjs, scripts/tests/mcp.test.cjs, scripts/tests/mcp-diagnose.test.cjs, scripts/tests/mcp-host.test.cjs, scripts/tests/mcp-linked.test.cjs, scripts/tests/mcp-market.test.cjs, scripts/tests/mcp-oauth.test.cjs, scripts/tests/mcp-session-allow.test.cjs, scripts/tests/mcp-sidebar.test.cjs, scripts/tests/mcp-template.test.cjs, scripts/tests/mcp-transport.test.cjs, scripts/tests/mcp-undo.test.cjs, scripts/tests/token-guides.test.cjs, scripts/tests/connectors.test.cjs]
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

## Kural: sunucu araçları kullanıcı onayı olmadan çağrılmaz (14.12.2026)
Bağlanınca hiçbir sunucu aracı otomatik çağrılmaz; araç çağrısı yalnız kullanıcı eylemi ya da onaylı ajan çağrısıyla olur. Sunucu `readOnlyHint` ve araç adını kendi bildirir, bu yüzden güvenlik kararı buna dayandırılmaz. "Bağlı hesap" satırı bu nedenle kaldırıldı (bkz. [[DECISIONS]]); hesap bilgisi gerekirse kullanıcı bağlayıcıyı kendi hesabından doğrular.

## Açık işler
Sampling'de ses içeriği (yerel Ollama modelleri ses almıyor; açıkça reddedilir). MCP belirtiminde `resources/write` yoktur: kaynak yazma/düzenleme sunucunun **araçlarıyla** yapılır, bu yüzden ayrı bir özellik eklenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[settings]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[testing]]
- **İlgili notlar:** [[src/assets/brands/README|src/assets/brands/README]]
- **Kullanıcı belgesi:** [[Yapay-Zeka-Asistani]] · [[docs/wiki/AI-Assistant|AI-Assistant]]
- **Ayrıntı notları:** [[mcp-baglayicilar]] · [[mcp-gecmis]] · [[mcp-protokol]]
- **Denetleyen testler:** `mcp-ide-server.test.cjs`, `mcp-tool-policy.test.cjs`, `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs`
- **İzlediği kod:** `electron/mcp/mcp-ide-server.cjs`, `src/components/IdeMcpPanel.tsx`, `electron/mcp/`, `src/components/McpPanel.tsx`, `src/services/mcpStore.ts`, `src/components/ConnectorsHost.tsx`, `src/components/ConnectorsIcon.tsx`, `src/components/ConnectorsWindow.tsx`, `src/components/McpActivity.tsx`, `src/components/McpApprovalDialog.tsx`, `src/components/McpAskDialog.tsx`, `src/components/McpBrandMark.tsx`, `src/components/McpDetail.tsx`, `src/components/McpSettings.tsx`, `src/components/McpUndoToast.tsx`, `src/components/McpWindow.tsx`, `src/services/connectorCatalog.ts`, `src/services/connectorConfig.ts`, `src/services/mcpDiagnose.ts`, `src/services/mcpRemove.ts`, `src/services/mcpSessionAllow.ts`, `src/services/mcpSignInError.ts`, `src/services/mcpSummary.ts`, `src/services/mcpTemplate.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×1)
- **Açık işler:** [[20261226-180944-is-yuku-7-dilim-76-4f25|26.12.2026 · is-yuku-7-dilim-76]]: pip-audit ciddiyet bilgisi vermez; köprü asar içinden çalışmaz (repodan node ile); gerçek… · [[20261226-133311-is-yuku-7-dilim-60-517c|26.12.2026 · is-yuku-7-dilim-60]]: sembol/terminal çıktısı araçları, resources/prompts, stdio kipi yok; gerçek bir MCP istem… · [[20261226-061013-is-yuku-7-dilim-39-71bd|26.12.2026 · is-yuku-7-dilim-39]]: sunucu bazında toplu kapatma, çalışma alanı başına politika, 'her zaman izin ver' bilerek…
- **Son devir notları:** [[20261226-134110-is-yuku-7-dilim-61-8167|26.12.2026 · is-yuku-7-dilim-61]]
- **İlgili kararlar (tahmini):** [[DECISIONS#26.12.2026 — Açık işler pip-audit desteği (G52), IDE MCP kaynakları ve stdio köprüsü (G60)|26.12.2026 — Açık işler: pip-audit desteği (G52), IDE M…]] · [[DECISIONS#26.12.2026 — NovaCode yerel MCP sunucusu (G60) salt okunur, loopback, belirteçli, her açılışta kapalı (yeni bağımlılık yok, veri cihazdan çıkmaz)|26.12.2026 — NovaCode yerel MCP sunucusu (G60): salt ok…]] · [[karar-2026-12#21.12.2026 — Ajan geçmişine adım düzeyi çizelge (kurucu onayı)|21.12.2026 — Ajan geçmişine adım düzeyi çizelge (kurucu…]] · [[karar-2026-12#14.12.2026 — MCP "Bağlı hesap" satırı kaldırıldı (bağlanınca sunucu aracını otomatik çağırmak güvenli değil)|14.12.2026 — MCP: "Bağlı hesap" satırı kaldırıldı (bağl…]] · [[karar-2026-12#14.12.2026 — MCP yıkıcılık bildirmeyen araç yıkıcı sayılır; sohbet silinince izin temizlenir; giriş hata kodu anlamlı mesaj|14.12.2026 — MCP: yıkıcılık bildirmeyen araç yıkıcı say…]]
- **Son sürümler (tahmini):** [[v1.26.2]] · [[v1.26.1]] · [[v1.26.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Araç izin matrisi (G59)
Ayrıntı sekmesinden her MCP aracı **ajana kapatılabilir** (`mcp-tool-policy.json`, `{sunucuAdı: [araç…]}`, kullanıcı klasörü, yalnız yerel). Kapalı araç `toolDefs`'ten çıkar (ajan görmez) ve `callFromAgent` başında da reddedilir (onay bile sorulmaz). **Yalnız kısıtlar**: onay kuralları gevşemez, 'her zaman izin ver' yok. Bozuk dosya araçları gizlemez. IPC `mcp:setToolBlocked` tür doğrular. Açık: sunucu bazında toplu kapatma, çalışma alanı başına politika yok.

## NovaCode'u yerel MCP sunucusu olarak sunma (G60)
`electron/mcp/mcp-ide-server.cjs` + Ayarlar > Yapay zekâ paneli (`IdeMcpPanel.tsx`; IPC `ai:ideMcpStatus/ideMcpSet`). Dışarıdan gelen istemciler için; yukarıdaki bölümler NovaCode'un istemci olduğu yönü anlatır.
- **Varsayılan kapalı**, her uygulama açılışında kapalı başlar (kalıcı değil); açmak `confirmed: true` ister (onay metni: bağlanan program dosyaları kendi AI/sunucusuna gönderebilir, sorumluluk onda).
- Yalnız `127.0.0.1`, rastgele port; `Authorization: Bearer` (192 bit, her açışta yenilenir, bellekte, sabit zamanlı karşılaştırma); `Origin` başlıklı istek ve loopback olmayan `Host` reddedilir (tarayıcı/DNS rebinding); yalnız `POST /mcp`, ≤64 KB, toplu istek yok, dakikada 120 çağrı.
- Araçlar yalnız `list_dir`, `read_file`, `search_text` (salt okunur); yollar `resolveInRoot` (kök içi, sembolik bağ kaçışı yok, gizli dosya yok); çıktı `scrubSecrets` + 100 KB kırpma. Yazma/komut/terminal aracı **yok**.
- KVKK: veri bu cihazdan çıkmaz (loopback); bağlanan istemcinin işlemesi kullanıcının sorumluluğunda. Saklama: yok.
- Sınır: sembol/terminal çıktısı araçları yok; kaynak (resources) ve istem (prompts) sunulmaz; stdio kipi yok (yalnız loopback HTTP); gerçek bir istemciyle (ör. başka bir IDE) elle denenmedi.

**IDE MCP — kaynaklar ve stdio (26.12.2026, G60):** `resources/list` (kök dizin dosyaları ≤100, gizli/yoksayılan süzülür), `resources/templates/list` (`novacode://workspace/{path}`), `resources/read` (read_file ile aynı yol doğrulaması, sır maskesi, kırpma; yalnız bu şema). stdio için `electron/mcp/mcp-stdio-bridge.cjs`: satır satır JSON-RPC'yi YALNIZ `http://127.0.0.1|localhost:<port>/mcp` adresine iletir (başka adres/kimlikli URL reddedilir), URL ve belirteç `NOVA_MCP_URL`/`NOVA_MCP_TOKEN` ortamından okunur, hata yanıtına belirteç yazılmaz. Test: `mcp-ide-server.test.cjs`.
