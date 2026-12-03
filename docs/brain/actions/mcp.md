---
action: mcp
purpose: MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir
reads: [CLAUDE, PROJECT, STATE, security-kvkk, ai-assistant, settings, i18n]
writes: [CHANGELOG, DECISIONS, STATE, testing]
triggers: ["mcp", "model context protocol", "mcp sunucu", "araç sunucusu", "mcp.json"]
---
# Aksiyon: MCP istemcisi (04.12.2026)

IDE, VS Code'daki gibi **MCP istemcisi**dir: sunuculara bağlanır, araçlarını listeler ve yapay zekâ ajanına `mcp__<sunucu>__<araç>` adıyla verir. (NovaCode'un kendisini MCP sunucusu olarak dışa açmak bu sürümün kapsamı dışındadır; açık iş.)

## Mimari
- `electron-mcp.cjs` (saf Node, Electron'a bağımlı değil): `McpManager` (yapılandırma, güven, yaşam döngüsü, rapor) + `McpServer` (tek bağlantı: stdio **ya da** Streamable HTTP). Yeni bağımlılık yok; JSON-RPC 2.0 elle yazıldı (protokol `2025-06-18`).
- IPC: `mcp:list/start/stop/restart/trust/logs/getConfig/saveConfig/report` + `mcp:event` (durum, `give-up`). Preload `mcp`, tipler `src/types.ts` (`McpServerInfo`).
- AI: `electron-ai.cjs` `getMcp()` ile hazır sunucuların araçlarını `TOOLS`'a ekler; `runTool` varsayılan dalı `mcp__` önekini `callFromAgent`'e yollar.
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

## Açık işler
Kaynaklar (`resources/*`) ve istem şablonları (`prompts/*`); OAuth'lu uzak sunucular; NovaCode'u MCP sunucusu olarak açma; sohbet panelinde MCP araç kartı özel görünümü.
