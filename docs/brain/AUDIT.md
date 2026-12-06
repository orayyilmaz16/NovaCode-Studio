<!-- Bu dosya scripts/audit-scan.mjs tarafından otomatik üretilir; elle düzenleme. -->
# Denetim raporu (otomatik)

Son tarama: 06.12.2026 · Kaynak: `npm run audit` (her Claude turunda ve CI'da haftalık/her push'ta) · Derin/elle bulgular: [[BACKLOG]] · Kural: [[audit]]

## Özet
| Alan | Bulgu |
|---|---|
| Güvenlik | kritik 0 · yüksek 0 · orta 5 · düşük 38 |
| Performans | kritik 0 · yüksek 0 · orta 5 · düşük 102 |
| Kalite | kritik 0 · yüksek 0 · orta 5 · düşük 12 |

Bu sezgisel taramadır (regex); yanlış pozitif olabilir. Gerçek açıklar ve ayrıntılı bulgular [[BACKLOG]] içinde doğrulanmış olarak tutulur. Bağımlılık açıkları `npm audit` ve CodeQL/gitleaks ile ayrıca taranır ([[ci-cd]]).

## Önceki taramaya göre
- Yeni/artan: `PERF-BIGFILE` electron/ai/ai.cjs, `SEC-OPENEXT` electron/app/update.cjs, `SEC-OPENEXT` electron/git/github.cjs, `PERF-SYNC-FS` electron/ai/ai.cjs, `PERF-SYNC-FS` electron/app/analytics.cjs, `PERF-SYNC-FS` electron/app/crashlog.cjs, `PERF-SYNC-FS` electron/dev/debug.cjs, `PERF-SYNC-FS` electron/dev/lsp.cjs, `PERF-SYNC-FS` electron/dev/testrun.cjs, `PERF-SYNC-FS` electron/git/git.cjs, `PERF-SYNC-FS` electron/git/github.cjs, `PERF-SYNC-FS` electron/mcp/mcp-host.cjs, `PERF-SYNC-FS` electron/mcp/mcp-store.cjs, `PERF-SYNC-FS` electron/mcp/mcp.cjs, `PERF-SYNC-FS` electron/remote/ssh-core.cjs
- Giderilen: `PERF-BIGFILE electron-ai.cjs`, `SEC-OPENEXT electron-github.cjs`, `SEC-OPENEXT electron-update.cjs`, `PERF-SYNC-FS electron-ai.cjs`, `PERF-SYNC-FS electron-analytics.cjs`, `PERF-SYNC-FS electron-crashlog.cjs`, `PERF-SYNC-FS electron-debug.cjs`, `PERF-SYNC-FS electron-ext.cjs`, `PERF-SYNC-FS electron-git.cjs`, `PERF-SYNC-FS electron-github.cjs`, `PERF-SYNC-FS electron-lsp.cjs`, `PERF-SYNC-FS electron-mcp-host.cjs`, `PERF-SYNC-FS electron-mcp-store.cjs`, `PERF-SYNC-FS electron-mcp.cjs`, `PERF-SYNC-FS electron-paths.cjs`

## Güvenlik
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| orta | SEC-HTML | `src/components/Preview.tsx:184` | Ham HTML basımı; DOMPurify ile temizlendiğini doğrula |
| orta | SEC-OPENEXT | `electron-main.cjs:70` | openExternal: URL şeması (yalnız https/http) doğrulanıyor mu kontrol et |
| orta | SEC-OPENEXT | `electron/app/update.cjs:168` | openExternal: URL şeması (yalnız https/http) doğrulanıyor mu kontrol et |
| orta | SEC-OPENEXT | `electron/git/github.cjs:258,313` | openExternal: URL şeması (yalnız https/http) doğrulanıyor mu kontrol et (2×) |
| düşük | SEC-HTTP | `electron/ai/ai.cjs:120` | Şifresiz http:// adresi |
| düşük | SEC-HTTP | `server/analytics-server.mjs:99` | Şifresiz http:// adresi |
| düşük | SEC-IPC-NOEVT | `electron-main.cjs:473,488,538` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (3×) |
| düşük | SEC-IPC-NOEVT | `electron/ai/ai.cjs:1099,1102,1144…(+3)` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (6×) |
| düşük | SEC-IPC-NOEVT | `electron/app/analytics.cjs:139,141,142` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (3×) |
| düşük | SEC-IPC-NOEVT | `electron/app/update.cjs:92,107,113…(+2)` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (5×) |
| düşük | SEC-IPC-NOEVT | `electron/dev/testrun.cjs:173` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor |
| düşük | SEC-IPC-NOEVT | `electron/git/github.cjs:211,230,236…(+2)` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (5×) |
| düşük | SEC-IPC-NOEVT | `electron/mcp/mcp-host.cjs:195,197` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (2×) |
| düşük | SEC-IPC-NOEVT | `electron/mcp/mcp.cjs:1068,1074,1076` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (3×) |
| düşük | SEC-IPC-NOEVT | `electron/security/trust.cjs:152,157,162` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (3×) |
| düşük | SEC-IPC-NOEVT | `electron/terminal/ports.cjs:108` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor |
| düşük | SEC-IPC-NOEVT | `electron/terminal/pty.cjs:219` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor |
| düşük | SEC-IPC-NOEVT | `electron/workspace/ext.cjs:318,329` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor (2×) |
| düşük | SEC-IPC-NOEVT | `electron/workspace/search.cjs:328` | IPC işleyicisi gönderen (event.senderFrame) doğrulamıyor |

