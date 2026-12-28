---
action: git-github
purpose: Git paneli, GitHub hesabı bağlama, PR, eşzamanlama ve canlı takip
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/components/GitPanelParts.tsx, src/services/commitSplit.ts, src/components/CommitSplitPanel.tsx, src/services/conflictAi.ts, src/components/ConflictAiHint.tsx, src/services/codeReview.ts, src/components/CodeReviewPanel.tsx, electron/ai/ai-pr.cjs, src/components/PrDraft.tsx, electron/git/rebase.cjs, src/services/gitRebase.ts, src/components/GitRebasePanel.tsx, electron/git/github-pr.cjs, src/components/GitPrPanel.tsx, electron/git/worktree.cjs, src/services/gitWorktree.ts, src/components/GitWorktreePanel.tsx, electron/git/, src/components/GitPanel.tsx, src/components/BranchPicker.tsx, src/components/CommitHistoryMenu.tsx, src/components/GitHistory.tsx, src/components/GithubAccount.tsx, src/components/GithubProfile.tsx, src/components/GithubProfileWindow.tsx, src/components/GitPrimaryButton.tsx, src/services/gitFormatOnly.ts, src/services/gitGraph.ts, src/services/githubName.ts, src/services/gitPrimaryAction.ts, src/services/useGithubAuth.ts, src/services/useGitRefresh.ts, src/services/blame.ts, src/services/fileHistoryBridge.ts, src/components/GitCompare.tsx, src/components/CommitTemplateButton.tsx, src/services/gitCompare.ts, src/services/commitType.ts, src/components/DiffHunks.tsx, src/services/useGitHistoryPages.ts, src/i18n/uiTextGitLocal.ts, src/i18n/uiTextGitLines.ts, src/components/ConflictResolver.tsx, src/services/conflictModel.ts, src/services/diffGutter.ts, src/services/diffHunksActions.ts, src/services/diffLinePick.ts, src/i18n/uiTextGitHist.ts, src/services/gitVirtual.ts, src/services/useRowWindow.ts, src/services/gitStash.ts, src/services/gitBisect.ts, src/services/gitFileCompare.ts, src/components/GitHistoryFilter.tsx, src/components/GitStashPanel.tsx, src/components/GitBisectPanel.tsx, src/components/GitFileHistory.tsx]
enforcedBy: [scripts/tests/commit-split.test.cjs, scripts/tests/conflict-ai.test.cjs, scripts/tests/code-review.test.cjs, scripts/tests/ai-pr.test.cjs, scripts/tests/git-rebase.test.cjs, scripts/tests/git-rebase-ui.test.cjs, scripts/tests/github-pr.test.cjs, scripts/tests/git-worktree.test.cjs, scripts/tests/git-worktree-ui.test.cjs, scripts/tests/git.test.cjs, scripts/tests/git-branchops.test.cjs, scripts/tests/git-commitall.test.cjs, scripts/tests/git-hunks.test.cjs, scripts/tests/git-numstat.test.cjs, scripts/tests/git-primary.test.cjs, scripts/tests/git-ui-actions.test.cjs, scripts/tests/github.test.cjs, scripts/tests/blame.test.cjs, scripts/tests/git-compare.test.cjs, scripts/tests/commit-type.test.cjs, scripts/tests/git-scope.test.cjs, scripts/tests/git-lines.test.cjs, scripts/tests/git-local-ui.test.cjs, scripts/tests/git-whole.test.cjs, scripts/tests/git-conflicts.test.cjs, scripts/tests/git-gutter.test.cjs, scripts/tests/git-paging.test.cjs, scripts/tests/git-history.test.cjs, scripts/tests/git-history-ui.test.cjs]
triggers: ["git", "github", "commit", "pull", "push", "pr", "sync", "fetch"]
type: aksiyon
---
# Aksiyon: Git ve GitHub

