# Sürüm notu parçaları

Kullanıcıya görünen her değişiklik için **bu klasöre yeni bir dosya** ekle; `CHANGELOG.md`'nin `Unreleased` bölümünü elle düzenleme (PR'lar orada çakışıyordu).

```
npm run changelog:add -- --tag fix --slug kisa-ad --tr "**Başlık:** metin" --en "**Title:** text"
```

Dosya biçimi (`<zaman>-<ad>.md`):

```
### tr

- [fix] **Başlık:** metin

### en

- [fix] **Title:** text
```

Etiketler: `feat` `fix` `perf` `improve` `security` `breaking` `docs`. Sürüm hazırlanırken (`scripts/release.mjs prepare`) parçalar `CHANGELOG.md`'deki yayımlanmamış maddelerle birleşir ve **silinir**. Kural: `docs/brain/actions/versioning.md`.

<!-- vault:index:start -->
## Parçalar (otomatik)

- [[20261224-093058-git-bisect-rehberi-fee4|feat · Bisect rehberi]] → [[git-github]] · [[wiki]]
- [[20261224-093052-git-stash-yonetimi-980c|feat · Stash yönetimi]] → [[source-control]]
- [[20261224-093047-git-iki-surum-fark-c023|feat · İki sürüm karşılaştırma]] → [[source-control]] · [[versioning]]
- [[20261224-093042-git-arama-suzgec-9bd0|feat · Geçmişte arama ve süzgeç]] → [[source-control]] · [[versioning]] · [[git-github]]
- [[20261224-092827-a11y-audit-acik-tema-ekranlar-32c1|improve · Erişilebilirlik denetimi]] → [[extensions]] · [[docs/brain/actions/audit|audit]] · [[terminal]]
- [[20261224-092826-kontrast-acik-tema-37a3|fix · Kontrast]] → [[settings]] · [[search-palette]] · [[ui-design]]
- [[20261224-092825-secenek-gruplari-ok-tuslari-a8e2|improve · Klavye]] → [[templates]] · [[qa-agile]] · [[explorer]]
- [[20261224-092823-agent-window-terminal-yz-sor-4daa|improve · Ajanlar penceresi terminali]] → [[terminal]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-092822-onay-penceresi-ortak-652d|improve · Onay pencereleri]] → [[devcontainer]] · [[git-github]] · [[source-control]]
- [[20261224-092821-textbuffer-son-satir-sonu-91ec|fix · Ajan satır düzenleme]] → [[editor-tools]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[text-buffer]]
- [[20261224-090300-git-sayfalama-yurutme-biti-bcb8|improve · Büyük blok sayfalama ve yürütme biti]] → [[explorer]] · [[git-github]] · [[terminal]]
- [[20261224-090256-git-kenar-cubugu-satir-secimi-2cd1|feat · Fark editöründe satır seçimi]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[source-control]]
- [[20261224-090252-git-cakisma-cozucu-8313|feat · Çakışma çözücü]] → [[merge-conflicts]] · [[agent-board]] · [[source-control]]
- [[20261224-085911-kim-nerede-rozeti-f0b8|feat · Ortak düzenlemede "bu dosyada" rozeti]] → [[explorer]] · [[collab-invite]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-085908-csv-dosyaya-aktar-b6f4|feat · CSV dosyaya aktarma]] → [[data-viewers]] · [[notebook]]
- [[20261224-085902-gorsel-karsilastirma-b6b7|feat · Görsel karşılaştırma]] → [[data-viewers]]
- [[20261224-085858-sqlite-sutun-suzme-aca2|feat · SQLite sütun süzme]] → [[sqlite-viewer]] · [[explorer]] · [[data-viewers]]
- [[20261224-085847-json-akisli-okuma-a581|feat · Büyük JSON akışla açılır]] → [[docs/brain/actions/audit|audit]]
- [[20261224-084312-eklenti-workspace-search-b49e|feat · Eklenti API'sine `workspace.search`]] → [[extensions]] · [[explorer]] · [[performance]]
- [[20261224-084311-eklenti-sablonu-5630|feat · Eklenti şablonu oluştur]] → [[extensions]] · [[templates]] · [[search-palette]]
- [[20261224-084309-eklenti-yavas-yoksay-747b|feat · "Yavaş" eklenti uyarısını eklenti bazında kapat]] → [[extensions]] · [[settings]] · [[performance]]
- [[20261224-084308-eklenti-bellek-esikleri-28f9|feat · Eklenti bellek eşikleri ayarlanabilir]] → [[extensions]] · [[settings]]
- [[20261224-083754-nova-ext-araci-3c32|feat · nova-ext aracı]] → [[extensions]] · [[testing]]
- [[20261224-083753-eklenti-imza-dogrulama-e832|feat · Eklenti imzası ve yazar onayı]] → [[extensions]] · [[testing]] · [[versioning]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
