---
type: ayrinti
parent: mcp
purpose: Hızlı kenar çubuğu ile 04.12.2026 boşluk kapatma turları ve dayanıklılık eklemeleri
status: güncel
---
# MCP: kenar çubuğu ve kapatılan boşluklar

> Üst aksiyon: [[actions/mcp|mcp]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Hızlı kenar çubuğu (04.12.2026)
**Ayrıntılı satır (12.12.2026, kurucu isteği):** satır = logo (`McpBrandMark` + `resolveMcpBrand`: katalog kimliği, uzak adresin kayıtlı alan adı, stdio paket adı; dosya yolları yok sayılır; yoksa baş harf karosu) + köşede durum noktası + ad + proje rozeti + ikinci satırda araç sayısı/aşama/kısa durum. Açınca: **Neden** kutusu (`diagnoseMcp`/`classifyMcpError`, `src/services/mcpDiagnose.ts`: ana süreç hata metinlerini 21 nedene ayırır, her birine 8 dilde açıklama `uiTextMcpDx.ts` ve tek eylem: güven ver / giriş / yeniden dene (`mcp:restart`) / ayarlarda düzelt), ham hata metni, deneme sayısı; bilgi listesi (sunucu adı+sürüm+protokol, yerel/uzak (+SSE), komut/adres `safeTarget` ile maskeli: adreste sorgu/parça/kullanıcı bilgisi yok, komut satırında `--token=`, `--api-key X`, `ghp_`/`sk-` vb. ve 32+ karakterlik değerler •••; tanım yeri; uzak sunucuda giriş durumu); yetenekler (araç/kaynak/istem, salt okunur/yıkıcı sayıları, sampling/elicitation); araçlar işaretli (12 + "daha fazla"); eylemler Yeniden başlat, Bağlantıyı test et (`mcp:test`), Günlük (son 40 satır, ana süreçte zaten `scrub`'lı). Test: `mcp-diagnose.test.cjs` (62 denetim).
Etkinlik çubuğunda (Eklentiler'in altında) **MCP** simgesi (`PlugZap`) ve kenar çubuğu paneli (`McpPanel`): sunucu satırı = durum noktası + ad + araç sayısı + tek tıklık eylem (güven → başlat → durdur / giriş), satır açılınca durum, hata ve araç adları; üstte yenile ve "MCP ayarlarını aç"; altta NovaCode MCP sunucusu anahtarı. Rozet: ilgi bekleyen (güvensiz, giriş bekleyen, hatalı) varsa onların sayısı (sarı/kırmızı), yoksa çalışan sayısı (yeşil); devre dışı sunucular ilgi istemez. Görünüm menüsü ve komut paletinde de "MCP sunucuları" var. Yalnız Electron'da görünür (web sürümünde `mcp` API yok).
Mimari: saf mantık `src/services/mcpSummary.ts`; tek `mcp:event` aboneliği olan dış depo `src/services/mcpStore.ts` (`useSyncExternalStore`; durum değişince yalnız rozet/panel yeniden çizilir, `App` değil); `McpActivity.tsx` (simge+rozet), `McpPanel.tsx` (lazy). Analitik: `mcp` sekmesi izinli olay olmadığı için **sayılmaz** (KVKK kapsamı genişlemedi). Test: `scripts/tests/mcp-sidebar.test.cjs`.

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

## Dayanıklılık eklemeleri (04.12.2026)
HTTP kopmasında ve süresi dolan oturumda (404 + oturum kimliği) otomatik geri bağlanma (üstel bekleme); `type: "sse"` eski SSE aktarımı ve Streamable HTTP 400/404/405 verirse otomatik eski SSE'ye düşme (endpoint yalnız aynı origin).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[mcp]]
- **Kardeş notlar:** [[mcp-baglayicilar]] · [[mcp-protokol]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
