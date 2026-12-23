---
action: git-github
purpose: Git paneli, GitHub hesabı bağlama, PR, eşzamanlama ve canlı takip
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n]
writes: [CHANGELOG, DECISIONS, testing]
watches: [electron/git/, src/components/GitPanel.tsx, src/components/BranchPicker.tsx, src/components/CommitHistoryMenu.tsx, src/components/GitHistory.tsx, src/components/GithubAccount.tsx, src/components/GithubProfile.tsx, src/components/GithubProfileWindow.tsx, src/components/GitPrimaryButton.tsx, src/services/gitFormatOnly.ts, src/services/gitGraph.ts, src/services/githubName.ts, src/services/gitPrimaryAction.ts, src/services/useGithubAuth.ts, src/services/useGitRefresh.ts, src/services/blame.ts, src/services/fileHistoryBridge.ts, src/components/GitCompare.tsx, src/components/CommitTemplateButton.tsx, src/services/gitCompare.ts, src/services/commitType.ts]
enforcedBy: [scripts/tests/git.test.cjs, scripts/tests/git-branchops.test.cjs, scripts/tests/git-commitall.test.cjs, scripts/tests/git-hunks.test.cjs, scripts/tests/git-numstat.test.cjs, scripts/tests/git-primary.test.cjs, scripts/tests/git-ui-actions.test.cjs, scripts/tests/github.test.cjs, scripts/tests/blame.test.cjs, scripts/tests/git-compare.test.cjs, scripts/tests/commit-type.test.cjs]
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
1. **Kilit:** GitHub bağlı değilken hiçbir `git:*` kanalı veri vermez (`github-required`). Yeni kanal eklerken `guard()` kullan.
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

## Dal karşılaştırma ve commit türü/şablonu (23.12.2026)
- **Dal karşılaştır:** dal satırındaki karşılaştırma düğmesi (`GitCompareArrows`) `GitCompare.tsx` bölümünü açar; iki seçici (yerel dal, uzak dal, etiket) ve "tarafları değiştir". Varsayılan: head = geçerli dal, base = main/master (yerel ya da `origin/`), yoksa yukarı akış (`services/gitCompare.ts`). Yeni IPC `git:compare(repo, base, head)`: iki ref `refOk` ile doğrulanır (seçenek biçimli/geçersiz ad `invalid-ref`), yalnız `rev-list --left-right --count base...head`, `log base..head` (en çok 50) ve `diff --name-status -z -M base...head` (en çok 200 dosya, kesilince işaretlenir) çalışır; salt okunur, `guard` arkasında. Dosyaya tıklayınca mevcut fark sekmesi açılır: `git:diffFile`'a yeni isteğe bağlı `base` alanı (`ref` ile birlikte) sol tarafı `merge-base(base, ref)` sürümü yapar (üç noktalı karşılaştırmayla aynı; ortak ata yoksa `no-merge-base`). Saf ayrıştırıcılar `electron/git/git-extras.cjs`.
- **Commit türü ve şablon:** commit kutusunun yanındaki düğme (`CommitTemplateButton.tsx`) Conventional Commits türlerini (feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert) ilk satıra uygular: önek varsa türü değiştirir (kapsam ve `!` korunur), yoksa başa ekler; gövdeye dokunmaz (`services/commitType.ts`). "Projenin commit şablonunu ekle" `git:commitTemplate` ile `commit.template` ayarındaki dosyayı okur: yol depo ya da ev klasörü içinde olmalı (`realpath` sonrası), en çok 16 KB, NUL içermez, `#` satırları git gibi atılır; boş mesaja konur, doluysa sona eklenir (yazı kaybolmaz). Şablon yoksa öğe pasif ve nedenini söyler.
- **KVKK:** yalnız yerel git/dosya okunur; hiçbir veri cihazdan çıkmaz, saklama yok (şablon bellekte, taslak mesaj mevcut yerel taslağa girer).
- Test: `scripts/tests/git-compare.test.cjs` (gerçek git: ahead/behind, commit/dosya listesi, kesilme, geçersiz ref enjeksiyonu, `diffFile base`, şablon yol sınırları), `scripts/tests/commit-type.test.cjs` (tür/şablon/varsayılan taraf saf işlevleri).
- Elle denenmedi (gerçek Electron): menü odağı/klavye gezinmesi, uzun dal adlarında seçici düzeni.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Git-ve-GitHub]] · [[Git-and-GitHub]]
- **Ayrıntı notları:** [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-dallar]]
- **Denetleyen testler:** `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`
- **İzlediği kod:** `electron/git/`, `src/components/GitPanel.tsx`, `src/components/BranchPicker.tsx`, `src/components/CommitHistoryMenu.tsx`, `src/components/GitHistory.tsx`, `src/components/GithubAccount.tsx`, `src/components/GithubProfile.tsx`, `src/components/GithubProfileWindow.tsx`, `src/components/GitPrimaryButton.tsx`, `src/services/gitFormatOnly.ts`, `src/services/gitGraph.ts`, `src/services/githubName.ts`, `src/services/gitPrimaryAction.ts`, `src/services/useGithubAuth.ts`, `src/services/useGitRefresh.ts`, `src/services/blame.ts`, `src/services/fileHistoryBridge.ts`, `src/components/GitCompare.tsx`, `src/components/CommitTemplateButton.tsx`, `src/services/gitCompare.ts`, `src/services/commitType.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[source-control]] (test ×4) · [[terminal]] (test ×1)
- **Açık işler:** [[20261223-164404-git-terminal-ekler-1efb|23.12.2026 · git-terminal-ekler]]: Kaynak Denetimi ve tüm git IPC'leri GitHub oturumu ister, e2e'de oturum yok: dal karşılaş…
- **Son devir notları:** [[20261223-101135-dosya-gecmisi-stash-onizleme-7f31|23.12.2026 · dosya-gecmisi-stash-onizleme]] · [[20261223-094531-git-satir-blame-2981|23.12.2026 · git-satir-blame]]
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]] · [[karar-2026-12#12.12.2026 — Kararsız `mcp` testi iki gerçek MCP hatasını gösterdi; koşucuya "kararsız" raporu|12.12.2026 — Kararsız `mcp` testi iki gerçek MCP hatası…]] · [[karar-2026-12#10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etiketi)|10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etik…]] · [[karar-2026-12#10.12.2026 (Ortak düzenleme GitHub girişi ister)|10.12.2026 (Ortak düzenleme GitHub girişi ister)]] · [[karar-2026-12#09.12.2026 — Eklentiler = canlı GitHub pazaryeri; bağlayıcı/eklenti ayrı pencerede|09.12.2026 — Eklentiler = canlı GitHub pazaryeri; bağla…]]
- **Son sürümler (tahmini):** [[v1.26.2]] · [[v1.23.4]] · [[v1.23.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
