# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261224-190531-ozellik-dilim-9-tema-181e|24.12.2026 · ozellik-dilim-9-tema]] → [[settings]]
- [[20261224-185335-ozellik-dilim-8-openapi-6b03|24.12.2026 · ozellik-dilim-8-openapi]] → [[data-viewers]]
- [[20261224-180931-ozellik-dilim-7-hafiza-d1c6|24.12.2026 · ozellik-dilim-7-hafiza]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-180109-ozellik-dilim-6-saglik-d5e8|24.12.2026 · ozellik-dilim-6-saglik]] → [[extensions]]
- [[20261224-175928-ozellik-dilim-6-test-duyuru-ff05|24.12.2026 · ozellik-dilim-6-test-duyuru]] → [[ui-design]]
- [[20261224-175318-ozellik-f37-baba|24.12.2026 · ozellik-f37]] → [[brain-maintenance]]
- [[20261224-175318-ozellik-dilim-5-arama-3914|24.12.2026 · ozellik-dilim-5-arama]] → [[extensions]]
- [[20261224-175317-ozellik-dilim-5-kaydirma-9d78|24.12.2026 · ozellik-dilim-5-kaydirma]] → [[editor-tools]]
- [[20261224-173220-ozellik-dilim-4-c35e|24.12.2026 · ozellik-dilim-4]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-171944-ozellik-dilim-3-692b|24.12.2026 · ozellik-dilim-3]] → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261224-165559-ozellik-dilim-2-cc4e|24.12.2026 · ozellik-dilim-2]] → [[extensions]]
- [[20261224-164701-ozellik-dilim-1-44cd|24.12.2026 · ozellik-dilim-1]] → [[git-github]]
- [[20261224-163553-is-yuku-6-tur-ae3c|24.12.2026 · is-yuku-6-tur]] → [[brain-maintenance]]
- [[20261224-162309-perf-gecmisi-dev-acilis-4006|24.12.2026 · perf-gecmisi-dev-acilis]] → [[performance]]
- [[20261224-093104-git-arama-stash-bisect-8f23|24.12.2026 · git-arama-stash-bisect]] → [[git-github]]
- [[20261224-092842-a11y-audit-acik-tema-sorun-bildir-e2e-ebeb|24.12.2026 · a11y-audit-acik-tema-sorun-bildir-e2e]] → [[qa-automation]]
- [[20261224-092841-agent-window-terminal-yz-sor-1228|24.12.2026 · agent-window-terminal-yz-sor]] → [[terminal]]
- [[20261224-092840-onay-kopru-roving-kontrast-d6d4|24.12.2026 · onay-kopru-roving-kontrast]] → [[ui-design]]
- [[20261224-092839-textbuffer-son-satir-sonu-duzeltme-2e14|24.12.2026 · textbuffer-son-satir-sonu-duzeltme]] → [[text-buffer]]
- [[20261224-090305-git-cakisma-satir-secimi-a94d|24.12.2026 · git-cakisma-satir-secimi]] → [[git-github]]
- [[20261224-090111-goruntuleyici-5-tur-1050|24.12.2026 · goruntuleyici-5-tur]] → [[data-viewers]]
- [[20261224-085442-eklenti-api-ikinci-tur-b14f|24.12.2026 · eklenti-api-ikinci-tur]] → [[extensions]]
- [[20261224-083755-eklenti-imza-8d50|24.12.2026 · eklenti-imza]] → [[extensions]]
- [[20261224-082602-gitleaks-test-sabiti-f691|24.12.2026 · gitleaks-test-sabiti]] → [[qa-automation]]
- [[20261224-062235-a11y-audit-e2e-44b3|24.12.2026 · a11y-audit-e2e]] → [[qa-automation]]
- [[20261224-061709-terminal-dorduncu-tur-4873|24.12.2026 · terminal-dorduncu-tur]] → [[terminal]]
- [[20261224-060916-urun-bakim-sorun-bildir-56f7|24.12.2026 · urun-bakim-sorun-bildir]] → [[updates]]
- [[20261224-060821-textbuffer-son-satir-sonu-f1e8|24.12.2026 · textbuffer-son-satir-sonu]] → [[editor-tools]]
- [[20261224-060817-ai-ayar-confirm-kalan-8e72|24.12.2026 · ai-ayar-confirm-kalan]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-060812-ai-ayar-onizleme-ucuncu-tur-f687|24.12.2026 · ai-ayar-onizleme-ucuncu-tur]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-060525-uzak-klasor-surdur-gorsel-3fdc|24.12.2026 · uzak-klasor-surdur-gorsel]] → [[remote-ssh]]
- [[20261224-055221-goruntuleyici-araclari-4-e32c|24.12.2026 · goruntuleyici-araclari-4]] → [[data-viewers]]
- [[20261224-055142-editor-gezgin-dorduncu-tur-63ab|24.12.2026 · editor-gezgin-dorduncu-tur]] → [[editor-tools]]
- [[20261224-053618-git-satir-yeni-dosya-05f1|24.12.2026 · git-satir-yeni-dosya]] → [[git-github]]
- [[20261223-191454-uzak-goruntuleyiciler-4442|23.12.2026 · uzak-goruntuleyiciler]] → [[remote-ssh]]
- [[20261223-191231-eklenti-izleme-saglik-ssh-e2e-1651|23.12.2026 · eklenti-izleme-saglik-ssh-e2e]] → [[extensions]]
- [[20261223-191129-ai-ayar-onizleme-ikinci-tur-e8ee|23.12.2026 · ai-ayar-onizleme-ikinci-tur]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261223-185828-terminal-ucuncu-tur-898f|23.12.2026 · terminal-ucuncu-tur]] → [[terminal]]
- [[20261223-185751-editor-gezgin-3-8522|23.12.2026 · editor-gezgin-3]] → [[editor-tools]]
- [[20261223-181612-acik-isler-e2e-1f9c|23.12.2026 · acik-isler-e2e]] → [[qa-automation]]
- [[20261223-175558-ai-ayar-onizleme-ekler-a0f7|23.12.2026 · ai-ayar-onizleme-ekler]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261223-175241-workflow-ikinci-tur-5a3e|23.12.2026 · workflow-ikinci-tur]] → [[editor-tools]]
- [[20261223-175208-veri-araclari-65ce|23.12.2026 · veri-araclari]] → [[sqlite-viewer]]
- [[20261223-164225-yardim-erisilebilirlik-65bf|23.12.2026 · yardim-erisilebilirlik]] → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261223-163954-gezinti-uc-ozellik-7b46|23.12.2026 · gezinti-uc-ozellik]] → [[search-palette]]
- [[20261223-163127-eklenti-calisma-ortami-fac3|23.12.2026 · eklenti-calisma-ortami]] → [[extensions]]
- [[20261223-161749-beta-yml-kopya-2791|23.12.2026 · beta-yml-kopya]] → [[updates]]
- [[20261222-155926-panel-eylemleri-kancasi-2820|22.12.2026 · panel-eylemleri-kancasi]] → [[performance]]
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
