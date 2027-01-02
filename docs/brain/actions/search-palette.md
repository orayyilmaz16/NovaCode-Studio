---
action: search-palette
purpose: Komut paleti (Ctrl+P / >), proje araması, satıra git
reads: [CLAUDE, PROJECT, STATE, i18n, settings, editor-tools, explorer]
writes: [CHANGELOG, STATE]
watches: [src/services/savedSearches.ts, src/components/SavedSearchMenu.tsx, electron/workspace/struct-search.cjs, src/components/StructuralSearch.tsx, electron/ai/semindex.cjs, src/components/SemIndexPanel.tsx, electron/workspace/recipes.cjs, src/components/RecipePicker.tsx, src/services/symbolRefs.ts, src/services/symbolSearch.ts, src/services/taskHistory.ts, src/services/quickOpenQuery.ts, electron/workspace/search-glob.cjs, src/i18n/uiTextExplorerNav.ts, src/services/recentCommands.ts, src/services/todoSearch.ts, src/components/CommandPalette.tsx, electron/workspace/search.cjs, electron/workspace/search-rules.cjs, src/components/SearchPanel.tsx, src/services/searchSmart.ts, src/services/recentFiles.ts, src/services/searchPresets.ts]
enforcedBy: [scripts/tests/saved-searches.test.cjs, scripts/tests/struct-search.test.cjs, scripts/tests/semindex.test.cjs, scripts/tests/recipes.test.cjs, scripts/tests/symbol-refs.test.cjs, scripts/tests/ai-palette.test.cjs, scripts/tests/symbol-search.test.cjs, scripts/tests/task-history.test.cjs, scripts/tests/todo-board.test.cjs, scripts/tests/search-scope.test.cjs, scripts/tests/quick-open-query.test.cjs, scripts/tests/recent-commands.test.cjs, scripts/tests/todo-search.test.cjs, scripts/tests/search-panel.test.cjs, scripts/tests/search-redos.test.cjs, scripts/tests/search-smart.test.cjs, scripts/tests/replace.test.cjs, scripts/tests/recent-files.test.cjs, scripts/tests/tasks.test.cjs, scripts/tests/editor-explorer.test.cjs]
triggers: ["palet", "komut paleti", "ara", "arama", "ctrl+p", "satıra git", "hızlı aç"]
type: aksiyon
status: güncel
---
# Aksiyon: Arama ve komut paleti

## Kısayollar
| Tuş | İş |
|---|---|
| `Ctrl+P` / üst çubuktaki arama kutusu | Dosyaya git (bulanık eşleşme) |
| `Ctrl+Shift+P` / `F1` | Komut paleti (`>`) |
| `Ctrl+G` | Satıra git (`:`) |
| `Ctrl+Shift+F` | Projede ara (kenar çubuğu) |

Paletin içinde önek yazarak mod değişir (`>`, `:`); önek yoksa dosya modudur.

## Parçalar
| Parça | Dosya |
|---|---|
| Palet | `src/components/CommandPalette.tsx` (komut listesi `App.tsx` → `paletteCommands`) |
| Proje araması | `src/components/SearchPanel.tsx` + `electron/workspace/search.cjs` (`search:files`, `search:text`) |
| Düzenleyici köprüsü | `src/services/editorBridge.ts` (satıra git, seçim, Monaco eylemi) |

## Kurallar
- Arama yalnız açık çalışma klasöründe; `node_modules`, `.git`, `dist` vb. atlanır; ikili, >1 MB ve gizli dosyalar (`.env`, `*.pem`…) taranmaz; en çok 300 sonuç.
- Yeni komut = `paletteCommands` içine satır + [[i18n]] anahtarı (8 dil). Yeni kısayol `SettingsPage.tsx` → `SHORTCUTS` listesine de yazılır.
- `Ctrl+L` terminalde "temizle"dir; yapay zekâ paneli bu yüzden `Ctrl+Shift+L`.

## Denetim düzeltmeleri (17.11.2026)
`search:text` istek kimliği alır, yeni arama eskisini iptal eder (`search:cancel`); 12'şerli paralel okuma; `search:files` için 10 sn TTL önbellek (ajan yazınca geçersiz).

