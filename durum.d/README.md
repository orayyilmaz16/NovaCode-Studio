# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20270101-073745-gd2-doctor-d7bf|01.01.2027 · gd2-doctor]] → [[docs/brain/actions/audit|audit]]
- [[20270101-063212-p1-turu-99b2|01.01.2027 · p1-turu]] → [[docs/brain/actions/audit|audit]]
- [[20270101-062038-gv2-yerel-veri-26ad|01.01.2027 · gv2-yerel-veri]] → [[security-kvkk]]
- [[20261231-224840-belge-tamamla-eb51|31.12.2026 · belge-tamamla]] → [[security-kvkk]]
- [[20261231-223528-hd3-basarisiz-8513|31.12.2026 · hd3-basarisiz]] → [[testing]]
- [[20261231-220720-ana-dala-push-f546|31.12.2026 · ana-dala-push]] → [[source-control]]
- [[20261231-215834-sekme-gezginde-goster-f987|31.12.2026 · sekme-gezginde-goster]] → [[editor-tools]]
- [[20261231-214523-editorconfig-decd|31.12.2026 · editorconfig]] → [[editor-tools]]
- [[20261231-213523-closeflow-e2e-1bd5|31.12.2026 · closeflow-e2e]] → [[qa-automation]]
- [[20261231-205942-ozellik-listesi-7902|31.12.2026 · ozellik-listesi]] → [[docs/brain/actions/audit|audit]]
- [[20261231-201537-proje-dalga-2-6009|31.12.2026 · proje-dalga-2]] → [[versioning]]
- [[20261231-195103-proje-g4d-7a1e|31.12.2026 · proje-g4d]] → [[security-kvkk]]
- [[20261231-193314-proje-g4c-bfe8|31.12.2026 · proje-g4c]] → [[security-kvkk]]
- [[20261231-182318-proje-g4b-a8aa|31.12.2026 · proje-g4b]] → [[security-kvkk]]
- [[20261231-181241-proje-g3b-857d|31.12.2026 · proje-g3b]] → [[monitoring]]
- [[20261231-175756-proje-g3-831c|31.12.2026 · proje-g3]] → [[monitoring]]
- [[20261231-174650-proje-f3-eee5|31.12.2026 · proje-f3]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261231-172850-proje-g5-c721|31.12.2026 · proje-g5]] → [[i18n]]
- [[20261231-171700-proje-g4-5faa|31.12.2026 · proje-g4]] → [[security-kvkk]]
- [[20261231-165856-proje-dalga-6d-69b1|31.12.2026 · proje-dalga-6d]] → [[ui-design]]
- [[20261231-162015-proje-dalga-6c-055f|31.12.2026 · proje-dalga-6c]] → [[ui-design]]
- [[20261231-160836-proje-dalga-6b-f390|31.12.2026 · proje-dalga-6b]] → [[ui-design]]
- [[20261231-153152-proje-dalga-6-hazirlik-3508|31.12.2026 · proje-dalga-6-hazirlik]] → [[security-kvkk]]
- [[20261231-151225-proje-dalga-6a-f437|31.12.2026 · proje-dalga-6a]] → [[ui-design]]
- [[20261231-145525-proje-e2-e4-80df|31.12.2026 · proje-e2-e4]] → [[docs/brain/actions/audit|audit]]
- [[20261231-143715-proje-dalga-5-40f3|31.12.2026 · proje-dalga-5]] → [[docs/brain/actions/audit|audit]]
- [[20261231-135828-proje-dalga-4-10ca|31.12.2026 · proje-dalga-4]] → [[updates]]
- [[20261231-103837-proje-dalga-3b-0174|31.12.2026 · proje-dalga-3b]] → [[security-kvkk]]
- [[20261231-100646-proje-dalga-3a-c126|31.12.2026 · proje-dalga-3a]] → [[security-kvkk]]
- [[20261231-093852-proje-dalga-1-d773|31.12.2026 · proje-dalga-1]] → [[obsidian]]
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
- [[20261228-141530-yenilikler-otomatik-0d3a|28.12.2026 · yenilikler-otomatik]] → [[updates]]
- [[20261228-140225-beta3-bulgulari-debc|28.12.2026 · beta3-bulgulari]] → [[updates]]
- [[20261228-105350-beta2-bulgulari-0c60|28.12.2026 · beta2-bulgulari]] → [[updates]]
- [[20261228-102004-guncelleme-gercek-deneme-2cb4|28.12.2026 · guncelleme-gercek-deneme]] → [[updates]]
- [[20261228-093225-kurulum-penceresi-15be|28.12.2026 · kurulum-penceresi]] → [[updates]]
- [[20261228-085722-guncelleme-ekrani-622d|28.12.2026 · guncelleme-ekrani]] → [[updates]]
- [[20261228-080927-surum-secici-2ad7|28.12.2026 · surum-secici]] → [[updates]]
- [[20261228-073201-beta-istemcide-dogrulandi-b05f|28.12.2026 · beta-istemcide-dogrulandi]] → [[versioning]]
- [[20261228-053129-beta-kanali-ayar-hatasi-ca7e|28.12.2026 · beta-kanali-ayar-hatasi]] → [[versioning]]
- [[20261228-052029-beta-1-43-1-yayinda-70d9|28.12.2026 · beta-1-43-1-yayinda]] → [[versioning]]
- [[20261227-192005-github-giris-denendi-fa6d|27.12.2026 · github-giris-denendi]] → [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
