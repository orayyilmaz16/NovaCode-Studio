---
action: sqlite-viewer
purpose: SQLite dosyası görüntüleyici (.db/.sqlite/.sqlite3/.db3): tablolar ve salt okunur sorgu
reads: [CLAUDE, PROJECT, STATE, security-kvkk, explorer, notebook, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/workspace/sqlite.cjs, src/components/DbView.tsx, src/services/dbHistory.ts, src/services/dbBrowse.ts]
enforcedBy: [scripts/tests/sqlite-viewer.test.cjs, scripts/tests/db-history.test.cjs, scripts/tests/viewers.test.cjs, scripts/tests/viewers-extra.test.cjs]
triggers: ["sqlite", "veritabanı", "database", ".db", "sql", "tablo"]
type: aksiyon
---
# Aksiyon: SQLite görüntüleyici

## Akış
- Gezgin'den `.db/.sqlite/.sqlite3/.db3` açılınca içerik OKUNMAZ (`App.tsx` `isSqliteName`); `EditorArea` `DbView` çizer. Sekme asla kirlenmez; `handleSaveFile` bu dosyalarda erken döner (dosya yeniden yazılmaz).
- `DbView`: solda tablo/görünüm listesi (sütun adları, `*` = birincil anahtar), üstte sorgu kutusu (Ctrl+Enter), altta sonuç tablosu. Tabloya tıklayınca `SELECT * … LIMIT 100`.
- Kanallar `sql:tables`, `sql:query` (`electron/workspace/sqlite.cjs`). Yeni bağımlılık YOK: Node'un yerleşik `node:sqlite` modülü (Electron 45 / Node 24).

## Güvenlik (katmanlı)
1. Yol: yalnız çalışma klasörü ya da diyalogla onaylı dosya (`fsIpc.isAllowedFile`); ssh:// reddedilir.
2. Dosya: uzantı + 16 baytlık `SQLite format 3` başlığı doğrulanır.
3. Bağlantı `readOnly: true` + `PRAGMA query_only=ON` (asıl güvence).
4. Sorgu: yalnız `SELECT/WITH/EXPLAIN`, tek ifade; `ATTACH/DETACH/VACUUM/PRAGMA/load_extension/INSERT/UPDATE/DELETE/DROP/CREATE/ALTER...` (dize ve yorum içeriği ayıklandıktan sonra) reddedilir. Not: `VACUUM INTO` salt okunur bağlantıda bile dosya yazabileceği için ayrıca yasaktır.
5. Çalıştırma AYRI SÜREÇTE (`process.execPath` + `ELECTRON_RUN_AS_NODE`, `safeEnv`): yerel SQLite çağrısı iş parçacığıyla durdurulamaz (denendi: `worker.terminate()` sonsuz `WITH RECURSIVE` sorgusunda asılı kaldı), bu yüzden 5 sn'de süreç öldürülür. Çıktı ≤ 8 MB, ≤ 500 satır, hücre ≤ 2000 karakter, BLOB gösterilmez (`<BLOB n B>`), 2^53 üstü tamsayı metin olur.
- **KVKK:** veri = kullanıcının kendi veritabanı dosyası (kişisel veri içerebilir); amaç = görüntüleme; hukuki sebep = açık kullanıcı eylemi; saklama = yok (bellekte, sekme kapanınca gider); yurt dışı aktarım = yok (ağ çağrısı yok). Sorgu metni ve sonuçlar günlüğe yazılmaz.

## Sınırlar / sonraki
Yazma yok (bilinçli); büyük tablolarda sayfalama yok (500 satır sınırı, kullanıcı `LIMIT/OFFSET` yazar).

## Doğrulama
`scripts/tests/sqlite-viewer.test.cjs` (gerçek veritabanı): listeleme, BLOB/NULL/büyük tamsayı, aynı adlı sütunlar, CTE, 500 satır kesme, 13 saldırı/yazma denemesi reddi + veri değişmedi, sahte dosya/yol dışı, sonsuz sorgu zaman aşımı ve sonrasında yeniden çalışma. `npm run live:check` (gerçek Electron): `.db` Gezgin yolundan açılır, ilk tablo satırları görünür, Ctrl+Enter sorgusu çalışır, dosya boyutu değişmez (17.12.2026).

