# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261223-164404-git-terminal-ekler-1efb|23.12.2026 · git-terminal-ekler]] → [[git-github]]
- [[20261223-164225-yardim-erisilebilirlik-65bf|23.12.2026 · yardim-erisilebilirlik]] → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261223-163958-editor-menuleri-ccd8|23.12.2026 · editor-menuleri]] → [[editor-tools]]
- [[20261223-163954-gezinti-uc-ozellik-7b46|23.12.2026 · gezinti-uc-ozellik]] → [[search-palette]]
- [[20261223-163127-eklenti-calisma-ortami-fac3|23.12.2026 · eklenti-calisma-ortami]] → [[extensions]]
- [[20261223-161749-beta-yml-kopya-2791|23.12.2026 · beta-yml-kopya]] → [[updates]]
- [[20261223-160130-vault-beta-notlari-100b|23.12.2026 · vault-beta-notlari]] → [[versioning]]
- [[20261223-155420-beta-workflow-yaml-1b3a|23.12.2026 · beta-workflow-yaml]] → [[versioning]]
- [[20261223-151604-i18n-dil-parcalama-4ec7|23.12.2026 · i18n-dil-parcalama]] → [[i18n]]
- [[20261223-150949-eklenti-sandbox-d5ae|23.12.2026 · eklenti-sandbox]] → [[extensions]]
- [[20261223-150835-beta-kanali-279f|23.12.2026 · beta-kanali]] → [[versioning]]
- [[20261223-145608-olcum-notlari-8a1b|23.12.2026 · olcum-notlari]] → [[performance]]
- [[20261223-144929-gezgin-gorev-menusu-1062|23.12.2026 · gezgin-gorev-menusu]] → [[search-palette]]
- [[20261223-144305-gezgin-sanallastirma-f923|23.12.2026 · gezgin-sanallastirma]] → [[performance]]
- [[20261223-143556-kasa-baglanti-bolme-c979|23.12.2026 · kasa-baglanti-bolme]] → [[obsidian]]
- [[20261223-112650-gezgin-buyuk-klasor-1c8e|23.12.2026 · gezgin-buyuk-klasor]] → [[performance]]
- [[20261223-111651-kanal-ve-katilimci-f4fb|23.12.2026 · kanal-ve-katilimci]] → [[updates]]
- [[20261223-111410-uzak-kopya-ozellikler-16d0|23.12.2026 · uzak-kopya-ozellikler]] → [[remote-ssh]]
- [[20261223-110443-yer-imi-listesi-siralama-d7ee|23.12.2026 · yer-imi-listesi-siralama]] → [[explorer]]
- [[20261223-104053-gezgin-zip-cf2e|23.12.2026 · gezgin-zip]] → [[explorer]]
- [[20261223-103211-gezgin-iceri-aktar-a0ca|23.12.2026 · gezgin-iceri-aktar]] → [[explorer]]
- [[20261223-102413-toplu-yeniden-adlandir-11bc|23.12.2026 · toplu-yeniden-adlandir]] → [[explorer]]
- [[20261223-101135-dosya-gecmisi-stash-onizleme-7f31|23.12.2026 · dosya-gecmisi-stash-onizleme]] → [[git-github]]
- [[20261223-100347-sekme-sabitleme-4380|23.12.2026 · sekme-sabitleme]] → [[editor-tools]]
- [[20261223-095635-ai-baglam-gizli-dosya-fdc1|23.12.2026 · ai-baglam-gizli-dosya]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261223-094531-git-satir-blame-2981|23.12.2026 · git-satir-blame]] → [[git-github]]
- [[20261223-094009-kasa-notlari-bolme-4084|23.12.2026 · kasa-notlari-bolme]] → [[brain-maintenance]]
- [[20261223-093858-dosya-karsilastir-734a|23.12.2026 · dosya-karsilastir]] → [[explorer]]
- [[20261223-093041-yer-imleri-satir-sonu-def3|23.12.2026 · yer-imleri-satir-sonu]] → [[editor-tools]]
- [[20261222-183930-gezgin-ozellikler-kopyala-9e11|22.12.2026 · gezgin-ozellikler-kopyala]] → [[explorer]]
- [[20261222-182642-sekme-bolme-kancasi-887f|22.12.2026 · sekme-bolme-kancasi]] → [[ui-design]]
- [[20261222-181315-gezgin-olustur-geri-al-klavye-a11y-0c56|22.12.2026 · gezgin-olustur-geri-al-klavye-a11y]] → [[explorer]]
- [[20261222-173031-kaydetme-kancasi-c663|22.12.2026 · kaydetme-kancasi]] → [[performance]]
- [[20261222-172401-gezgin-geri-al-coklu-secim-b4f3|22.12.2026 · gezgin-geri-al-coklu-secim]] → [[explorer]]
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