## Performans
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| orta | PERF-BIGFILE | `electron/ai/ai.cjs:1` | 1249 satır: bölünmeli / memo ile ayrıştırılmalı |
| orta | PERF-BIGFILE | `src/App.tsx:1` | 2658 satır: bölünmeli / memo ile ayrıştırılmalı |
| orta | PERF-BIGFILE | `src/i18n/uiTextTheme.ts:1` | 1266 satır: bölünmeli / memo ile ayrıştırılmalı |
| orta | PERF-LISTENER-LEAK | `src/components/Preview.tsx:1` | addEventListener (4) > removeEventListener (1): temizlenmeyen dinleyici olabilir |
| orta | PERF-LISTENER-LEAK | `src/main.tsx:1` | addEventListener (2) > removeEventListener (0): temizlenmeyen dinleyici olabilir |
| düşük | PERF-DYN-RE | `src/components/Preview.tsx:58` | Döngüde dinamik RegExp üretimi olabilir |
| düşük | PERF-DYN-RE | `src/services/testParse.ts:53,62,70` | Döngüde dinamik RegExp üretimi olabilir (3×) |
| düşük | PERF-LS-WRITE | `src/components/ChatSessions.tsx:46` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/components/DiffHunks.tsx:53` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/components/GithubAccount.tsx:28` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/components/GitPanel.tsx:196,215,227` | localStorage yazımı: sık tetikleniyorsa debounce et (3×) |
| düşük | PERF-LS-WRITE | `src/components/ResizableBody.tsx:20` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/components/ResizeHandle.tsx:76` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/components/SearchPanel.tsx:41,103` | localStorage yazımı: sık tetikleniyorsa debounce et (2×) |
| düşük | PERF-LS-WRITE | `src/components/SidebarSection.tsx:22` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/aiClient.ts:132` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/collabRoom.ts:32,45,58` | localStorage yazımı: sık tetikleniyorsa debounce et (3×) |
| düşük | PERF-LS-WRITE | `src/services/debugAi.ts:105` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/debugStore.ts:49` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/keybindings.ts:282` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/panelSections.ts:22` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/session.ts:85` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/settings.ts:122` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-LS-WRITE | `src/services/settingsNav.ts:19` | localStorage yazımı: sık tetikleniyorsa debounce et |
| düşük | PERF-SYNC-FS | `electron-main.cjs:330,608` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/ai/ai.cjs:132,138,194…(+19)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (22×) |
| düşük | PERF-SYNC-FS | `electron/app/analytics.cjs:52,69` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/app/crashlog.cjs:79,82` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/dev/debug.cjs:130` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/lsp.cjs:49` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/testrun.cjs:38` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/git/git.cjs:379,382,601` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/git/github.cjs:27,40,56…(+2)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (5×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp-host.cjs:52,60` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp-store.cjs:17,18,29` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp.cjs:781,833,995…(+3)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (6×) |
| düşük | PERF-SYNC-FS | `electron/remote/ssh-core.cjs:94,99,116…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/remote/ssh.cjs:100,102` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/security/paths.cjs:127` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/security/secrets.cjs:26,27,46…(+2)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (5×) |
| düşük | PERF-SYNC-FS | `electron/security/trust.cjs:36,41,119…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/terminal/pty.cjs:34,52,84…(+3)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (6×) |
| düşük | PERF-SYNC-FS | `electron/terminal/term.cjs:94` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/workspace/ext.cjs:251,252,267` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |

## Kalite ve arayüz
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| orta | Q-I18N-HARD | `src/App.tsx:137` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/AIAssistant.tsx:392` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/GitHistory.tsx:207` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/StatusCursor.tsx:130` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/TimelinePanel.tsx:19` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| düşük | Q-ANY | `src/App.tsx:852` | `any` kullanımı (strict tip güvenliği) |
| düşük | Q-ANY | `src/components/EditorArea.tsx:80,164,350…(+2)` | `any` kullanımı (strict tip güvenliği) (5×) |
| düşük | Q-CONSOLE | `src/components/SnippetsEditor.tsx:11` | Kalan console.log |
| düşük | Q-CONSOLE | `src/mockFiles.ts:89,91,112` | Kalan console.log (3×) |
| düşük | Q-EMPTY-CATCH | `src/components/Preview.tsx:62` | Boş catch: hata yutuluyor |
| düşük | Q-TODO | `src/i18n/uiTextAi.ts:300` | Açık TODO/FIXME |

## Ölçümler
- En büyük kaynak dosyalar: `src/App.tsx` 2658, `src/i18n/uiTextTheme.ts` 1266, `electron/ai/ai.cjs` 1249, `src/components/GitPanel.tsx` 1130, `electron/mcp/mcp.cjs` 1100, `src/components/FileTree.tsx` 1020
- Üretim paketi (dist varsa): toplam JS 4652 KB; en büyük: PtyView-DetpdVSz.js 327 KB, babel-Bv3JmMBO.js 309 KB, i18n-DkFn499q.js 302 KB, index-DIeAMfYb.js 287 KB
