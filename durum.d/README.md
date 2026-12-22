# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261222-181315-gezgin-olustur-geri-al-klavye-a11y-0c56|22.12.2026 · gezgin-olustur-geri-al-klavye-a11y]] → [[explorer]]
- [[20261222-173031-kaydetme-kancasi-c663|22.12.2026 · kaydetme-kancasi]] → [[performance]]
- [[20261222-172401-gezgin-geri-al-coklu-secim-b4f3|22.12.2026 · gezgin-geri-al-coklu-secim]] → [[explorer]]
- [[20261222-170108-gezgin-ctrl-surukle-e2e-a2d6|22.12.2026 · gezgin-ctrl-surukle-e2e]] → [[explorer]]
- [[20261222-163436-calisma-alani-kancasi-kopyala-yapistir-e455|22.12.2026 · calisma-alani-kancasi-kopyala-yapistir]] → [[explorer]]
- [[20261222-162553-dosya-islemleri-kancasi-cogalt-db40|22.12.2026 · dosya-islemleri-kancasi-cogalt]] → [[explorer]]
- [[20261222-160641-e2e-ortulu-pencere-234e|22.12.2026 · e2e-ortulu-pencere]] → [[testing]]
- [[20261222-155926-panel-eylemleri-kancasi-2820|22.12.2026 · panel-eylemleri-kancasi]] → [[performance]]
- [[20261222-154936-canvas-testi-buyuk-kucuk-harf-55c1|22.12.2026 · canvas-testi-buyuk-kucuk-harf]] → [[testing]]
- [[20261222-154348-obsidian-live-ortulu-pencere-f999|22.12.2026 · obsidian-live-ortulu-pencere]] → [[obsidian]]
- [[20261222-153230-kaynak-metin-testleri-tasima-7dc4|22.12.2026 · kaynak-metin-testleri-tasima]] → [[testing]]
- [[20261222-152742-sablon-tuval-etkinlik-cubugu-fe10|22.12.2026 · sablon-tuval-etkinlik-cubugu]] → [[obsidian]]
- [[20261222-151429-kasa-bolme-bagli-not-b6ae|22.12.2026 · kasa-bolme-bagli-not]] → [[obsidian]]
- [[20261222-095912-e2e-git-senaryosu-geri-alindi-8cbe|22.12.2026 · e2e-git-senaryosu-geri-alindi]] → [[qa-automation]]
- [[20261222-095558-app-bolme-kabuk-dinleyicileri-9bb9|22.12.2026 · app-bolme-kabuk-dinleyicileri]] → [[ui-design]]
- [[20261222-093416-yayin-imza-git-e2e-a665|22.12.2026 · yayin-imza-git-e2e]] → [[docs/brain/actions/audit|audit]]
- [[20261222-091444-saglik-skoru-sema-137b|22.12.2026 · saglik-skoru-sema]] → [[obsidian]]
- [[20261222-085737-rapor-merkezi-7e05|22.12.2026 · rapor-merkezi]] → [[obsidian]]
- [[20261222-083430-pano-olcum-siniri-5cdd|22.12.2026 · pano-olcum-siniri]] → [[obsidian]]
- [[20261222-082915-kasa-panosu-base-00bf|22.12.2026 · kasa-panosu-base]] → [[obsidian]]
- [[20261222-075804-test-tuvali-grafik-tohumu-eca4|22.12.2026 · test-tuvali-grafik-tohumu]] → [[obsidian]]
- [[20261222-074120-wiki-ayrica-bak-56c9|22.12.2026 · wiki-ayrica-bak]] → [[wiki]]
- [[20261222-073836-e2e-live-arama-kaydet-2e19|22.12.2026 · e2e-live-arama-kaydet]] → [[qa-automation]]
- [[20261222-072139-plist-yama-3ea5|22.12.2026 · plist-yama]] → [[docs/brain/actions/audit|audit]]
- [[20261221-200605-release-provenans-dogrulandi-92f4|21.12.2026 · release-provenans-dogrulandi]] → [[docs/brain/actions/audit|audit]]
- [[20261221-200122-md-koruma-ve-baglanti-0f0c|21.12.2026 · md-koruma-ve-baglanti]] → [[obsidian]]
- [[20261221-193840-e2e-live-betigi-6494|21.12.2026 · e2e-live-betigi]] → [[qa-automation]]
- [[20261221-191702-gercek-uygulama-e2e-ve-app-bolme-cf72|21.12.2026 · gercek-uygulama-e2e-ve-app-bolme]] → [[preview]]
- [[20261221-185939-cizelge-son-cubuk-ve-arayuz-dogrulama-0b96|21.12.2026 · cizelge-son-cubuk-ve-arayuz-dogrulama]] → [[agent-board]]
- [[20261221-183941-duzeltme-electron-smoke-d70e|21.12.2026 · duzeltme-electron-smoke]] → [[testing]]
- [[20261221-084149-app-panel-boyutlari-prepush-3ca9|21.12.2026 · app-panel-boyutlari-prepush]] → [[performance]]
- [[20261221-080405-hata-dongusu-son-acilanlar-4c65|21.12.2026 · hata-dongusu-son-acilanlar]] → [[search-palette]]
- [[20261221-073337-agent-sahiplik-src-kapsam-6daf|21.12.2026 · agent-sahiplik-src-kapsam]] → [[doc-sync]]
- [[20261220-094515-obsidian-canli-tuvaller-cf84|20.12.2026 · obsidian-canli-tuvaller]] → [[obsidian]]
- [[20261220-092243-tuval-okunurluk-085d|20.12.2026 · tuval-okunurluk]] → [[obsidian]]
- [[20261220-091303-kasa-kod-tuvali-9ad1|20.12.2026 · kasa-kod-tuvali]] → [[obsidian]]
- [[20261219-031856-perf-olcum-tekrar-329f|19.12.2026 · perf-olcum-tekrar]] → [[performance]]
- [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]] → [[docs/brain/actions/audit|audit]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]] → [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]] → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]] → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]] → [[mcp]] · [[testing]] · [[obsidian]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
