---
action: ai-assistant
purpose: Yapay zekâ asistanı: çoklu sağlayıcı, Ask/Agent modları, araçlar, oturumlar, görsel girdi, sesli dikte, özel komutlar
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, STATE]
watches: [electron/ai/, src/components/AIAssistant.tsx, src/services/aiClient.ts, src/services/aiCompletion.ts, src/services/composerPicker.ts, electron/app/agent-window.cjs, src/AgentApp.tsx, src/components/AgentCommitBar.tsx, src/components/AgentFileView.tsx, src/components/AgentGithub.tsx, src/components/AgentHeroDiagram.tsx, src/components/AgentRemote.tsx, src/components/AgentRepoPane.tsx, src/components/AgentSidePanes.tsx, src/components/AgentTerminal.tsx, src/components/AgentWindow.tsx, src/components/AiCommitButton.tsx, src/components/AiExplain.tsx, src/components/ChatAppearance.tsx, src/components/ChatSessions.tsx, src/components/CompletionIcon.tsx, src/components/CompletionMenu.tsx, src/components/ModelMenu.tsx, src/services/agentActiveRepo.ts, src/services/agentAutomations.ts, src/services/agentGithubOpen.ts, src/services/agentPaneUtils.ts, src/services/agentTerminals.ts, src/services/aiBridge.ts, src/services/aiCommitButton.ts, src/services/chatPrefs.ts, src/services/completionSchedule.ts, src/services/completionShape.ts, src/services/gitExplain.ts, src/components/ComposerPicker.tsx, src/services/aiContext.ts, src/components/PromptLibrary.tsx, src/services/promptLibrary.ts, src/i18n/uiTextAiTools.ts]
enforcedBy: [scripts/tests/ai-button.test.cjs, scripts/tests/ai-complete.test.cjs, scripts/tests/ai-insight.test.cjs, scripts/tests/ai-persona.test.cjs, scripts/tests/ai-search.test.cjs, scripts/tests/ai-tools.test.cjs, scripts/tests/ai-commit.test.cjs, scripts/tests/composer-picker.test.cjs, scripts/tests/completion-schedule.test.cjs, scripts/tests/completion-shape.test.cjs, scripts/tests/agent-window.test.cjs, scripts/tests/agent-window-ipc.test.cjs, scripts/tests/customizations.test.cjs, scripts/tests/environments.test.cjs, scripts/tests/habits.test.cjs, scripts/tests/ai-security.test.cjs, scripts/tests/ai-context.test.cjs, scripts/tests/prompt-library.test.cjs]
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

