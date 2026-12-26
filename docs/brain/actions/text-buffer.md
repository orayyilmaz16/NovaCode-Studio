---
action: text-buffer
purpose: Özel metin tamponu (piece table) ve ajanın edit_lines aracı
reads: [CLAUDE, PROJECT, security-kvkk]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/services/snippetFromSelection.ts, src/services/useSnippetDraft.ts, src/services/snippetsIo.ts, electron/workspace/textbuffer.cjs, electron/workspace/history.cjs, electron/workspace/snippets.cjs, src/components/TimelinePanel.tsx, src/components/SnippetsEditor.tsx, src/components/EditorArea.tsx, src/services/editorBridge.ts, src/services/prettierCore.ts, src/services/userSnippets.ts, src/workers/prettier.worker.ts, src/services/formatter.ts]
enforcedBy: [scripts/tests/history-source.test.cjs, scripts/tests/snippet-from-selection.test.cjs, scripts/tests/snippets-io.test.cjs, scripts/tests/textbuffer.test.cjs, scripts/tests/history.test.cjs, scripts/tests/snippets.test.cjs]
triggers: ["text buffer", "piece table", "edit_lines", "satır düzenleme"]
type: aksiyon
---
# Aksiyon: Metin tamponu

## Ne ve ne değil
`electron/workspace/textbuffer.cjs`: bağımsız **piece table** (artımlı satır dizini, atomik çoklu düzenleme, geri al/yinele, EOL algılama/normalleştirme). **Monaco'nun kendi tamponunun yerine geçmez**; editör hâlâ Monaco'dur. Şu an ajanın `edit_lines` aracı kullanır (`electron/ai/ai.cjs`).

## API
`applyOffsetEdits`, `applyEdits`, `applyLineEdits`, undo/redo. Ekleme semantiği: `startLine === n+1` sonuna ekler (EOL öne eklenir). Ters kayıt tersten uygulanır.

## edit_lines (ajan aracı)
Satır aralığı değiştirme; onay önizlemesi (diff) gösterir; `riskyTouched`/`FILE_EDIT_TOOLS` listelerinde; yol çalışma klasörü içinde olmalı. Arayüz: `AIAssistant.tsx` `FILE_TOOLS`. Bkz. [[actions/ai-assistant|ai-assistant]].

## Test
`scripts/tests/textbuffer.test.cjs` (rastgele 60×120 düzenleme, saf modele karşı), `scripts/tests/ai-tools.test.cjs` (edit_lines, yol geçişi, güvenli komut izin listesi). `electron/workspace/textbuffer.cjs` `package.json` → `build.files` içinde. Bkz. [[testing]].

## Editör bileşenindeki sekme değişikliği (23.12.2026)
`EditorArea.tsx` sekme çubuğuna sabitleme (iğne) eklendi; metin tamponu ve `edit_lines` davranışı değişmedi. Ayrıntı: [[actions/editor-tools|editor-tools]].

## Son satır sonu düşmesi düzeltildi (24.12.2026)
`edit_lines` ile dosyanın **son gerçek satırı** (satır sonuyla biten dosyada) değiştirilince `applyLineEdits` sondaki satır sonunu (`\n`/`\r\n`) düşürüyordu: son boş "satır" `buf.length` ile bittiği için "kuyruk değiştiriliyor" sanılıyordu. Kural artık: değiştirilen aralık satır sonuyla bitiyorsa gövdeye de satır sonu verilir; yalnız satır sonu olmayan son satır değiştirilirken eklenmez. Regresyon: `textbuffer.test.cjs` (LF, CRLF, satır sonsuz, tüm satırlar, son satırı silme) ve `ai-tools.test.cjs` (üç biçimde `edit_lines`).

