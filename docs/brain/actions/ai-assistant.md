---
action: ai-assistant
purpose: Yapay zekâ asistanı: çoklu sağlayıcı, Ask/Agent modları, araçlar, oturumlar, görsel girdi, sesli dikte, özel komutlar
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, STATE]
watches: [src/services/chatUsage.ts, src/services/secretMask.ts, electron/ai/, src/components/AIAssistant.tsx, src/services/aiClient.ts, src/services/aiCompletion.ts, src/services/composerPicker.ts, electron/app/agent-window.cjs, src/AgentApp.tsx, src/components/AgentCommitBar.tsx, src/components/AgentFileView.tsx, src/components/AgentHeroDiagram.tsx, src/components/AgentRemote.tsx, src/components/AgentRepoPane.tsx, src/components/AgentSidePanes.tsx, src/components/AgentTerminal.tsx, src/components/AgentWindow.tsx, src/components/AiCommitButton.tsx, src/components/AiExplain.tsx, src/components/ChatAppearance.tsx, src/components/ChatSessions.tsx, src/components/CompletionIcon.tsx, src/components/CompletionMenu.tsx, src/components/ModelMenu.tsx, src/services/agentActiveRepo.ts, src/services/agentAutomations.ts, src/services/agentGithubOpen.ts, src/services/agentPaneUtils.ts, src/services/agentTerminals.ts, src/services/aiBridge.ts, src/services/aiCommitButton.ts, src/services/chatPrefs.ts, src/services/completionSchedule.ts, src/services/completionShape.ts, src/services/gitExplain.ts, src/components/ComposerPicker.tsx, src/services/aiContext.ts, src/components/PromptLibrary.tsx, src/services/promptLibrary.ts, src/i18n/uiTextAiTools.ts, src/components/ChatFind.tsx, src/services/chatSearch.ts, src/components/PromptParamForm.tsx, src/components/SaveAsTemplate.tsx, src/services/commandFile.ts, src/services/secretScan.ts, src/i18n/uiTextAiChat.ts, src/components/ApprovalLines.tsx, src/services/partialApproval.ts, src/components/FolderCommands.tsx, src/components/OllamaManager.tsx, src/services/ollamaModels.ts, src/components/ConfirmDialog.tsx]
enforcedBy: [scripts/tests/chat-usage.test.cjs, scripts/tests/secret-mask.test.cjs, scripts/tests/ai-button.test.cjs, scripts/tests/ai-complete.test.cjs, scripts/tests/ai-insight.test.cjs, scripts/tests/ai-persona.test.cjs, scripts/tests/ai-search.test.cjs, scripts/tests/ai-tools.test.cjs, scripts/tests/ai-commit.test.cjs, scripts/tests/composer-picker.test.cjs, scripts/tests/completion-schedule.test.cjs, scripts/tests/completion-shape.test.cjs, scripts/tests/agent-window.test.cjs, scripts/tests/agent-window-ipc.test.cjs, scripts/tests/customizations.test.cjs, scripts/tests/environments.test.cjs, scripts/tests/habits.test.cjs, scripts/tests/ai-security.test.cjs, scripts/tests/ai-context.test.cjs, scripts/tests/prompt-library.test.cjs, scripts/tests/chat-find.test.cjs, scripts/tests/command-file.test.cjs, scripts/tests/secret-scan.test.cjs, scripts/tests/partial-edit.test.cjs, scripts/tests/ollama-manager.test.cjs, scripts/tests/command-manager.test.cjs, scripts/tests/chat-session-search.test.cjs, scripts/tests/confirm-dialog.test.cjs]
triggers: ["yapay zeka", "ai", "asistan", "agent", "ajan", "dikte", "ses", "claude", "ollama", "openai", "oturum"]
type: aksiyon
---
# Aksiyon: Yapay zekâ asistanı

