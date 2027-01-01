<!-- Bu dosya scripts/audit-scan.mjs tarafından otomatik üretilir; elle düzenleme. -->
# Denetim raporu (otomatik)

Son tarama: 01.01.2027 · Kaynak: `npm run audit` (her Claude turunda ve CI'da haftalık/her push'ta) · Derin/elle bulgular: [[BACKLOG]] · Kural: [[actions/audit|audit]]

## Özet
| Alan | Bulgu |
|---|---|
| Güvenlik | kritik 0 · yüksek 0 · orta 0 · düşük 1 |
| Performans | kritik 0 · yüksek 0 · orta 1 · düşük 156 |
| Kalite | kritik 0 · yüksek 0 · orta 0 · düşük 38 |

Bu sezgisel taramadır (regex); yanlış pozitif olabilir. Gerçek açıklar ve ayrıntılı bulgular [[BACKLOG]] içinde doğrulanmış olarak tutulur. Bağımlılık açıkları `npm audit` ve CodeQL/gitleaks ile ayrıca taranır ([[ci-cd]]).

## Önceki taramaya göre
- Yeni/artan: `PERF-SYNC-FS` electron/app/disk-usage.cjs
- Giderilen: yok

## Güvenlik
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| düşük | SEC-HTTP | `electron/security/net-log.cjs:48` | Şifresiz http:// adresi |

## Performans
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| orta | PERF-BIGFILE | `src/components/SettingsPage.tsx:1` | 1207 satır: bölünmeli / memo ile ayrıştırılmalı |
| düşük | PERF-DYN-RE | `src/components/Markdown.tsx:31` | Döngüde dinamik RegExp üretimi olabilir |
| düşük | PERF-DYN-RE | `src/services/conflictAi.ts:26` | Döngüde dinamik RegExp üretimi olabilir |
| düşük | PERF-DYN-RE | `src/services/symbolSearch.ts:11` | Döngüde dinamik RegExp üretimi olabilir |
| düşük | PERF-LS-WRITE | `src/components/SearchPanel.tsx:156` | localStorage yazımı sık tetiklenen yolda (effect/işaretçi/giriş): debounce et |
| düşük | PERF-SYNC-FS | `electron-main.cjs:114,116,462` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/ai/agent-container.cjs:52` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/ai/agent-worktree.cjs:18,19` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/ai/ai-prompts.cjs:26` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/ai/ai-tools.cjs:130,135,138…(+6)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (9×) |
| düşük | PERF-SYNC-FS | `electron/ai/ai.cjs:271,362,481…(+3)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (6×) |
| düşük | PERF-SYNC-FS | `electron/ai/checkpoints.cjs:26,29,39…(+3)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (6×) |
| düşük | PERF-SYNC-FS | `electron/ai/cmd-effects.cjs:31,49` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/ai/command-file.cjs:50,53,88…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/ai/evals.cjs:38,44,69…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/ai/library.cjs:40,50` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/ai/project-memory.cjs:20,71` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/ai/run-history.cjs:30,40` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/ai/semindex.cjs:61,71,153…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/ai/whisper.cjs:30,33,36…(+2)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (5×) |
| düşük | PERF-SYNC-FS | `electron/app/analytics.cjs:54,71` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/app/crashlog.cjs:87,90` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/app/disk-usage.cjs:24,30,44` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/app/perf.cjs:59,123,131` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/app/update.cjs:93,98,100…(+2)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (5×) |
| düşük | PERF-SYNC-FS | `electron/dev/debug.cjs:140` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/format-ext.cjs:27` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/lsp.cjs:50` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/notebook-kernel.cjs:83` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/dev/py-inspect.cjs:253,274` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/dev/testrun.cjs:39` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/git/git-conflicts.cjs:90,132,135…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/git/git.cjs:435,466,469…(+8)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (11×) |
| düşük | PERF-SYNC-FS | `electron/git/github.cjs:29,42,58…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp-host.cjs:52,60` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp-ide-server.cjs:34,38,41…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp-store.cjs:22,34` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/mcp/mcp.cjs:76,89,141…(+4)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (7×) |
| düşük | PERF-SYNC-FS | `electron/remote/ssh-core.cjs:99,104,121…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/remote/ssh-transfer.cjs:164,179` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/remote/ssh.cjs:120,122,537` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/security/paths.cjs:154` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/security/roots.cjs:19,21,24` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/security/secrets.cjs:27,47,61` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/security/trust.cjs:36,41,119…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/terminal/pty.cjs:92,192` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/terminal/shell-integration.cjs:112,113` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/terminal/term.cjs:62` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/workspace/ext-sandbox.cjs:271,286,417…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/workspace/ext-signature.cjs:117,147,155…(+1)` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (4×) |
| düşük | PERF-SYNC-FS | `electron/workspace/ext.cjs:251,252,267` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (3×) |
| düşük | PERF-SYNC-FS | `electron/workspace/fs-ipc.cjs:209,678` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/workspace/recipes.cjs:57,63` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |
| düşük | PERF-SYNC-FS | `electron/workspace/sqlite.cjs:86` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) |
| düşük | PERF-SYNC-FS | `electron/workspace/workspace-settings.cjs:63,84` | Ana süreçte senkron fs/süreç çağrısı (IPC işleyicisinde olay döngüsünü bloklar) (2×) |

