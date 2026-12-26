# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261226-053733-is-yuku-7-dilim-37-28a0|26.12.2026 · is-yuku-7-dilim-37]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-052551-is-yuku-7-dilim-36-a385|26.12.2026 · is-yuku-7-dilim-36]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-051820-is-yuku-7-dilim-35-02bc|26.12.2026 · is-yuku-7-dilim-35]] → [[testing]]
- [[20261226-051052-is-yuku-7-dilim-34-63a2|26.12.2026 · is-yuku-7-dilim-34]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-045824-is-yuku-7-dilim-33-798b|26.12.2026 · is-yuku-7-dilim-33]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-202955-is-yuku-7-dilim-32-7a58|25.12.2026 · is-yuku-7-dilim-32]] → [[data-viewers]]
- [[20261225-202216-is-yuku-7-dilim-31-32e4|25.12.2026 · is-yuku-7-dilim-31]] → [[versioning]]
- [[20261225-201315-is-yuku-7-dilim-30-c964|25.12.2026 · is-yuku-7-dilim-30]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-195932-is-yuku-7-dilim-29-e23b|25.12.2026 · is-yuku-7-dilim-29]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-195145-is-yuku-7-dilim-28-1336|25.12.2026 · is-yuku-7-dilim-28]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-194023-is-yuku-7-dilim-27-74b5|25.12.2026 · is-yuku-7-dilim-27]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-192103-is-yuku-7-dilim-26-114d|25.12.2026 · is-yuku-7-dilim-26]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-191037-is-yuku-7-dilim-25-7a00|25.12.2026 · is-yuku-7-dilim-25]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-183328-is-yuku-7-dilim-24-d6b5|25.12.2026 · is-yuku-7-dilim-24]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-181326-is-yuku-7-dilim-23-85b1|25.12.2026 · is-yuku-7-dilim-23]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-180035-is-yuku-7-dilim-22-2436|25.12.2026 · is-yuku-7-dilim-22]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-175011-is-yuku-7-dilim-21-4205|25.12.2026 · is-yuku-7-dilim-21]] → [[search-palette]]
- [[20261225-173916-is-yuku-7-dilim-20-b99e|25.12.2026 · is-yuku-7-dilim-20]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-173203-is-yuku-7-dilim-19-4f0c|25.12.2026 · is-yuku-7-dilim-19]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-172436-is-yuku-7-dilim-18-351c|25.12.2026 · is-yuku-7-dilim-18]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-171335-is-yuku-7-dilim-17-3ea9|25.12.2026 · is-yuku-7-dilim-17]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-170121-is-yuku-7-dilim-16-fe11|25.12.2026 · is-yuku-7-dilim-16]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-163617-is-yuku-7-dilim-15-d0c4|25.12.2026 · is-yuku-7-dilim-15]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-153139-is-yuku-7-dilim-14-740a|25.12.2026 · is-yuku-7-dilim-14]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-152226-is-yuku-7-dilim-13-d4ec|25.12.2026 · is-yuku-7-dilim-13]] → [[testing]]
- [[20261225-143254-is-yuku-7-dilim-12-38f4|25.12.2026 · is-yuku-7-dilim-12]] → [[git-github]]
- [[20261225-135419-is-yuku-7-dilim-11-3985|25.12.2026 · is-yuku-7-dilim-11]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-133710-is-yuku-7-dilim-10-a7fe|25.12.2026 · is-yuku-7-dilim-10]] → [[terminal]]
- [[20261225-131004-is-yuku-7-dilim-9-e76e|25.12.2026 · is-yuku-7-dilim-9]] → [[terminal]]
- [[20261225-130110-is-yuku-7-dilim-8-500d|25.12.2026 · is-yuku-7-dilim-8]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-123535-is-yuku-7-dilim-6-de33|25.12.2026 · is-yuku-7-dilim-6]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-122645-is-yuku-7-dilim-5-b71a|25.12.2026 · is-yuku-7-dilim-5]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-121110-is-yuku-7-dilim-4-77f5|25.12.2026 · is-yuku-7-dilim-4]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-115457-is-yuku-7-dilim-2-aecf|25.12.2026 · is-yuku-7-dilim-2]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-113952-is-yuku-7-dilim-1-6848|25.12.2026 · is-yuku-7-dilim-1]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-083213-is-yuku-7-tur-ef27|25.12.2026 · is-yuku-7-tur]] → [[brain-maintenance]]
- [[20261225-073141-ozellik-dilim-19-sablon-paketi-77e6|25.12.2026 · ozellik-dilim-19-sablon-paketi]] → [[templates]]
- [[20261225-072424-ozellik-dilim-18-adlandir-3b70|25.12.2026 · ozellik-dilim-18-adlandir]] → [[editor-tools]]
- [[20261225-070657-ozellik-dilim-17-rebase-3b80|25.12.2026 · ozellik-dilim-17-rebase]] → [[git-github]]
- [[20261225-065444-ozellik-dilim-16-baglam-f3b5|25.12.2026 · ozellik-dilim-16-baglam]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-065443-ozellik-dilim-16-pr-8600|25.12.2026 · ozellik-dilim-16-pr]] → [[git-github]]
- [[20261225-063212-ozellik-dilim-15-parquet-2344|25.12.2026 · ozellik-dilim-15-parquet]] → [[data-viewers]]
- [[20261225-061058-ozellik-dilim-14-kayit-55fd|25.12.2026 · ozellik-dilim-14-kayit]] → [[terminal]]
- [[20261225-044519-ozellik-dilim-13-json-fece|25.12.2026 · ozellik-dilim-13-json]] → [[data-viewers]]
- [[20261224-175318-ozellik-f37-baba|24.12.2026 · ozellik-f37]] → [[brain-maintenance]]
- [[20261224-173220-ozellik-dilim-4-c35e|24.12.2026 · ozellik-dilim-4]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-163553-is-yuku-6-tur-ae3c|24.12.2026 · is-yuku-6-tur]] → [[brain-maintenance]]
- [[20261224-093104-git-arama-stash-bisect-8f23|24.12.2026 · git-arama-stash-bisect]] → [[git-github]]
- [[20261224-092841-agent-window-terminal-yz-sor-1228|24.12.2026 · agent-window-terminal-yz-sor]] → [[terminal]]
- [[20261224-092840-onay-kopru-roving-kontrast-d6d4|24.12.2026 · onay-kopru-roving-kontrast]] → [[ui-design]]
- [[20261224-090305-git-cakisma-satir-secimi-a94d|24.12.2026 · git-cakisma-satir-secimi]] → [[git-github]]
- [[20261224-090111-goruntuleyici-5-tur-1050|24.12.2026 · goruntuleyici-5-tur]] → [[data-viewers]]
- [[20261224-085442-eklenti-api-ikinci-tur-b14f|24.12.2026 · eklenti-api-ikinci-tur]] → [[extensions]]
- [[20261224-083755-eklenti-imza-8d50|24.12.2026 · eklenti-imza]] → [[extensions]]
- [[20261224-062235-a11y-audit-e2e-44b3|24.12.2026 · a11y-audit-e2e]] → [[qa-automation]]
- [[20261224-061709-terminal-dorduncu-tur-4873|24.12.2026 · terminal-dorduncu-tur]] → [[terminal]]
- [[20261224-060916-urun-bakim-sorun-bildir-56f7|24.12.2026 · urun-bakim-sorun-bildir]] → [[updates]]
- [[20261224-060821-textbuffer-son-satir-sonu-f1e8|24.12.2026 · textbuffer-son-satir-sonu]] → [[editor-tools]]
- [[20261224-060817-ai-ayar-confirm-kalan-8e72|24.12.2026 · ai-ayar-confirm-kalan]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-060812-ai-ayar-onizleme-ucuncu-tur-f687|24.12.2026 · ai-ayar-onizleme-ucuncu-tur]] → [[docs/brain/actions/ai-assistant|ai-assistant]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