## CSV dışa aktarma ve sorgu geçmişi (23.12.2026)
- **Dışa aktarma (`sql:exportCsv`, `electron/workspace/sqlite.cjs`):** renderer yalnız `(dosya, sorgu, kip)` yollar; ana süreç sorguyu aynı güvenli hatta (`guard` + `checkSql` + salt okunur ayrı süreç) **yeniden çalıştırır**, CSV'yi kendisi üretir. Renderer ana sürece rastgele içerik yazdıramaz. Sınırlar: 50.000 satır, hücre 100.000 karakter, çıktı 64 MB, 20 sn; kesilirse arayüz söyler. Kip `file` = `showSaveDialog` (yalnız kullanıcının seçtiği yol, `.csv` eklenir, UTF-8 BOM, CRLF); kip `clipboard` = ana süreçten `clipboard.writeText` (renderer panosu izin politikasıyla kapalı; ≤ 20 MB). IPC yalnız ana pencereden (`fromMain`).
- **CSV güvenliği:** RFC 4180 alıntılama; sayı olmayan ve `= + - @ TAB CR` ile başlayan metin hücrelerine `'` ön eki (Excel/Sheets formül enjeksiyonu); sayılar (JS number) bozulmaz. Ayırıcı virgüldür (Türkçe Excel `;` bekleyebilir; bilinen sınır).
- **Sorgu geçmişi (`src/services/dbHistory.ts`):** son 25 sorgu, veritabanı dosyası başına, en çok 20 dosya; **yalnız bellekte** (localStorage/disk yok, test denetler). Sorgu metni kişisel veri içerebileceği için kalıcı yapılmadı.
- **KVKK:** veri = sorgu sonucu (kişisel veri içerebilir); amaç = kullanıcının istediği dışa aktarma; hukuki sebep = açık kullanıcı eylemi; saklama = dosya yalnız kullanıcının seçtiği yerde, uygulama kopya tutmaz; yurt dışı aktarım = yok.
- **Test:** `sqlite-viewer.test.cjs` (toCsv, 500 satır aşımı, uzun hücre, yazma sorgusu reddi, diyalog iptali, BOM, DB dosyası değişmez), `db-history.test.cjs`. Metin: `src/i18n/uiTextDataTools.ts` (`dt*`).

## Tablo gezinme, şema, ayırıcı, JSON (23.12.2026)

Tablo/görünüm seçilince `DbView` gezinme kipine girer: **LIMIT/OFFSET sayfalama** (50/100/200/500), toplam satır `COUNT(*)`, **başlık tıklamasıyla sıralama** (artan > azalan > yok, `aria-sort`). Sorgu `dbBrowse.ts` ile üretilir: tanımlayıcılar çift tırnakla alıntılanır (`quoteIdent`), sıralama sütunu tablonun gerçek sütun listesinde olmalı, sayfa boyutu izinli listeden; aksi hâlde sorgu üretilmez (`null`). Ana süreçteki salt okunur denetim (`checkSql`) aynen çalışır. **Şema** sekmesi `sqlite_master.sql` CREATE metnini (≤20000 karakter) ve sütunları gösterir. **CSV ayırıcısı** virgül/noktalı virgül/sekme(.tsv)/dikey çizgi (ana süreçte `DELIMS` ile doğrulanır; formül enjeksiyonu koruması ayırıcıdan bağımsız). **JSON olarak kopyala** ana süreçte üretilip panoya yazılır (dosya olarak yazılmaz). Gezinme kipinde dışa aktarma tüm sıralı tabloyu alır.

## Sütun süzme (24.12.2026)

