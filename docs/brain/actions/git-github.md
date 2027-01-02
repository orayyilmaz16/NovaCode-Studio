---
action: git-github
purpose: Git paneli, GitHub hesabı bağlama, PR, eşzamanlama ve canlı takip
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n]
writes: [CHANGELOG, DECISIONS, testing]
watches: [electron/git/git-submodules.cjs, src/components/GitSubmodulesPanel.tsx, src/services/issueBranch.ts, src/components/GitIssuePanel.tsx, src/services/releaseDraft.ts, src/components/GitPanelParts.tsx, src/services/commitSplit.ts, src/components/CommitSplitPanel.tsx, src/services/conflictAi.ts, src/components/ConflictAiHint.tsx, src/services/codeReview.ts, src/components/CodeReviewPanel.tsx, electron/ai/ai-pr.cjs, src/components/PrDraft.tsx, electron/git/rebase.cjs, src/services/gitRebase.ts, src/components/GitRebasePanel.tsx, electron/git/github-pr.cjs, src/components/GitPrPanel.tsx, electron/git/worktree.cjs, src/services/gitWorktree.ts, src/components/GitWorktreePanel.tsx, electron/git/, src/components/GitPanel.tsx, src/components/BranchPicker.tsx, src/components/CommitHistoryMenu.tsx, src/components/GitHistory.tsx, src/components/GithubAccount.tsx, src/components/GithubProfile.tsx, src/components/GithubProfileWindow.tsx, src/components/GitPrimaryButton.tsx, src/services/gitFormatOnly.ts, src/services/gitGraph.ts, src/services/githubName.ts, src/services/gitPrimaryAction.ts, src/services/useGithubAuth.ts, src/services/useGitRefresh.ts, src/services/blame.ts, src/services/fileHistoryBridge.ts, src/components/GitCompare.tsx, src/components/CommitTemplateButton.tsx, src/services/gitCompare.ts, src/services/commitType.ts, src/components/DiffHunks.tsx, src/services/useGitHistoryPages.ts, src/i18n/uiTextGitLocal.ts, src/i18n/uiTextGitLines.ts, src/components/ConflictResolver.tsx, src/services/conflictModel.ts, src/services/diffGutter.ts, src/services/diffHunksActions.ts, src/services/diffLinePick.ts, src/i18n/uiTextGitHist.ts, src/services/gitVirtual.ts, src/services/useRowWindow.ts, src/services/gitStash.ts, src/services/gitBisect.ts, src/services/gitFileCompare.ts, src/components/GitHistoryFilter.tsx, src/components/GitStashPanel.tsx, src/components/GitBisectPanel.tsx, src/components/GitFileHistory.tsx]
enforcedBy: [scripts/tests/git-submodules.test.cjs, scripts/tests/issue-branch.test.cjs, scripts/tests/release-draft.test.cjs, scripts/tests/commit-split.test.cjs, scripts/tests/conflict-ai.test.cjs, scripts/tests/code-review.test.cjs, scripts/tests/ai-pr.test.cjs, scripts/tests/git-rebase.test.cjs, scripts/tests/git-rebase-ui.test.cjs, scripts/tests/github-pr.test.cjs, scripts/tests/git-worktree.test.cjs, scripts/tests/git-worktree-ui.test.cjs, scripts/tests/git.test.cjs, scripts/tests/git-branchops.test.cjs, scripts/tests/git-commitall.test.cjs, scripts/tests/git-hunks.test.cjs, scripts/tests/git-numstat.test.cjs, scripts/tests/git-primary.test.cjs, scripts/tests/git-ui-actions.test.cjs, scripts/tests/github.test.cjs, scripts/tests/blame.test.cjs, scripts/tests/git-compare.test.cjs, scripts/tests/commit-type.test.cjs, scripts/tests/git-scope.test.cjs, scripts/tests/git-lines.test.cjs, scripts/tests/git-local-ui.test.cjs, scripts/tests/git-whole.test.cjs, scripts/tests/git-conflicts.test.cjs, scripts/tests/git-gutter.test.cjs, scripts/tests/git-paging.test.cjs, scripts/tests/git-history.test.cjs, scripts/tests/git-history-ui.test.cjs]
triggers: ["git", "github", "commit", "pull", "push", "pr", "sync", "fetch"]
type: aksiyon
status: güncel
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

