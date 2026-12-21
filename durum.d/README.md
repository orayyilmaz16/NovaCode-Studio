# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261221-091838-devcontainer-dockerfile-baslangic-bf2e|21.12.2026 · devcontainer-dockerfile-baslangic]] → [[devcontainer]]
- [[20261221-084149-app-panel-boyutlari-prepush-3ca9|21.12.2026 · app-panel-boyutlari-prepush]] → [[performance]]
- [[20261221-083048-dockerfile-ve-ajan-gecmisi-4794|21.12.2026 · dockerfile-ve-ajan-gecmisi]] → [[devcontainer]]
- [[20261221-080405-hata-dongusu-son-acilanlar-4c65|21.12.2026 · hata-dongusu-son-acilanlar]] → [[search-palette]]
- [[20261221-073337-agent-sahiplik-src-kapsam-6daf|21.12.2026 · agent-sahiplik-src-kapsam]] → [[doc-sync]]
- [[20261220-094515-obsidian-canli-tuvaller-cf84|20.12.2026 · obsidian-canli-tuvaller]] → [[obsidian]]
- [[20261220-092243-tuval-okunurluk-085d|20.12.2026 · tuval-okunurluk]] → [[obsidian]]
- [[20261220-091303-kasa-kod-tuvali-9ad1|20.12.2026 · kasa-kod-tuvali]] → [[obsidian]]
- [[20261220-090542-pencere-bolme-6404|20.12.2026 · pencere-bolme]] → [[performance]]
- [[20261219-031856-perf-olcum-tekrar-329f|19.12.2026 · perf-olcum-tekrar]] → [[performance]]
- [[20261218-191840-docker-node-python-0528|18.12.2026 · docker-node-python]] → [[devcontainer]]
- [[20261218-190430-kabul-sablon-denetim-7751|18.12.2026 · kabul-sablon-denetim]] → [[docs/brain/actions/audit|audit]]
- [[20261218-093019-panel-yerlesim-b694|18.12.2026 · panel-yerlesim]] → [[explorer]]
- [[20261218-091950-fileops-electron-0f0b|18.12.2026 · fileops-electron]] → [[explorer]]
- [[20261218-090211-react-flask-vault-3756|18.12.2026 · react-flask-vault]] → [[templates]]
- [[20261218-085124-optimizasyon-turu-b832|18.12.2026 · optimizasyon-turu]] → [[testing]]
- [[20261218-083913-docker-dogrulama-stash-91a5|18.12.2026 · docker-dogrulama-stash]] → [[devcontainer]]
- [[20261218-083315-olculu-turu-5c5f|18.12.2026 · olculu-turu]] → [[performance]]
- [[20261218-080418-sablon-davet-pano-devcontainer-d4fe|18.12.2026 · sablon-davet-pano-devcontainer]] → [[templates]]
- [[20261217-113319-canli-denetim-perf-81a9|17.12.2026 · canli-denetim-perf]] → [[performance]] · [[testing]]
- [[20261217-110618-notebook-sqlite-b70f|17.12.2026 · notebook-sqlite]] → [[explorer]] · [[testing]]
- [[20261217-104835-http-mermaid-892d|17.12.2026 · http-mermaid]] → [[preview]]
- [[20261217-101815-app-bolme-agac-6bff|17.12.2026 · app-bolme-agac]] → [[performance]]
- [[20261216-132008-semgrep-pr-inceleme-a4e5|16.12.2026 · semgrep-pr-inceleme]] → [[ci-cd]] · [[autopilot]]
- [[20261216-130826-app-render-ipc-4aec|16.12.2026 · app-render-ipc]] → [[performance]] · [[testing]] · [[docs/brain/actions/audit|audit]]
- [[20261216-125437-codeql-render-bench-ddab|16.12.2026 · codeql-render-bench]] → [[performance]] · [[ci-cd]]
- [[20261216-124244-renderer-olcum-2173|16.12.2026 · renderer-olcum]] → [[performance]] · [[testing]] · [[ci-cd]]
- [[20261216-122349-otonom-sikilastirma-578e|16.12.2026 · otonom-sikilastirma]] → [[ci-cd]] · [[updates]] · [[autopilot]] · [[testing]] · [[doc-sync]] · [[performance]]
- [[20261216-120509-denetim-temizligi-2567|16.12.2026 · denetim-temizligi]] → [[docs/brain/actions/audit|audit]] · [[ci-cd]]
- [[20261216-114850-guvenlik-performans-turu-e304|16.12.2026 · guvenlik-performans-turu]] → [[performance]] · [[docs/brain/actions/audit|audit]] · [[ci-cd]]
- [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]] → [[docs/brain/actions/audit|audit]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]] → [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]] → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]] → [[obsidian]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]] → [[mcp]] · [[testing]] · [[obsidian]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
