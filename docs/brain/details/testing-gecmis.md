---
type: ayrinti
parent: testing
purpose: Doğrulama aksiyonunun tarihli geçmişi: denetim düzeltmeleri, Test sekmesi, ana süreç modülleri, render sayımı, Agent Window testleri
---
# Doğrulama: geçmiş düzeltmeler ve tarihli ayrıntılar

> Üst aksiyon: [[actions/testing|testing]] (sıra, kurallar ve doğrulama orada). Bu not o aksiyonun tarihli ayrıntı bölümleridir; yeni kural üst aksiyona yazılır.

## Denetim düzeltmeleri (17.11.2026)
Yeni testler: `paths.test.cjs` (yol doğrulama, symlink), `fs-handlers.test.cjs` (fs:* IPC işleyicileri: çalışma klasörü sınırı, bağ kaçışı, geçersiz yol, onaylı dış dosyalar; electron taklit edilir, #168 kısmi), `secrets.test.cjs` (secrets:has/get/set: yalnız collabToken renderer'a, AI anahtarı reddedilir, diskte düz metin yok, şifreleme yokken yazılmaz; safeStorage taklit edilir), `ipc-contract.test.cjs` (preload ↔ ana süreç kanal sözleşmesi, statik tarama: invoke/send/on ↔ handle/on/send, kayıt tekrarı, dinamik kanal, ham ipcRenderer; uyarılar kullanılmayan kanalları listeler), `ai-security.test.cjs`, `syncserver.test.cjs` (sync sunucusu sertleştirme).

- Test dosyalarında sahte anahtar/özel anahtar değerleri kaynakta bütün yazılmaz, çalışma zamanında birleştirilir (`check-hygiene.mjs` sır taraması kaynakta eşleşme görmesin; bkz. `ai-security.test.cjs`).

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
Yeni testler: `services.test.cjs` (saf servisler, Vite SSR ile `.ts` yükleme), `i18n.test.cjs` (909+ anahtar 8 dil, yer tutucu, `MSG` tablosu; kullanılmayan anahtar yalnız uyarı), `electron-misc.test.cjs` (ext/llm/search saf kısımları), `replace.test.cjs`, `trust.test.cjs`, `preview-csp.test.cjs`, `history.test.cjs`, `snippets.test.cjs`, `keybindings.test.cjs`. Windows'ta sembolik bağ oluşturulamadığı için ilgili senaryolar atlanır. (28.11.2026: bu boşluklar kapandı; bkz. «#168 kapanışı» bölümü.)

## Uygulama içi Test sekmesi (21.11.2026)
Alt paneldeki Test sekmesi kullanıcı projesinin testlerini çalıştırıp özetler (bkz. [[terminal]]); ayrıştırıcı `src/services/testParse.ts`. Yeni runner eklenirse özet satırı deseni oraya eklenir ve örnek çıktıyla denenir.
**Canlı koşu (04.12.2026):** testler `electron/dev/testrun.cjs` ile ana süreçte çalışır (IPC `testrun:start/cancel`, olay `testrun:event`); durum `src/services/testRunStore.ts`, arayüz `TestPanel.tsx`; canlı satırlar `liveTests`, nihai özet `finalSummary`. Terminale yazılmaz. Testler: `testrun.test.cjs`, `testparse.test.cjs`.
**YZ köprüsü:** "Yapay zekâ ile düzelt" `src/services/aiBridge.ts` ile asistana istek bırakır (`nova:ai-ask`; asistan tembel yüklendiği için istek bekler, kipe geçilince gönderilir). `/test` slash komutu `nova:run-tests` olayıyla App'te testleri başlatır. Hata çıktısı yalnız yerel Ollama'ya gider.

## #168 kapanışı: ana süreç modülleri (28.11.2026)
Üretim kodu değiştirilmedi. Modüller `electron`, `electron-updater`, global `fetch` ve `package.json` taklidiyle (`Module._load`) yüklenir; issue'nun öngördüğü ayıklama (refactor) gerekmedi ([[DECISIONS]]).
- `update.test.cjs` (electron-update, 34 kontrol): geliştirme kanalında güncelleyici ve ağ yok; kurulum yalnız hazır paket için ve tek kez (`quitAndInstall(false, true)`); indirme sürerken gelen denetim olayı durumu geri almaz; hatalar `checksum` / `no-release` / `network` / `failed` koduna çevrilir; Hakkında'daki Electron sürümü sayısal karşılaştırmayla seçilir ve 6 saat önbelleğe alınır; `app:openLink` yalnız https ve kimlik bilgisiz adresleri açar.
- `github.test.cjs` (electron-github, 73 kontrol): cihaz akışı (bekleme, yavaşlatma, onay, red, süre dolumu, iptal, geçici ağ hatası); güvenilmeyen doğrulama adresi (host, şema) reddedilir; token yalnız şifreli yazılır, şifreleme yoksa diske yazılmaz; açılışta geri yükleme, yenileme ve geçersiz yenileme token'ının temizlenmesi; PR / yeni depo / commit yazarı / depo durumu girdi ve hata yolları; 401'de oturum temizlenir; token yalnız `api.github.com`a gider ve hiçbir renderer bildirimine girmez.
- `preload.test.cjs` (electron-preload, dinamik yükleme): tek köprü `electronAPI`; ham `ipcRenderer` açılmaz; her yöntemin kanalları `ad:eylem`; yakınlaştırma 0.8–1.5 ile sınırlı ve aynı değer tekrar uygulanmaz; dinleyici aboneliği kaldırılır.
- `electron-llm.cjs` yok: yerleşik model 18.11.2026'da kaldırıldı; #168'in llm maddesi kapsam dışı.
- Doğrulama: beş bilinçli bozulma (doğrulama adresi host kontrolü, şifreleme koruması, kurulum koşulu, sürüm karşılaştırması, yakınlaştırma sınırı) geçici bir kopyada denendi; her biri ilgili testte başarısız oldu. Repo dosyaları bu sırada değiştirilmedi.
- Test kaynağında sır görünümlü sahte değer bırakılmaz: jetonlar çalışma zamanında birleştirilir (`fake(...)`), çünkü hijyen adımı (`check-hygiene.mjs`) `token = '…'` biçimini "olası sır" sayar. Host denetimi URL ayrıştırmayla (`new URL(u).hostname`) yapılır; alt dize eşleşmesi CodeQL'in "Incomplete URL substring sanitization" uyarısına yol açar. Bu iki kural PR #198'de CI'yi durdurmuştu.

## Render sayımı: ayar sürüklemesi (#169, 28.11.2026)
- Üretim derlemesi `minify` kapalı alınır (bileşen adları korunur), statik sunucuyla açılır; Edge headless `--remote-debugging-port` ile CDP'ye bağlanılır. Ayrı derleme dizini kullanılır; çalışan `electron:dev` oturumunun Vite önbelleğine dokunulmaz.
- Sayfa açılmadan önce React DevTools global kancası enjekte edilir (`Page.addScriptToEvaluateOnNewDocument`). `onCommitFiberRoot` her commit'te fiber ağacını gezer; `PerformedWork` (bayrak 1) taşıyan fonksiyon, forwardRef ve memo bileşenleri sayılır.
- Kaydırıcı sürüklemesi native `value` setter ve `input` olayıyla adım adım simüle edilir. `uiZoom` gibi `deferred` kaydırıcılar yalnız bırakınca yazar; bu yüzden ölçüme uygun değildir. Ayar modalı önce ilgili kategoriye gidilerek açılır (`nav` düğmeleri).
- Uyarı: bayrağı eski kalan fiber'lar yanlış sayılabilir. Bir önceki commit'e bakan filtre bazı gerçek çizimleri de düşürdü (Terminal örneği); bu yüzden ham sayım raporlanır.
- Kapsam: yalnız web sürümü ölçülür (`electron` yok). Geçici dosyalar repoya girmez.

- `scripts/tests/settings-search.test.cjs` — ayar araması: aksan/ı-İ katlama, VE mantığı, puan sırası, kaba eşleşme, vurgu aralıkları, hız (200 kayıt × 300 sorgu < 400 ms).
- `scripts/tests/mcp.test.cjs` (+ `mcp-mock-server.cjs`) — MCP istemcisi: yapılandırma, güven, stdio/HTTP, hata/iptal, yeniden bağlanma, ortam süzme.
- `scripts/tests/mcp-oauth.test.cjs` — MCP OAuth: PKCE, state, kayıt, yenileme, çıkış, SSRF, zaman aşımı, şifreli depo.
- `scripts/tests/netguard.test.cjs` — ağ koruması: özel adres sınıfları, DNS çözümü, adres sabitleme, yönlendirme, zaman aşımı.
- `scripts/tests/mcp-transport.test.cjs` — HTTP kopma/oturum sona erme yeniden bağlanması, eski SSE ve otomatik geri düşme, Streamable HTTP dinleme akışı (Last-Event-ID, HTTP üzerinden yanıt).
- `scripts/tests/mcp.test.cjs` ayrıca: sampling, elicitation (hassas alan, doğrulama, hız sınırı), `${input:…}`, resources/subscribe.
- `scripts/tests/mcp-template.test.cjs` — MCP URI şablonu (RFC 6570 alt küme), yerel görsel model seçimi, `sampleOnce` görsel dönüşümü.
- `scripts/tests/mcp-sidebar.test.cjs` — MCP kenar çubuğu: özet/rozet/hızlı eylem, dış depo, panel+simge çıktısı, 8 dil metin bütünlüğü, App entegrasyonu kayma koruması.
- `scripts/tests/mcp-host.test.cjs` — NovaCode MCP sunucusu: token/Host/Origin, hız/boyut sınırı, salt-okunur araçlar, yol kaçışı, uçtan uca istemci.

## Agent Window testleri (07.12.2026)
`scripts/tests/agent-window.test.cjs`: ayrı pencere, IPC beyaz listesi, simge dosyaları, eklenti bütçesi, sabit "Agent Window" adı denetlenir.

## 18.12.2026 turu

- **IPC girdi kapısı (18.12.2026):** `scripts/ipc-reviewed.json` elle incelenmiş, gövdesinde doğrulama işareti görünmeyen 24 işleyiciyi NEDENİYLE listeler (çoğu `guard()` sarmalayıcısı, `String(id)` ile harita araması, `=== true` karşılaştırması). `ipc-input-report.test.cjs` gerçek depoda işaretsiz her işleyicinin bu listede olmasını ve listede bayat kanal olmamasını şart koşar: **yeni doğrulamasız IPC işleyici sessizce giremez**. Tarayıcı `branchOk/refOk/tagOk/safeRelPaths/applyCommit/fromMain/guard(e/id(x)` yardımcılarını doğrulama sayar (57 → 24 → 0 bekleyen). İnceleme sonucu: gerçek açık bulunmadı.

- **Test süresi (18.12.2026):** tek başına `ports` 6,4 sn, `git-branchops` 16,6 sn, `release` 12,3 sn; tam koşuda `ports` 33 sn'ye çıkar (CPU yarışı, netstat/PowerShell). Çalıştırıcı zaten en yavaşı önce + paralel çalıştırır; kalan maliyet gerçek git/süreç başlatma. Güvenli ucuz kazanç bulunamadı, dokunulmadı.

- **Canlı denetim kararsızlığı (18.12.2026):** `live-check` .http CodeLens adımı 4 koşuda 1 kez düştü (sağlayıcı kaydı model açılışından geç). Çözüm: ilk 15 sn çizilmezse başka sekmeye geçip dönülür ve bir kez daha beklenir; ardışık 4 koşu geçti. Aynı hata tekrarlanırsa sağlayıcı kaydını (`httpLens`) incele.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[testing]]
- **Kardeş notlar:** [[elle-test-rehberi]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
