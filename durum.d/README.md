# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261226-124844-is-yuku-7-dilim-58-d0b1|26.12.2026 · is-yuku-7-dilim-58]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-123950-is-yuku-7-dilim-57-d116|26.12.2026 · is-yuku-7-dilim-57]] → [[agent-board]]
- [[20261226-123151-is-yuku-7-dilim-56-f956|26.12.2026 · is-yuku-7-dilim-56]] → [[git-github]]
- [[20261226-122117-is-yuku-7-dilim-55-4a0f|26.12.2026 · is-yuku-7-dilim-55]] → [[search-palette]]
- [[20261226-094313-is-yuku-7-dilim-54-3b74|26.12.2026 · is-yuku-7-dilim-54]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-093158-is-yuku-7-dilim-53-524c|26.12.2026 · is-yuku-7-dilim-53]] → [[git-github]]
- [[20261226-091022-is-yuku-7-dilim-52-a274|26.12.2026 · is-yuku-7-dilim-52]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-085747-is-yuku-7-dilim-51-fc0f|26.12.2026 · is-yuku-7-dilim-51]] → [[agent-board]]
- [[20261226-084812-is-yuku-7-dilim-50-8694|26.12.2026 · is-yuku-7-dilim-50]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-083345-is-yuku-7-dilim-49-1a73|26.12.2026 · is-yuku-7-dilim-49]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-082032-is-yuku-7-dilim-48-758b|26.12.2026 · is-yuku-7-dilim-48]] → [[git-github]]
- [[20261226-080846-is-yuku-7-dilim-47-8412|26.12.2026 · is-yuku-7-dilim-47]] → [[git-github]]
- [[20261226-075902-is-yuku-7-dilim-46-0d38|26.12.2026 · is-yuku-7-dilim-46]] → [[git-github]]
- [[20261226-074838-is-yuku-7-dilim-45-0dd4|26.12.2026 · is-yuku-7-dilim-45]] → [[editor-tools]]
- [[20261226-073223-is-yuku-7-dilim-44-8c3c|26.12.2026 · is-yuku-7-dilim-44]] → [[ui-design]]
- [[20261226-071947-is-yuku-7-dilim-43-e418|26.12.2026 · is-yuku-7-dilim-43]] → [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-071234-is-yuku-7-dilim-42-4c87|26.12.2026 · is-yuku-7-dilim-42]] → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261226-070501-is-yuku-7-dilim-41-4414|26.12.2026 · is-yuku-7-dilim-41]] → [[text-buffer]]
- [[20261226-065407-is-yuku-7-dilim-40-07cf|26.12.2026 · is-yuku-7-dilim-40]] → [[search-palette]]
- [[20261226-061013-is-yuku-7-dilim-39-71bd|26.12.2026 · is-yuku-7-dilim-39]] → [[mcp]]
- [[20261226-054645-is-yuku-7-dilim-38-3d5b|26.12.2026 · is-yuku-7-dilim-38]] → [[search-palette]]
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

Bağlam: [[MAP]]
<!-- vault:index:end -->
