# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261230-094356-ek-iyilestirme-kararlar-97ba|30.12.2026 · ek-iyilestirme-kararlar]] → [[ci-cd]]
- [[20261230-093640-cokme-sorun-bildir-9ba7|30.12.2026 · cokme-sorun-bildir]] → [[updates]]
- [[20261230-092611-a11y-denetim-bb58|30.12.2026 · a11y-denetim]] → [[qa-automation]]
- [[20261230-091313-pty-sizinti-3d67|30.12.2026 · pty-sizinti]] → [[performance]]
- [[20261230-084121-fuzz-ipc-inceleme-92d9|30.12.2026 · fuzz-ipc-inceleme]] → [[testing]] · [[security-kvkk]]
- [[20261230-083326-e7-imza-hazir-854f|30.12.2026 · e7-imza-hazir]] → [[doc-sync]]
- [[20261230-082710-kasa-bolme-cc1a|30.12.2026 · kasa-bolme]] → [[obsidian]]
- [[20261230-080739-e7-geri-alindi-1c96|30.12.2026 · e7-geri-alindi]] → [[ci-cd]]
- [[20261230-075554-ci-yol-kapanis-e87e|30.12.2026 · ci-yol-kapanis]] → [[ci-cd]]
- [[20261230-074745-c6-acilis-kovasi-4c3e|30.12.2026 · c6-acilis-kovasi]] → [[analytics]]
- [[20261230-073620-ci-yol-b1-a553|30.12.2026 · ci-yol-b1]] → [[ci-cd]]
- [[20261230-073009-ci-yol-b4-0e13|30.12.2026 · ci-yol-b4]] → [[ci-cd]]
- [[20261230-072014-ci-yol-b3-e36b|30.12.2026 · ci-yol-b3]] → [[ci-cd]]
- [[20261230-071316-ci-yol-c3-b6c1|30.12.2026 · ci-yol-c3]] → [[performance]]
- [[20261230-070534-ci-yol-c5-e140|30.12.2026 · ci-yol-c5]] → [[ci-cd]]
- [[20261230-061948-scorecard-pinned-6f86|30.12.2026 · scorecard-pinned]] → [[sync-deploy]]
- [[20261230-060800-ci-yol-e5-d2-fc16|30.12.2026 · ci-yol-e5-d2]] → [[ci-cd]]
- [[20261230-055828-ci-yol-b7-erteleme-91f1|30.12.2026 · ci-yol-b7-erteleme]] → [[ci-cd]]
- [[20261230-054741-audit-signatures-fetch-error-e297|30.12.2026 · audit-signatures-fetch-error]] → [[ci-cd]]
- [[20261230-053646-minimatch-tar-audit-581e|30.12.2026 · minimatch-tar-audit]] → [[ci-cd]]
- [[20261230-053034-ci-yol-c1-veri-b431|30.12.2026 · ci-yol-c1-veri]] → [[ci-cd]]
- [[20261229-193034-ci-yol-d1-33a5|29.12.2026 · ci-yol-d1]] → [[ci-cd]]
- [[20261229-190842-ci-yol-c2-e6-a65a|29.12.2026 · ci-yol-c2-e6]] → [[ci-cd]]
- [[20261229-174543-audit-signatures-yeniden-dene-73fd|29.12.2026 · audit-signatures-yeniden-dene]] → [[ci-cd]]
- [[20261229-173618-sync-test-kok-neden-b540|29.12.2026 · sync-test-kok-neden]] → [[ci-cd]]
- [[20261229-172949-ci-yol-f1-f2-f4-3240|29.12.2026 · ci-yol-f1-f2-f4]] → [[ci-cd]]
- [[20261229-172244-ci-yol-a1-c4-c424|29.12.2026 · ci-yol-a1-c4]] → [[ci-cd]]
- [[20261229-170915-ci-guvenlik-e1-e3-be30|29.12.2026 · ci-guvenlik-e1-e3]] → [[ci-cd]]
- [[20261229-165925-ci-yol-haritasi-803f|29.12.2026 · ci-yol-haritasi]] → [[ci-cd]]
- [[20261229-162307-ci-liste-18-actionlint-934b|29.12.2026 · ci-liste-18-actionlint]] → [[ci-cd]]
- [[20261229-161115-ci-liste-14-15-f5dc|29.12.2026 · ci-liste-14-15]] → [[ci-cd]]
- [[20261229-133219-ci-hizlandirma-mac-bol-cee4|29.12.2026 · ci-hizlandirma-mac-bol]] → [[ci-cd]]
- [[20261229-132604-ci-hizlandirma-dengeleme-5a9a|29.12.2026 · ci-hizlandirma-dengeleme]] → [[ci-cd]]
- [[20261229-130325-ci-hizlandirma-3b-94ec|29.12.2026 · ci-hizlandirma-3b]] → [[ci-cd]]
- [[20261229-124458-ci-hizlandirma-1-e6b5|29.12.2026 · ci-hizlandirma-1]] → [[ci-cd]]
- [[20261229-101213-editor-paketi-kucuk-c252|29.12.2026 · editor-paketi-kucuk]] → [[performance]]
- [[20261229-095327-bellek-sizinti-denetimi-de48|29.12.2026 · bellek-sizinti-denetimi]] → [[performance]]
- [[20261229-093958-kod-imzalama-arastirma-c2d5|29.12.2026 · kod-imzalama-arastirma]] → [[ci-cd]]
- [[20261229-071720-render-gerileme-886b|29.12.2026 · render-gerileme]] → [[performance]]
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
- [[20261227-165259-ssh-deneme-bitti-522d|27.12.2026 · ssh-deneme-bitti]] → [[remote-ssh]]
- [[20261227-164422-ssh-sftp-mesaj-efc5|27.12.2026 · ssh-sftp-mesaj]] → [[remote-ssh]]
- [[20261227-162839-ssh-ajan-hata-9a7c|27.12.2026 · ssh-ajan-hata]] → [[remote-ssh]]
- [[20261227-161702-ssh-gercek-deneme-5015|27.12.2026 · ssh-gercek-deneme]] → [[remote-ssh]]
- [[20261227-082701-is-yuku-7-dilim-89-f82b|27.12.2026 · is-yuku-7-dilim-89]] → [[qa-automation]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
