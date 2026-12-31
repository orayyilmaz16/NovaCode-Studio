---
type: ayrinti
parent: git-github
purpose: Durum çubuğu commit geçmişi, commit ağacı, yayınlama/merge/revert/cherry-pick ve GitHub giriş kodu ayrıntıları
status: güncel
---
# Git ve GitHub: geçmiş, dallar ve giriş

> Üst aksiyon: [[actions/git-github|git-github]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Giriş kodu kopyalama (21.11.2026)
Cihaz akışındaki kopyala düğmesi renderer'daki `navigator.clipboard` ile başarısız olabiliyordu (Electron odak/izin). Artık `github:copyCode` IPC'si ana süreçte `clipboard.writeText` yapar; yalnız ana süreçte tutulan bekleyen `user_code` kopyalanır (renderer rastgele metin yazdıramaz). Renderer önce IPC'yi dener, olmazsa `navigator.clipboard`'a düşer. Dosyalar: `electron/git/github.cjs`, `electron-preload.cjs`, `src/types.ts`, `GithubAccount.tsx`.

## Durum çubuğu commit geçmişi (21.11.2026)
`CommitHistoryMenu.tsx` (lazy): durum çubuğunda satır/sütunun solundaki commit simgesinden açılır; yalnız `gitStatus.isRepo` iken görünür. Veri: mevcut `gitLog` IPC'si (son 30 commit, `refs` rozetli) + `gitStatus` (dal, ileri/geri, `hasRemote`) + `github.repoInfo` (uzak depo adı/URL; yalnız `hasRemote` ve GitHub bağlıyken). Uzak yoksa "yalnız yerel depo" satırı. Satır/alt düğme `pickSidebar('git')` ile Git panelini açar. Yeni IPC yok; metinler `uiTextScm.ts` (`hist*`, 8 dil). Kişisel veri: yalnız yerel git günlüğü (yazar adı) arayüzde gösterilir, dışarı gönderilmez.

### Commit geçmişi: istatistik ve son commit özeti (21.11.2026)
`git:log` artık `limit` (1–100, varsayılan 30) alır ve `--shortstat` ile her commit için `files/added/deleted` ile `ts` (ms) döndürür; kayıt ayracı U+001E, alan ayracı U+001F (e-posta alınmaz). Zamanlar `src/services/timeAgo.ts` ile arayüz dilinde (`Intl.RelativeTimeFormat`), `ts` yoksa git'in `when` metni. Durum çubuğu öğesi `gitLog(repo, 1)` ile son commit'in yazarı/zamanını gösterir (`@2xl` ve üstü; dar çubukta yalnız simge); depo/dal/ileri sayısı/değişiklik sayısı değişince tazelenir, dakikada bir zaman yenilenir. Menünün alt düğmesi `pickSidebar('git')` ile aç/kapat yapar (`gitPanelOpen`).

### Açılır commit satırları (21.11.2026)
`CommitHistoryMenu`'de her commit satırı bir akordeon: tıklayınca (`aria-expanded`) `gitCommitFiles` ile dosyalar bir kez yüklenip önbelleğe alınır, `.cm-collapse` ile yumuşak açılır (ok `--dur-base` ile döner). `git:commitFiles` artık `diff-tree --numstat -z` ile her dosya için `added/deleted` (ikili dosyada `binary`) ekler; yeniden adlandırmada boş yol + eski/yeni ad ayrıştırılır. Dosya ikonu duruma göre (A yeşil, D kırmızı, R mavi, M sarı). Not: `electron/git/git.cjs` CRLF'tir; çok satırlı betikle düzenlerken ters eğik çizgi/NUL kaçışlarını kontrol et.

### Satır sayısı rozeti (21.11.2026)
Eklenen/silinen satır artık her commit'in başlık satırında sağda `+N −M` rozeti (mono, yeşil/kırmızı). Eski ana süreç (yeniden başlatılmamış) `added` alanı döndürmez; menü bunu algılayıp "uygulamayı yeniden başlat" uyarısını (`histNeedRestart`) gösterir. Ana süreç dosyaları (`electron-*.cjs`) değişince `electron:dev` yeniden başlatılmalı: sıcak yeniden yükleme yok.

## Commit ağacı görünümü (28.11.2026)
`GitHistory.tsx`: satır sabit 66 px (`overflow-hidden`), dal çizgileri satırlar arasında kopmaz; yerel dal etiketi şerit renginde dolgulu, uzak dal çerçeveli bulut etiketi; `+N −M` rozeti. Dosya listesi commit açılınca yumuşakça açılır (`renderFiles`, GitPanel'den gelir).

Commit satırı hover zemini `mx-1` ile kenardan içeri alındı (`w-[calc(100%-8px)]`), şeffaf zemin içeriğe göre daralır.

Commit satırı sabit 56 px (önceki 66): üst/alt dolgu 3 px, dal etiketi 16 px yüksekliğinde. İçerik bu yüksekliğe sığar, şerit çizgisi kopmaz.

Commit açıldığında dosya satırları sadeleşti: ikon + ad (klasör yok, tam yol başlıkta) + `+N −M` + durum harfi, 22 px. Dal etiketi en fazla iki, uzak dal etiketinde yalnız dal adı (`origin/` kırpılır), tam ad başlıkta.

Açık commit'in altındaki dal şeritleri artık SVG `line` yerine `div` (`absolute top-0 bottom-0 w-[2px]`) ile çizilir: yükseklik dosya listesine göre oluşur ve bir sonraki commit'in üst şeridine kesintisiz bağlanır. Eski SVG'de `y2=100%` yüksekliği bazı durumlarda oturmadığı için şerit kopuyordu.

**Ayar çizimi (P-13, 29.11.2026):** bu bileşen `useSettings()` yerine `useSettingValue(id)` / `useSettingsActions()` kullanır; yalnız kendi ayarı değişince yeniden çizilir (kaydırıcı sürüklerken). Yeni ayar okuyan kod aynı yolu izler.

## Dalı yayınla, görünür Merge, Revert ve Cherry-pick (29.11.2026)
- **Dalı yayınla:** `git:publishBranch` (`push --set-upstream origin <geçerli dal>`). Push zaten ilk seferde yukarı akışı kuruyordu ama dalın uzak depoda olmadığı görünmüyordu. Dal bölümünde, **uzak depo var + bu dalın yukarı akışı yok + ayrık HEAD değil** iken tam genişlikte "Dalı yayınla" düğmesi çıkar; yayınlanınca kaybolur ve ↑/↓ sayacı görünür. ⋯ menüsünde de var (yayınlanmışsa pasif). Hatalar: `detached`, `no-remote`, `invalid-branch`. Dal adı `BRANCH_RE` + `check-ref-format` ile doğrulanır.
- **Merge görünür:** merge önceden yalnız ⋯ menüsündeydi; dal bölümündeki simge satırına `GitMerge` düğmesi eklendi (aynı dal seçici, `onPicker('merge')`). Mantık değişmedi.
- **Revert / Cherry-pick:** geçmişte bir commit'i açınca dosya listesinin üstünde iki düğme çıkar. Kanallar `git:revert`, `git:cherryPick`. İkisi de **yeni commit** üretir, geçmişi yeniden yazmaz. Kurallar: yalnız tam hash (kısa hash önce `rev-parse` ile çözülür; dal adı, `--` ile başlayan değer, metin dışı reddedilir), başka işlem sürüyorsa (`MERGE_HEAD`/`REVERT_HEAD`/`CHERRY_PICK_HEAD`/`REBASE_HEAD`) reddedilir, takip edilen dosyalarda değişiklik varsa `dirty`, birleştirme commit'i `merge-commit` (`-m` gerektirir, belirsiz), HEAD yoksa `no-commits`. **Çakışma ya da boş sonuç** çıkarsa işlem otomatik `--abort` edilir ve ağaç eski haline döner (`conflict` / `empty`); yarım kalan durum bırakılmaz. Cherry-pick `-x` ile kaynak commit'i mesaja işler. Arayüzde onay sorulur (commit konusu, cherry-pick için hedef dal) ve düğmeler baştan pasif olur: meşgul, birleştirme commit'i ya da takip edilen dosyada değişiklik.
- **Bilerek eklenmeyenler:** `rebase`, `reset --hard`, force push ve uzak dal silme. Geçmişi yeniden yazar ya da uzaktaki veriyi geri alınamaz siler; [[DECISIONS]] "yeniden yazma yok" ilkesi korunur. Çakışmalı revert/cherry-pick için çözüm arayüzü yok: iptal edilir, kullanıcı terminalden elle yapabilir.
- **Testler:** `scripts/tests/git-branchops.test.cjs` (gerçek git + yerel bare "uzak": yayınlama, yukarı akış, ayrık HEAD, revert/cherry-pick, çakışma ve boş sonuçta temiz geri dönüş, kirli ağaç, sürmekte olan işlem, enjeksiyon, `fsck`), `scripts/tests/git-ui-actions.test.cjs` (arayüz bağlantısı, hata iletileri, 8 dil, IPC zinciri).
- **Görsel doğrulama (29.11.2026, başsız Edge, sahte `electronAPI`, gerçek panel + gerçek CSS):** yayınlanmamış dalda "Dalı yayınla" ve merge simgesi görünüyor, yayınlanınca düğme kayboluyor ↑/↓ geliyor; temiz ağaçta commit açılınca Revert/Cherry-pick aktif, takip edilen dosyada değişiklik varken sönük ve pasif. GitHub girişi ve gerçek git ile panelin uçtan uca elle denemesi yapılmadı (backend ayrı testlerle kapsandı).

## Denetim düzeltmeleri (17.11.2026)
Git durumu 3 süreçle okunur (`status --porcelain=v2 --branch -z`, `remote get-url`, MERGE_HEAD); aynı depo için eşzamanlı çağrılar birleşir. Yapılandırma sertleştirmesi: [[security-kvkk]]. GitHub OAuth kapsamı `repo` kalır (özel depo/push için gerekli; daraltma ince ayarlı GitHub App kararı). Cihaz akışında `verification_uri` yalnız `https://github.com`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[git-github]]
- **Kardeş notlar:** [[git-cakisma-cozucu]] · [[git-calisma-agaci-pr-rebase]] · [[git-commit-akisi]] · [[git-commit-dugmeleri]] · [[git-gecmis-arama-stash-bisect]] · [[git-yerel-sahneleme-gecmis]] · [[kod-inceleme]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
