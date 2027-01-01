---
action: data-viewers
purpose: CSV/TSV ızgara, JSON ağaç ve görsel görüntüleyici (salt okunur); metin dosyasında araç çubuğundan geçiş, ikili görselde doğrudan açılış
reads: [CLAUDE, PROJECT, STATE, security-kvkk, explorer, sqlite-viewer, notebook, i18n, performance]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/workspace/bytes-read.cjs, src/components/HexView.tsx, src/services/hexDump.ts, src/services/cpuProfile.ts, src/components/CpuProfileView.tsx, src/services/parquetInfo.ts, src/components/ParquetView.tsx, src/services/openapiSpec.ts, src/components/OpenApiView.tsx, src/components/CsvView.tsx, src/components/JsonTreeView.tsx, src/components/ImageView.tsx, src/components/DataViewer.tsx, src/services/csvGrid.ts, src/services/jsonTree.ts, src/services/imageInfo.ts, src/services/viewerKind.ts, src/i18n/uiTextViewers.ts, src/services/viewerTools.ts, src/services/viewerClipboard.ts, src/i18n/uiTextViewTools.ts, electron/workspace/json-index.cjs, electron/workspace/viewer-io.cjs, src/components/JsonStreamView.tsx, src/components/ImageCompare.tsx, src/services/jsonStream.ts, src/services/imageCompare.ts, src/services/csvExport.ts, src/i18n/uiTextViewExtra.ts]
enforcedBy: [scripts/tests/hex-view.test.cjs, scripts/tests/cpu-profile.test.cjs, scripts/tests/json-stream-search.test.cjs, scripts/tests/parquet-view.test.cjs, scripts/tests/json-stream-goto.test.cjs, scripts/tests/openapi-spec.test.cjs, scripts/tests/viewers.test.cjs, scripts/tests/viewer-tools.test.cjs, scripts/tests/viewers-extra.test.cjs, scripts/tests/json-index.test.cjs, scripts/tests/fuzz-parsers.test.cjs]
triggers: ["csv", "tsv", "ızgara", "json ağacı", "görsel görüntüleyici", "resim", "png", "svg", "görüntüleyici"]
type: aksiyon
status: güncel
---
# Aksiyon: Veri ve görsel görüntüleyiciler (23.12.2026)

Hepsi **salt okunurdur**: içerik bellekte ayrıştırılır, dosyaya hiçbir şey yazılmaz, hiçbir yere gönderilmez (KVKK: veri cihazdan çıkmaz, yeni 3. parti/IPC verisi yok).

## Giriş noktaları
- **Metin türleri (csv, tsv, json, svg):** normal Monaco düzenleyicisinde açılır; araç çubuğundaki tablo düğmesi (`vwOpenViewer`, `aria-pressed`) o anki düzenleyici metninin **anlık görüntüsünü** görüntüleyicide açar, görüntüleyici içindeki "Metin düzenleyiciye dön" geri götürür. Görüntüleyici açıkken düzenleme yapılmaz (salt okunur), geri dönünce metin değişmemiştir. Seçim `EditorArea` içinde `viewer` durumu + `viewerKind()` (`src/services/viewerKind.ts`).
- **İkili görseller (png, jpg/jpeg, gif, webp):** metin okunamaz; `isBinaryViewName` (`appHelpers.ts`) dosyayı SQLite gibi "içerik okunmadan" açar (`handleSelectFile`), kaydetme atlanır (`useSaveFile`). Görüntüleyici `fs:readDataUrl(path, { viewer: true })` ile okur (yalnız çalışma klasörü/onaylı dosya, izinli uzantı; **16 MB** üst sınır, önizleme varsayılanı 4 MB kalır). Uzak (`ssh://`) görsel açılmaz (SFTP ile indirip aç mesajı).
- `DataViewer.tsx` tek tembel giriş (ilk kullanımda yüklenir; ana paket büyümez).

