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

- [[20261226-094312-referans-kitaplik-627b|feat · Referans kitaplık]] → [[doc-sync]]
- [[20261226-093157-kasa-notlari-bolundu-6cb2|docs · Kasa notları bölündü]] → [[terminal]] · [[git-github]] · [[monitoring]]
- [[20261226-091021-oturumdan-ders-1a6b|feat · Oturumdan ders çıkarma]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[qa-agile]]
- [[20261226-085746-ajan-panosu-kanban-eaa5|feat · Ajan panosu görünümü]] → [[agent-board]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[preview]]
- [[20261226-084811-yanit-karsilastirma-c234|feat · Model karşılaştırma]] → [[settings]]
- [[20261226-083344-model-onerileri-b563|feat · Önerilen yerel modeller]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[smart-welcome]]
- [[20261226-082030-commit-bolme-a220|feat · Commit bölme önerisi]] → [[git-github]] · [[smart-welcome]]
- [[20261226-080845-cakisma-ai-onerisi-7d6f|feat · Çakışmada yapay zekâ önerisi]] → [[merge-conflicts]] · [[agent-board]] · [[docs/brain/actions/audit|audit]]
- [[20261226-075901-kod-inceleme-3e0b|feat · Yapay zekâ ile kod inceleme]] → [[security-kvkk]] · [[git-github]] · [[terminal]]
- [[20261226-074837-env-maske-0dd3|feat · .env değerleri maskeli]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[collab-invite]] · [[search-palette]]
- [[20261226-073222-adli-duzenler-65e1|feat · Adlandırılmış düzenler]] → [[debugging]] · [[search-palette]] · [[terminal]]
- [[20261226-071947-aciklama-modeli-f57d|feat · Açıklama ve özet için ayrı model]] → [[settings]]
- [[20261226-071234-ai-klavye-onay-b2cc|feat · Klavyeyle onay ve ekran okuyucu]] → [[ci-cd]] · [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261226-070500-gecmis-kaynak-60af|feat · Geçmişte değişikliği kim yaptı]] → [[versioning]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[source-control]]
- [[20261226-065407-ai-palet-komutlari-9bb2|feat · Paletten yapay zekâ komutları]] → [[performance]] · [[search-palette]] · [[docs/brain/actions/audit|audit]]
- [[20261226-061012-mcp-arac-kapat-903c|feat · MCP aracını ajana kapat]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[mcp]]
- [[20261226-054644-sembol-arama-4091|feat · Çalışma alanında sembol ara]] → [[search-palette]]
- [[20261226-053732-hafiza-katmanlari-7333|feat · Hafıza katmanları]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[brain-maintenance]]
- [[20261226-052550-baglam-onerisi-bf5d|feat · Akıllı bağlam seçici]] → [[brain-maintenance]] · [[smart-welcome]]
- [[20261226-051819-kapsam-bosluklari-68a0|feat · Kapsam boşluğu avcısı]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[source-control]] · [[testing]]
- [[20261226-051052-satir-gecmisi-5739|feat · Satırın geçmişi]] → [[git-github]] · [[source-control]]
- [[20261226-045824-sohbet-ozeti-5aa7|feat · Uzun sohbet özeti]] → [[brain-maintenance]] · [[settings]]
- [[20261225-202955-cpu-profil-6d87|feat · CPU profil yorumlayıcı]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
