---
action: search-palette
purpose: Komut paleti (Ctrl+P / >), proje araması, satıra git
reads: [CLAUDE, PROJECT, STATE, i18n, settings, editor-tools, explorer]
writes: [CHANGELOG, STATE]
watches: [src/services/quickOpenQuery.ts, electron/workspace/search-glob.cjs, src/i18n/uiTextExplorerNav.ts, src/services/recentCommands.ts, src/services/todoSearch.ts, src/components/CommandPalette.tsx, electron/workspace/search.cjs, electron/workspace/search-rules.cjs, src/components/SearchPanel.tsx, src/services/searchSmart.ts, src/services/recentFiles.ts, src/services/searchPresets.ts]
enforcedBy: [scripts/tests/search-scope.test.cjs, scripts/tests/quick-open-query.test.cjs, scripts/tests/recent-commands.test.cjs, scripts/tests/todo-search.test.cjs, scripts/tests/search-panel.test.cjs, scripts/tests/search-redos.test.cjs, scripts/tests/search-smart.test.cjs, scripts/tests/replace.test.cjs, scripts/tests/recent-files.test.cjs, scripts/tests/tasks.test.cjs, scripts/tests/editor-explorer.test.cjs]
triggers: ["palet", "komut paleti", "ara", "arama", "ctrl+p", "satıra git", "hızlı aç"]
type: aksiyon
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

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
**Bul-değiştir** (`search:replace`, `preview` diske dokunmaz, `apply` yalnız seçili satırları yazar): regex/büyük-küçük harf/tam kelime, dosya ve satır bazında hariç tutma, `electron-paths` doğrulaması, atomik yazma (temp+rename), CRLF/dosya modu korunur, gizli dosya/.git/node_modules reddedilir, boş eşleşen regex reddedilir; uygulamadan önce onay, kaydedilmemiş açık sekme uyarısı. **Görev çalıştırıcı** (`src/services/tasks.ts`): `.nova/tasks.json` ve `package.json` scripts; etiket/komut/cwd doğrulanır; komut terminale metin olarak gider; palet ve Çalıştır menüsü. Çoklu imleç komutları palette (Tüm eşleşmeleri seç, Üste/Alta imleç ekle). Test: `replace.test.cjs`.

Regex güvenliği: iç içe nicelik (`(a+)+`, `(a|a)*`) `buildRe` içinde reddedilir, regex modunda 4000 karakterden uzun satırlar atlanır, `searchText`/`previewReplace`/`applyReplace` için 8 sn toplam bütçe (`truncated`+`timedOut`). Sınır: tek bir `re.test` kesilemez. Görev çalıştırma klasör güvenine bağlı (`trustService.getTrust`). Test: `search-redos.test.cjs`.