## CSV/TSV ızgara (`CsvView.tsx`, `csvGrid.ts`)
RFC 4180 ayrıştırıcı (tırnak, `""`, tırnak içi satır sonu, CRLF/LF/CR, BOM atılır, boş satır atlanır), ayırıcı otomatik (`.tsv` → sekme; aksi hâlde ilk satırlarda tırnak dışı en tutarlı `, ; \t |`) ve elle seçilebilir, "ilk satır başlık" anahtarı. **Sıralama** (başlığa tıkla: artan > azalan > yok; sayısal/doğal metin, boş hücre hep sonda, kararlı), **süzme** (tüm sütunlar ya da tek sütun; büyük/küçük harf, aksan ve Türkçe İ/ı duyarsız: `foldText`), **sanal kaydırma** (24 px satır, yalnız görünür satırlar + 8 tampon). Sınırlar: **5 MB** (aşarsa ızgara yerine açıklama), 200.000 satır, 500 sütun (kesilirse "kesildi" notu). Erişilebilirlik: `role=grid/row/columnheader/gridcell`, `aria-rowcount/colcount`, `aria-sort`, başlıklar düğme.

## JSON ağacı (`JsonTreeView.tsx`, `jsonTree.ts`)
Katla/aç (düğüme tıkla, ←/→, Enter), **yol kopyalama** (`$.a.b[0]`, tanımlayıcı olmayan anahtar `$["a b"]`; düğmeye ya da `C` tuşuyla), **arama** (anahtar+değer, Enter/Shift+Enter eşleşmeler arasında, üst düğümler otomatik açılır; en çok 500 eşleşme / 300.000 düğüm), tümünü aç/katla. **2 MB** üst sınır (aşarsa/geçersizse açıklama), görünür satır üst sınırı 50.000. Sanal kaydırma (22 px). `role=tree/treeitem`, `aria-level/expanded/selected`, `aria-activedescendant`. **Pano:** renderer panosu izinle kapalı olduğundan yol `viewer:copyPath` ile ana süreçten yazılır; yalnız sıkı `$`-yol biçimi kabul edilir (`isJsonPath`: rastgele metin/kabuk komutu/satır sonu reddedilir, ≤2000 karakter), başarısızsa `navigator.clipboard` yedeği (kopya yoksa bildirim verilmez).

## Görsel (`ImageView.tsx`, `imageInfo.ts`)
Yakınlaştırma (−/+ basamaklı 10%-800%, Ctrl+tekerlek, %100, pencereye sığdır = varsayılan, büyütmez), biçim · boyut (px) · dosya boyutu, **zemin** seçici (şeffaflık deseni / koyu / açık; desen işlevseldir, arayüz zemini değildir). **SVG yalnız `<img src=data:...>` ile** gösterilir (betik/harici kaynak çalışmaz); satır içi HTML olarak basılmaz (test kaynağı tarar). 3× üstünde piksel keskin (`image-rendering: pixelated`).

## Doğrulama
`scripts/tests/viewers.test.cjs` (ayrıştırma/sıralama/süzme/pencere, JSON yol/arama/sınır, görsel yardımcıları, viewerKind, bileşen SSR rolleri, 8 dil). Gerçek Electron'da elle denenmedi (aşağıdaki Durum notuna bak).