## PR değişen dosya listesi (GT10, 01.01.2027)
PR ayrıntısında `GET /pulls/{n}/files` (en çok 50) ile dosya adı, durum ve +/- sayısı gösterilir; yama metni alınmaz, ad 300 karaktere kırpılır, düz metin çizilir. Yalnız okuma. **Kapsam dışı (kurucu kararı gerekir):** satır yorumu yazma ve inceleme onayı/değişiklik isteği; bunlar GitHub'a yazan, geri alınması zor dış eylemlerdir (ayrı onay penceresi ve yazma izni gerekir). Test: `github-pr.test.cjs`.

## Sürüm notu taslağı (GT12, 02.01.2027)
Git paneli dal/etiket menüsü > "Sürüm notu taslağını kopyala": `git:releaseDraft` son etiketten (yoksa tüm geçmişten) HEAD'e `--no-merges` commit konularını (en çok 300) döndürür; `releaseDraft.ts` Conventional Commits türüne göre gruplar (yeni özellikler, düzeltmeler, iyileştirmeler, belgeler, diğer; `!` = uyumsuz değişiklik) ve tr/en başlıklarla panoya koyar. Konu metni olduğu gibi alınır: çeviri, rakam ya da etki iddiası UYDURULMAZ, taslak kullanıcı tarafından gözden geçirilir. Etiket adı güvenli karakter kümesiyle doğrulanır. Yalnız okuma; yayın/etiket oluşturma yok. Test: `release-draft.test.cjs` (gerçek git).

## Issue'dan dal ve PR atfı (GT11, 02.01.2027)
Git paneli > Issue'lar: GitHub oturumu varsa `github:issueList` açık issue'ları (en çok 30; PR'lar süzülür; numara, başlık, yazar, etiket adı, github.com bağlantısı) salt okunur listeler; satırdaki dal simgesi `123-kisa-ad` adıyla yeni dal açar (`issueBranch.ts`: Türkçe karakter ASCII'ye, en çok 50 karakter, yalnız a-z/0-9/tire). PR açarken dal adı `123-…` ise gövdeye `Refs #123` eklenir (kapatmaz; zaten `#123` varsa dokunulmaz). Issue'ya yazma yok. KVKK: issue başlığı/yazar adı GitHub'dan gelir, yalnız bellekte tutulur, saklanmaz; belirteç renderer'a gitmez. Test: `issue-branch.test.cjs`.

