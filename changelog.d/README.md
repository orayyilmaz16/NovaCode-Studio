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

- [[20261218-091949-dosya-islemleri-servisi-b061|improve · Kararlılık]] → [[explorer]] · [[testing]] · [[versioning]]
- [[20261218-090210-react-flask-sablon-7cc9|feat · Yeni şablonlar]] → [[templates]] · [[preview]] · [[qa-agile]]
- [[20261218-085124-ipc-girdi-kapisi-1aea|improve · IPC güvenliği]] → [[testing]]
- [[20261218-083915-dev-container-docker-dogrulama-faac|docs · Dev Container]] → [[devcontainer]] · [[testing]]
- [[20261218-083314-app-bolme-yeniden-adlandir-0510|perf · Kod düzeni]] → [[explorer]]
- [[20261218-083313-sablon-api-notlar-f877|improve · Yeni şablonlar]] → [[templates]] · [[http-client]] · [[preview]]
- [[20261218-083312-ajan-yazma-kilidi-73df|improve · Ajan yazma kilidi]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[release]] · [[updates]]
- [[20261218-080404-ssh-open-yol-0712|fix · SSH güvenliği]] → [[remote-ssh]]
- [[20261218-080403-ortak-calisma-daveti-d0c4|improve · Ortak çalışma daveti]] → [[collab-invite]] · [[security-kvkk]]
- [[20261218-080402-dev-container-a341|feat · Dev Container]] → [[devcontainer]] · [[terminal]]
- [[20261218-080402-ajan-panosu-f99f|feat · Ajan panosu]] → [[agent-board]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[merge-conflicts]]
- [[20261218-080401-sablon-yeni-proje-bb3b|feat · Şablondan yeni proje]] → [[templates]] · [[notebook]] · [[search-palette]]
- [[20261217-121242-test-onarim-dongusu-fb31|improve · Testleri YZ ile onar]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[monitoring]] · [[testing]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
