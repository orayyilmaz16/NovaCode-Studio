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

- [[20261224-190530-tema-duzenleyici-b6fd|feat · Tema düzenleyici]] → [[preview]] · [[settings]] · [[ui-design]]
- [[20261224-185334-openapi-onizleme-d412|feat · OpenAPI önizleme]] → [[preview]] · [[http-client]]
- [[20261224-180930-proje-hafiza-dosyasi-afd4|feat · Proje hafıza dosyası]] → [[qa-agile]]
- [[20261224-180108-eklenti-saglik-ozeti-f4ca|improve · Eklenti durumu]] → [[extensions]]
- [[20261224-175927-test-duyurulari-634f|improve · Test sonucu duyurusu]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[testing]]
- [[20261224-175259-eklenti-arama-kipleri-febf|feat · Eklenti araması]] → [[extensions]] · [[search-palette]]
- [[20261224-174639-kaydirma-esitleme-c420|feat · Kaydırmayı eşitle]] → [[motion]] · [[git-github]]
- [[20261224-173724-calisma-agaclari-8395|feat · Çalışma ağaçları (git worktree)]] → [[git-github]] · [[terminal]]
- [[20261224-173220-oturum-token-toplami-1156|feat · Oturum token toplamı]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[security-kvkk]]
- [[20261224-171944-kisayol-on-ayarlari-9537|feat · Klavye ön ayarları]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[http-client]] · [[settings]]
- [[20261224-171038-secimi-snippet-605a|feat · Seçimi snippet'e dönüştür]]
- [[20261224-165558-eklenti-sablon-turleri-b118|feat · Eklenti şablon türleri]] → [[extensions]] · [[templates]] · [[search-palette]]
- [[20261224-165557-diyagram-disa-aktar-d11d|feat · Diyagramı SVG/PNG kaydet]] → [[http-client]] · [[data-viewers]] · [[motion]]
- [[20261224-164700-sohbet-disa-aktarma-sir-b6cb|fix · Sohbet dışa aktarmada sır maskeleme]] → [[security-kvkk]]
- [[20261224-164659-commit-ipuclari-ede1|feat · Commit mesajı ipuçları]] → [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
