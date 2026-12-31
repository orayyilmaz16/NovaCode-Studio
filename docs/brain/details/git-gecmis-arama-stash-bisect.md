---
type: ayrinti
parent: git-github
purpose: Geçmiş süzgeci/araması, 300+ satır sanallaştırma, iki sürüm farkı, stash yönetimi ve bisect rehberi ayrıntıları
status: güncel
---
# Git: geçmiş arama, stash ve bisect

> Üst aksiyon: [[actions/git-github|git-github]].

## Süzgeç ve arama
- `git:log(repo, limit, all, skip, opts)`; `opts.ref` geçerli bir dal/etiket olmalı (`-` ile başlayan reddedilir), `opts.query` en çok 100 karakter. Arama üç liste birleştirir: mesaj (`--grep`), yazar (`--author`), karma öneki (4-40 hex, `rev-parse`); `mergeSearchResults` ile yeniden eskiye sıralanır, sayfalama birleşik listede (`skip` + `limit`).
- Arayüz: `GitHistoryFilter` (350 ms bekleme, dal/etiket seçici, sonuç sayısı `aria-live=polite`). Süzgeç anahtarı `useGitHistoryPages.filterKey` ile sayfaları sıfırlar.

## Sanallaştırma
- 300+ commit: yalnız görünür satırlar + 8 satır pay çizilir; üst/alt boşluk yüksekliği toplamı sabit tutar. Açık commit'in dosya listesi `ResizeObserver` ile ölçülür (`openExtra`). `aria-setsize/aria-posinset` verilir. Saf hesap: `gitVirtual.ts` (`visibleRange`, `rowAt`).
- Bellek: 20.000 commit yaklaşık 6-8 MB; sınıra gelince "daha fazla yükle" kapanır ve arama önerilir (`ghxCap`).

## İki sürüm farkı
Dosya geçmişinde iki onay kutusu; `orderPair` eski sol, yeni sağ yapar; `git:diffFile {ref, ref2}` iki ref'i de doğrular, yol doğrulaması sürer.

## Stash
Oluştur (ileti ≤200, izlenmeyenleri dahil et seçeneği), listele, dosya farkı (izlenmeyen dosyalar `stash@{n}^3`), uygula, uygula+sil, sil (uygulama içi onay), yeniden adlandır. Yeniden adlandırma stash'i listenin başına taşır; `git stash store` aynı karma en üstteyken işlem yapmadığı için önce düşürülür, sonra yeni iletiyle eklenir. `log -g stash@{0}` tek kayıtlı rafta hata verir: eski ileti `stash list` satırından okunur.

## Bisect
`git:bisectState` (`bisect log` + `rev-list --bisect-vars`), `Start(bad, good)` (iki ref doğrulanır, etkin bisect ve kirli izlenen dosya reddedilir), `Mark(good|bad|skip)`, `Reset`. Yeni git `# first 'bad' commit:` yazar, eski `# first bad commit:`; ikisi de okunur. Bulunan karma 7 haneye kısaltılır.

## Elle denenmeyenler
Gerçek Electron'da `E2E_ONLY=git2` ile denendi (arama, süzgeç, 570 commit sanallaştırma, iki sürüm farkı, stash oluştur/adlandır/sil, bisect). Çok büyük (10.000+) gerçek depoda ölçüm yapılmadı; hesap birim testinde 12.000 satırla doğrulandı.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[git-github]]
- **Kardeş notlar:** [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[kod-inceleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
