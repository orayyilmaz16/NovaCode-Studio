---
action: templates
purpose: Başlangıç şablonları: seçilen üst klasörün altında yeni proje klasörü oluşturup açar
reads: [CLAUDE, PROJECT, STATE, security-kvkk, explorer, http-client, notebook, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/workspace/templates.cjs, src/components/NewProjectDialog.tsx, src/i18n/uiTextTemplates.ts]
enforcedBy: [scripts/tests/templates.test.cjs]
triggers: ["şablon", "template", "yeni proje", "new project", "başlangıç"]
type: aksiyon
---
# Aksiyon: Başlangıç şablonları

## Akış
- Dosya menüsü ve komut paleti → "Şablondan yeni proje…" (`src/services/newProject.ts` olayı) → `NewProjectDialog` (tembel yüklenir): şablon + proje adı.
- "Oluştur ve aç": ana süreç işletim sistemi diyaloğuyla ÜST klasörü seçtirir, `üst/ad` klasörünü oluşturur, dosyaları yazar, `fsIpc.openWorkspace` ile açar (son klasörlere yazılır, izleyici kurulur). Yeni klasör güvenilmez başlar: güven penceresi normal akıştan gelir.
- Şablonlar (7): `web`, `node`, `python`, `http` (.http istemcisi örneği), `notebook` (.ipynb), `api` (bağımlılıksız Node HTTP sunucusu, YALNIZ 127.0.0.1'de dinler), `notes` (Markdown + Mermaid). Hiçbir şablon sürüm sabitli bağımlılık içermez (kurulum yok). İçerik `electron/workspace/templates.cjs` içinde sabittir.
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
- **Denetleyen testler:** `templates.test.cjs`
- **İzlediği kod:** `electron/workspace/templates.cjs`, `src/components/NewProjectDialog.tsx`, `src/i18n/uiTextTemplates.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Açık işler:** [[20261218-080418-sablon-davet-pano-devcontainer-d4fe|18.12.2026 · sablon-davet-pano-devcontainer]]: Dev Container tam uzaktan geliştirme (sunucu ajanı) yapılmadı; ajan panosunda kilit yok y…
- **İlgili kararlar (tahmini):** [[DECISIONS#18.12.2026 — Şablonlar, davet, ajan panosu, Dev Container (dar kapsam, güvenlik öncelikli)|18.12.2026 — Şablonlar, davet, ajan panosu, Dev Contain…]]
- **Son sürümler (tahmini):** [[v1.16.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
