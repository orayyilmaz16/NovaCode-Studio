---
type: ayrinti
parent: mcp
purpose: Kaynaklar/istemler, OAuth 2.1, sampling, NovaCode'u MCP sunucusu olarak açma, yazma araçları ve ağ koruması ayrıntıları
status: güncel
---
# MCP: protokol özellikleri

> Üst aksiyon: [[actions/mcp|mcp]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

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

## Sampling (04.12.2026) — kullanıcı onaylı
Sunucu `sampling/createMessage` ile istemcinin yerel modelinden yanıt isteyebilir. **Varsayılan kapalı**; sunucu başına `sampling: true` (Ayarlar → MCP onay kutusu, `mcp:setOption`) gerekir, yoksa yetenek bildirilmez ve istek -32601 döner. Etkinse **her istek** onay penceresine (`McpApprovalDialog`) düşer: sunucu adı + tam içerik önizlemesi; Esc/120 sn zaman aşımı = reddet; en çok 5 bekleyen onay. Sınırlar: ≤20 mesaj, ≤20000 karakter, yalnız metin (görsel/ses reddedilir), `maxTokens` ≤2048, dakikada 5 istek. Model yalnız yerel Ollama (`electron/ai/ai.cjs` `sampleOnce`); yanıt o MCP sunucusuna gider (KVKK: yurt dışına çıkmaz, sunucu senin tanımladığın program). Proje klasöründeki sunucuda ayar kullanıcı yapılandırmasına yazılamaz (güven parmak izine girer).

## Harici istemciye yazma araçları (04.12.2026)
NovaCode MCP sunucusu `writeTools` anahtarı açılırsa `write_file` ve `replace_in_file` sunar (`mcphost:writes`). Varsayılan kapalı ve listelenmez. Her çağrı onay penceresine düşer (`kind: host-write`); önce yol doğrulaması (çalışma klasörü dışı, `.env`/gizli dosya, `.git` engelli → kullanıcıya sorulmaz), onay mekanizması yoksa her zaman reddedilir. Komut çalıştırma aracı hiçbir koşulda yok.

## Ağ koruması (04.12.2026) — `electron/security/netguard.cjs`
OAuth ve MCP HTTP trafiği `createGuard().fetch` üzerinden geçer: ana makine adı çözülür, **herhangi bir** adres özel/loopback/link-local/CGNAT/multicast/ULA/IPv4-eşlemeli/NAT64/6to4/Teredo/dokümantasyon ise reddedilir; bağlantı çözülen IP'ye **sabitlenir** (DNS rebinding'e karşı); yönlendirme izlenmez. IP adresi/`localhost` yalnız kullanıcı bunu açıkça yazdıysa ya da `allowPrivateNetwork: true` ise serbest. Sınır: çözümle-sonra-sabitle istek başınadır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[mcp]]
- **Kardeş notlar:** [[mcp-baglayicilar]] · [[mcp-gecmis]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