## Ayrıntılar taşındı (24.12.2026)
Arama sekmesi tasarımı, Akıllı/AI arama (yalnız sorgu metni yerel Ollama'ya) ve denetim düzeltmeleri. Ayrıntı: [[search-akilli-ai-gecmis]].

## Gezgin eklenti noktası: görevler (23.12.2026)
`.nova/tasks.json` görevine `"explorer": "file" | "folder" | "any"` eklenince görev gezgin sağ tık menüsünde de çıkar; komutta `${file}`, `${rel}`, `${dir}`, `${name}` seçilen öğenin yolu olarak **tırnaklı** doldurulur (`tasks.ts` `expandItemVars/showsFor/loadItemTasks/runItemTask`). **Bu bilerek bildirimsel bir eklenti noktasıdır, kod çalıştıran eklenti sistemi değildir:** komut yine kullanıcının kendi tanımıdır ve her zamanki `runTask` yolundan geçer (güvenilmeyen klasörde komut gösterilip onay + klasör güveni istenir; satır sonu ve kontrol karakteri reddi). Enjeksiyon savunması: yol değerinde kabuk özel karakteri (`" ' $ \` & | ; < > ^ % ! * ? ( ) [ ] { } ~ #`, denetim karakteri) varsa görev **çalıştırılmaz** (kaçış yerine ret: bash/PowerShell/cmd'de tutarlı); komuta yer tutucuyu tırnaksız yaz. Uzak (ssh://) çalışma alanında menü görevi yok; menü açılırken görevler okunur (dosya düzenlenince yenilenir). Örnek: `{ "tasks": [{ "label": "Prettier ile biçimle", "command": "npx prettier --write ${file}", "explorer": "file" }] }`. Test: `tasks.test.cjs`. Durum çubuğu ve kod çalıştıran eklenti API'si yapılmadı (sandbox kararı gerekir).

## Arama dosya kapsamı: dahil/hariç glob (23.12.2026)
- **Ne:** Arama panelinde (Tam mod) süzgeç düğmesi iki alan açar: **Dahil edilecek dosyalar** ve **Hariç tutulacak dosyalar** (virgül/satır ayraçlı glob). Metin araması ve bul-değiştir **önizlemesi** aynı kapsama uyar; Akıllı/AI mod kapsam kullanmaz (düğme yalnız Tam modda). Uzak (SSH) aramada kapsam yok sayılır.
- **Kural (`electron/workspace/search-glob.cjs`, saf):** `*.ts` her derinlikte ad eşler; bölülü desen (`src/**`) kökten; bölüsüz klasör adı (`docs`) her derinlikte klasörü ve altını eşler; `**`, `*`, `?`, `{a,b}`; büyük/küçük harf duyarsız; hariç dahili geçersiz kılar. Küme içi virgül ayraç değildir.
- **Güvenlik:** kapsam yalnız `listFiles` çıktısını (zaten çalışma klasörü içi, `IGNORED`/gizli/ikili kurallarından geçmiş) **süzer**, yeni yol üretmez; gizli dosya ve `node_modules` kapsamla açılamaz. ReDoS: ≤20 desen, ≤200 karakter, ≤6 yıldız; üretilen ifade iç içe nicelik içermez. `apply` zaten önizlemedeki seçili satırlarla çalışır, kapsam ayrıca gerekmez.
- **KVKK:** kapsam metni yalnız bellekte (kalıcı değil), hiçbir yere gönderilmez. Test: `search-scope.test.cjs`. Metinler `src/i18n/uiTextExplorerNav.ts`.

## Palette "dosya:satır" (23.12.2026)
- **Ne:** `Ctrl+P` dosya modunda `app.tsx:42` ya da `src/app.tsx:42:7` yazınca ad kısmı bulanık eşleşir, satır sağda ("42. satırda aç") görünür ve Enter dosyayı o satırda açar (`onOpenAt`). Sütun ayrıştırılır ama şimdilik kullanılmaz. `:` ile başlayan sorgu eskisi gibi "satıra git" modudur; tek harf (sürücü) ve geçersiz/aşırı büyük satır düz sorgu sayılır. Saf çekirdek `src/services/quickOpenQuery.ts`, test `quick-open-query.test.cjs`. Palet çekirdeği değişmedi (yalnız dosya modu sorgu ayrıştırması).
- **KVKK:** yeni veri yok; hiçbir şey saklanmaz.

## Kapsam Akıllı/AI ve SSH aramada (23.12.2026)
Dahil/hariç glob kapsamı artık her arama kipinde: `search:smart` `include`/`exclude` alır (`searchMulti` kapsamı hem sonuçlara hem dosya adı eşleşmelerine uygular), kapsam düğmesi ve alanları Akıllı/AI kiplerinde de görünür (boş sonuçta `srScopeNoMatch`). Uzak (SSH) metin aramada `ssh-search.cjs` aynı süzgeci (`makeScopeFilter`) dosya listesine, okuma/bayt bütçesinden önce uygular; yeni yol üretmez, yalnız gezilen adları eler. Test: `search-scope.test.cjs`. Gerçek Electron: `E2E_ONLY=newui` (Tam ve Akıllı kapsam; son klasörü unut/temizle; Ctrl+P `a.txt:3`). **Sınır:** SSH kapsamı gerçek SSH sunucusunda denenmedi (sahte SFTP ile birim testli); Akıllı arama uzak çalışma alanında zaten yoktur.

## Kapsam önayarları (23.12.2026, üçüncü tur)
Dosya kapsamı alanının üstünde **Hızlı kapsam**: **Yalnız açık sekmeler** ve **Git ile değişenler** (`aria-pressed` düğmeler). Seçilince yazılan "dahil" alanının yerine geçer (alan pasifleşir, "Hızlı kapsam açık" yazar; hariç alanı çalışmaya devam eder); `Kapsamı temizle` ikisini de sıfırlar. Saf mantık `src/services/searchPresets.ts`: her dosya tek glob deseni (üst klasördeki dosya `./ad` ile köke bağlanır), klasör `dir/**`, `{ } , * ?` içeren ad atlanır ve sayılır, en çok 100 dosya (kesilirse bildirilir). Kaynak liste boşsa `NO_MATCH_INCLUDE` kullanılır: **boş "dahil" tüm projeyi aramasın**.
- **Ana süreç:** `search-glob.cjs` `MAX_PATTERNS` 20 → **100** (ReDoS sınırı: desen başına uzunluk 200 ve yıldız 6 aynı); `./ad` (başka bölü yok) artık yalnız kökteki o adı eşler (eski davranış: bölülü `./x/y` soyulur, değişmedi).
- **Git ile değişenler:** App'in tuttuğu yerel `gitStatus` (yeni IPC yok). `git:status` GitHub oturumu istiyor (`locked`); oturum yoksa, depo değilse ya da değişiklik yoksa düğme **gri** ve altında nedeni yazar (`eeChangedLocked` / `eeChangedNoRepo` / `eeChangedNone`). Kilide dokunulmadı; başka bir ajan kaldırırsa önayar kendiliğinden açılır.
- **KVKK:** yeni veri yok; yollar yalnız yerelde glob dizgesine çevrilir ve mevcut arama IPC'sine (yerel) gider. Test: `editor-explorer.test.cjs`, `search-scope.test.cjs`. Elle denenmedi: gerçek Electron'da önayarla arama ve SSH çalışma alanında önayar.

## TODO panosu (G66, 25.12.2026)
Sorgu TODO araması (`TODO_QUERY`, regex) iken Arama panelinde etiket çipleri (TODO/FIXME/HACK/XXX) ve sahip kutusu (`TODO(ad)`) çıkar; süzme istemcide (`filterTodos`). Her satırda **Ajanla çöz**: `buildTodoPrompt` yalnız yer + notu ajana bırakır (kod içeriği taşınmaz). Test: `todo-board.test.cjs`.

## Görev ortam değişkenleri (TR3, 01.01.2027)
`.nova/tasks.json` görevinde isteğe bağlı `env: {AD: değer}` (en çok 20). Ad `[A-Za-z_][A-Za-z0-9_]*`, değer yalnız `[A-Za-z0-9_./:@+=,-]` (tırnak/boşluk/kabuk karakteri yok); adı key/token/secret/passw/pwd/credential/auth/cookie içeren değişken **reddedilir** (sırlar proje dosyasına yazılmaz; KVKK: kişisel veri/sır tutma). Görev çalışınca `nova:term` `env` eylemi etkin kabuğa uygun komutu (`$env:`, `set`, `export`, nu) yalnız o terminal oturumuna gönderir; güvenilmeyen klasör onayında değişken adları da gösterilir. Kapsam dışı: adlandırılmış çalıştırma kaydı arayüzü (mevcut `tasks.json` görevleri bu işi görür), değer gösterimi/maskeleme gerekmez (sır yok).

## Kayıtlı aramalar (GZ6, 01.01.2027)
Arama panelinde (tam eşleşme kipi) yer imi düğmesi: geçerli sorgu, büyük/küçük harf, regex, tam sözcük ve dahil/hariç kapsamı adla kaydedilir (en çok 20, ad ≤ 40, sorgu ≤ 200 karakter); listeden tek tıkla uygulanır, silinir. `nova.search.saved.v1` (içerik sınıfı: sorgu kod parçası içerebilir; yalnız cihazda, ağa gitmez, "Yerel verilerim"den dışa aktarılır/silinir). Önayar (açık sekmeler vb.) kaydedilmez, uygulayınca sıfırlanır. Test: `saved-searches.test.cjs`.

## Sembol arama süzgeçleri ve simgeler (GZ9, 02.01.2027)
Palet `#` kipinde ada eklenen süzgeçler: `t:<tür>` (f/function, c/class, t/type, e/enum, m/module, v/var) ve `d:<uzantı>` (yalnız bilinen dil uzantıları), ör. `kullanici t:class d:ts`. Ayrıştırma `parseSymbolQuery` (ikinci ad, bilinmeyen tür/uzantı ya da bozuk süzgeç geçersiz sorgu sayılır; ada giren kısım yine yalnız ad karakteri, ifade enjeksiyonu yok); `d:` aramayı `*.<uzantı>` ile daraltır, `t:` sonucu `filterSyms` ile süzer (tür grupları `kindGroup`). Sonuç satırı tür simgesi taşır (işlev, sınıf, tür, enum, modül, değişken). Yerel, ağ yok. Test: `symbol-search.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[i18n]] · [[settings]] · [[editor-tools]] · [[explorer]]
- **Yazar:** [[CHANGELOG]] · [[STATE]]
- **Kullanıcı belgesi:** [[Kisayollar]] · [[docs/wiki/Shortcuts|Shortcuts]]
- **Ayrıntı notları:** [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[gorev-gecmisi]] · [[search-akilli-ai-gecmis]] · [[sembol-arama]] · [[yapisal-arama]]
- **Denetleyen testler:** `saved-searches.test.cjs`, `struct-search.test.cjs`, `semindex.test.cjs`, `recipes.test.cjs`, `symbol-refs.test.cjs`, `ai-palette.test.cjs`, `symbol-search.test.cjs`, `task-history.test.cjs`, `todo-board.test.cjs`, `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs`
- **İzlediği kod:** `src/services/savedSearches.ts`, `src/components/SavedSearchMenu.tsx`, `electron/workspace/struct-search.cjs`, `src/components/StructuralSearch.tsx`, `electron/ai/semindex.cjs`, `src/components/SemIndexPanel.tsx`, `electron/workspace/recipes.cjs`, `src/components/RecipePicker.tsx`, `src/services/symbolRefs.ts`, `src/services/symbolSearch.ts`, `src/services/taskHistory.ts`, `src/services/quickOpenQuery.ts`, `electron/workspace/search-glob.cjs`, `src/i18n/uiTextExplorerNav.ts`, `src/services/recentCommands.ts`, `src/services/todoSearch.ts`, `src/components/CommandPalette.tsx`, `electron/workspace/search.cjs`, `electron/workspace/search-rules.cjs`, `src/components/SearchPanel.tsx`, `src/services/searchSmart.ts`, `src/services/recentFiles.ts`, `src/services/searchPresets.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (test ×1) · [[explorer]] (test ×1) · [[docs/brain/actions/ai-assistant|ai-assistant]] (kod ×1) · [[i18n]] (kod ×1)
- **Son devir notları:** [[20270102-095711-gz9-sembol-f3e1|02.01.2027 · gz9-sembol]] · [[20270101-141317-gz6-kayitli-arama-1ab5|01.01.2027 · gz6-kayitli-arama]]
- **İlgili kararlar (tahmini):** [[DECISIONS#29.12.2026 — performans Bellek denetimi kapısı eklendi; ana süreç paketleme ve arama iş parçacığı ölçümle elendi|29.12.2026 — [performans  Bellek denetimi kapısı eklend…]] · [[karar-2026-12#26.12.2026 — genel Yapısal arama/değiştirme (G64) prettier ayrıştırıcıları, örnekle desen, yeni bağımlılık yok|26.12.2026 — [genel  Yapısal arama/değiştirme (G64): pr…]] · [[karar-2026-12#24.12.2026 — git Git geçmişi arama/süzgeç, sanallaştırma, stash ve bisect (yerel, ana süreçte doğrulanmış)|24.12.2026 — [git  Git geçmişi: arama/süzgeç, sanallaşt…]] · [[karar-2026-12#23.12.2026 — arayüz Editör + gezgin üçüncü tur tür süzgeci, sekme grupları, "Kaydedilmedi" geri alınca kalkar, girinti geri alma, arama önayarları, kalıcı "yalnız değişenler" (yeni bağımlılık/IPC yok, veri cihazdan çıkmaz)|23.12.2026 — [arayüz  Editör + gezgin üçüncü tur: tür s…]] · [[karar-2026-12#23.12.2026 — test Gezinti arama dosya kapsamı, palette dosya satır, son klasörleri unutma|23.12.2026 — [test  Gezinti: arama dosya kapsamı, palet…]]
- **Son sürümler (tahmini):** [[v1.44.75]] · [[v1.44.55]] · [[v1.44.43]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Son açılan dosyalar (21.12.2026)
- **Ne:** komut paleti **boş sorguda** son açılan dosyaları öne alır (sorgu yazılınca puanlama aynı). Dosya açan her yol (`handleSelectFile`) kaydeder; saf çekirdek `src/services/recentFiles.ts` (`pushPath`, `orderByRecent`), test `recent-files.test.cjs`.
- **KVKK:** veri = açılan dosyanın yolu; amaç = kolay erişim; hukuki sebep = kullanıcının kendi cihazında işlenen yerel tercih (aktarım yok); yer = yalnız yerel tarayıcı deposu (`nova.recentFiles`); saklama = en çok 30 yol, depo silinince ya da `clearRecent` ile gider; yurt dışı aktarım yok, analitiğe/AI'a gitmez.
- **Çizim ölçümü:** palet satırlarının `memo`'lanması da denendi ve geri alındı (satırlar yeniden kuruluyor, yeniden çizilmiyor): [[performance-olcumler]].

## TODO ve FIXME ara (21.12.2026)
- **Ne:** komut paleti ve Dosya menüsünde "TODO ve FIXME ara": proje aramasını hazır `\b(TODO|FIXME|HACK|XXX)\b` düzenli ifadesiyle açar (yeni panel yok). `src/services/todoSearch.ts` sorguyu ve tohum sayacını verir; `SearchPanel` `seed` özelliğiyle tam modda, büyük/küçük harf duyarlı, tam kelime kapalı uygular. Klasör açık değilse çalışmaz. Test: `todo-search.test.cjs`.
- **KVKK:** yeni veri yok; arama yalnız yerel dosyalarda yapılır, hiçbir yere gönderilmez.

## Son kullanılan komutlar (21.12.2026)
- **Ne:** komut paleti `>` modunda **boş sorguda** en son çalıştırılan 8 komutu öne alır (sorgu yazılınca puanlama aynı). Saf çekirdek `src/services/recentCommands.ts` (`pushCommand`, `orderCommands`), test `recent-commands.test.cjs`.
- **KVKK:** veri = yalnız komut kimliği (ör. `findTodos`), kişisel içerik yok; amaç = kolay erişim; hukuki sebep = kullanıcının kendi cihazındaki yerel tercih (aktarım yok); yer = yalnız yerel tarayıcı deposu (`nova.recentCommands`); saklama = en çok 8 kimlik, depo silinince gider.

## Yapay zekâ komutları (G80)
Palette (`>`) 'Yapay zekâ: …' önekli 8 komut: satır içi düzenle (Ctrl+K), açıkla, basitleştir, performans, güvenlik, bu satır neden böyle, belge yorumu üret, yorumdan kod. Hepsi bağlam menüsündeki Monaco eylemleriyle aynıdır (`runEditorAction`). Seçim gerektirenler seçim yokken Monaco'da sessizce çalışmaz. G37 (kod inceleme modu) henüz yok.

Toplu yeniden düzenleme tarifleri (`.nova/recipes`, arama paneli seçicisi): [[arama-tarifleri]].

Yerel anlamsal kod dizini (`@code`, Ollama gömme, `.nova-cache`): [[anlamsal-kod-dizini]].

Yapısal (AST) arama/değiştirme: [[yapisal-arama]].

**Yapısal tarifler ve otomatik tazeleme (26.12.2026):** `.nova/recipes/*.json` artık `structural: { pattern, replacement }` (G35 → G64) kabul eder; yalnız Yapısal arama alanlarını doldurur, uygulama onaylı önizlemededir. Anlamsal dizin (G18): Ayarlar'daki "aramadan önce otomatik tazele" (varsayılan kapalı, `nova.semAuto`) açıksa ve dizin zaten kuruluysa `ai:semSearch` değişen dosyaları arka planda artımlı gömer (en çok dakikada bir, tek yapım; yerel model). Testler: `recipes.test.cjs`, `semindex.test.cjs`.
