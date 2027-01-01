---
action: source-control
purpose: Kaynak denetimi: fark sekmesi, dal/etiket seçici, birleştirme, stash, geçmiş; Sorunlar (hata/uyarı) sayacı ve renkleri
reads: [CLAUDE, PROJECT, security-kvkk, i18n, git-github]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/components/GitHooksPanel.tsx, src/services/lineDiff.ts, src/services/problems.ts, src/components/DiffHunks.tsx, src/components/ProblemsPanel.tsx]
enforcedBy: [scripts/tests/git-stash-partial.test.cjs, scripts/tests/git-hooks-list.test.cjs, scripts/tests/branch-restore-hint.test.cjs, scripts/tests/push-guard.test.cjs, scripts/tests/source-control.test.cjs, scripts/tests/git.test.cjs, scripts/tests/git-branchops.test.cjs, scripts/tests/git-hunks.test.cjs, scripts/tests/git-ui-actions.test.cjs]
triggers: ["fark", "diff", "dal seçici", "branch", "merge", "birleştir", "stash", "etiket", "tag", "sorunlar", "hata sayacı", "problems"]
type: aksiyon
status: güncel
---
# Aksiyon: Kaynak denetimi ve Sorunlar

Hesap/PR/eşzamanlama temeli için [[git-github]]. Bu dosya Git panelinin VS Code tarzı genişlemesini ve Sorunlar sistemini anlatır.

## Git arka ucu (`electron/git/git.cjs`)
Tüm komutlar `execFile` + argüman dizisi; `guard()` GitHub bağlantısını ve depo yolunu denetler. Yeni kanallar:
| Kanal | Ne yapar | Güvenlik |
|---|---|---|
| `git:diffFile` | İki sürüm döner: staged = HEAD↔index, unstaged = index↔çalışma ağacı, `ref` = commit ↔ üstü | Yol `safeRelPaths`; çalışma ağacı dosyası realpath ile depo içinde mi denetlenir; ikili/2 MB üstü içerik taşınmaz |
| `git:commitFiles` | Commit'in değiştirdiği dosyalar (`diff-tree -z`) | Yalnız hex SHA |
| `git:refs` | Yerel dal, uzak dal, etiket | — |
| `git:checkoutRef` | Dal → `switch`; uzak dal → izleyici dal; etiket/SHA → `--detach` | Ad `REF_RE` + var olan ref |
| `git:createBranchFrom`, `git:deleteBranch` | Dal oluştur/sil (`-d`; birleşmemişse `not-merged`, `-D` yalnız açık onayla) | `branchOk` |
| `git:merge`, `git:mergeAbort`, `git:mergeContinue`, `git:resolve` | `merge --no-edit`; çakışma `merge-conflict`; `resolve` = `checkout --ours/--theirs` + `add` | Ref doğrulanır; `--abort` gibi değerler reddedilir |
| `git:amend`, `git:undoCommit` | Son commit'i düzelt / soft reset (değişiklikler sahnede kalır) | Mesaj ≤ 2000 |
| `git:createTag`, `git:deleteTag`, `git:pushTag` | Etiket | `check-ref-format refs/tags/…` |
| `git:stashList/Push/Apply/Pop/Drop` | Stash (izlenmeyen dahil) | İndeks tam sayı 0–999 |

`git:status` artık `merging` döner; `git:log` commit başına `refs` (dal/etiket rozetleri) döner.

## Arayüz
- `GitPanel.tsx`: dal düğmesi, ⋯ menüsü (pull/push/fetch/sync, dal, birleştir, etiket, stash, geri al, hepsini at), Commit ▾ (commit&push, amend, geri al), bölümler (Birleştirme değişiklikleri / Sahnelenenler / Değişiklikler / Raf), geçmişte commit → dosyalar → fark. Satırlar `FileTypeIcon` ile uzantı simgesi taşır. Çakışan dosyada "bizimkini/gelenı al". `prompt()` Electron'da yok: etiket/stash adı satır içi formla sorulur.
- `BranchPicker.tsx`: "Dal veya etiket seç" hızlı seçici (filtre, ↑↓ Enter Esc). Kipler: `checkout`, `merge`, `delete`, `deleteTag`, `from`. Durum çubuğundaki dal düğmesi ve panel aynı seçiciyi `App.tsx` üzerinden açar; sonuç `pushGitNotice` ile günlük + durum çubuğu + panele iletilir.
- Fark sekmesi: `FileItem.diff` (salt okunur Monaco `DiffEditor`, `SafeDiff` sarmalayıcı — @monaco-editor/react 4.7 kapanırken modeli editörden önce yok edip hata veriyordu). Git durumu değişince açık fark sekmeleri tazelenir; commit farkları sabittir. Kaydetme bu sekmelerde yok sayılır.
- Durum çubuğu: dal, eşzamanla (↓↑), ±değişiklik, **hata/uyarı sayacı** (tıkla → Sorunlar), kısa süreli git bildirimi.

