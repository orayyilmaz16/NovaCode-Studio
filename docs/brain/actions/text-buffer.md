---
action: text-buffer
purpose: Özel metin tamponu (piece table) ve ajanın edit_lines aracı
reads: [CLAUDE, PROJECT, security-kvkk]
writes: [CHANGELOG, DECISIONS, testing]
watches: [electron/workspace/textbuffer.cjs, electron/workspace/history.cjs, electron/workspace/snippets.cjs, src/components/TimelinePanel.tsx, src/components/SnippetsEditor.tsx, src/components/EditorArea.tsx, src/services/editorBridge.ts, src/services/prettierCore.ts, src/services/userSnippets.ts, src/workers/prettier.worker.ts, src/services/formatter.ts]
enforcedBy: [scripts/tests/textbuffer.test.cjs, scripts/tests/history.test.cjs, scripts/tests/snippets.test.cjs]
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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Editor-ve-Gezgin]] · [[Editor-and-Explorer]]
- **Denetleyen testler:** `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs`
- **İzlediği kod:** `electron/workspace/textbuffer.cjs`, `electron/workspace/history.cjs`, `electron/workspace/snippets.cjs`, `src/components/TimelinePanel.tsx`, `src/components/SnippetsEditor.tsx`, `src/components/EditorArea.tsx`, `src/services/editorBridge.ts`, `src/services/prettierCore.ts`, `src/services/userSnippets.ts`, `src/workers/prettier.worker.ts`, `src/services/formatter.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Harita:** [[MAP]]
<!-- vault:links:end -->