## Kalite ve arayüz
| Önem | Kural | Konum | Sorun |
|---|---|---|---|
| düşük | Q-ANY | `src/components/EditorArea.tsx:117,222,419…(+8)` | `any` kullanımı (strict tip güvenliği) (11×) |
| düşük | Q-ANY | `src/i18n/uiTextAiRest.ts:302` | `any` kullanımı (strict tip güvenliği) |
| düşük | Q-ANY | `src/services/bookmarkEditor.ts:6` | `any` kullanımı (strict tip güvenliği) |
| düşük | Q-ANY | `src/services/collabTalk.ts:69,120` | `any` kullanımı (strict tip güvenliği) (2×) |
| düşük | Q-ANY | `src/services/editorDispose.ts:6,7` | `any` kullanımı (strict tip güvenliği) (2×) |
| düşük | Q-ANY | `src/services/envMask.ts:37` | `any` kullanımı (strict tip güvenliği) |
| düşük | Q-ANY | `src/services/httpClient.ts:52` | `any` kullanımı (strict tip güvenliği) |
| düşük | Q-ANY | `src/services/nextEditMonaco.ts:15,50,56` | `any` kullanımı (strict tip güvenliği) (3×) |
| düşük | Q-CONSOLE | `src/components/StructuralSearch.tsx:9` | Kalan console.log |
| düşük | Q-CONSOLE | `src/i18n/uiTextAiPreview.ts:683` | Kalan console.log |
| düşük | Q-EMPTY-CATCH | `electron/app/update-helper.cjs:55,69` | Boş catch: hata yutuluyor (2×) |
| düşük | Q-EMPTY-CATCH | `src/components/StructuralSearch.tsx:10` | Boş catch: hata yutuluyor |
| düşük | Q-TODO | `electron/workspace/ext-sandbox.cjs:316,335,336` | Açık TODO/FIXME (3×) |
| düşük | Q-TODO | `src/i18n/uiText.ts:355` | Açık TODO/FIXME |
| düşük | Q-TODO | `src/i18n/uiTextAiRest.ts:278,281` | Açık TODO/FIXME (2×) |
| düşük | Q-TODO | `src/i18n/uiTextExtApi.ts:78` | Açık TODO/FIXME |
| düşük | Q-TODO | `src/services/todoSearch.ts:2,8,9…(+1)` | Açık TODO/FIXME (4×) |

## Doğrulanmış yanlış pozitifler (elle incelendi, sayıma girmez)
- `SEC-EVAL` `electron/dev/notebook-kernel.cjs` (18.12.2026): eval JavaScript'te değil, çekirdeğe gömülü Python metnindedir (hücrenin son ifadesinin değerini hesaplar). Çalıştırma yalnız kullanıcı "Çalıştır"a tıklayınca ve GÜVENİLEN klasörde olur; hücre kodu zaten kullanıcı kodudur (terminal ile aynı güven modeli, notebook.md)
- `SEC-HTML` `src/components/Preview.tsx` (14.12.2026): önizleme allow-same-origin olmayan sandbox'lı iframe'de çalışır; gelen mesajlar kaynak denetiminden geçer; ham HTML kullanıcının kendi sayfası ve sabit köprü betiği (DOMPurify değil sandbox korur)
- `SEC-HTTP` `electron/ai/ai-provider.cjs` (16.12.2026): http:// yalnız localhost/127.0.0.1/[::1] için kabul edilir, başka adres https:// zorunlu (satır 21 denetimi)
- `SEC-HTTP` `src/services/agentPaneUtils.ts` (16.12.2026): şemasız girdiye http:// eklenir ama yalnız localhost/127.0.0.1 kabul edilir, kullanıcı bilgisi reddedilir
- `SEC-HTTP` `server/analytics-server.mjs` (16.12.2026): `new URL(req.url, "http://x")` yalnız göreli yolu ayrıştırmak için sahte taban; ağa istek gitmez
- `PERF-DYN-RE` `src/components/Preview.tsx` (16.12.2026): köprü betiği başına tek sefer kurulan sabit desen; döngüde değil
- `PERF-DYN-RE` `src/services/testParse.ts` (16.12.2026): test çıktısı ayrıştırmada çalıştırıcı başına birkaç kez; desen yalnız sabit sözcük içerir (kullanıcı girdisi yok)
- `PERF-LS-WRITE` `src/components/GitPanel.tsx` (14.12.2026): bölüm açma/kapama durumu yalnız tıklamayla değişir (effect yalnız [open] bağımlı); taslak yazımı zaten 400 ms gecikmeli
- `PERF-LISTENER-LEAK` `src/components/Preview.tsx` (14.12.2026): 3 dinleyici iframe'e enjekte edilen köprü betiğinin içinde (şablon metin) ve iframe ile birlikte yok olur; pencere 'message' dinleyicisi temizlenir
- `PERF-LISTENER-LEAK` `src/components/ResizeHandle.tsx` (14.12.2026): pagehide/visibilitychange boşaltma dinleyicileri sayfa ömrü boyunca tek sefer (flushHooked) kurulur; kaldırılmaları gerekmez
- `PERF-LISTENER-LEAK` `src/main.tsx` (14.12.2026): uygulama ömrü boyunca duran genel hata/ret kancaları; kaldırmak gerekmez
- `Q-EMPTY-CATCH` `src/components/Preview.tsx` (16.12.2026): satır, iframe'e gömülen köprü betiği şablon metninin içinde; önizleme sayfasında postMessage hatası bilerek yutulur
- `Q-TODO` `src/i18n/uiTextAi.ts` (16.12.2026): arayüz metni ("TODO notlarını bul" hızlı komutu), gerçek yapılacak iş değil
- `Q-CONSOLE` `src/components/SnippetsEditor.tsx` (16.12.2026): kullanıcıya gösterilen kod parçası örneği (metin), gerçek console.log çağrısı değil
- `Q-CONSOLE` `src/mockFiles.ts` (16.12.2026): örnek dosya içeriği (metin), uygulama kodu değil

