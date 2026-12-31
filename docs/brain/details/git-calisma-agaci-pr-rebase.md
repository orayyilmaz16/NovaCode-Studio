---
type: ayrinti
parent: git-github
purpose: Git çalışma ağaçları (worktree), salt okunur pull request paneli ve etkileşimli rebase ayrıntıları (git-github notundan taşındı)
status: güncel
---
# Git: çalışma ağaçları, PR paneli ve etkileşimli rebase

> Üst aksiyon: [[actions/git-github|git-github]] (kurallar, güvenlik sınırları orada). Bu not o aksiyonun ayrıntı bölümüdür.

## Çalışma ağaçları (git worktree) (24.12.2026)
Git panelinde **Çalışma ağaçları** bölümü: listele, ekle (yeni dalla `-b` ya da var olan dalla), kaldır. Ana süreç: `git:worktreeList` (`--porcelain` ayrıştırma, `electron/git/worktree.cjs`), `git:worktreeAdd`, `git:worktreeRemove`; üçü de `guard` (yol doğrulaması) arkasında, **yerel** kanal (GitHub oturumu istemez). Güvenlik: yeni klasör mutlak yol olmalı, `..`/`.git`/NUL/500+ karakter reddedilir; dal adı `branchOk` ile (`check-ref-format`, `-` ile başlayamaz); `create` mantıksal olmalı; dolu klasöre eklenmez; git'e yol `--` ayırıcısından sonra verilir. Kaldırma yalnız `list` çıktısında bulunan yol için çalışır (rastgele yol/bayrak gitmez), **ana ve kilitli ağaç kaldırılmaz**, `--force` yok: değişiklik/izlenmeyen dosya varsa git reddeder, arayüz nedenini söyler. Kaldırma uygulama içi onaylıdır (`useConfirm`). Aynı dalın başka ağaçta açık olması git tarafından reddedilir. Veri cihazda kalır. Testler: `git-worktree.test.cjs` (gerçek git), `git-worktree-ui.test.cjs`; gerçek Electron: `E2E_ONLY=git2`.

## Pull request paneli (25.12.2026)
Git panelinde **Pull request'ler** bölümü (GitHub oturumu varsa; salt okunur): açık PR'lar (en çok 30, güncelleme sırası), seçilince değişiklik sayıları, kontrol durumu (`check-runs`: başarısız > bekleyen > başarılı), PR gövdesi ve son 20 yorum. IPC `github:prList(repoPath)` ve `github:prDetail(repoPath, number)`: depo yolu `isValidPath`, numara 1..1e9 tamsayı, origin'den owner/repo çözülür; belirteç ana süreçte kalır. `electron/git/github-pr.cjs` yanıtı kırpar (başlık 200, gövde 4000, yorum 1500 karakter; NUL temiz; yalnız `https://github.com/` bağlantıları; sha doğrulanır). Gövde/yorum düz metin çizilir (HTML basılmaz); veri yalnız bellekte. KVKK: PR yazarı/yorumcu kullanıcı adları kullanıcının erişebildiği depodan geçici gösterilir, saklanmaz/gönderilmez. PR birleştirme/yorum yazma yok (ayrı onaylı iş). Test: `github-pr.test.cjs`.

## Etkileşimli rebase (25.12.2026)
Git panelinde **Etkileşimli rebase** bölümü: son N (2–50) commit eskiden yeniye listelenir; her biri için eylem (olduğu gibi, iletiyi değiştir, öncekiyle birleştir [squash/fixup], sil) ve ▲▼ ile sıra. IPC `git:rebaseList(repo, N)` ve `git:rebaseRun(repo, plan)`; saf kısım `electron/git/rebase.cjs` (`validatePlan`, `buildTodo`, `backupName`). **Güvenlik:** plan penceredeki gerçek commit kümesiyle birebir eşleşmeli (ekleme/yineleme yok), eylem beyaz liste (pick/reword/squash/fixup/drop; edit/exec yok), ilk kalan satır squash olamaz, reword iletisi boş olamaz (≤5000, NUL yok); yalnız temiz ağaç (`dirty-tree`), devam eden işlem yok (`operation-in-progress`), detached değil, pencerede birleştirme/kök commit yok. **Yedek dal** her zaman önce açılır (`nova-backup/<dal>-<tarih>`), onay penceresi geri dönüşü söyler (`git reset --hard <yedek>` / `git reflog`). Düzenleyici `-c sequence.editor=cp "<todo>"` + `core.editor=true` ile verilir (kabuk dizesine kullanıcı verisi girmez; ileti dosyaları geçici dizindedir, `exec git commit --amend -F` ile uygulanır). Çakışmada rebase yarıda kalır, mevcut çakışma çözücü sürdürür/iptal eder (geçici ileti dosyaları o durumda silinmez). Zorla itme bu kanalda yok; yayınlanmış (↑) commit'ler uyarıyla işaretlenir. Test: `git-rebase.test.cjs` (gerçek git: squash/reword/drop/sıra/çakışma/iptal/birleştirme commit'i), `git-rebase-ui.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[git-github]]
- **Kardeş notlar:** [[git-cakisma-cozucu]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[kod-inceleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
