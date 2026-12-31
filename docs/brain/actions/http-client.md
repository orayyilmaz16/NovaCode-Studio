---
action: http-client
purpose: .http / .rest istemcisi (editörde "İsteği gönder"), Markdown içinde Mermaid diyagramı
reads: [CLAUDE, PROJECT, STATE, security-kvkk, mcp, preview, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/dev/http-client.cjs, src/services/httpClient.ts, src/services/httpFile.ts, src/components/MermaidBlock.tsx]
enforcedBy: [scripts/tests/http-client.test.cjs]
triggers: ["http", "rest", "istek gönder", "REST client", "mermaid", "diyagram"]
type: aksiyon
status: güncel
---
# Aksiyon: REST istemcisi (.http) ve Mermaid

## .http istemcisi
- Dosya: `.http` / `.rest` (dil kimliği `http`, Monarch renklendirme `src/services/httpClient.ts`). Her isteğin üstünde CodeLens "İsteği gönder"; komut `nova.sendHttp`.
- Biçim (`src/services/httpFile.ts`, saf işlevler): `###` ayırıcı, `@ad = değer` değişken, `{{ad}}` yerine koyma (özyineleme en çok 5 tur), `# @name`, `#`/`//` yorum, ilk satır `YÖNTEM adres [HTTP/x]`, başlıklar, boş satır, gövde. Ortam değişkeni/`.env` OKUNMAZ (sır sızıntısı riski).
- Gönderme ana süreçte: `electron/dev/http-client.cjs`, kanal `http:send`, `netguard.createGuard().fetch`. Genel internet serbest; yerel/özel ağ yalnız adres açıkça `localhost`/IP ise (`explicitPrivate`). Alan adı çözülüp adrese sabitlenir (DNS rebinding kapalı), yönlendirme izlenmez, `file:`/kimlik bilgili adres reddedilir.
- Sınırlar: 30 sn, 1 MB istek gövdesi, 2 MB yanıt (kesilir), 50 başlık; başlıkta CRLF/NUL reddedilir; `Host`, `Content-Length`, `Connection`, `Transfer-Encoding`, `Upgrade` atılır. İkili yanıt gösterilmez.
- Yanıt `nova:open-text` ile adsız sekmede (`response-<durum>.http`) açılır; diske yazılmaz. Hata metni yalnız kod (adres/yanıt günlüğe girmez).
- **KVKK:** veri = kullanıcının yazdığı istek (başlık/gövde sır içerebilir); amaç = kullanıcının istediği API çağrısı; hukuki sebep = kullanıcının açık eylemi (tıklama); saklama = yok (bellekte, sekme kapanınca gider); yurt dışı = kullanıcının seçtiği adrese göre. Hiçbir analitik/log yok.

## Mermaid
- `src/components/MermaidBlock.tsx`; `Markdown.tsx` içinde ```` ```mermaid ```` çiti buna yönlenir (önizleme ve YZ sohbeti).
- Bağımlılık `mermaid` (yeni): neden = elle yazılmış alt küme yerine standart sözdizimi. Tembel `import()`; ana paket boyutu değişmedi (index 365 KB), `check-bundle` geçti. Çıktı SVG: `securityLevel: 'strict'`, htmlLabels kapalı, DOMPurify, `<img data:>` içinde çizilir (betik/bağlantı çalışmaz). Ağ isteği yok.
- Çizimler sıralıdır (zincir), yazarken 300 ms bekler.

## Doğrulama
- `scripts/tests/http-client.test.cjs`: ayrıştırıcı, doğrulama, yerel sunucuyla uçtan uca (yönlendirme izlenmez, 2 MB kesme, ikili, özel ağ reddi).
- Mermaid: gerçek Electron penceresinde çizim ve DOMPurify sonrası etiketlerin korunduğu denendi (17.12.2026).
- `npm run live:check` (gerçek Electron + CDP): `.http` dosyasında CodeLens görünür; Monaco CodeLens tıklamayı `mousedown/mouseup/click` dizisiyle alır; yanıt `response-200.http` sekmesinde JSON girintili açılır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[mcp]] · [[preview]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Denetleyen testler:** `http-client.test.cjs`
- **İzlediği kod:** `electron/dev/http-client.cjs`, `src/services/httpClient.ts`, `src/services/httpFile.ts`, `src/components/MermaidBlock.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[debugging]] (kod ×1)
- **İlgili kararlar (tahmini):** [[karar-2026-12#17.12.2026 — güvenlik .http istemcisi ve Mermaid; App.tsx bölmesi 2. dilim|17.12.2026 — [güvenlik  .http istemcisi ve Mermaid; App…]]
- **Son sürümler (tahmini):** [[v1.28.0]] · [[v1.25.1]] · [[v1.15.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Boyut ölçümü (17.12.2026)
- Mermaid'siz/Mermaid'li aynı yapılandırmayla `vite build`: `dist` 33,2 MB → 35,8 MB, yani Mermaid payı **2,6 MB (222 dosya, ≈%7,8)**; ana paket (`index`) değişmez, parçalar yalnız ilk diyagramda iner. Elektron paketine aynen girer.

**Bkz:** [[templates]] (REST şablonu hazır `requests.http` ile başlar).