## Arama sekmesi yeniden tasarım (04.12.2026)
`src/components/SearchPanel.tsx`. Giriş satırında yalnız arama alanı + temizle; **seçenekler (Aa, sözcük, regex) altta ayrı satır** (eski tek satırda 28 px'lik 3 düğme + ok dar kenar çubuğunu taşırıyordu). Değiştirme alanı ve "Tümünü değiştir" düğmesi alt alta (tam genişlik). Kök `min-w-0 overflow-hidden`, liste `overflow-x-hidden`, satırlar `truncate`.
- **Hareket:** jetonlar ve `motion-press`/`motion-rise` ([[ui-design]], `motion.md`); grup açma/kapama grid-satır geçişi, ok `--dur-base`, köşeler `--r-md`. Sabit ms yok; düz yüzey, tek vurgu.
- **Akıllı:** eşleşen metin `<mark>` (düz/regex/tam sözcük aynı kuralla, `buildMatcher`; geçersiz regex → vurgusuz), uzun satır ilk eşleşmeye ortalanır; dosya grupları daraltılır; ↓ girişten ilk sonuca, ↑/↓ satır satır; Esc sorguyu temizler.
- **Son aramalar:** boş sorguda gösterilir; `localStorage` `nova.search.history.v1`, en çok 8, 2–200 karakter, yalnız bu cihazda (arama metni kişisel veri içerebilir; dışarı/analitiğe gitmez; "Temizle" siler). KVKK: 3. parti yok.
- Test: `scripts/tests/search-panel.test.cjs`.

## Akıllı ve AI arama (04.12.2026)
Mod seçici **Tam / Akıllı / AI** (`nova.search.mode.v1`, yalnız arayüz tercihi). Tam: eski davranış (regex, tam sözcük, değiştir). Akıllı ve AI: değiştir kapalıdır.
- **Akış:** sorgu → terimler (`expandTerms`) → `search:smart` (`electron/workspace/search.cjs` `searchMulti`: tek geçiş, düz metin terimler ≤8, satır başına `t` indeksleri, dosya adı eşleşmeleri `names`, tek dosyadan ≤120 isabet, toplam ≤800, 8 sn bütçe; gizli dosya/ikili/`IGNORED` atlanır; yeni istek eskisini keser) → `rankResults` (renderer, `src/services/searchSmart.ts`).
- **Sıralama:** dosya puanı = Σ(idf × (1+ln tf)) × (0.6+0.8·kapsam²) + yakınlık (6 satır penceresi, ≤+6) + dosya adı (+3/terim) + sık açılan dosya (Gezgin frecency, ≤2) ; yol önceliği çarpanı (kilit/min ×0.1, dist/node_modules ×0.15, CHANGELOG/LOG ×0.45, docs ×0.7, `.md` ×0.85, test ×0.9, `src/` ×1.15). Dosya içinde en çok terimi olan satır önde; ilk 5 satır görünür, "+n satır daha".
- **Terim genişletme:** camelCase/snake/kebab bölme, TR+EN dolgu sözcüğü atma, Türkçe ek soyma (`girişi→giriş→login`), TR→EN sözlük, İngilizce eş anlam grupları, 2–3 sözcükte `userLogin`/`user_login`. Kullanıcı her terimi çipten açıp kapatır.
- **İpuçları (`analyzeQuery`):** regex benzeri → "Regex olarak ara", camel/snake simge → "Tam sözcük", yol/dosya adı → dosya adlarında ara, çok sözcüklü/doğal dil → Akıllı/AI. Yazarken son aramalardan bulanık öneri (`suggestRecent`, Tam modda).
- **AI (`electron/ai/ai-search.cjs`, IPC `ai:searchExpand`/`ai:searchExpandCancel`):** yalnız **yerel Ollama** (loopback; değilse `not-local`), model otomatik (`pickCommitModel`, ≤9B), `format: json`, 25 sn zaman aşımı. **Giden veri yalnız arama metnidir** (≤300 karakter, `scrubSecrets`'ten geçer); dosya içeriği, yol, sonuç gitmez; saklanmaz, 3. tarafa/yurt dışına çıkmaz. Çıktı `parseTerms` ile ayıklanır (≤8, harf/rakam/`_.$/-`; komut/etiket içeren terim atılır). Yalnız Enter/düğmeyle çalışır (yerel model saniyeler sürer); o sırada anlık yerel sonuçlar görünür. Hata (kapalı, model yok, boş) → akıllı aramaya düşer ve nedenini söyler.
- **KVKK:** yeni kalıcı veri yok (mod tercihi hariç); AI terimleri yalnız bellekte (≤30 sorgu önbelleği). Test: `search-smart.test.cjs`, `ai-search.test.cjs`, `search-panel.test.cjs`.

**Duyarlılık (04.12.2026):** Arama paneli kendi `@container/sp` kapsayıcısıyla çalışır: <236 px mod düğmeleri yalnız simge (Crosshair/Zap/Sparkles, `aria-label` var), <260 px sayaç `n·f`, ≥300 px klasör yolu, ≥420 px sonuç satırı `line-clamp-2`. Genel kural: [[ui-design]].

**Konsol hataları (04.12.2026):** `buildMatcher` Hızlı Yenileme için `src/services/searchSmart.ts` içine taşındı (bileşen dosyası yalnız bileşen dışa aktarır). `ai:searchExpandCancel` yalnız uçuşta AI isteği varken (`aiBusyRef`) çağrılır, hata yutulur; eski ana süreçte "No handler registered" artık sorun olmaz.

**Dar ekran + kapat (07.12.2026):** `CommandPalette.tsx` giriş satırında X (`layoutClose` metni, 8 dil hazır). `style.css`: `.cp-list`, `.cp-item`, `.cp-close`, `.cp-hints`; ≤768 px palet ve `.lm-panel` kenarlara yaslanır (`100vw-16px`, `dvh` yükseklik, satır 40/44 px, `lm-row kbd` gizli); ≤480 px `.cp-kbd`/`.cp-detail` ve grup başlığı gizli. Yeni kalıcı veri yok.

**Sürükleme alanı (07.12.2026):** Palet perde ve paneli `app-no-drag` taşır; başlık çubuğunun `app-drag` bölgesi üstüne bindiği için aksi halde X/tıklama yutulur.

**Sürükleme (düzeltme, 07.12.2026):** `app-no-drag` tek başına yetmedi; palet ve LayoutMenu açıkken `<html data-overlay-open>` konur, `:root[data-overlay-open] .app-drag` no-drag olur. Yeni üst katman başlığa biniyorsa aynısını yap.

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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[i18n]] · [[settings]] · [[editor-tools]] · [[explorer]]
- **Yazar:** [[CHANGELOG]] · [[STATE]]
- **Kullanıcı belgesi:** [[Kisayollar]] · [[docs/wiki/Shortcuts|Shortcuts]]
- **Denetleyen testler:** `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs`
- **İzlediği kod:** `src/services/quickOpenQuery.ts`, `electron/workspace/search-glob.cjs`, `src/i18n/uiTextExplorerNav.ts`, `src/services/recentCommands.ts`, `src/services/todoSearch.ts`, `src/components/CommandPalette.tsx`, `electron/workspace/search.cjs`, `electron/workspace/search-rules.cjs`, `src/components/SearchPanel.tsx`, `src/services/searchSmart.ts`, `src/services/recentFiles.ts`, `src/services/searchPresets.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (test ×1) · [[explorer]] (test ×1) · [[i18n]] (kod ×1)
- **Açık işler:** [[20261223-163954-gezinti-uc-ozellik-7b46|23.12.2026 · gezinti-uc-ozellik]]: SSH aramada dahil/hariç kapsamı gerçek bir SSH sunucusunda denenmedi (birim testli). Kaps… · [[20261221-080405-hata-dongusu-son-acilanlar-4c65|21.12.2026 · hata-dongusu-son-acilanlar]]: analitik ENDPOINT alan adı bekliyor; eski-00/01 gerçek GitHub girişi.
- **Son devir notları:** [[20261223-144929-gezgin-gorev-menusu-1062|23.12.2026 · gezgin-gorev-menusu]]
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Editör + gezgin üçüncü tur tür süzgeci, sekme grupları, "Kaydedilmedi" geri alınca kalkar, girinti geri alma, arama önayarları, kalıcı "yalnız değişenler" (yeni bağımlılık/IPC yok, veri cihazdan çıkmaz)|23.12.2026 — Editör + gezgin üçüncü tur: tür süzgeci, s…]] · [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Gezinti arama dosya kapsamı, palette dosya satır, son klasörleri unutma|23.12.2026 — Gezinti: arama dosya kapsamı, palette dosy…]] · [[karar-2026-12#15.12.2026 — App.tsx bölme (menü, palet, oturum) ve açılış sözlüğü bölünmesinin ertelenmesi|15.12.2026 — App.tsx bölme (menü, palet, oturum) ve açı…]] · [[karar-2026-12#04.12.2026 — Ayar araması yeniden yazıldı|04.12.2026 — Ayar araması yeniden yazıldı]]
- **Son sürümler (tahmini):** [[v1.32.0]] · [[v1.30.4]] · [[v1.27.0]]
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