> **Ayrıntı notları (12.12.2026'da bölündü):** [[git-commit-akisi]] (blok sahneleme, akıllı commit, YZ commit mesajı, ana düğme), [[git-gecmis-dallar]] (commit geçmişi/ağacı, yayınlama, merge, revert, cherry-pick, giriş kodu). Kural, güvenlik sınırı ve doğrulama burada; konu ayrıntısı ayrıntı notunda.

## Dosyalar
- `electron/git/git.cjs` — durum, sahneleme, commit, dallar, geçmiş, eşzamanlama, `init`.
- `electron/git/github.cjs` — Device Flow girişi, token saklama, repo bilgisi, PR, depo yayınlama.
- `electron-main.cjs` — `runGitCommand` (tek giriş noktası). İzleyiciler (`fs:watch-change`, `git:changed`): `electron/workspace/fs-ipc.cjs` `startFileWatcher`.
- Arayüz: `src/components/GitPanel.tsx`, `GithubAccount.tsx`, `src/services/useGithubAuth.ts`.

## Değişmez kurallar
1. **Kilit (23.12.2026'da daraltıldı):** yalnız UZAK/kimlik doğrulamalı kanallar GitHub oturumu ister (`remote()` sarmalayıcı, `REMOTE_CHANNELS`: push, pull, fetch, sync, publishBranch, pushTag; oturum yoksa `github-required`, git süreci başlamaz). Yerel kanallar (durum, sahneleme, commit, dal, fark, geçmiş, stash, blame, karşılaştırma) oturumsuz çalışır; yol doğrulaması, `refOk` ve workspace trust aynen sürer. Yeni kanal: yerelse `guard()`, `{ auth: true }` kullanıyorsa `remote()`; `scripts/tests/git-scope.test.cjs` sınıflandırmayı kilitler (kanal listesi ve `auth:true` taraması).
2. **Kabuk yok:** `execFile` + argüman dizisi. Kullanıcıdan gelen yol/dal adı doğrulanır (`safeRelPaths`, `BRANCH_RE` + `git check-ref-format`); yol `--` sonrasına konur.
3. **Oturum (28.11.2026):** Erişim token'ı ve varsa yenileme token'ı tek şifreli JSON (`github-token.bin`, `safeStorage`) olarak saklanır. Erişim token'ı dolmadan (1 dk pay) ve API 401 dönerse `refreshSession` ile yenilenir; yenileme token'ı GitHub'ca döndürülürse yenisi saklanır. Yalnız `bad_refresh_token` veya token'ın yenileme olmadan 401 dönmesinde oturum silinir; ağ hatasında oturum korunur. Eski düz token dosyaları okunmaya devam eder.
4. **Token:** yalnız ana süreçte; git'e `GIT_CONFIG_*` ortam değişkeniyle verilir (argüman değil). Renderer'a, loga, commit'e yazılmaz.
4. **Yıkıcı işlem onaylı:** `discard` arayüzde onay ister. Eşzamanla ayrışmış dalı **birleştirmez/yeniden yazmaz**.
5. **Durum ayrıştırma:** `status --porcelain=v1 -z` (boşluklu/Türkçe adlar, yeniden adlandırma).
6. **Gerçek zamanlı:** `.git` izleyicisi (`git:changed`) anında, panel 8 sn'de bir, `fetch` dakikada bir, GitHub canlı veri 30 sn'de bir.

## Yeni özellik eklerken
1. Kanalı `electron/git/git.cjs`/`electron/git/github.cjs` içinde ekle → `electron-preload.cjs` → `src/types.ts`.
2. Metinleri [[i18n]] kuralıyla 8 dilde ekle.
3. Test ekle: `scripts/tests/` ([[testing]]). 
4. KVKK etkisini [[security-kvkk]] ile değerlendir (GitHub'a giden veri: PR başlığı/gövdesi, depo adı).

## Bilinen sınırlar
Terminaldeki `git` komutları kullanıcının kendi kabuğudur; kilit yalnız uygulama arayüzü ve IPC içindir.

## Satır blame (23.12.2026)
Durum çubuğunda imlecin satırı için "Ad, 3 gün önce · özet" (tıklayınca kısa karma panoya kopyalanır; ipucunda karma, yazar, tarih, özet). Yeni IPC `git:blameLine(repo, relPath, line)` (electron/git/git.cjs): yalnız `git blame -L n,n --porcelain -- <yol>`, salt okunur; diğer git kanalları gibi `guard` arkasında (GitHub bağlı değilse kilitli), yol `safeRelPaths` ile depo içinde olmalı, satır tamsayı 1..10⁷, `--` ile seçenek enjeksiyonu yok. İzlenmeyen dosya/henüz commit yok → `none`, sahnelenmemiş satır → `uncommitted`. Arayüz `StatusBlame` (350 ms gecikme, eski yanıt yeni satırı ezmez; yalnız git deposunda ve dosya açıkken; dar pencerede gizlenir). KVKK: veri yerel `git` geçmişinden (yazar adı) okunur, cihazdan çıkmaz, kayıt/analitik yok, 3. parti yok. Testler: `git.test.cjs` (gerçek git), `blame.test.cjs`.

## Dosya geçmişi ve stash önizlemesi (23.12.2026)
Gezgin sağ tık → **Dosya geçmişini göster**: `fileHistoryBridge.ts` (bellek içi köprü) ile istek Git paneline iletilir (panel kapalıysa App `pickSidebarForce('git')` ile açar); panelde "Geçmiş: <dosya>" bölümü o dosyayı değiştiren son 30 commit'i listeler (`git log --follow`, yeniden adlandırmaları izler), commit'e tıklayınca mevcut fark sekmesi açılır (`git:diffFile` + `ref`). **Stash önizlemesi:** stash satırına tıklayınca stash'in dokunduğu dosyalar durum harfiyle listelenir (`git stash show --name-status --include-untracked`, eski git için yedek), dosyaya tıklayınca `ref=stash@{n}` ile fark açılır. Yeni IPC: `git:fileLog`, `git:stashFiles` (ikisi de salt okunur, `guard` arkasında; yol `safeRelPaths`, stash indeksi `stashRef` ile doğrulanır; `--` ayracı). KVKK: veri yerel git geçmişi, cihazdan çıkmaz. Testler: `git.test.cjs` (gerçek git), `blame.test.cjs`.

## Dal karşılaştırma, satır sahneleme, geçmiş (23–24.12.2026)
Ayrıntı: [[git-yerel-sahneleme-gecmis]] (dal karşılaştırma, commit türü/şablonu, yerel Git oturumsuz, satır sahneleme, çakışma özeti, geçmiş süzgeci/stash/bisect, commit mesajı ipuçları).

## Çalışma ağaçları, PR paneli, etkileşimli rebase
Ayrıntı: [[git-calisma-agaci-pr-rebase]] (worktree, salt okunur PR paneli, etkileşimli rebase; güvenlik sınırları ve testler orada).

## Gerçek hesapla deneme (27.12.2026)
- Kurucu GitHub Device Flow girişini kendi hesabıyla gerçek kurulu uygulamada denedi ve **sorun bildirmedi**. Ayrıntılı adım sonuçları (push, yeniden başlatmada oturum korunması) tek tek kayda alınmadı; yeni bir sorun çıkarsa buraya eklenir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Git-ve-GitHub]] · [[Git-and-GitHub]]
- **Ayrıntı notları:** [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[kod-inceleme]]
- **Denetleyen testler:** `commit-split.test.cjs`, `conflict-ai.test.cjs`, `code-review.test.cjs`, `ai-pr.test.cjs`, `git-rebase.test.cjs`, `git-rebase-ui.test.cjs`, `github-pr.test.cjs`, `git-worktree.test.cjs`, `git-worktree-ui.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs`, `git-whole.test.cjs`, `git-conflicts.test.cjs`, `git-gutter.test.cjs`, `git-paging.test.cjs`, `git-history.test.cjs`, `git-history-ui.test.cjs`
- **İzlediği kod:** `src/components/GitPanelParts.tsx`, `src/services/commitSplit.ts`, `src/components/CommitSplitPanel.tsx`, `src/services/conflictAi.ts`, `src/components/ConflictAiHint.tsx`, `src/services/codeReview.ts`, `src/components/CodeReviewPanel.tsx`, `electron/ai/ai-pr.cjs`, `src/components/PrDraft.tsx`, `electron/git/rebase.cjs`, `src/services/gitRebase.ts`, `src/components/GitRebasePanel.tsx`, `electron/git/github-pr.cjs`, `src/components/GitPrPanel.tsx`, `electron/git/worktree.cjs`, `src/services/gitWorktree.ts`, `src/components/GitWorktreePanel.tsx`, `electron/git/`, `src/components/GitPanel.tsx`, `src/components/BranchPicker.tsx`, `src/components/CommitHistoryMenu.tsx`, `src/components/GitHistory.tsx`, `src/components/GithubAccount.tsx`, `src/components/GithubProfile.tsx`, `src/components/GithubProfileWindow.tsx`, `src/components/GitPrimaryButton.tsx`, `src/services/gitFormatOnly.ts`, `src/services/gitGraph.ts`, `src/services/githubName.ts`, `src/services/gitPrimaryAction.ts`, `src/services/useGithubAuth.ts`, `src/services/useGitRefresh.ts`, `src/services/blame.ts`, `src/services/fileHistoryBridge.ts`, `src/components/GitCompare.tsx`, `src/components/CommitTemplateButton.tsx`, `src/services/gitCompare.ts`, `src/services/commitType.ts`, `src/components/DiffHunks.tsx`, `src/services/useGitHistoryPages.ts`, `src/i18n/uiTextGitLocal.ts`, `src/i18n/uiTextGitLines.ts`, `src/components/ConflictResolver.tsx`, `src/services/conflictModel.ts`, `src/services/diffGutter.ts`, `src/services/diffHunksActions.ts`, `src/services/diffLinePick.ts`, `src/i18n/uiTextGitHist.ts`, `src/services/gitVirtual.ts`, `src/services/useRowWindow.ts`, `src/services/gitStash.ts`, `src/services/gitBisect.ts`, `src/services/gitFileCompare.ts`, `src/components/GitHistoryFilter.tsx`, `src/components/GitStashPanel.tsx`, `src/components/GitBisectPanel.tsx`, `src/components/GitFileHistory.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[source-control]] (kod ×1, test ×4) · [[i18n]] (kod ×3) · [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×2) · [[terminal]] (test ×1)
- **Açık işler:** [[20261227-192005-github-giris-denendi-fa6d|27.12.2026 · github-giris-denendi]]: beta/kararlı güncelleme kanalı gerçek istemcide denenmedi (beta ön sürümü onay ister). · [[20261226-123151-is-yuku-7-dilim-56-f956|26.12.2026 · is-yuku-7-dilim-56]]: ayrı gözden geçiren yönerge/model seçimi yok; kendiliğinden başlamaz; yalnız çalışma ağac… · [[20261226-093158-is-yuku-7-dilim-53-524c|26.12.2026 · is-yuku-7-dilim-53]]: ai-ajan-akis (20 KB) ve is-yuku-7-tur (24 KB) hâlâ eşik üstünde.
- **İlgili kararlar (tahmini):** [[DECISIONS#26.12.2026 — Paralel ajan oturumları ayrı git worktree'de (G26; yeni bağımlılık yok, veri cihazdan çıkmaz)|26.12.2026 — Paralel ajan oturumları ayrı git worktree'…]] · [[karar-2026-12#24.12.2026 — Git geçmişi arama/süzgeç, sanallaştırma, stash ve bisect (yerel, ana süreçte doğrulanmış)|24.12.2026 — Git geçmişi: arama/süzgeç, sanallaştırma, …]] · [[karar-2026-12#24.12.2026 — Sorun bildir (onaylı GitHub taslağı) ve sessiz Yenilikler rozeti; kullanılmayan AgentGithub silindi (yeni bağımlılık/IPC yok, veri cihazdan çıkmaz)|24.12.2026 — Sorun bildir (onaylı GitHub taslağı) ve se…]] · [[karar-2026-12#23.12.2026 — Yerel Git GitHub oturumsuz, satır bazlı sahneleme, geçmiş sayfalama, HEAD karşılaştırma (veri cihazdan çıkmaz)|23.12.2026 — Yerel Git GitHub oturumsuz, satır bazlı sa…]] · [[karar-2026-12#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]]
- **Son sürümler (tahmini):** [[v1.38.0]] · [[v1.26.2]] · [[v1.23.4]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