## Seçimi snippet'e dönüştür (24.12.2026)
Editörde kod seçiliyken bağlam menüsünde **"Seçimi snippet'e dönüştür"** çıkar (`nova.snippetFromSelection`, yalnız seçim varken). `snippetFromSelection.ts` seçimi VS Code snippet biçimine çevirir: gövde satırları `\`, `$`, `}` kaçışlı; önek ilk sözcükten (≤12, küçük harf), ad ilk dolu satırdan (≤32), dil Monaco dil kimliğinden (`plaintext` yazılmaz). Seçim boşsa ya da 20.000 karakterden büyükse taslak yapılmaz. Pencere içi bir olay (`nova:snippet-draft`) App'teki `useSnippetDraft` kancasına gider, Snippet penceresi açılır ve taslak mevcut parçalara **eklenir** (ad çakışırsa `Ad 2`, `Ad 3`); **Kaydet'e basılana dek hiçbir şey yazılmaz**. Gizli değer uyarısı ve ana süreç doğrulaması (`parseSnippets`) aynen çalışır. Veri cihazda kalır, ağ yok. Test: `snippet-from-selection.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Editor-ve-Gezgin]] · [[Editor-and-Explorer]]
- **Denetleyen testler:** `history-source.test.cjs`, `snippet-from-selection.test.cjs`, `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs`
- **İzlediği kod:** `src/services/snippetFromSelection.ts`, `src/services/useSnippetDraft.ts`, `src/services/snippetsIo.ts`, `electron/workspace/textbuffer.cjs`, `electron/workspace/history.cjs`, `electron/workspace/snippets.cjs`, `src/components/TimelinePanel.tsx`, `src/components/SnippetsEditor.tsx`, `src/components/EditorArea.tsx`, `src/services/editorBridge.ts`, `src/services/prettierCore.ts`, `src/services/userSnippets.ts`, `src/workers/prettier.worker.ts`, `src/services/formatter.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (kod ×1) · [[preview]] (kod ×1)
- **Açık işler:** [[20261226-070501-is-yuku-7-dilim-41-4414|26.12.2026 · is-yuku-7-dilim-41]]: biçimlendirici etiketi yok, terminal/dış araç değişikliği izlenmez, eski sürümler 'Kullan…
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Snippet dışa/içe aktarma (21.12.2026)
- **Ne:** Snippet düzenleyicisinde **Dışa aktar** (kutudaki JSON'u `nova-snippets.json` olarak indirir) ve **İçe aktar** (seçilen `.json` dosyasını kutuya yükler; en çok 256 KB, düz nesne olarak ayrışmalı). İçe aktarılan metin yalnız kutuya yazılır; kullanıcı **Kaydet**'e basınca ana süreç `snippets:save` ile doğrular. Yeni IPC yok: `src/services/snippetsIo.ts` (saf denetim + Blob indirmesi). Test: `snippets-io.test.cjs`.
- **KVKK:** veri = kullanıcının kendi snippet dosyası (kişisel veri beklenmez, ama kullanıcı ne yazarsa dosyadadır); amaç = yedekleme/taşıma; hukuki sebep = kullanıcının açık eylemi; hiçbir yere gönderilmez, uygulama kopya saklamaz.

## Yerel geçmiş kaynak etiketi (G68)
`history.snapshot(yol, yeniİçerik, kaynak)`: sürümün yerine geçen değişikliği kim yaptı — `user` (kayıt), `agent` (ajan write/edit/replace; yazmadan önce `ctx.snap`), `delete` (silme). Etiket sürümün yanında `sources.json`'da (`{zaman: kaynak}`), budama ile birlikte temizlenir; dosya yoksa/bozuksa hepsi `user`. Zaman çizelgesi panelinde Tümü/Kullanıcı/Ajan süzgeci ve satır etiketi. Ajan düzenlemeleri artık yerel geçmişe de girer (önceden girmiyordu: geri alınabilirlik kazanımı). Açık: biçimlendirici ayrı etiketlenmez (kullanıcı kaydı sayılır), terminal komutu ya da dış araç değişiklikleri izlenmez, eski sürümler 'Kullanıcı' görünür.
