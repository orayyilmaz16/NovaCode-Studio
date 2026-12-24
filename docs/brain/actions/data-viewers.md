---
action: data-viewers
purpose: CSV/TSV ızgara, JSON ağaç ve görsel görüntüleyici (salt okunur); metin dosyasında araç çubuğundan geçiş, ikili görselde doğrudan açılış
reads: [CLAUDE, PROJECT, STATE, security-kvkk, explorer, sqlite-viewer, notebook, i18n, performance]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [src/components/CsvView.tsx, src/components/JsonTreeView.tsx, src/components/ImageView.tsx, src/components/DataViewer.tsx, src/services/csvGrid.ts, src/services/jsonTree.ts, src/services/imageInfo.ts, src/services/viewerKind.ts, src/i18n/uiTextViewers.ts]
enforcedBy: [scripts/tests/viewers.test.cjs]
triggers: ["csv", "tsv", "ızgara", "json ağacı", "görsel görüntüleyici", "resim", "png", "svg", "görüntüleyici"]
type: aksiyon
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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[explorer]] · [[sqlite-viewer]] · [[notebook]] · [[i18n]] · [[performance]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Denetleyen testler:** `viewers.test.cjs`
- **İzlediği kod:** `src/components/CsvView.tsx`, `src/components/JsonTreeView.tsx`, `src/components/ImageView.tsx`, `src/components/DataViewer.tsx`, `src/services/csvGrid.ts`, `src/services/jsonTree.ts`, `src/services/imageInfo.ts`, `src/services/viewerKind.ts`, `src/i18n/uiTextViewers.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[notebook]] (test ×1) · [[sqlite-viewer]] (test ×1) · [[i18n]] (kod ×1) · [[remote-ssh]] (kod ×1)
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Uzak/görüntüleyiciler SFTP aktarma + otomatik yeniden bağlanma, CSV/JSON/görsel görüntüleyici, SQLite gezinme, defter .py, katılımcı listesi (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Uzak/görüntüleyiciler: SFTP aktarma + otom…]] · [[DECISIONS#23.12.2026 — Veri araçları SQLite CSV dışa aktarma + oturum içi sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama (veri cihazdan çıkmaz)|23.12.2026 — Veri araçları: SQLite CSV dışa aktarma + o…]] · [[karar-2026-12#17.12.2026 — SQLite görüntüleyici ayrı süreç, yeni bağımlılık yok|17.12.2026 — SQLite görüntüleyici: ayrı süreç, yeni bağ…]]
- **Son sürümler (tahmini):** [[v1.29.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