## Alt modül ve LFS görünürlüğü (GT9, 02.01.2027)
Git paneli > "Alt modüller ve LFS" (salt okunur): `git:submodules` sabit `git submodule status` çalıştırır (ayrıştırma `git-submodules.cjs`: güncel / başlatılmadı / farklı sürüm / çakışma, en çok 100), `.gitattributes`'i en çok 64 KB okuyup `filter=lfs` kalıplarını listeler (en çok 30) ve kalıp varsa `git lfs version` ile kurulu olup olmadığına bakar; kurulu değilse uyarı gösterir. Başlatma/güncelleme arayüzden ÇALIŞTIRILMAZ (başlatılmamış modülde terminal komutu önerilir): ağ/kimlik işlemi ve çalışma ağacı değişikliği gerektirir, kurucu kararı olmadan eklenmedi. Not: `runGit` çıktıyı trim ettiği için ilk satırın durum boşluğu düşer; ayrıştırıcı durum yoksa "güncel" sayar. Test: `git-submodules.test.cjs` (gerçek alt modül).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Git-ve-GitHub]] · [[Git-and-GitHub]]
- **Ayrıntı notları:** [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[kod-inceleme]]
- **Denetleyen testler:** `git-submodules.test.cjs`, `issue-branch.test.cjs`, `release-draft.test.cjs`, `commit-split.test.cjs`, `conflict-ai.test.cjs`, `code-review.test.cjs`, `ai-pr.test.cjs`, `git-rebase.test.cjs`, `git-rebase-ui.test.cjs`, `github-pr.test.cjs`, `git-worktree.test.cjs`, `git-worktree-ui.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs`, `git-whole.test.cjs`, `git-conflicts.test.cjs`, `git-gutter.test.cjs`, `git-paging.test.cjs`, `git-history.test.cjs`, `git-history-ui.test.cjs`
- **İzlediği kod:** `electron/git/git-submodules.cjs`, `src/components/GitSubmodulesPanel.tsx`, `src/services/issueBranch.ts`, `src/components/GitIssuePanel.tsx`, `src/services/releaseDraft.ts`, `src/components/GitPanelParts.tsx`, `src/services/commitSplit.ts`, `src/components/CommitSplitPanel.tsx`, `src/services/conflictAi.ts`, `src/components/ConflictAiHint.tsx`, `src/services/codeReview.ts`, `src/components/CodeReviewPanel.tsx`, `electron/ai/ai-pr.cjs`, `src/components/PrDraft.tsx`, `electron/git/rebase.cjs`, `src/services/gitRebase.ts`, `src/components/GitRebasePanel.tsx`, `electron/git/github-pr.cjs`, `src/components/GitPrPanel.tsx`, `electron/git/worktree.cjs`, `src/services/gitWorktree.ts`, `src/components/GitWorktreePanel.tsx`, `electron/git/`, `src/components/GitPanel.tsx`, `src/components/BranchPicker.tsx`, `src/components/CommitHistoryMenu.tsx`, `src/components/GitHistory.tsx`, `src/components/GithubAccount.tsx`, `src/components/GithubProfile.tsx`, `src/components/GithubProfileWindow.tsx`, `src/components/GitPrimaryButton.tsx`, `src/services/gitFormatOnly.ts`, `src/services/gitGraph.ts`, `src/services/githubName.ts`, `src/services/gitPrimaryAction.ts`, `src/services/useGithubAuth.ts`, `src/services/useGitRefresh.ts`, `src/services/blame.ts`, `src/services/fileHistoryBridge.ts`, `src/components/GitCompare.tsx`, `src/components/CommitTemplateButton.tsx`, `src/services/gitCompare.ts`, `src/services/commitType.ts`, `src/components/DiffHunks.tsx`, `src/services/useGitHistoryPages.ts`, `src/i18n/uiTextGitLocal.ts`, `src/i18n/uiTextGitLines.ts`, `src/components/ConflictResolver.tsx`, `src/services/conflictModel.ts`, `src/services/diffGutter.ts`, `src/services/diffHunksActions.ts`, `src/services/diffLinePick.ts`, `src/i18n/uiTextGitHist.ts`, `src/services/gitVirtual.ts`, `src/services/useRowWindow.ts`, `src/services/gitStash.ts`, `src/services/gitBisect.ts`, `src/services/gitFileCompare.ts`, `src/components/GitHistoryFilter.tsx`, `src/components/GitStashPanel.tsx`, `src/components/GitBisectPanel.tsx`, `src/components/GitFileHistory.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[source-control]] (kod ×1, test ×4) · [[i18n]] (kod ×3) · [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×2) · [[terminal]] (test ×1)
- **Açık işler:** [[20270101-183718-gt10-dosyalar-9558|01.01.2027 · gt10-dosyalar]]: PR satır yorumu/onay yazma kurucu kararı bekliyor.
- **Son devir notları:** [[20270102-193804-gt9-altmodul-acbd|02.01.2027 · gt9-altmodul]] · [[20270102-080925-gt11-issue-da53|02.01.2027 · gt11-issue]] · [[20270102-075524-gt12-taslak-1068|02.01.2027 · gt12-taslak]]
- **İlgili kararlar (tahmini):** [[DECISIONS#31.12.2026 — güvenlik Dalga 3 push öncesi gizli bilgi kapısı her zaman açık, CSP görsel konakları daraltıldı|31.12.2026 — [güvenlik  Dalga 3: push öncesi gizli bilg…]] · [[DECISIONS#30.12.2026 — git `required_signatures` geri alındı (önceki kayıt düzeltmesi)|30.12.2026 — [git  `required_signatures` geri alındı (ö…]] · [[DECISIONS#30.12.2026 — ci main korumasına imzalı commit zorunluluğu (`required_signatures`) ve ertelenen CI/CD işlerinin kapanışı|30.12.2026 — [ci  main korumasına imzalı commit zorunlu…]] · [[DECISIONS#29.12.2026 — git `public/vs/language/` (kullanılmayan AMD dil hizmetleri) kaldırıldı|29.12.2026 — [git  `public/vs/language/` (kullanılmayan…]] · [[karar-2026-12#27.12.2026 — git Python hata ayıklama genişlemesi, komut etkilerinin geri alınması, yorum sayısı sınırı|27.12.2026 — [git  Python hata ayıklama genişlemesi, ko…]]
- **Son sürümler (tahmini):** [[v1.44.72]] · [[v1.44.71]] · [[v1.44.64]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