## Araçlar, dördüncü tur (24.12.2026)
Saf mantık `viewerTools.ts`, pano `viewerClipboard.ts`, metinler `uiTextViewTools.ts` (8 dil). Hepsi yerel ve salt okunur; yeni veri, sunucu ya da bağımlılık yok.
- **CSV:** sütun genişliği −/+ (80-480 px, 24 px adım), ilk sütunu sabitle (başlık satırı zaten üstte sabit), hücre seç (tıkla) + hücre/sütun/görünen satırları CSV kopyala (süzme ve sıralama sonrası görünen sıra, başlık dahil, RFC 4180 tırnaklama). Dosyaya yazma yok: yalnız pano.
- **JSON:** değer kopyala (satır düğmesi ya da `V`; nesne/dizi girintili JSON), **JSONPath süz** (alt küme: `$.a.b[0]`, `[*]`, `.*`, `..anahtar`, `[-1]`, `['a b']`, `[?(@.x<5)]` ile `== != < > <= >=` ve varlık). Sınır: 500 karakter ifade, 1000 sonuç, 300.000 düğüm; yalnız kendi özellikleri okunur (`__proto__`/`constructor` sonuç vermez). Sonuç listesi yol + değer + kopyala.
- **Görsel:** sürükleyerek kaydırma (taşan görselde), **renk seçici** (1 piksel tuval, HEX büyük harf, panoya), **EXIF özeti** (yalnız JPEG; `data:` URL'in ilk ~75 KB'ı çözülür, bellek dışına çıkmaz; cihaz, tarih, pozlama/diyafram/ISO, odak). **GPS varsa uyarı gösterilir ve koordinat varsayılan gizlidir** (düğmeyle açılır).
- **Defter:** Markdown (`.md`) ve HTML (`.html`) dışa aktarma, hücre metin çıktısını ayrı `.txt` kaydetme. HTML: bütün metin kaçışlanır (html/javascript çıktıları yazılmaz, yalnız text/plain), ardından `dompurify` ve dosya içi CSP (`default-src 'none'`). Kayıt yolu yalnız ana sürecin kayıt diyaloğundan gelir.
- **IPC:** `viewer:copyText` (gönderen + `string` + boş değil + ≤ 2 MB doğrulaması) ve `nb:exportDoc` (uzantı beyaz liste `md/html/txt`, ≤ 8 MB, kayıt diyaloğu). `ipc-input-report` imzasına uyar.
- **Yapılmayanlar:** beşinci turda (aşağıda) tamamlandı.

## Beşinci tur (24.12.2026): akışlı JSON, görsel karşılaştırma, CSV dosyaya aktarma, "kim nerede"
Ayrıntı: [[details/data-viewers-besinci-tur-24-12-2026-akisli-json-gorse|Beşinci tur (24.12.2026): akışlı JSON, görsel karşılaştırma, CSV dosyaya aktarma, "kim nerede"]] (taşındı 30.12.2026).

## Hex görünümü (GR7, 01.01.2027)
Komut paleti > "Hex görünümü": etkin yerel dosyanın ham baytları, 4096 baytlık sayfalarla, salt okunur. `fs:readBytes` yalnız çalışma alanı içindeki ya da onaylı dosyayı okur (`readChunk` ile aynı kural), uzak (SSH) dosya reddedilir, uzunluk 4096 ile sınırlı, yazma yolu yok. İçerik yalnız bu cihazda okunur. Kapsam dışı: PDF sayfa görünümü (ayrı bağımlılık gerekir), baytları düzenleme. Test: `hex-view.test.cjs`.

## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[explorer]] · [[sqlite-viewer]] · [[notebook]] · [[i18n]] · [[performance]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Ayrıntı notları:** [[cpu-profil]]
- **Denetleyen testler:** `cpu-profile.test.cjs`, `json-stream-search.test.cjs`, `parquet-view.test.cjs`, `json-stream-goto.test.cjs`, `openapi-spec.test.cjs`, `viewers.test.cjs`, `viewer-tools.test.cjs`, `viewers-extra.test.cjs`, `json-index.test.cjs`
- **İzlediği kod:** `src/services/cpuProfile.ts`, `src/components/CpuProfileView.tsx`, `src/services/parquetInfo.ts`, `src/components/ParquetView.tsx`, `src/services/openapiSpec.ts`, `src/components/OpenApiView.tsx`, `src/components/CsvView.tsx`, `src/components/JsonTreeView.tsx`, `src/components/ImageView.tsx`, `src/components/DataViewer.tsx`, `src/services/csvGrid.ts`, `src/services/jsonTree.ts`, `src/services/imageInfo.ts`, `src/services/viewerKind.ts`, `src/i18n/uiTextViewers.ts`, `src/services/viewerTools.ts`, `src/services/viewerClipboard.ts`, `src/i18n/uiTextViewTools.ts`, `electron/workspace/json-index.cjs`, `electron/workspace/viewer-io.cjs`, `src/components/JsonStreamView.tsx`, `src/components/ImageCompare.tsx`, `src/services/jsonStream.ts`, `src/services/imageCompare.ts`, `src/services/csvExport.ts`, `src/i18n/uiTextViewExtra.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[sqlite-viewer]] (test ×2) · [[i18n]] (kod ×3) · [[collab-invite]] (test ×1) · [[notebook]] (test ×1)
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — Görüntüleyiciler beşinci tur 64 MB akışlı JSON, SQLite sütun süzme (parametreli LIKE), görsel yan yana/üst üste karşılaştırma, CSV dosyaya aktarma, "bu dosyada" rozeti, gerçek Electron e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Görüntüleyiciler beşinci tur: 64 MB akışlı…]] · [[karar-2026-12#24.12.2026 — Görüntüleyici araçları CSV kopyalama/sütun genişliği, JSON değer kopyalama + JSONPath, görsel renk seçici + EXIF (GPS gizli), defter Markdown/HTML dışa aktarma (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Görüntüleyici araçları: CSV kopyalama/sütu…]] · [[karar-2026-12#23.12.2026 — Uzak/görüntüleyiciler SFTP aktarma + otomatik yeniden bağlanma, CSV/JSON/görsel görüntüleyici, SQLite gezinme, defter .py, katılımcı listesi (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Uzak/görüntüleyiciler: SFTP aktarma + otom…]] · [[karar-2026-12#23.12.2026 — Veri araçları SQLite CSV dışa aktarma + oturum içi sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama (veri cihazdan çıkmaz)|23.12.2026 — Veri araçları: SQLite CSV dışa aktarma + o…]] · [[karar-2026-12#17.12.2026 — SQLite görüntüleyici ayrı süreç, yeni bağımlılık yok|17.12.2026 — SQLite görüntüleyici: ayrı süreç, yeni bağ…]]
- **Son sürümler (tahmini):** [[v1.36.0]] · [[v1.29.0]]
- **Harita:** [[MAP]]


- **Ayrıntı notları:** [[cpu-profil]]

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[explorer]] · [[sqlite-viewer]] · [[notebook]] · [[i18n]] · [[performance]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Ayrıntı notları:** [[cpu-profil]] · [[data-viewers-besinci-tur-24-12-2026-akisli-json-gorse]]
- **Denetleyen testler:** `hex-view.test.cjs`, `cpu-profile.test.cjs`, `json-stream-search.test.cjs`, `parquet-view.test.cjs`, `json-stream-goto.test.cjs`, `openapi-spec.test.cjs`, `viewers.test.cjs`, `viewer-tools.test.cjs`, `viewers-extra.test.cjs`, `json-index.test.cjs`, `fuzz-parsers.test.cjs`
- **İzlediği kod:** `electron/workspace/bytes-read.cjs`, `src/components/HexView.tsx`, `src/services/hexDump.ts`, `src/services/cpuProfile.ts`, `src/components/CpuProfileView.tsx`, `src/services/parquetInfo.ts`, `src/components/ParquetView.tsx`, `src/services/openapiSpec.ts`, `src/components/OpenApiView.tsx`, `src/components/CsvView.tsx`, `src/components/JsonTreeView.tsx`, `src/components/ImageView.tsx`, `src/components/DataViewer.tsx`, `src/services/csvGrid.ts`, `src/services/jsonTree.ts`, `src/services/imageInfo.ts`, `src/services/viewerKind.ts`, `src/i18n/uiTextViewers.ts`, `src/services/viewerTools.ts`, `src/services/viewerClipboard.ts`, `src/i18n/uiTextViewTools.ts`, `electron/workspace/json-index.cjs`, `electron/workspace/viewer-io.cjs`, `src/components/JsonStreamView.tsx`, `src/components/ImageCompare.tsx`, `src/services/jsonStream.ts`, `src/services/imageCompare.ts`, `src/services/csvExport.ts`, `src/i18n/uiTextViewExtra.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[sqlite-viewer]] (test ×2) · [[i18n]] (kod ×3) · [[collab-invite]] (test ×1) · [[notebook]] (test ×1)
- **Son devir notları:** [[20270101-200729-gr7-hex-09e1|01.01.2027 · gr7-hex]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — test Görüntüleyiciler beşinci tur 64 MB akışlı JSON, SQLite sütun süzme (parametreli LIKE), görsel yan yana/üst üste karşılaştırma, CSV dosyaya aktarma, "bu dosyada" rozeti, gerçek Electron e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [test  Görüntüleyiciler beşinci tur: 64 MB…]] · [[karar-2026-12#24.12.2026 — genel Görüntüleyici araçları CSV kopyalama/sütun genişliği, JSON değer kopyalama + JSONPath, görsel renk seçici + EXIF (GPS gizli), defter Markdown/HTML dışa aktarma (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [genel  Görüntüleyici araçları: CSV kopyal…]] · [[karar-2026-12#23.12.2026 — genel Uzak/görüntüleyiciler SFTP aktarma + otomatik yeniden bağlanma, CSV/JSON/görsel görüntüleyici, SQLite gezinme, defter .py, katılımcı listesi (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — [genel  Uzak/görüntüleyiciler: SFTP aktarm…]] · [[karar-2026-12#23.12.2026 — kvkk Veri araçları SQLite CSV dışa aktarma + oturum içi sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama (veri cihazdan çıkmaz)|23.12.2026 — [kvkk  Veri araçları: SQLite CSV dışa akta…]] · [[karar-2026-12#17.12.2026 — genel SQLite görüntüleyici ayrı süreç, yeni bağımlılık yok|17.12.2026 — [genel  SQLite görüntüleyici: ayrı süreç, …]]
- **Son sürümler (tahmini):** [[v1.36.0]] · [[v1.29.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Fuzz testi (30.12.2026)
`scripts/tests/fuzz-parsers.test.cjs`: tohumlu (tekrarlanabilir) 400 bozuk/rastgele girdi ile `json-index.openIndex` (çökme/takılma yok, her zaman `{ ok }`) ve 400 rastgele argüman kümesiyle `csvExportText` (atma yok; `=`/`@` ile başlayan hücre kaçışlı). Scorecard "Fuzzing" kontrolünü tam karşılamaz (OSS-Fuzz/Fuzzit benzeri sürekli fuzz değil) ama gerçek bozuk girdi davranışını CI'da korur.

## IPC yol doğrulama incelemesi (30.12.2026)
`ipc-input-report` "yol doğrulayıcısı görünmüyor" dediği 6 kanal elle okundu, açık yok: `git:worktreeAdd` (`wt.validNewDir`, `branchOk`, `--`), `git:worktreeRemove` (`wt.removable`: yalnız git'in kendi worktree listesindeki yol), `ssh:transferDrop` (`dropUpload`: mutlak yol, ≤4096, NUL/UNC yok, onay diyaloğu), `extsb:search` (`NAME_RE`, sorgu ≤400), `workspace:recent-forget` (yalnız son klasörler listesini süzer), `viewer:copyPath` (`fromMain` + `isJsonPath`, yalnız pano). Rapor sezgisel olduğundan sayı 6 kalır; `ipc-reviewed.json` yalnız "hiç doğrulama işareti yok" sayacı içindir (bu kanallar orada değil, eklemek bayat kayıt testini düşürür).
