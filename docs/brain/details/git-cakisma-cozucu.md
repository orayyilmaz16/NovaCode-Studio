---
type: ayrinti
parent: git-github
purpose: Çakışma çözücü, fark editörü kenar çubuğu satır seçimi, büyük blok sayfalama, yürütme biti ve ortak onay penceresi (GIT-2 turu, 24.12.2026)
status: güncel
---
# Git: çakışma çözücü ve satır seçimi (24.12.2026)

> Üst aksiyon: [[actions/git-github|git-github]] (kurallar, güvenlik sınırları orada). Bu not o aksiyonun ayrıntı bölümüdür.

## Çakışma çözücü
- **Kapsam:** merge, cherry-pick, revert, rebase ve stash-apply sonrası çözülmemiş dosyalar. Kaynak `git ls-files -u -z` (işlem türü `.git` içindeki MERGE_HEAD / CHERRY_PICK_HEAD / REVERT_HEAD / rebase-* adlarından; hiçbiri yoksa ve çakışma varsa `other` = stash uygulaması gibi, sürdür/iptal yok).
- **Ana süreç:** `electron/git/git-conflicts.cjs` (kayıt `git.cjs` içinden). Kanallar: `git:conflictList`, `git:conflictRead`, `git:conflictResolve`, `git:conflictUndo`, `git:conflictContinue`, `git:conflictAbort`. Renderer yol/komut göndermez: yalnız (yol, eylem, blok seçimleri, damga). Saf ayrıştırma `git-parse.cjs` (`parseConflictText`, `renderConflicts`, `detectOperation`).
- **Türler:** `text` (blok düzeyinde seçim), `binary`, `deleted-by-us`, `deleted-by-them`, `special` (sembolik bağ/alt modül/eksik dosya), `secret` (`SECRET_FILE`: içerik arayüze hiç gitmez). Metin dışında yalnız "bizimki / onlarınki" (`git checkout --ours|--theirs` + `git add`; seçilen tarafta dosya yoksa `git rm -f` = silme çözümü).
- **Blok eylemleri:** `blocks` (blok başına `ours | theirs | both | base | null`; `null` = işaret kalır) ve `both` (tüm bloklar). Damga (`sha256(çalışma metni + aşama sha'ları)`) uyuşmazsa `stale`, dosyaya dokunulmaz. Satır sonu (CRLF/LF) olduğu gibi korunur.
- **Güvenlik:** `safeRelPaths` + üst klasörün gerçek yolu depo içinde + sembolik bağ/dizine yazılmaz (içerik yedeklenmez/okunmaz); 2 MB üstü, NUL ya da U+FFFD içeren dosya "binary". Yazmadan önce özgün hâl `<gitdir>/nova-conflict-backup/` içine yedeklenir (ilk yedek korunur, kip 0600); işlem bitip çakışma kalmayınca klasör `git:conflictList` içinde silinir.
- **İşaret kalan dosya sahnelenmez:** `stage:true` olsa da blok çözümünde işaret kalırsa (`unresolved > 0` ya da seçilen taraf işaret benzeri satır içeriyorsa `markersLeft`) `git add` yapılmaz. Panelin "tümünü sahnele" düğmesi (`git:stage`) de işaretli çakışma dosyasında `markers-left` döner.
- **Geri al:** `git:conflictUndo` yedeği geri yazar ve `git update-index --unresolve` ile çakışma aşamalarını geri getirir. Yalnız işlem sürerken ya da çakışma varken ve dosya çakışmalı ya da resolve-undo kaydı varken çalışır (commit edilmiş dosya ezilmez: `no-session`). Arayüz onay ister (ortak `ConfirmDialog`, tehlike kipi).
- **Sürdür/iptal:** merge `git commit --no-edit`, cherry-pick/revert/rebase `--continue` (`core.editor=true`), iptal `--abort`. Çözülmemiş dosya varken sürdürme `conflicts` ile reddedilir.
- **cherry-pick/revert:** `git:cherryPick` / `git:revert` isteğe bağlı 3. argüman `{ keepConflicts: true }`; çakışmada işlem iptal EDİLMEZ, `conflict-open` döner ve GitPanel çözücüyü açar. Varsayılan davranış (otomatik `--abort`, `conflict`) değişmedi.
- **Arayüz:** `ConflictResolver.tsx` (role=dialog, aria-modal, odak tuzağı, `aria-busy`, tek `role=status` bölgesi; blok seçimi `role=radiogroup`; kod `dir=ltr`), saf mantık `src/services/conflictModel.ts`, metinler `uiTextGitConflict.ts` (8 dil). Giriş: GitPanel çakışma bölümündeki "Çakışmaları çöz" düğmesi.