> **Ayrıntı notları (12.12.2026'da bölündü):** [[ai-completion]] (kod tamamlama), [[ai-chat]] (sohbet yönetimi), [[ai-agent-window]] (Ajanlar penceresi), [[ai-saglayici-ve-secici]] (sağlayıcılar, Ollama, / ve @ seçici, commit mesajı). Kural, güvenlik sınırı ve doğrulama burada; konu ayrıntısı ayrıntı notunda.

Sağ panel; **üst çubukta, VS Code komut merkezi gibi arama hapının içinde en sağdaki ayrı bölmedeki yıldız simgesiyle** (`App.tsx` başlık, sol kenarlıkla ayrılır, açıkken indigo zeminli) (veya `Ctrl+Shift+L`) açılıp kapanır (`App.tsx` → `toggleAI`, `aiOpen`); sol etkinlik çubuğunda AI düğmesi yoktur. Yalnız masaüstü uygulamasında çalışır (yerel Ollama/Whisper gerekir): web sürümünde panel bilgi mesajı gösterir.

## edit_lines aracı
Ajan satır aralığını `edit_lines` ile değiştirebilir (piece table, atomik, onay önizlemesi diff ile). Ayrıntı: [[text-buffer]].

## Panel düzeni
Üstte sohbet seçici (`ChatSessions.tsx`: açılır liste, arama, tarih grupları, sabitleme, yeniden adlandırma, Markdown dışa aktarma, silme) + eylemler, altında Sor/Ajan geçişi, uyarı kartları (kurulum, Ollama, anahtar), kaydırılan ileti alanı (`min-h-0`, yatay taşma yok; kod blokları kendi içinde kayar), altta otomatik büyüyen giriş kutusu (en çok ~8 satır) ve araç çubuğu (görsel, mikrofon, model etiketi, gönder/durdur). Genişlik sürüklenerek 300–720 px ayarlanır (`nova.aiWidth`). Kullanıcı en alttaysa akış izlenir, yukarı kaydırdıysa yerinde kalır.

## Mimari
| Parça | Dosya | Görev |
|---|---|---|
| Motor (ana süreç) | `electron/ai/ai.cjs` (IPC, agent döngüsü, onay/rıza, durum) + `ai-tools.cjs` (TOOLS, `runTool`, yol/komut güvenliği, `scrubSecrets`) + `ai-provider.cjs` (taban adres, SSE akışı, takılma bekçisi, düz metin araç çağrısı) + `ai-prompts.cjs` (sistem istemi, persona, düşünme düzeyi, içgörü ayrıştırma); yerel dikte `whisper.cjs`, satır içi tamamlama `completion.cjs` | Sağlayıcı bağdaştırıcıları, SSE akışı, agent döngüsü, araçlar, onay, dikte, özel komutlar. Testler `ai.cjs` `_test` yüzeyini kullanır (bölünme 12.12.2026, yüzey aynı) |
| Arama | `electron/workspace/search.cjs` | Dosya listesi + metin arama (paletle ve `search_text` aracıyla ortak) |
| Gizli değer | `electron/security/secrets.cjs` | Yalnız `collabToken` (AI anahtarı yok) |
| Preload / tipler | `electron-preload.cjs`, `src/types.ts` | `ai.run/cancel/approve/transcribe/commands/onEvent`, `search.*`; `AiRunRequest`, `AiEvent` |
| Arayüz | `src/components/AIAssistant.tsx`, `ChatSessions.tsx`, `ModelMenu.tsx`, `ThinkingMenu.tsx` | Sohbetler/oturumlar, mod, akış, araç kartları, onay, görsel, mikrofon, eğik çizgi komutları |
| İstemci | `src/services/aiClient.ts`, `useDictation.ts`, `editorBridge.ts` | Oturum deposu (localStorage), kayıt kancası, Monaco köprüsü (seçim/ekleme) |
| Ayarlar | `settingsSchema.json` → kategori `ai` | Mod, düşünme, bağlam, onaylar, dikte dili/otomatik gönder (model panelden) |

## Modlar
- **Sor (ask):** araç yok; açık dosya/seçim bağlam olarak gider (`aiIncludeContext`).
- **Ajan (agent):** klasör açık olmalı. Araçlar: `list_dir`, `read_file`, `search_text`, `write_file`, `replace_in_file`, `run_command`. En çok 20 adım. Proje yönergesi: `<kök>/.nova/instructions.md` veya `AGENTS.md` (8 KB'a kadar) sistem istemine eklenir.

## Ayrıntılar taşındı (24.12.2026)
Ajan modu (klasör kilidi, otonomi, derleme döngüsü). Güvenlik sınırları bu notta ("Güvenlik (bozulmaz)") kalır; ayrıntı taşındı. Ayrıntı: [[ai-agent-modu]].

## Güvenlik (bozulmaz)
- Renderer sağlayıcı, adres veya anahtar belirleyemez (AI anahtarı artık hiç yok); hata iletilerinde `sk-…` maskelenir.
- Araçlar yalnız çalışma klasöründe: `resolveInRoot` (göreli yol + `realpath` ile sembolik bağ kaçışı). `.env`, `*.pem`, `id_rsa` vb. okunmaz/yazılmaz/aranmaz.
- `write_file`, `replace_in_file`: varsayılan olarak onay ister. `run_command`: onay ister; **yalnız Otonom seviyede** ve sıkı izin listesindeki güvenli derleme/test komutları onaysız çalışır (aşağıya bak); `aiAllowCommands` ile tümden kapatılır. İzin listesi ve "derlemeyi etkileyen dosya değişti" koruması bozulmaz; genişletmek güvenlik incelemesi gerektirir.
- Mikrofon izni yalnız `audio` ve yalnız ana pencereye (`setPermissionRequestHandler`).

## KVKK
Hiçbir veri bilgisayardan çıkmaz: sohbet, kod ve ses yerel Ollama ve yerel Whisper'a gider (3. parti ve yurt dışı aktarım yok; tek dış istek kurulum sırasında model indirmedir, kullanıcı elle yapar). Amaç: kullanıcının istediği yardım; hukuki sebep: kullanıcının açık talebi. Sohbet geçmişi yalnız cihazda (`nova.ai.sessions.v1`, en çok 50 sohbet × 100 ileti, görseller kaydedilmez). Bulut sağlayıcı yeniden eklenirse bu bölüm ve [[security-kvkk]] önce güncellenir.

## Doğrulama
`npx tsc --noEmit`, `npm run brain:check`. Motoru Electron dışında sınamak için `electron` modülünü taklit edip sahte OpenAI uyumlu sunucuya karşı `ai:run` çağır (araç turu, yol kaçışı, gizli dosya, onay, https dışı adres). Gerçek sağlayıcıyla deneme için ayarlardan anahtar gir.

## Kayıtlı istem şablonları (23.12.2026)
Sohbet başlığındaki **İstem şablonları** düğmesi (`PromptLibrary.tsx`) şablon ekler/düzenler/siler, `/ad` ile çağrılır; şablonlar yalnız cihazda (`nova.ai.prompts.v1`), en çok 50, değişkenler `{{args}}`/`{{selection}}`/`{{file}}` (gizli dosyada boş). Ayrıntı ve sınırlar: [[ai-sohbet-arama-sablon]]. Test: `prompt-library.test.cjs`.

## Sohbette arama, parametreli şablonlar, iletiden şablon, klasöre yaz (23.12.2026, ikinci tur)
Ayrıntı: [[ai-sohbet-arama-sablon]]. Kurallar burada: `Ctrl+F` ile sohbet içi arama (CSS Özel Vurgu, yeni renk yok); parametre söz dizimi `{{ad:varsayılan}}` (tek `{{ad}}` düz metin kalır); şablon klasöre yalnız yeni IPC `ai:commandWrite` ile yazılır (ana süreç yazar, güvenilen klasör, katı ad deseni, sembolik bağ/dosya engeli, üzerine yazma yalnız açık onayla, gizli değer içeren metin yazılmaz); iletiden şablon kaydında gizli değer uyarısı ikinci onay ister. Hiçbir veri cihazdan çıkmaz.

## Üçüncü tur: arama, komut yöneticisi, Ollama, satır satır kabul (24.12.2026)
Ayrıntı: [[ai-ayar-onizleme-uc]]. Kurallar: oturumlar arası sohbet araması yalnız cihazdaki geçmişte (`searchSessions`), sonuç düz metin alıntıdır. `.nova/commands` yönetimi (liste/sil/düzenle) yalnız güvenilen klasörde ve onayla; liste sembolik bağ/dizin atlar. **Ollama yöneticisi** (`ollama-manager.cjs`) yalnız loopback (`safeBase`+`isLoopback`), model adı `[alan/]ad[:etiket]` (özel kayıt sunucusu yasak), çek/sil `confirmed === true` ister. **Satır satır kabul** (`partial-edit.cjs`): onay yanıtı boolean ya da sıra numarası dizisidir (`cleanApproval`); ana süreç yalnız seçilen satırları yazar, boş seçim ret. Uygulama içi onay `ConfirmDialog` (`window.confirm` yok; kendi alanımızdaki çağrılar taşındı).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]]
- **Kullanıcı belgesi:** [[Yapay-Zeka-Asistani]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[Yerel-Yapay-Zeka]] · [[Local-AI]]
- **Ayrıntı notları:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ayar-onizleme-uc]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-saglayici-ve-secici]] · [[ai-sohbet-arama-sablon]]
- **Denetleyen testler:** `chat-usage.test.cjs`, `secret-mask.test.cjs`, `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs`, `partial-edit.test.cjs`, `ollama-manager.test.cjs`, `command-manager.test.cjs`, `chat-session-search.test.cjs`, `confirm-dialog.test.cjs`
- **İzlediği kod:** `src/services/chatUsage.ts`, `src/services/secretMask.ts`, `electron/ai/`, `src/components/AIAssistant.tsx`, `src/services/aiClient.ts`, `src/services/aiCompletion.ts`, `src/services/composerPicker.ts`, `electron/app/agent-window.cjs`, `src/AgentApp.tsx`, `src/components/AgentCommitBar.tsx`, `src/components/AgentFileView.tsx`, `src/components/AgentHeroDiagram.tsx`, `src/components/AgentRemote.tsx`, `src/components/AgentRepoPane.tsx`, `src/components/AgentSidePanes.tsx`, `src/components/AgentTerminal.tsx`, `src/components/AgentWindow.tsx`, `src/components/AiCommitButton.tsx`, `src/components/AiExplain.tsx`, `src/components/ChatAppearance.tsx`, `src/components/ChatSessions.tsx`, `src/components/CompletionIcon.tsx`, `src/components/CompletionMenu.tsx`, `src/components/ModelMenu.tsx`, `src/services/agentActiveRepo.ts`, `src/services/agentAutomations.ts`, `src/services/agentGithubOpen.ts`, `src/services/agentPaneUtils.ts`, `src/services/agentTerminals.ts`, `src/services/aiBridge.ts`, `src/services/aiCommitButton.ts`, `src/services/chatPrefs.ts`, `src/services/completionSchedule.ts`, `src/services/completionShape.ts`, `src/services/gitExplain.ts`, `src/components/ComposerPicker.tsx`, `src/services/aiContext.ts`, `src/components/PromptLibrary.tsx`, `src/services/promptLibrary.ts`, `src/i18n/uiTextAiTools.ts`, `src/components/ChatFind.tsx`, `src/services/chatSearch.ts`, `src/components/PromptParamForm.tsx`, `src/components/SaveAsTemplate.tsx`, `src/services/commandFile.ts`, `src/services/secretScan.ts`, `src/i18n/uiTextAiChat.ts`, `src/components/ApprovalLines.tsx`, `src/services/partialApproval.ts`, `src/components/FolderCommands.tsx`, `src/components/OllamaManager.tsx`, `src/services/ollamaModels.ts`, `src/components/ConfirmDialog.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×2) · [[ui-design]] (test ×1) · [[agent-board]] (kod ×1)
- **Açık işler:** [[20261224-173220-ozellik-dilim-4-c35e|24.12.2026 · ozellik-dilim-4]]: sağlayıcı bazlı toplam ve maliyet gösterimi (fiyat bilgisi kaynağı kararı gerekir). · [[20261224-060817-ai-ayar-confirm-kalan-8e72|24.12.2026 · ai-ayar-confirm-kalan]]: window.confirm yalnız AI/ayar/önizleme dışı alanlarda kaldı (AgentCommitBar, BranchPicker… · [[20261224-060812-ai-ayar-onizleme-ucuncu-tur-f687|24.12.2026 · ai-ayar-onizleme-ucuncu-tur]]: gerçek Electron'da elle denenmedi (satır seçimi kartı, Ollama indirme akışı, .nova dosya … · [[20261223-191129-ai-ayar-onizleme-ikinci-tur-e8ee|23.12.2026 · ai-ayar-onizleme-ikinci-tur]]: gerçek Electron'da elle denenmedi (CSS Özel Vurgu boyaması, Ctrl+F odağı, dosya yazma ve … · [[20261223-175558-ai-ayar-onizleme-ekler-a0f7|23.12.2026 · ai-ayar-onizleme-ekler]]: gerçek Electron'da elle denenmedi (şablon penceresi, dosya seçici, editör-önizleme kaydır…
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Küçük işler + erişilebilirlik turu ortak onay köprüsü, roving tabindex, kontrast/açık tema AA, Agent Window "hatayı yapay zekâya sor", textbuffer son satır sonu, a11y-audit genişletme (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Küçük işler + erişilebilirlik turu: ortak …]] · [[DECISIONS#24.12.2026 — AI/ayar/önizleme üçüncü tur satır satır kabul, Ollama yöneticisi, çalışma alanı ayarı, tema yuvaları, uygulama içi onay (yeni bağımlılık yok)|24.12.2026 — AI/ayar/önizleme üçüncü tur: satır satır k…]] · [[DECISIONS#24.12.2026 — Sorun bildir (onaylı GitHub taslağı) ve sessiz Yenilikler rozeti; kullanılmayan AgentGithub silindi (yeni bağımlılık/IPC yok, veri cihazdan çıkmaz)|24.12.2026 — Sorun bildir (onaylı GitHub taslağı) ve se…]] · [[DECISIONS#23.12.2026 — Yerel Git GitHub oturumsuz, satır bazlı sahneleme, geçmiş sayfalama, HEAD karşılaştırma (veri cihazdan çıkmaz)|23.12.2026 — Yerel Git GitHub oturumsuz, satır bazlı sa…]] · [[DECISIONS#23.12.2026 — Veri araçları SQLite CSV dışa aktarma + oturum içi sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama (veri cihazdan çıkmaz)|23.12.2026 — Veri araçları: SQLite CSV dışa aktarma + o…]]
- **Son sürümler (tahmini):** [[v1.33.2]] · [[v1.33.1]] · [[v1.32.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[agent-board]] (eşzamanlı ajan durumu ve dosya çakışması uyarısı).