Gezinme kipinde (tablo seçili, Veri sekmesi) sütun seçici + "içerir" kutusu (Enter uygular, X temizler). Sorgu `dbBrowse.ts`'ten gelir: `SELECT * FROM "t" WHERE "sütun" LIKE ? ESCAPE '\' [ORDER BY …] LIMIT n OFFSET m`; **arama metni SQL'e gömülmez**, `%metin%` olarak `?` parametresine bağlanır (`%`, `_`, `\` kaçışlanır: kullanıcı yazdığı düz karakterdir). Sütun adı tablonun gerçek sütun listesinde olmalı ve çift tırnakla alıntılanır, metin ≤ 200 karakter; aksi hâlde sorgu üretilmez. Süzme sayfalama ve sıralamayla birleşir (süzgeç değişince sayfa başa döner), toplam `COUNT(*)` süzgeçli yenilenir ("N satır eşleşti"), CSV/JSON dışa aktarma süzgeçli ve sıralı tabloyu alır. LIKE ASCII'de büyük/küçük harf duyarsızdır (Türkçe harflerde duyarlı; bilinen sınır).

**Ana süreç:** `sql:query` ve `sql:exportCsv` isteğe bağlı `params` alır (`normParams`: en çok 16, her biri ≤ 1000 karakterlik metin ya da sonlu sayı; aksi `bad-sql`); alt süreçte `statement.iterate(...params)` ile bağlanır. Salt okunur kural değişmedi: `checkSql` (yalnız SELECT/WITH/EXPLAIN, tek ifade, yazma/ATTACH/PRAGMA reddi) parametreli sorguya da aynen uygulanır, bağlantı `readOnly` + `query_only`. Parametreli (süzgeçli) sorgular sorgu geçmişine yazılmaz (`?` tek başına anlamsız). **Hücre düzenleme yok.** KVKK: arama metni yalnız bellekte ve yerel sorguda kullanılır, günlüğe/diske yazılmaz.

Test: `viewers-extra.test.cjs` (gerçek veritabanı: ASCII duyarsızlık, `%`/`_`/`\` düz arama, enjeksiyon metni veriyi bozmaz, süzme+sıralama+sayfa, COUNT, CSV, geçersiz parametre, yazma/çoklu ifade/ATTACH reddi, dosya boyutu değişmez); gerçek Electron: `E2E_ONLY=viewers`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[explorer]] · [[notebook]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Denetleyen testler:** `sqlite-viewer.test.cjs`, `db-history.test.cjs`, `viewers.test.cjs`, `viewers-extra.test.cjs`
- **İzlediği kod:** `electron/workspace/sqlite.cjs`, `src/components/DbView.tsx`, `src/services/dbHistory.ts`, `src/services/dbBrowse.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[data-viewers]] (test ×2) · [[collab-invite]] (test ×1) · [[notebook]] (test ×1)
- **Açık işler:** [[20261223-175208-veri-araclari-65ce|23.12.2026 · veri-araclari]]: gerçek Electron'da kayıt diyaloğu/pano, CSV'nin Excel'de açılışı ve SSH son klasör akışı …
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Görüntüleyiciler beşinci tur 64 MB akışlı JSON, SQLite sütun süzme (parametreli LIKE), görsel yan yana/üst üste karşılaştırma, CSV dosyaya aktarma, "bu dosyada" rozeti, gerçek Electron e2e (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Görüntüleyiciler beşinci tur: 64 MB akışlı…]] · [[DECISIONS#23.12.2026 — Uzak/görüntüleyiciler SFTP aktarma + otomatik yeniden bağlanma, CSV/JSON/görsel görüntüleyici, SQLite gezinme, defter .py, katılımcı listesi (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Uzak/görüntüleyiciler: SFTP aktarma + otom…]] · [[DECISIONS#23.12.2026 — Veri araçları SQLite CSV dışa aktarma + oturum içi sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama (veri cihazdan çıkmaz)|23.12.2026 — Veri araçları: SQLite CSV dışa aktarma + o…]] · [[karar-2026-12#17.12.2026 — SQLite görüntüleyici ayrı süreç, yeni bağımlılık yok|17.12.2026 — SQLite görüntüleyici: ayrı süreç, yeni bağ…]]
- **Son sürümler (tahmini):** [[v1.29.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