## Kasa sağlığı (Obsidian notları)
- **Kasa sağlık skoru: 96/100** (ceza: az bağlı not −4)
- Kabul listesi inceleyeni: kurucu 16
- Bölme zamanı (aksiyon/ayrıntı ≥ 20 KB): yok
- Yaklaşan (≥ 16 KB): yok
- Diğer büyük notlar: yok
- Kod notun önüne geçti (izlenen kod, aksiyon notundan >14 gün sonra değişti; ön yazı `watches`): yok
- Wiki TR↔EN kayması (çiftin biri >7 gün geride): yok
- Az bağlı notlar (toplam bağ ≤ 4, üretilen ve toplu dizinler hariç; 4 not): `ROADMAP.md` (2), `docs/brain/OZELLIK-IYILESTIRME-LISTESI.md` (3), `CODE_OF_CONDUCT.md` (4), `docs/brain/details/yeni-dil-ekleme-rehberi.md` (4)
- Komşusu olmayan aksiyon (ortak kod/test yok; sorun değil, bilgi): yok · gerekçeli ayrık: 5
- Kasa ölçümü: 47 aksiyon, 147 ayrıntı, 12 tuval, 9 Base dosyası, 16 grafik renk grubu, 414 test dosyası
- Doğrulama tarihi (>180 gün, `verified` ya da eski işaretle; "içerik hâlâ doğru mu?"): yok
- Bağlam bütçesi (bilgi): sabit okuma 12 KB (BRAIN + ONBOARDING), ortanca aksiyon 12.7 KB, tipik işe başlangıç ≈ 6394 jeton; en büyükler: security-kvkk 19.7 KB (+ayrıntı 38 KB), settings 17.3 KB (+ayrıntı 15 KB), editor-tools 17.2 KB (+ayrıntı 23 KB)
- Tutarsız sayı (canlı belgelerde "N aksiyon/tuval/iş akışı" ≠ gerçek): yok
- Yazım denetimi (el yazısı notlar): ISO tarih 0, e-posta 0, anahtar kalıbı 0
- Ön yazı şeması: 222 not, 197 notta `status`, 0 hata
- Grafik bütçesi: 530/600 not; en çok bağlı 10 notun kenar payı %36 (uyarı eşiği %45); en büyük merkezler: MAP.md (482), SURUM-HARITASI.md (227), VERSIONS.md (189), actions/security-kvkk.md (110)
- Bağlantı üçgeni (aksiyon → ayrıntı → test → karar; bilgi): kararda anılmayan 5/47 (collab-invite, http-client, preview, sync-deploy, wiki), ayrıntısı olmayan 22/47, testsiz 0/47
- Dizin hijyeni (hiçbir notun bağlamadığı tuval/Base/ek: yok; yalnız .gitkeep taşıyan klasör: `docs/brain/ekler`)
- Kural→test bağı (`enforcedBy`): 47/47 aksiyonda tanımlı; hiçbir aksiyonda anılmayan test: 0/414
- 90 günden uzun süredir dokunulmayan aksiyon/ayrıntı/wiki sayfası: yok (kod değiştiyse içerik güncel mi bak)
- Kabul listesi yeniden inceleme (>180 gün): yok

## Ölçümler
- En büyük kaynak dosyalar: `src/components/SettingsPage.tsx` 1207, `src/types.ts` 1157, `src/components/FileTree.tsx` 1154, `src/components/GitPanel.tsx` 1151, `src/App.tsx` 1124, `src/components/AIAssistant.tsx` 1111
- Üretim paketi (dist varsa): toplam JS 11540 KB; en büyük: xterm-BXnN4agy.js 322 KB, index-d8Wgr5uD.js 317 KB, babel-CzenBvJ4.js 312 KB, babel-BChUdTLU.js 311 KB
