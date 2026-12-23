---
action: editor-tools
purpose: Editör yardımcıları: yer imleri (Ctrl+Alt+K/L/J) ve durum çubuğu satır sonu (LF/CRLF) çevirme
reads: [CLAUDE, PROJECT, security-kvkk, ui-design]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/services/bookmarks.ts, src/services/bookmarkEditor.ts, src/services/editorBridge.ts, src/components/StatusCursor.tsx]
enforcedBy: [scripts/tests/bookmarks.test.cjs]
triggers: ["yer imi", "bookmark", "satır sonu", "CRLF", "LF", "EOL"]
type: aksiyon
---
# Aksiyon: Editör yardımcıları

## Yer imleri (23.12.2026)
- **Kısayollar:** Ctrl+Alt+K ekle/kaldır, Ctrl+Alt+L sonraki, Ctrl+Alt+J önceki (uçlarda sarar). Kenar işareti satır numarası kenarında tek vurgu renkli (`--color-indigo-500`) küçük kare; yeni renk/gölge yok.
- **Mantık** `src/services/bookmarks.ts` (saf: `normalizeLines`, `toggleLine`, `stepLine`, yükle/kaydet, sınırlar: 200 dosya, dosya başına 50 satır). **Monaco bağlantısı** `bookmarkEditor.ts` (`attachBookmarks`, `EditorArea` onMount'ta). Düzenlemede satırlar kayar; kalıcı kayıt Monaco'nun izlediği süs aralıklarından okunur (600 ms gecikmeli).
- **KVKK:** veri = dosya yolu (model URI) + satır numarası, kod içeriği yok; amaç = kullanıcının kendi gezinmesi; hukuki sebep = hizmetin sunulması (sözleşme); saklama = yalnız cihazda `localStorage` (`nova.bookmarks`), dışarı gönderilmez, 3. parti yok, yurt dışı aktarım yok; `clearBookmarks()` ile silinir.

## Satır sonu göstergesi (23.12.2026)
Durum çubuğunda `LF`/`CRLF`; tıklayınca öteki türe çevirir (`TextModel.pushEOL`, geri alınabilir düzenleme olarak işlenir; kaydedince diske yazılır). Dosyanın kendi satır sonunu Monaco algılar. Metin: `scmEolTip` (8 dil).

## Test
`scripts/tests/bookmarks.test.cjs` (saf mantık, sınırlar, bozuk kayıt, kaynak bağları), `scripts/e2e-live.cjs` arama/kaydet senaryosu (gerçek uygulamada Ctrl+Alt+K → localStorage + kenar işareti, LF ⇄ CRLF çevirme).

## Blame öğesiyle birlikte durum çubuğu (23.12.2026)
Durum çubuğunda sıra: imleç, girinti, UTF-8, **blame** (yalnız git deposunda), **LF/CRLF**, tamamlama, biçimlendirici, LSP, dil. Blame ayrıntısı [[actions/git-github|git-github]] notundadır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[ui-design]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Denetleyen testler:** `bookmarks.test.cjs`
- **İzlediği kod:** `src/services/bookmarks.ts`, `src/services/bookmarkEditor.ts`, `src/services/editorBridge.ts`, `src/components/StatusCursor.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[text-buffer]] (kod ×1) · [[ui-design]] (kod ×1)
- **Son devir notları:** [[20261223-093041-yer-imleri-satir-sonu-def3|23.12.2026 · yer-imleri-satir-sonu]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#06.12.2026 — Meta dosyaları ve satır sonu (electron taşıması sonrası)|06.12.2026 — Meta dosyaları ve satır sonu (electron taş…]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
