<!-- Bu dosya scripts/audit-scan.mjs tarafından otomatik üretilir; elle düzenleme. -->
# Denetim raporu (otomatik)

Son tarama: 15.12.2026 · Kaynak: `npm run audit` (her Claude turunda ve CI'da haftalık/her push'ta) · Derin/elle bulgular: [[BACKLOG]] · Kural: [[actions/audit|audit]]

## Özet
| Alan | Bulgu |
|---|---|
| Güvenlik | kritik 0 · yüksek 0 · orta 0 · düşük 3 |
| Performans | kritik 0 · yüksek 0 · orta 2 · düşük 66 |
| Kalite | kritik 0 · yüksek 0 · orta 8 · düşük 12 |

Bu sezgisel taramadır (regex); yanlış pozitif olabilir. Gerçek açıklar ve ayrıntılı bulgular [[BACKLOG]] içinde doğrulanmış olarak tutulur. Bağımlılık açıkları `npm audit` ve CodeQL/gitleaks ile ayrıca taranır ([[ci-cd]]).

## Önceki taramaya göre
- Yeni/artan: yok
- Giderilen: yok

## Güvenlik
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| düşük | SEC-HTTP | `electron/ai/ai-provider.cjs:21` | Şifresiz http:// adresi |
| düşük | SEC-HTTP | `server/analytics-server.mjs:99` | Şifresiz http:// adresi |
| düşük | SEC-HTTP | `src/services/agentPaneUtils.ts:53` | Şifresiz http:// adresi |

## Performans
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| orta | PERF-BIGFILE | `src/App.tsx:1` | 2863 satır: bölünmeli / memo ile ayrıştırılmalı |
| orta | PERF-BIGFILE | `src/i18n/uiTextTheme.ts:1` | 1413 satır: bölünmeli / memo ile ayrıştırılmalı |
| düşük | PERF-DYN-RE | `src/components/Preview.tsx:58` | Döngüde dinamik RegExp üretimi olabilir |
| düşük | PERF-DYN-RE | `src/services/testParse.ts:53,62,70` | Döngüde dinamik RegExp üretimi olabilir (3×) |
| düşük | PERF-SYNC-FS | `electron/ai/ai-prompts.cjs:14` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/ai/ai-tools.cjs:104,109,112…(+6)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (9×) |
| düşük | PERF-SYNC-FS | `electron/ai/ai.cjs:446,448` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/ai/whisper.cjs:30,33,36…(+2)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (5×) |
| düşük | PERF-SYNC-FS | `electron/app/analytics.cjs:52,69` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/app/crashlog.cjs:87,90` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/app/perf.cjs:34` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/debug.cjs:130` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/lsp.cjs:49` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/testrun.cjs:38` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/git/git.cjs:419,422` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/git/github.cjs:28,41,57…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp-host.cjs:52,60` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp-store.cjs:22,34` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp.cjs:62,114,278…(+3)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (6×) |
| düşük | PERF-SYNC-FS | `electron/remote/ssh-core.cjs:94,99,116…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/remote/ssh.cjs:108,110` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/security/paths.cjs:127` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/security/secrets.cjs:27,47,61` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/security/trust.cjs:36,41,119…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/terminal/pty.cjs:83,163` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/terminal/term.cjs:62` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/workspace/ext.cjs:251,252,267` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/workspace/fs-ipc.cjs:206` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |

## Kalite ve arayüz
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| orta | Q-I18N-HARD | `src/App.tsx:160` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/AIAssistant.tsx:49,406` | JSX içinde sabit metin olabilir (8 dil kuralı) (2×) |
| orta | Q-I18N-HARD | `src/components/FileTree.tsx:62` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/GitHistory.tsx:207` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/LocationPicker.tsx:23` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/StatusCursor.tsx:130` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| orta | Q-I18N-HARD | `src/components/TimelinePanel.tsx:19` | JSX içinde sabit metin olabilir (8 dil kuralı) |
| düşük | Q-ANY | `src/App.tsx:902` | `any` kullanımı (strict tip güvenliği) |
| düşük | Q-ANY | `src/components/EditorArea.tsx:81,165,352…(+2)` | `any` kullanımı (strict tip güvenliği) (5×) |
| düşük | Q-CONSOLE | `src/components/SnippetsEditor.tsx:11` | Kalan console.log |
| düşük | Q-CONSOLE | `src/mockFiles.ts:89,91,112` | Kalan console.log (3×) |
| düşük | Q-EMPTY-CATCH | `src/components/Preview.tsx:62` | Boş catch: hata yutuluyor |
| düşük | Q-TODO | `src/i18n/uiTextAi.ts:378` | Açık TODO/FIXME |

## Doğrulanmış yanlış pozitifler (elle incelendi, sayıma girmez)
- `SEC-HTML` `src/components/Preview.tsx` (14.12.2026): önizleme allow-same-origin olmayan sandbox'lı iframe'de çalışır; gelen mesajlar kaynak denetiminden geçer; ham HTML kullanıcının kendi sayfası ve sabit köprü betiği (DOMPurify değil sandbox korur)
- `PERF-LS-WRITE` `src/components/DiffHunks.tsx` (14.12.2026): yalnız tıklamayla açma/kapama (tek boolean); sık yol değil
- `PERF-LS-WRITE` `src/components/GitPanel.tsx` (14.12.2026): bölüm açma/kapama durumu yalnız tıklamayla değişir (effect yalnız [open] bağımlı); taslak yazımı zaten 400 ms gecikmeli
- `PERF-LISTENER-LEAK` `src/components/Preview.tsx` (14.12.2026): 3 dinleyici iframe'e enjekte edilen köprü betiğinin içinde (şablon metin) ve iframe ile birlikte yok olur; pencere 'message' dinleyicisi temizlenir
- `PERF-LISTENER-LEAK` `src/components/ResizeHandle.tsx` (14.12.2026): pagehide/visibilitychange boşaltma dinleyicileri sayfa ömrü boyunca tek sefer (flushHooked) kurulur; kaldırılmaları gerekmez
- `PERF-LISTENER-LEAK` `src/main.tsx` (14.12.2026): uygulama ömrü boyunca duran genel hata/ret kancaları; kaldırmak gerekmez

## Kasa sağlığı (Obsidian notları)
- Bölme zamanı (aksiyon/ayrıntı ≥ 20 KB): yok
- Yaklaşan (≥ 16 KB): yok
- Diğer büyük notlar: yok
- Kod notun önüne geçti (izlenen kod, aksiyon notundan >14 gün sonra değişti; ön yazı `watches`): yok
- Wiki TR↔EN kayması (çiftin biri >7 gün geride): yok
- Kural→test bağı (`enforcedBy`): 37/37 aksiyonda tanımlı; hiçbir aksiyonda anılmayan test: 0/121
- 90 günden uzun süredir dokunulmayan aksiyon/ayrıntı/wiki sayfası: yok (kod değiştiyse içerik güncel mi bak)

## Ölçümler
- En büyük kaynak dosyalar: `src/App.tsx` 2863, `src/i18n/uiTextTheme.ts` 1413, `src/components/GitPanel.tsx` 1130, `src/components/FileTree.tsx` 1037, `src/components/SettingsPage.tsx` 1000, `src/components/AIAssistant.tsx` 967
- Üretim paketi (dist varsa): toplam JS 6907 KB; en büyük: index-CWYFCqJR.js 331 KB, PtyView-BudOEFHB.js 328 KB, babel-BXtJ2snD.js 312 KB, babel-CQhvk6aA.js 312 KB
