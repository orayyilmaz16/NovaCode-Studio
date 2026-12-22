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

- [[20261222-183929-gezgin-ozellikler-kopyala-a57b|feat · Gezgin]] → [[explorer]]
- [[20261222-182641-sekme-bolme-kancasi-ae45|docs · App.tsx bölmesi]] → [[ci-cd]]
- [[20261222-181314-test-kararlilik-79e3|docs · Testler]] → [[explorer]] · [[motion]] · [[ui-design]]
- [[20261222-181313-gezgin-geri-al-olustur-klavye-ec6a|improve · Gezgin]] → [[explorer]]
- [[20261222-173030-kaydetme-kancasi-0e9d|docs · App.tsx bölmesi tamamlandı]]
- [[20261222-172400-gezgin-coklu-secim-d23c|feat · Gezgin: çoklu seçim]] → [[explorer]]
- [[20261222-172359-gezgin-geri-al-eebb|feat · Gezgin: Geri al]] → [[explorer]]
- [[20261222-170107-e2e-gezgin-panosu-a1d6|docs · e2e]] → [[explorer]] · [[ui-design]]
- [[20261222-170106-gezgin-ctrl-surukle-kopya-cea0|feat · Gezgin: Ctrl ile sürükle kopyala]] → [[explorer]]
- [[20261222-163435-calisma-alani-kancasi-5b1e|docs · App.tsx bölmesi]]
- [[20261222-163434-gezgin-kopyala-kes-yapistir-eca1|feat · Gezgin: Kopyala, Kes, Yapıştır]] → [[explorer]] · [[agent-board]]
- [[20261222-162552-gezgin-cogalt-0030|feat · Gezgin: Çoğalt]] → [[explorer]]
- [[20261222-162552-dosya-islemleri-kancasi-8991|docs · App.tsx bölmesi]]
- [[20261222-155926-panel-eylemleri-kancasi-f1e5|docs · App.tsx bölmesi]] → [[ci-cd]] · [[terminal]] · [[testing]]
- [[20261222-152741-sablon-tuval-etkinlik-cubugu-7693|docs · Kasa şablonları ve tuvaller]] → [[templates]] · [[versioning]] · [[obsidian]]
- [[20261222-151430-kasa-bolme-bagli-not-ce6c|docs · Kasa düzeni]] → [[obsidian]] · [[templates]] · [[ci-cd]]
- [[20261222-095557-app-bolme-kabuk-dinleyicileri-04b0|docs · Kod düzeni]]
- [[20261222-093415-yayin-imza-git-e2e-103f|docs · Yayın imzası doğrulama]] → [[versioning]] · [[release]] · [[testing]]
- [[20261222-091443-saglik-skoru-sema-3b4a|docs · Kasa sağlık skoru ve özellik şeması]] → [[obsidian]] · [[docs/brain/actions/audit|audit]] · [[monitoring]]
- [[20261222-085736-rapor-merkezi-d9da|docs · Rapor merkezi]]
- [[20261222-082914-kasa-panosu-base-1136|docs · Proje beyni panosu]] → [[obsidian]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[ci-cd]]
- [[20261222-075803-test-tuvali-grafik-7a62|docs · Proje beyni]] → [[settings]] · [[qa-agile]] · [[testing]]
- [[20261222-073837-e2e-live-genisletme-72eb|docs · Uçtan uca sınama]] → [[docs/brain/actions/audit|audit]] · [[search-palette]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