## Sorunlar
- `src/services/problems.ts`: Monaco işaretçilerinin (TS/JSON/CSS hizmetleri + LSP) deposu; sayaç, `ProblemsPanel`, sekme/ağaç renkleri, editörde hatalı satır çizgisi (`.nova-err-*`, `.nova-warn-*`) buradan beslenir.
- Açık dosyaların Monaco modelleri sekme değişince yaşar (`path` + `keepCurrentModel`); sekme kapanınca `EditorArea` modeli yok eder. Bu yüzden sayaç **açık dosyaları** kapsar, kapalı dosyaları değil.
- TS çalışanı node_modules türlerini bilmez; yanlış pozitif sayacı şişirmesin diye `diagnosticCodesToIgnore` (2307, 2792, 7016, 2688, 2580, 2591, 2875, 7026, 2503, 2318) ve JSX/ESNext derleyici ayarı kuruldu. JS dosyalarında anlamsal denetim kapalıdır (yalnız sözdizimi).
- Alt panelde SORUNLAR | TERMİNAL | GÜNLÜK sekmeleri; `sendTerminal({action:'tab', tab:'problems'})`, kısayol Ctrl+Shift+M.

## Test
`scripts/tests/git.test.cjs` (63 kontrol: diff, merge/çakışma/çözüm/iptal, stash, etiket, amend/undo, tehlikeli ref reddi). Arayüz: [[testing]] gizli profil + CDP; GitHub oturumu yalnız test için `-r` ile taklit edilir (ürün koduna arka kapı konmaz).
Metinler [[i18n]]: `src/i18n/uiTextScm.ts` (8 dil).

## Geçmiş ve durum özeti (28.11.2026)
`GitPanel.tsx` geçmiş satırı: sol commit çizgisi, tek satır kırpılan konu, `hash · yazar · zaman` (zaman `timeAgo(ts)`, arayüz dilinde), dal/etiket rozetleri ayrı sarılan satırda (yerel dal indigo, `uzak/` önekliler soluk), `+eklenen −silinen · dosya` (git:log shortstat) ve açılınca dosya başına sayılar (git:commitFiles numstat). Taşma nedeni: ikinci satır kırpılmıyordu ve rozetler konuyla aynı satırdaydı; kapsayıcıya `min-w-0 overflow-x-hidden` eklendi. Dal satırının altındaki özet şeridi: birleştirme, çakışma sayısı, ayrık HEAD, hazırlanan (`gitStaged`), değişen (`gitChanges`) ya da `gitClean`; metinler `uiTextScm.ts` (`gitSum*`).

## Dal grafı ve boyutlanan bölümler (28.11.2026)
`git:log` artık `(repo, limit 1–200, all)` alır; `all` doğruysa `--all --topo-order`, her kayıtta `%p` ile `parents` döner. `src/services/gitGraph.ts` `layoutGraph` ile şerit düzenini hesaplar (üstten gelen/alta giden şeritler, birleşme/ayrılma kenarları; denetim: merge senaryosu). `GitHistory.tsx` sabit 46 px satır + SVG şerit hücresi çizer (kenarlar Bézier; geçerli dal düğümü halkalı ve hedef simgeli; dal rozeti yerel dolgulu, uzak `Cloud` simgeli); açılan commit'in dosya satırlarında alt şeritler dikey sürer. `ResizableBody.tsx`: bölüm gövdesi alt tutamaçla sürüklenir (pointer capture, 64–900 px), ↑/↓ 24 px, çift tıklama otomatik; yükseklik `nova.git.heights.v1` (yerel, kişisel veri yok). `Section` `id` verilince boyutlanır (merge, staged, changes, stash, history). Geçmiş varsayılan 360 px ve açık; "Tüm dallar" tercihi `nova.git.histAll`. Metinler `uiTextScm.ts` (`gitHist*`, `scmResize*`).