## Ajan modu: klasör kilidi, otonomi, derleme döngüsü
- **Klasör kilidi:** klasör açık değilken Ajan sekmesi **devre dışıdır** (kilit simgesi, ipucu); `/agent` çalışmaz; açılışta `aiDefaultMode=agent` olsa bile klasör yoksa Sohbet ile başlanır; klasör kapanırsa ajan sohbetindeyken Sohbet'e dönülür (ajan sohbetleri silinmez).
- **Otonomi** (`aiAgentAutonomy`, paneldeki beyin menüsünden veya Ayarlar'dan): `ask` (her düzenleme/komut için sorar, varsayılan) · `edits` (dosya yazma/düzenleme onaysız, komutlar onaylı) · `auto` (ek olarak **güvenli derleme/test komutları** onaysız). `auto` seçilirken açık onay penceresi çıkar. **Adım sınırı** `aiAgentMaxSteps` (6–40, varsayılan 20).
- **Güvenli komut izin listesi** (`electron/ai/ai-tools.cjs` → `SAFE_CMDS`, `isSafeCommand`): `npm (run) test|build|lint|typecheck|check|compile[:x]`, `npx tsc --noEmit [-p yol]`, `node --check yol`, `cargo build|check|test|clippy [--release]`, `go build|vet|test yol`, `dotnet build|test [yol]`, `[python -m] pytest [yol]`. Kabuk meta karakterleri (`; & | < > \` $ ( ) { } " ' * ? ~ \n`) yasak; npm betiklerine argüman geçilemez (`npm run build -- --config x` reddedilir); `npm install`, `npx <paket>`, `cargo run` listede **yok**. Bu komutlara 180 sn süre tanınır (diğerleri 60 sn). **Koruma:** aynı çalıştırmada `package.json`, `package-lock.json`, `.npmrc`, `Makefile`, `Cargo.toml`, `build.rs`, `go.mod`, `*.sh/.bat/.cmd/.ps1/.csproj`, `scripts/`, `.github/`, `.husky/` veya araç yapılandırma dosyaları (`vite|webpack|rollup|esbuild|next|jest|vitest|eslint|postcss|tailwind.config.*`, `.babelrc`) değiştiyse (`ctx.riskyTouched`) güvenli komutlar bile onay ister: ajan kötü bir betik yazıp sonra derlemeyle tetikleyemez. Klasöre güvenme kararı kullanıcıdadır (mevcut betikler çalışır).
- **Başarısız komut** (çıkış kodu ≠ 0) kartta kırmızı görünür (`tool_result.ok=false`); model çıktıyı yine okur. Takılma koruması: araç çıktısından sonra model boş döner veya başarısız komuttan sonra düzeltmeden durursa en çok 3 kez "devam et / düzelt" uyarısı gönderilir.
- **Düz metin araç çağrısı:** `qwen2.5-coder` gibi modeller araç çağrısını Ollama'nın yapılandırılmış alanı yerine metin olarak yazar (`{"name":..,"arguments":..}`, ```json çitli veya `<tool_call>`). `extractToolCalls` bunları gerçek çağrıya çevirir; akış, çağrı belirtisi görülünce durdurulup kalan kısım ayrıştırılır (çağrı değilse olduğu gibi gösterilir). Aksi halde Ajan bu modelle hiç araç çalıştıramıyordu.
- **Arayüz:** Ajan modu da panelin tek vurgusunu (**indigo**) kullanır, ayrım Zap simgesi ve sekmeyle yapılır (violet 18.11.2026'da kalktı); çalışırken **durum şeridi** (adım **n / üst sınır** (`aiAgentMaxSteps`), çalışan araç, süre, onay beklerken uyarı, Durdur); onay kartında `replace_in_file`/`edit_lines` önizlemesi diff renkli (+ yeşil, − kırmızı), güven/rıza (`trust`/`consent`) kartı kalkan simgeli; giriş kutusu üstünde otonomi etiketi ve **görev şablonu kaydırıcısı** (`ChipSlider.tsx`: sağ/sol düğmeler, tekerlek ve dokunmatik; 8 şablon: Derle ve düzelt · Testleri çalıştır · Tip/lint denetimi · Değişiklikleri gözden geçir · Hata kaynağını bul · Güvenlik denetimi · Sadeleştir · Belgele; istemler arayüz dilinde, `aiTask*`); yanıt altında **özet kartı** (değişen dosyalar → tıklayınca editörde açılır, komut sayısı, son komutun sonucu). `App.tsx` `rootPath` ve `onOpenFile` verir.
- **Metinler:** AI paneli ve Ayarlar metinleri `src/i18n/uiTextAi.ts` içindedir (`registerTexts` ile `t()` kaydına eklenir; bu bölümlerle gecikmeli yüklenir, ana paket küçük kalır). Yeni AI/Ayar metnini oraya ekle ve kullanan bileşende `import '../i18n/uiTextAi'` bulundur; `brain.mjs` iki dosyayı da denetler.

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
Sohbet başlığındaki **İstem şablonları** düğmesi (`PromptLibrary.tsx`) küçük bir pencere açar: şablon ekle/düzenle/sil, giriş kutusundaki metni şablon yap, JSON dosyasına dışa/içe aktar. Şablon sohbet girişinde `/ad` ile çağrılır (`/` seçicisinde "Kayıtlı şablon" ipucuyla çıkar). Mantık `src/services/promptLibrary.ts` (saf: ad üretme `slugName`, `upsertPrompt`, `normalizePrompts`, `importPrompts`, `expandTemplate`).
- **Değişkenler:** `{{args}}` (komuttan sonra yazılan; yoksa metnin sonuna eklenir), `{{selection}}` (editör seçimi), `{{file}}` (açık dosya adı). Tek geçişte doldurulur (doldurulan metindeki `{{...}}` yeniden yorumlanmaz). **Gizli dosyada** (`isSecretFileName`: `.env`, anahtar vb.) `{{selection}}` ve `{{file}}` boş bırakılır; bağlam bloğuyla aynı kural. Aynı doldurma `.nova/commands` komutlarında da geçerlidir.
- **Sınırlar:** en çok 50 şablon, metin 8000, ad 32 karakter; ad `[a-z0-9-]` (Türkçe harfler katlanır); `new/ask/agent/test` ayrılmıştır; aynı adda klasör komutu varsa o öncelikli.
- **KVKK:** şablonlar yalnız bu cihazda (`localStorage` `nova.ai.prompts.v1`); dışa aktarma kullanıcının seçtiği yere indirmedir; ağa/3. partiye/analitiğe hiçbir şey gitmez. Gönderilen istem yine yalnız yerel Ollama'ya gider. Metinler `uiTextAiTools.ts` (`ax*`).
- **Test:** `prompt-library.test.cjs`. Gerçek Electron'da elle denenmedi (pencere konumu, dosya seçici, `/` seçicisi).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]]
- **Kullanıcı belgesi:** [[Yapay-Zeka-Asistani]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[Yerel-Yapay-Zeka]] · [[Local-AI]]
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-saglayici-ve-secici]]
- **Denetleyen testler:** `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`
- **İzlediği kod:** `electron/ai/`, `src/components/AIAssistant.tsx`, `src/services/aiClient.ts`, `src/services/aiCompletion.ts`, `src/services/composerPicker.ts`, `electron/app/agent-window.cjs`, `src/AgentApp.tsx`, `src/components/AgentCommitBar.tsx`, `src/components/AgentFileView.tsx`, `src/components/AgentGithub.tsx`, `src/components/AgentHeroDiagram.tsx`, `src/components/AgentRemote.tsx`, `src/components/AgentRepoPane.tsx`, `src/components/AgentSidePanes.tsx`, `src/components/AgentTerminal.tsx`, `src/components/AgentWindow.tsx`, `src/components/AiCommitButton.tsx`, `src/components/AiExplain.tsx`, `src/components/ChatAppearance.tsx`, `src/components/ChatSessions.tsx`, `src/components/CompletionIcon.tsx`, `src/components/CompletionMenu.tsx`, `src/components/ModelMenu.tsx`, `src/services/agentActiveRepo.ts`, `src/services/agentAutomations.ts`, `src/services/agentGithubOpen.ts`, `src/services/agentPaneUtils.ts`, `src/services/agentTerminals.ts`, `src/services/aiBridge.ts`, `src/services/aiCommitButton.ts`, `src/services/chatPrefs.ts`, `src/services/completionSchedule.ts`, `src/services/completionShape.ts`, `src/services/gitExplain.ts`, `src/components/ComposerPicker.tsx`, `src/services/aiContext.ts`, `src/components/PromptLibrary.tsx`, `src/services/promptLibrary.ts`, `src/i18n/uiTextAiTools.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[agent-board]] (kod ×1) · [[i18n]] (kod ×1)
- **Açık işler:** [[20261223-175558-ai-ayar-onizleme-ekler-a0f7|23.12.2026 · ai-ayar-onizleme-ekler]]: gerçek Electron'da elle denenmedi (şablon penceresi, dosya seçici, editör-önizleme kaydır…
- **Son devir notları:** [[20261223-095635-ai-baglam-gizli-dosya-fdc1|23.12.2026 · ai-baglam-gizli-dosya]]
- **İlgili kararlar (tahmini):** [[DECISIONS#21.12.2026 — Ajan geçmişine adım düzeyi çizelge (kurucu onayı)|21.12.2026 — Ajan geçmişine adım düzeyi çizelge (kurucu…]] · [[DECISIONS#21.12.2026 — Dev Container Dockerfile desteği ve isteğe bağlı ajan geçmişi (kurucu onayıyla)|21.12.2026 — Dev Container Dockerfile desteği ve isteğe…]] · [[karar-2026-12#21.12.2026 — Agent hook'ları watches'a dayanır; src kapsamı zorunlu|21.12.2026 — Agent hook'ları watches'a dayanır; src kap…]] · [[karar-2026-12#16.12.2026 — semver açığı (CI kırığı) overrides ile; OSV/Semgrep blokajı açıldı; oturum geri yükleme testi|16.12.2026 — semver açığı (CI kırığı) overrides ile; OS…]] · [[karar-2026-12#15.12.2026 — App.tsx bölme (menü, palet, oturum) ve açılış sözlüğü bölünmesinin ertelenmesi|15.12.2026 — App.tsx bölme (menü, palet, oturum) ve açı…]]

- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Veri araçları SQLite CSV dışa aktarma + oturum içi sorgu geçmişi, defter hücre eylemleri, SSH son kullanım/kopyalama (veri cihazdan çıkmaz)|23.12.2026 — Veri araçları: SQLite CSV dışa aktarma + o…]] · [[DECISIONS#21.12.2026 — Ajan geçmişine adım düzeyi çizelge (kurucu onayı)|21.12.2026 — Ajan geçmişine adım düzeyi çizelge (kurucu…]] · [[DECISIONS#21.12.2026 — Dev Container Dockerfile desteği ve isteğe bağlı ajan geçmişi (kurucu onayıyla)|21.12.2026 — Dev Container Dockerfile desteği ve isteğe…]] · [[karar-2026-12#21.12.2026 — Agent hook'ları watches'a dayanır; src kapsamı zorunlu|21.12.2026 — Agent hook'ları watches'a dayanır; src kap…]] · [[karar-2026-12#16.12.2026 — semver açığı (CI kırığı) overrides ile; OSV/Semgrep blokajı açıldı; oturum geri yükleme testi|16.12.2026 — semver açığı (CI kırığı) overrides ile; OS…]]

- **Son sürümler (tahmini):** [[v1.33.2]] · [[v1.33.1]] · [[v1.32.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[agent-board]] (eşzamanlı ajan durumu ve dosya çakışması uyarısı).