## Fark editöründe satır seçimi (kenar çubuğu)
- `DiffHunks.tsx` Monaco fark editörünü (`diffEditor` prop, EditorArea'dan) alır; `diffGutter.ts` glyph margin'e onay kutusu dekorasyonu koyar (`.nova-pick`, `.nova-pick-on` CSS: tek vurgu, gölge yok). Eşleme `diffLinePick.ts`: eklenen satır → değişen taraf `newStart + n`, kaldırılan → özgün taraf `oldStart + n`.
- **Fare:** kutuya tık seçer/bırakır, Shift+tık aralık. **Klavye (editör odaklıyken):** Boşluk imlecin satırını seçer, Shift+Boşluk aralık, Ctrl+Enter uygular (sahnele/sahneden çıkar), Esc temizler (komut paletinde de eylem olarak görünür). **Ekran okuyucu:** `data-gutter-live` role=status bölgesi her seçimi duyurur; kutular yalnız görsel, asıl erişim klavye + blok listesi.
- Uygulama aynı `git:applyLines` kanalıdır (birden çok bloklu seçim tek istekte, damga korunur); geri al `ConfirmDialog` ister. Satır içi (tek sütun) görünümde kaldırılan satırlar kenardan seçilemez (not gösterilir), blok listesindeki satır seçimi kullanılır.

## Büyük blok sayfalama ve yürütme biti
- 400 satırdan büyük blokta (`MAX_LINES_PER_HUNK`) satırlar toplu gönderilmez; `git:hunkLines` (damga + blok + `offset` + `limit` ≤ 200) önce kaldırılan sonra eklenen satırları sayfa sayfa verir (yalnız görüntü). Seçim anahtarları sayfalar arasında korunur; "tümünü seç" sayılardan üretilir.
- Yeni (izlenmeyen) dosyada indeks kipi: izlenen/intent-to-add girdide mevcut kip korunur; izlenmeyende POSIX'te dosya yürütme biti varsa `100755`, Windows'ta ve `core.fileMode=false` iken `100644`. Silinen dosyada kip HEAD ağacından.

## Testler
`git-conflicts.test.cjs` (gerçek git: merge/cherry-pick/revert/stash çakışması, yedek, geri al, sürdür/iptal, CRLF, sembolik bağ), `git-paging.test.cjs` (sayfalama, yürütme biti), `git-gutter.test.cjs` (SSR + sahte Monaco + sahte IPC + 8 dil), gerçek Electron: `E2E_ONLY=git3`.

## KVKK
Yalnız yerel git ve dosya işlemleri; hiçbir veri cihazdan çıkmaz, yeni saklama/analitik/3. parti yok. Yedek dosyalar kullanıcının kendi `.git` klasöründedir ve işlem bitince silinir.

## Bilinen sınırlar
- Çözücü `AgentCommitBar` ve `BranchPicker` içindeki kalan `window.confirm` çağrılarına dokunmadı (bu tur kapsamı DiffHunks + GitPanel).
- Yürütme biti POSIX yolu Windows'ta çalıştırılamadı (testi Linux CI'da koşar).
- Üç yönlü görünüm salt okunur ve ilk 1500 satırı gösterir; satır bazlı elle düzenleme düzenleyicide yapılır ("Düzenleyicide aç").

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[git-github]]
- **Kardeş notlar:** [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-gecmis-dallar]] · [[git-yerel-sahneleme-gecmis]] · [[kod-inceleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Yapay zekâ önerisi (G55)
Her çakışma bloğunun altında 'Yapay zekâ önerisi' (`ConflictAiHint`, yalnız yerel model varken): `ai:explain` türü `conflict` iki tarafın amacını bir cümleyle özetler ve **ours / theirs / both** önerir (`OURS/THEIRS/CHOICE/WHY` sabit biçimi; `parseSuggestion` geçersiz seçimi — kendi birleştirmesi, `base` — `pick: null` yapar). 'Öneriyi seç' yalnız bloğun seçimini doldurur; dosyaya yazma/aşamalama çözücünün onaylı düğmeleriyle kalır. Model serbest kod üretmez (birleşik metin önerisi yok). Veri: blok satırları ≤4000 karakter, sırlar maskelenir, gizli dosyada (`SECRET_PATH_RE`) hiç sorulmaz, yalnız yerel Ollama (`aiExplainModel` geçerli), saklanmaz. Açık: serbest biçimde birleştirilmiş metin önerisi yok (çözücü yalnız ours/theirs/both/base destekler); dosya geneli özet yok; gerçek Ollama ile elle denenmedi. Test: `conflict-ai.test.cjs`.