### Bağlı bölme düzeni (28.11.2026)
`ResizableBody.tsx` modül düzeyinde bir bölme kaydı (`panes`) tutar (sıra: merge, staged, changes, stash, history). `move(id, d)`: bölüm +d, altındaki açık bölüm −d; her biri `[MIN 56 px, içerik yüksekliği]` aralığında kalır, sınır aşılacaksa kayma kırpılır (içeriğin altına/boşluğa sürüklenmez). Gövde `height` yalnız içerikten küçükse uygulanır (`capped`), böylece boş alan oluşmaz. Yükseklikler `nova.git.heights.v2`; çift tıklama otomatik. `GitHistory`: üst commit bilgisi yoksa liste doğrusal sayılır (satırlar arası şerit kesintisiz) ve `histNeedRestart` uyarısı çıkar; `--all` ve `%p` ana süreç yeniden başlatılınca gelir.

### Editör satır işaretleri ve bölüm geçişi (28.11.2026)
`src/services/lineDiff.ts` `diffLines(eski, yeni)`: ortak önek/sonek kırpılır, orta kısım LCS ile eşleşir (n·m ≤ 4M; aşılırsa orta tümüyle değişmiş sayılır). Çıktı: `added`, `modified`, `deletedAt`. `EditorArea.tsx`: aktif dosya için `gitDiffFile({path, staged:true})` (HEAD sürümü) ile 250 ms gecikmeli hesaplanır; işaretler `createDecorationsCollection` ile çizilir (`nova-gd-add` yeşil, `nova-gd-mod` mavi, `nova-gd-del` kırmızı üçgen; kaydırma çubuğu `overviewRuler`). Depo dışı, ikili, çok büyük dosyada işaret yok. Sağdaki önizleme paneli kod görünümü olmadığı için kapsam dışı. `GitPanel` bölümleri: gövde her zaman mount, `grid-template-rows 0fr↔1fr` + opaklık ile açılıp kapanır (`inert` kapalıyken); kapalıyken yer kaplamaz. Değişiklik sayısı: `±` yerine sayı rozeti.

### Geçmiş konumu ve grafik (28.11.2026)
Geçmiş bölümü `mt-auto` sarmalayıcıda: kapalıyken panelin dibinde; açılınca `scrollIntoView` ile görünüme gelir. `GitHistory.tsx`: 48 px satır, 16 px şerit aralığı, 2 px çizgi (`shapeRendering=geometricPrecision`); yerel dal etiketi şerit rengiyle dolgulu, uzak dal çerçeveli bulut etiketi; +/− rozeti yarı saydam zeminde.

### Satır yüksekliği ve kaydırma (28.11.2026)
`GitHistory` satırı sabit 66 px (`overflow-hidden`): şerit çizgileri her satırda aynı yükseklikte bittiği için kopmaz. Panel kökünde `no-scrollbar` (yalnız çubuk gizli, kaydırma açık); tek görünen çubuk geçmişin kendi `ResizableBody` çubuğu.

### Editör işaret şeritleri (28.11.2026)
Kenar işaretleri Monaco'nun satır hücresi içinde `::before` (eklenen/değişen çubuk, 3 px, `inset-block:0`) ve `::after` (silinen, üçgen) olarak çizilir; `.monaco-editor` öneki Monaco'nun kendi konumlandırmasını geçersiz kılar. Renkler: eklenen `#3fb950`, değişen `#58a6ff`, silinen `#f85149`.

### Editör işaretleri tek renk (28.11.2026)
Kenar ve kaydırma işaretleri yalnız mavi (`#58a6ff`): eklenen ve değişen satır `nova-gd-mod` çubuğu, silinen yer aynı renkte üçgen. Yeşil/kırmızı yalnız yan yana fark ekranında (`editorTheme.ts`).

### Commit açılışı (28.11.2026)
Dosya listesi `GitHistory`'de `grid-template-rows 0fr↔1fr` + opaklık (`--dur-slow`, `--ease-out-soft`), kapalıyken `inert`. Dosya satırı 26 px, durum harfi `bg-white/[0.07]` etiket, `gap-2`.

