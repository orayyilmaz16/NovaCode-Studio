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

- [[20261225-202955-cpu-profil-6d87|feat · CPU profil yorumlayıcı]]
- [[20261225-202216-surum-taslagi-a556|feat · Sürüm notu taslağı]] → [[versioning]] · [[release]] · [[source-control]]
- [[20261225-201314-sohbet-dallari-161c|feat · Sohbet dalları]] → [[source-control]]
- [[20261225-195932-yorumdan-kod-2379|feat · Yorumdan kod üret]] → [[source-control]]
- [[20261225-195144-belge-yorumu-1cd7|feat · Belge yorumu üretici]] → [[source-control]]
- [[20261225-194022-cokme-analizi-b0cc|feat · Çökme günlüğü analizi]]
- [[20261225-192103-kullanim-istatistikleri-0416|feat · Yerel kullanım istatistikleri]] → [[settings]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[preview]]
- [[20261225-191036-istem-surumleme-8d52|feat · İstem sürümleme]] → [[templates]] · [[versioning]] · [[http-client]]
- [[20261225-183327-yer-imleri-7b49|feat · Sohbet yer imleri]] → [[editor-tools]]
- [[20261225-181325-ileti-duzenle-296a|feat · İletiyi düzenle]]
- [[20261225-180034-sesli-okuma-af15|feat · Sesli yanıt okuma]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-175010-gorev-gecmisi-0123|feat · Görev geçmişi]] → [[preview]]
- [[20261225-173915-baglam-setleri-21eb|feat · Bağlam setleri]] → [[brain-maintenance]]
- [[20261225-173203-dusunme-izi-3de9|improve · Düşünme izi]]
- [[20261225-172435-sohbet-json-4de3|feat · Sohbet JSON dışa/içe aktarma]] → [[testing]]
- [[20261225-171334-enjeksiyon-uyarisi-4844|feat · Prompt-enjeksiyon uyarısı]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[preview]]
- [[20261225-170120-satir-ici-duzenleme-46be|feat · Satır içi düzenleme]] → [[source-control]] · [[qa-agile]]
- [[20261225-163616-gorev-panosu-97b1|feat · Ajan görev panosu]] → [[agent-board]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[explorer]]
- [[20261225-153138-gorev-sablonlari-d4ae|feat · Görev şablonları]] → [[templates]] · [[testing]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-152225-test-kurtarma-04d2|improve · Test kurtarma döngüsü]] → [[preview]] · [[testing]]
- [[20261225-143253-pr-taslagi-6517|feat · PR taslağı]] → [[source-control]] · [[explorer]] · [[git-github]]
- [[20261225-135418-kod-ai-karti-1a80|feat · Seçili kod için yapay zekâ kartı]] → [[docs/brain/actions/audit|audit]] · [[performance]] · [[explorer]]
- [[20261225-133709-terminal-nl-komut-1656|feat · Doğal dilden komut]] → [[terminal]] · [[source-control]] · [[versioning]]
- [[20261225-131003-terminal-hata-kopyala-5168|feat · Hataları kopyala]] → [[agent-board]]
- [[20261225-130109-ajan-degisen-rozet-8acd|feat · Ajan değişiklik rozetleri]] → [[explorer]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-124259-todo-panosu-f7ef|feat · TODO panosu]] → [[source-control]] · [[versioning]] · [[agent-board]]
- [[20261225-123534-ret-gerekcesi-32df|feat · Gerekçeli ret]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-122644-surukle-birak-anma-1494|feat · Sürükle-bırak]] → [[explorer]]
- [[20261225-121859-codeql-maskeli-metin-4409|docs · CodeQL]]
- [[20261225-121110-sorun-ai-acikla-384e|feat · Sorunlar panelinde yapay zekâ]] → [[source-control]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[explorer]]
- [[20261225-120437-baglam-anmalari-dee7|feat · @ bağlam anmaları]] → [[brain-maintenance]] · [[source-control]]
- [[20261225-115457-ajan-akis-9dea|feat · Ajan akışı]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[testing]]
- [[20261225-113951-ajan-guvenlik-katmani-21a4|feat · Ajan güvenliği]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[source-control]] · [[versioning]]
- [[20261225-082018-uc-iyilestirme-5a66|feat · Üç iyileştirme]] → [[terminal]] · [[brain-maintenance]] · [[search-palette]]
- [[20261225-073140-sablon-paketi-bc47|feat · Şablon paketi]] → [[templates]] · [[preview]] · [[qa-agile]]
- [[20261225-072424-yeniden-adlandir-onizleme-e458|feat · Önizlemeli yeniden adlandırma]] → [[preview]] · [[lsp]] · [[qa-agile]]
- [[20261225-070656-etkilesimli-rebase-70c2|feat · Etkileşimli rebase]] → [[merge-conflicts]] · [[source-control]] · [[git-github]]
- [[20261225-065442-baglam-gostergesi-b955|improve · Bağlam göstergesi]] → [[brain-maintenance]] · [[security-kvkk]] · [[terminal]]
- [[20261225-065441-pr-paneli-fa25|feat · Pull request paneli]] → [[git-github]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[terminal]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
