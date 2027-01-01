# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20270101-183718-gt10-dosyalar-9558|01.01.2027 · gt10-dosyalar]] → [[git-github]]
- [[20270101-173559-liste-denetimi-2-1cbf|01.01.2027 · liste-denetimi-2]] → [[docs/brain/actions/audit|audit]]
- [[20270101-162748-or8-metrics-75f9|01.01.2027 · or8-metrics]] → [[sync-deploy]]
- [[20270101-161829-gr9-log-cf2d|01.01.2027 · gr9-log]] → [[editor-tools]]
- [[20270101-160737-gt8-kancalar-2aab|01.01.2027 · gt8-kancalar]] → [[source-control]]
- [[20270101-155644-pr9-gd7-6b6d|01.01.2027 · pr9-gd7]] → [[smart-welcome]]
- [[20270101-154612-bs5-yardim-wiki-fe2d|01.01.2027 · bs5-yardim-wiki]] → [[wiki]]
- [[20270101-152229-gd5-er7-rehberler-c807|01.01.2027 · gd5-er7-rehberler]] → [[i18n]]
- [[20270101-143307-p3-siralama-onerisi-6fe0|01.01.2027 · p3-siralama-onerisi]] → [[docs/brain/actions/audit|audit]]
- [[20270101-141317-gz6-kayitli-arama-1ab5|01.01.2027 · gz6-kayitli-arama]] → [[search-palette]]
- [[20270101-131332-ed5-denetim-14d2|01.01.2027 · ed5-denetim]] → [[editor-tools]]
- [[20270101-123307-pf6-guc-tasarrufu-bc50|01.01.2027 · pf6-guc-tasarrufu]] → [[settings]]
- [[20270101-122009-ks7-durum-ogeleri-d1d7|01.01.2027 · ks7-durum-ogeleri]] → [[settings]]
- [[20270101-120846-gv9-tani-raporu-f6d3|01.01.2027 · gv9-tani-raporu]] → [[security-kvkk]]
- [[20270101-114813-ed9-metin-araclari-2285|01.01.2027 · ed9-metin-araclari]] → [[editor-tools]]
- [[20270101-113330-dl2b-bicimlendirici-4243|01.01.2027 · dl2b-bicimlendirici]] → [[editor-tools]]
- [[20270101-111809-gv1-ag-etkinligi-a8db|01.01.2027 · gv1-ag-etkinligi]] → [[security-kvkk]]
- [[20270101-110222-or1-tasarim-1ebb|01.01.2027 · or1-tasarim]] → [[collab-invite]]
- [[20270101-103909-tr3-gorev-env-3104|01.01.2027 · tr3-gorev-env]] → [[terminal]]
- [[20270101-102157-gt1-dal-ipucu-1b5b|01.01.2027 · gt1-dal-ipucu]] → [[source-control]]
- [[20270101-101027-ek1-guven-ozeti-5fff|01.01.2027 · ek1-guven-ozeti]] → [[extensions]]
- [[20270101-100014-pf2-bellek-5eb2|01.01.2027 · pf2-bellek]] → [[monitoring]]
- [[20270101-094410-hd1-kosullu-bp-182b|01.01.2027 · hd1-kosullu-bp]] → [[debugging]]
- [[20270101-080547-gv3-gizli-tarama-a3d9|01.01.2027 · gv3-gizli-tarama]] → [[security-kvkk]]
- [[20270101-075539-ks1-esanlam-0777|01.01.2027 · ks1-esanlam]] → [[settings]]
- [[20270101-073745-gd2-doctor-d7bf|01.01.2027 · gd2-doctor]] → [[docs/brain/actions/audit|audit]]
- [[20270101-063212-p1-turu-99b2|01.01.2027 · p1-turu]] → [[docs/brain/actions/audit|audit]]
- [[20270101-062038-gv2-yerel-veri-26ad|01.01.2027 · gv2-yerel-veri]] → [[security-kvkk]]
- [[20261231-224840-belge-tamamla-eb51|31.12.2026 · belge-tamamla]] → [[security-kvkk]]
- [[20261231-223528-hd3-basarisiz-8513|31.12.2026 · hd3-basarisiz]] → [[testing]]
- [[20261231-220720-ana-dala-push-f546|31.12.2026 · ana-dala-push]] → [[source-control]]
- [[20261231-215834-sekme-gezginde-goster-f987|31.12.2026 · sekme-gezginde-goster]] → [[editor-tools]]
- [[20261231-214523-editorconfig-decd|31.12.2026 · editorconfig]] → [[editor-tools]]
- [[20261231-213523-closeflow-e2e-1bd5|31.12.2026 · closeflow-e2e]] → [[qa-automation]]
- [[20261231-201537-proje-dalga-2-6009|31.12.2026 · proje-dalga-2]] → [[versioning]]
- [[20261231-195103-proje-g4d-7a1e|31.12.2026 · proje-g4d]] → [[security-kvkk]]
- [[20261231-181241-proje-g3b-857d|31.12.2026 · proje-g3b]] → [[monitoring]]
- [[20261231-165856-proje-dalga-6d-69b1|31.12.2026 · proje-dalga-6d]] → [[ui-design]]
- [[20261231-153152-proje-dalga-6-hazirlik-3508|31.12.2026 · proje-dalga-6-hazirlik]] → [[security-kvkk]]
- [[20261231-145525-proje-e2-e4-80df|31.12.2026 · proje-e2-e4]] → [[docs/brain/actions/audit|audit]]
- [[20261231-143715-proje-dalga-5-40f3|31.12.2026 · proje-dalga-5]] → [[docs/brain/actions/audit|audit]]
- [[20261231-135828-proje-dalga-4-10ca|31.12.2026 · proje-dalga-4]] → [[updates]]
- [[20261231-103837-proje-dalga-3b-0174|31.12.2026 · proje-dalga-3b]] → [[security-kvkk]]
- [[20261231-100646-proje-dalga-3a-c126|31.12.2026 · proje-dalga-3a]] → [[security-kvkk]]
- [[20261231-092043-proje-yol-haritasi-9535|31.12.2026 · proje-yol-haritasi]] → [[obsidian]]
- [[20261230-183803-is-akisi-dilim-5-ffcf|30.12.2026 · is-akisi-dilim-5]] → [[ci-cd]]
- [[20261230-182817-is-akisi-dilim-4-49b4|30.12.2026 · is-akisi-dilim-4]] → [[ci-cd]]
- [[20261230-182114-is-akisi-dilim-3-ab54|30.12.2026 · is-akisi-dilim-3]] → [[ci-cd]]
- [[20261230-180544-is-akisi-dilim-2-6d5a|30.12.2026 · is-akisi-dilim-2]] → [[ci-cd]]
- [[20261230-175620-is-akisi-dilim-1-d929|30.12.2026 · is-akisi-dilim-1]] → [[ci-cd]]
- [[20261229-133219-ci-hizlandirma-mac-bol-cee4|29.12.2026 · ci-hizlandirma-mac-bol]] → [[ci-cd]]
- [[20261229-132604-ci-hizlandirma-dengeleme-5a9a|29.12.2026 · ci-hizlandirma-dengeleme]] → [[ci-cd]]
- [[20261229-130325-ci-hizlandirma-3b-94ec|29.12.2026 · ci-hizlandirma-3b]] → [[ci-cd]]
- [[20261229-124458-ci-hizlandirma-1-e6b5|29.12.2026 · ci-hizlandirma-1]] → [[ci-cd]]
- [[20261229-101213-editor-paketi-kucuk-c252|29.12.2026 · editor-paketi-kucuk]] → [[performance]]
- [[20261229-095327-bellek-sizinti-denetimi-de48|29.12.2026 · bellek-sizinti-denetimi]] → [[performance]]
- [[20261229-093958-kod-imzalama-arastirma-c2d5|29.12.2026 · kod-imzalama-arastirma]] → [[ci-cd]]
- [[20261229-060939-kurulum-suresi-ayrinti-0bff|29.12.2026 · kurulum-suresi-ayrinti]] → [[updates]]
- [[20261228-192926-kurulum-suresi-olcum-fd48|28.12.2026 · kurulum-suresi-olcum]] → [[updates]]
- [[20261228-174205-beta-betik-duzeltme-a80e|28.12.2026 · beta-betik-duzeltme]] → [[versioning]]
- [[20261228-172407-surumler-kanala-gore-fc51|28.12.2026 · surumler-kanala-gore]] → [[updates]]
- [[20261228-161526-kurulum-boyutu-51a8|28.12.2026 · kurulum-boyutu]] → [[updates]]
- [[20261228-152128-beta-yalniz-beta-c15f|28.12.2026 · beta-yalniz-beta]] → [[updates]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
