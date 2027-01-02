---
type: katalog
purpose: Sözlük dosyası başına dil kapsamı
kaynak-ozeti: 3a8f86fa22ac
---
# i18n kapsama raporu

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `3a8f86fa22ac`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

53 sözlük dosyası, 8 dil (tr, en, de, ru, ar, es, fr, az). Sayı dil başına `dil: '…'` girdisidir; dillerden biri farklıysa **eksik** olabilir (kesin denetim `i18n.test.cjs`).

| Dosya | tr | en | de | ru | ar | es | fr | az | Tutarlı |
|---|---|---|---|---|---|---|---|---|---|
| `uiText.ts` | 300 | 300 | 300 | 300 | 300 | 300 | 300 | 300 | evet |
| `uiTextAgentBoard.ts` | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | evet |
| `uiTextAgentWin.ts` | 297 | 297 | 297 | 297 | 297 | 297 | 297 | 297 | evet |
| `uiTextAi.ts` | 194 | 194 | 194 | 194 | 194 | 194 | 194 | 194 | evet |
| `uiTextAiChat.ts` | 81 | 81 | 81 | 81 | 81 | 81 | 81 | 81 | evet |
| `uiTextAiMore.ts` | 30 | 30 | 30 | 30 | 30 | 30 | 30 | 30 | evet |
| `uiTextAiPreview.ts` | 273 | 273 | 273 | 273 | 273 | 273 | 273 | 273 | evet |
| `uiTextAiRest.ts` | 195 | 195 | 195 | 195 | 195 | 195 | 195 | 195 | evet |
| `uiTextAiTools.ts` | 31 | 31 | 31 | 31 | 31 | 31 | 31 | 31 | evet |
| `uiTextBrain.ts` | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | evet |
| `uiTextCollabInvite.ts` | 21 | 21 | 21 | 21 | 21 | 21 | 21 | 21 | evet |
| `uiTextComp.ts` | 132 | 132 | 132 | 132 | 132 | 132 | 132 | 132 | evet |
| `uiTextConnectors.ts` | 79 | 79 | 79 | 79 | 79 | 79 | 79 | 79 | evet |
| `uiTextCustom.ts` | 42 | 42 | 42 | 42 | 42 | 42 | 42 | 42 | evet |
| `uiTextDataTools.ts` | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | evet |
| `uiTextDb.ts` | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | evet |
| `uiTextDev.ts` | 302 | 302 | 302 | 302 | 302 | 302 | 302 | 302 | evet |
| `uiTextDevContainer.ts` | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | evet |
| `uiTextEdExplorer.ts` | 39 | 39 | 39 | 39 | 39 | 39 | 39 | 39 | evet |
| `uiTextEdNav.ts` | 28 | 28 | 28 | 28 | 28 | 28 | 28 | 28 | evet |
| `uiTextEditor.ts` | 51 | 51 | 51 | 51 | 51 | 51 | 51 | 51 | evet |
| `uiTextExplorerNav.ts` | 14 | 14 | 14 | 14 | 14 | 14 | 14 | 14 | evet |
| `uiTextExtApi.ts` | 24 | 24 | 24 | 24 | 24 | 24 | 24 | 24 | evet |
| `uiTextExtSandbox.ts` | 33 | 33 | 33 | 33 | 33 | 33 | 33 | 33 | evet |
| `uiTextExtSig.ts` | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | evet |
| `uiTextGitConflict.ts` | 82 | 82 | 82 | 82 | 82 | 82 | 82 | 82 | evet |
| `uiTextGitExtras.ts` | 40 | 40 | 40 | 40 | 40 | 40 | 40 | 40 | evet |
| `uiTextGitGutter.ts` | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | evet |
| `uiTextGitHist.ts` | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 | evet |
| `uiTextGitLines.ts` | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | evet |
| `uiTextGitLocal.ts` | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | evet |
| `uiTextHabits.ts` | 48 | 48 | 48 | 48 | 48 | 48 | 48 | 48 | evet |
| `uiTextHelp.ts` | 55 | 55 | 55 | 55 | 55 | 55 | 55 | 55 | evet |
| `uiTextMcp.ts` | 130 | 130 | 130 | 130 | 130 | 130 | 130 | 130 | evet |
| `uiTextMcpDetail.ts` | 85 | 85 | 85 | 85 | 85 | 85 | 85 | 85 | evet |
| `uiTextMcpDx.ts` | 44 | 44 | 44 | 44 | 44 | 44 | 44 | 44 | evet |
| `uiTextNotebook.ts` | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | evet |
| `uiTextPrivacy.ts` | 18 | 18 | 18 | 18 | 18 | 18 | 18 | 18 | evet |
| `uiTextProduct.ts` | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | evet |
| `uiTextRemote.ts` | 57 | 57 | 57 | 57 | 57 | 57 | 57 | 57 | evet |
| `uiTextRemoteIo.ts` | 52 | 52 | 52 | 52 | 52 | 52 | 52 | 52 | evet |
| `uiTextRemoteXfer.ts` | 20 | 20 | 20 | 20 | 20 | 20 | 20 | 20 | evet |
| `uiTextScm.ts` | 278 | 278 | 278 | 278 | 278 | 278 | 278 | 278 | evet |
| `uiTextShellInt.ts` | 40 | 40 | 40 | 40 | 40 | 40 | 40 | 40 | evet |
| `uiTextTemplates.ts` | 28 | 28 | 28 | 28 | 28 | 28 | 28 | 28 | evet |
| `uiTextTerm.ts` | 37 | 37 | 37 | 37 | 37 | 37 | 37 | 37 | evet |
| `uiTextTheme.ts` | 184 | 184 | 184 | 184 | 184 | 184 | 184 | 184 | evet |
| `uiTextThemeMore.ts` | 120 | 120 | 120 | 120 | 120 | 120 | 120 | 120 | evet |
| `uiTextThemeOpts.ts` | 205 | 205 | 205 | 205 | 205 | 205 | 205 | 205 | evet |
| `uiTextViewExtra.ts` | 79 | 79 | 79 | 79 | 79 | 79 | 79 | 79 | evet |
| `uiTextViewTools.ts` | 49 | 49 | 49 | 49 | 49 | 49 | 49 | 49 | evet |
| `uiTextViewers.ts` | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 | evet |
| `uiTextWorkflow.ts` | 10 | 10 | 10 | 10 | 10 | 10 | 10 | 10 | evet |
