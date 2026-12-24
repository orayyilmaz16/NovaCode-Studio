---
action: templates
purpose: Başlangıç şablonları: seçilen üst klasörün altında yeni proje klasörü oluşturup açar
reads: [CLAUDE, PROJECT, STATE, security-kvkk, explorer, http-client, notebook, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/workspace/templates.cjs, src/components/NewProjectDialog.tsx, src/i18n/uiTextTemplates.ts]
enforcedBy: [scripts/tests/templates.test.cjs, scripts/tests/template-fresh.test.cjs]
triggers: ["şablon", "template", "yeni proje", "new project", "başlangıç"]
type: aksiyon
---
# Aksiyon: Başlangıç şablonları

## Akış
- Dosya menüsü ve komut paleti → "Şablondan yeni proje…" (`src/services/newProject.ts` olayı) → `NewProjectDialog` (tembel yüklenir): şablon + proje adı.
- "Oluştur ve aç": ana süreç işletim sistemi diyaloğuyla ÜST klasörü seçtirir, `üst/ad` klasörünü oluşturur, dosyaları yazar, `fsIpc.openWorkspace` ile açar (son klasörlere yazılır, izleyici kurulur). Yeni klasör güvenilmez başlar: güven penceresi normal akıştan gelir.
- Şablonlar (9): `web`, `node`, `python`, `http` (.http istemcisi örneği), `notebook` (.ipynb), `api` (bağımlılıksız Node HTTP sunucusu, YALNIZ 127.0.0.1'de dinler), `notes` (Markdown + Mermaid), `react` (React + Vite, `npm install` gerekir; dev sunucusu yalnız 127.0.0.1; yaşam döngüsü betiği yok), `flask` (tek dosya Flask, `pip install -r requirements.txt`; yalnız 127.0.0.1:5000, debug kapalı). `react` ve `flask` bağımlılık bildirir ama proje oluştururken HİÇBİR kurulum yapılmaz; kurulumu kullanıcı kendi terminalinde çalıştırır (ağ erişimi uygulamadan değil kullanıcının komutundan gelir; KVKK: uygulama veri göndermez). Sürümler depodaki kendi package.json sürümleriyle uyumlu aralıklardır (`^`), Flask `>=3.1,<4`. İçerik `electron/workspace/templates.cjs` içinde sabittir.
- Kanallar: `tpl:list`, `tpl:create` (preload `templates`).

## Güvenlik
1. Renderer yol göndermez: üst klasörü yalnız `dialog.showOpenDialog` verir.
2. Ad: `^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$`, `..` yok, Windows aygıt adları (CON, NUL…) yok, nokta/boşlukla bitmez; diyalogdan ÖNCE denetlenir.
3. `mkdir` (özyinelemesiz) var olan klasör/dosyada `EEXIST` verir: üzerine yazılmaz. Her dosya `wx` bayrağıyla yazılır; yol hedef klasörün içinde kalmak zorundadır.
4. Komut çalıştırılmaz, bağımlılık kurulmaz, ağa çıkılmaz. Yeni bağımlılık yok.

## KVKK
Veri yalnız yerel dosya sistemine yazılır; hiçbir şey gönderilmez ve analitiğe düşmez (yalnız proje adı kullanıcı tarafından yazılır, saklanmaz).

## Test
`scripts/tests/templates.test.cjs`: ad doğrulama, üzerine yazmama, içerik geçerliliği (package.json, nbformat 4), sahte diyalogla IPC akışı, preload/ana süreç kaydı, 8 dil.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[explorer]] · [[http-client]] · [[notebook]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Denetleyen testler:** `templates.test.cjs`, `template-fresh.test.cjs`
- **İzlediği kod:** `electron/workspace/templates.cjs`, `src/components/NewProjectDialog.tsx`, `src/i18n/uiTextTemplates.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×1)
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Eklenti API ikinci tur bellek eşiği ayarı, "yavaş" yok-say, şablon (nova-ext init), workspace.search (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Eklenti API ikinci tur: bellek eşiği ayarı…]] · [[DECISIONS#23.12.2026 — Yapay zekâ/ayarlar/önizleme ikinci tur sohbette arama, parametreli şablon, iletiden şablon, şablonu klasöre yaz, tema dışa/içe aktarma, ayar farkı, Markdown tablo/görev/kopyala, önizleme→editör kaydırma (veri cihazdan çıkmaz)|23.12.2026 — Yapay zekâ/ayarlar/önizleme ikinci tur: so…]] · [[DECISIONS#23.12.2026 — Yapay zekâ/ayarlar/önizleme kayıtlı istem şablonları, Ayarlar "Değiştirilenler", Markdown içindekiler + eşzamanlı kaydırma (veri cihazdan çıkmaz)|23.12.2026 — Yapay zekâ/ayarlar/önizleme: kayıtlı istem…]] · [[DECISIONS#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]] · [[karar-2026-12#18.12.2026 — Kabul listesi son kullanma, şablon güncelliği, bilinçli yapılmayanlar|18.12.2026 — Kabul listesi son kullanma, şablon güncell…]]
- **Son sürümler (tahmini):** [[v1.34.0]] · [[v1.30.0]] · [[v1.16.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Şablon güncelliği (18.12.2026)
`scripts/template-fresh.mjs` + `.github/workflows/template-fresh.yml` (haftalık, pazartesi): react şablonunun npm aralıkları `npm view`, flask'ın `requirements.txt` aralığı `pip index versions` ile sorulur; karşılayan yayımlanmış sürüm yoksa iş kırmızı olur ve "CI hata bildirimi" tek issue açar. Betikte URL yoktur (egress envanteri değişmez); depo içeriği ve kişisel veri gönderilmez, yalnız paket adı + aralık sorulur. Aralık/ayrıştırma saftır: `template-fresh.test.cjs`. Yerel çalıştırmada sanal ortamda pip yoksa Flask satırı "sürüm listesi alınamadı" der (CI'da python3 pip ile gelir).