## Ana dala doğrudan push onayı (GT7, 01.01.2027)
`GitPanel.pushGuarded`: geçerli dal depo varsayılan dalı (yoksa `main`/`master`) ise ve HEAD ayrık değilse, itmeden önce "{b} ana dalına doğrudan gönderilecek ({n} commit)" onayı sorulur; diğer dallarda doğrudan itilir. Push düğmesi, menü, birincil eylem ve "commit + push" aynı korumadan geçer (`sync` değişmedi). Yeni metin `scmPushDefaultAsk` (8 dil). Veri akışı değişmez (yalnız onay). Test: `push-guard.test.cjs`.

## Silinen dal geri getirme ipucu (GT1, 01.01.2027)
Dal seçicide dal silinince git'in `Deleted branch x (was abc1234)` çıktısındaki son commit kısa kodu bildirimde gösterilir; geri getirmek için o commit'ten yeni dal açılır (seçicinin "şuradan" modu). Kod yalnız yerel git çıktısından okunur, ağa gitmez. Dal karşılaştırma (`GitCompare`) ve silme zaten vardı; kalan: ayrı dal yönetimi paneli (uzak dallar, toplu silme).

## Git kancaları görünümü (GT8, 01.01.2027)
Git panelinde "Git kancaları" bölümü: `git:hooks` IPC'si `git rev-parse --git-path hooks` (core.hooksPath dahil) dizinindeki **bilinen kanca adlarını** (`.sample` ve bilinmeyen ad atlanır) ad, boyut ve çalıştırılabilir bit olarak listeler. **Salt okunur**: kanca dosyası açılmaz/çalıştırılmaz, içerik ve yol arayüze dönmez; açma/kapatma yoktur (depo sahibinin kodu, repo durumunu değiştirmek kapsam dışı). Güvenilmeyen klasörde kancalar zaten çalışmaz (kısıtlı mod); bölüm bunu söyler ve güvenmeden önce içeriği kendin incele uyarısı verir. Test: `git-hooks-list.test.cjs` (gerçek git).

## Parça seçmeli stash (GT4, 01.01.2027)
Değişiklikler listesinde her dosya satırında arşiv düğmesi: yalnız o dosyayı stash'e alır (`git stash push --include-untracked -- <yol>`). `git:stashPush` dördüncü argüman `paths` alır; `safeRelPaths` ile depo dışı, `-` ile başlayan, boş ve mutlak yollar reddedilir; yol verilmezse eski davranış (hepsi). Adlandırma (yeniden adlandır) ve dosya farkı önizlemesi zaten vardı. Kapsam dışı: satır/parça (hunk) düzeyinde stash. Test: `git-stash-partial.test.cjs` (gerçek git).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[git-github]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Git-ve-GitHub]] · [[Git-and-GitHub]]
- **Denetleyen testler:** `git-stash-partial.test.cjs`, `git-hooks-list.test.cjs`, `branch-restore-hint.test.cjs`, `push-guard.test.cjs`, `source-control.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-hunks.test.cjs`, `git-ui-actions.test.cjs`
- **İzlediği kod:** `src/components/GitHooksPanel.tsx`, `src/services/lineDiff.ts`, `src/services/problems.ts`, `src/components/DiffHunks.tsx`, `src/components/ProblemsPanel.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[git-github]] (kod ×1, test ×4)
- **Son devir notları:** [[20270101-195551-gt4-stash-0a01|01.01.2027 · gt4-stash]] · [[20270101-160737-gt8-kancalar-2aab|01.01.2027 · gt8-kancalar]] · [[20270101-102157-gt1-dal-ipucu-1b5b|01.01.2027 · gt1-dal-ipucu]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etiketi)|10.12.2026 (Ortak düzenlemede GitHub kullanıcı adı etik…]] · [[karar-2026-12#06.12.2026 — sürüm Biçim-farkı denetimi sınırı|06.12.2026 — [sürüm  Biçim-farkı denetimi sınırı]] · [[karar-2026-12#06.12.2026 — sürüm Depo About ve etiketleri (kurucu isteği)|06.12.2026 — [sürüm  Depo About ve etiketleri (kurucu i…]] · [[karar-2026-12#04.12.2026 — ci Yalnız biçim farkı Git değişikliği sayılmaz; CI sağlamlaştırma|04.12.2026 — [ci  Yalnız biçim farkı Git değişikliği sa…]] · [[karar-2026-11#28.11.2026 (Sürüm hattı bot birleşmesi etiketi ve yayını tetiklemez)|28.11.2026 (Sürüm hattı: bot birleşmesi etiketi ve yayı…]]
- **Son sürümler (tahmini):** [[v1.44.47]] · [[v1.40.0]] · [[v1.23.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
