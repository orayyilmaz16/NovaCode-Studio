---
action: sqlite-viewer
purpose: SQLite dosyası görüntüleyici (.db/.sqlite/.sqlite3/.db3): tablolar ve salt okunur sorgu
reads: [CLAUDE, PROJECT, STATE, security-kvkk, explorer, notebook, i18n]
writes: [CHANGELOG, DECISIONS, STATE, i18n]
watches: [electron/workspace/sqlite.cjs, src/components/DbView.tsx]
enforcedBy: [scripts/tests/sqlite-viewer.test.cjs]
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
Yazma yok (bilinçli); dışa aktarma (CSV) yok; büyük tablolarda sayfalama yok (500 satır sınırı, kullanıcı `LIMIT/OFFSET` yazar).

## Doğrulama
`scripts/tests/sqlite-viewer.test.cjs` (gerçek veritabanı): listeleme, BLOB/NULL/büyük tamsayı, aynı adlı sütunlar, CTE, 500 satır kesme, 13 saldırı/yazma denemesi reddi + veri değişmedi, sahte dosya/yol dışı, sonsuz sorgu zaman aşımı ve sonrasında yeniden çalışma. `npm run live:check` (gerçek Electron): `.db` Gezgin yolundan açılır, ilk tablo satırları görünür, Ctrl+Enter sorgusu çalışır, dosya boyutu değişmez (17.12.2026).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[explorer]] · [[notebook]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[i18n]]
- **Denetleyen testler:** `sqlite-viewer.test.cjs`
- **İzlediği kod:** `electron/workspace/sqlite.cjs`, `src/components/DbView.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **İlgili kararlar (tahmini):** [[karar-2026-12#17.12.2026 — SQLite görüntüleyici ayrı süreç, yeni bağımlılık yok|17.12.2026 — SQLite görüntüleyici: ayrı süreç, yeni bağ…]]
- **Son sürümler (tahmini):** [[v1.29.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
