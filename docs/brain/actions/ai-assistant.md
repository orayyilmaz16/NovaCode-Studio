---
action: ai-assistant
purpose: Yapay zekâ asistanı: çoklu sağlayıcı, Ask/Agent modları, araçlar, oturumlar, görsel girdi, sesli dikte, özel komutlar
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, STATE]
watches: [electron/ai/, src/components/AIAssistant.tsx, src/services/aiClient.ts, src/services/aiCompletion.ts, src/services/composerPicker.ts]
triggers: ["yapay zeka", "ai", "asistan", "agent", "ajan", "dikte", "ses", "claude", "ollama", "openai", "oturum"]
type: aksiyon
---
# Aksiyon: Yapay zekâ asistanı

> **Ayrıntı notları (12.12.2026'da bölündü):** [[ai-completion]] (kod tamamlama), [[ai-chat]] (sohbet yönetimi), [[ai-agent-window]] (Ajanlar penceresi). Kural, güvenlik sınırı ve doğrulama burada; konu ayrıntısı ayrıntı notunda.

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

## Karar (2026-11-12): tek sağlayıcı, tek model, ayarda model/sunucu seçimi yok
- **Sağlayıcı sabit (Ollama, `http://localhost:11434/v1`).** Model artık sabit değil, panelden seçilir (yukarıdaki "Sağlayıcı ve modeller"). Ayarlarda sağlayıcı, adres ve API anahtarı yoktur; yerleşik/Anthropic/OpenAI kodu 18.11.2026'da silindi.
- **Mod başına ayarlar (Sohbet / Ajan):** düşünme seviyesi (`aiAskThinking` varsayılan dengeli, `aiAgentThinking` varsayılan derin), yanıt uzunluğu (`aiMaxTokens` 4096, `aiAgentMaxTokens` 8192), açık dosya bağlamı, özel yönerge; yalnız Ajan: otomatik onay, komut izni. **Düşünme seviyesi:** yerel model gerçek "thinking" modu sunmaz; `electron/ai/ai.cjs` → `THINKING` seviyeye göre sıcaklığı (hızlı 0,5/0,3 · dengeli 0,35/0,2 · derin 0,2/0,1, sohbet/ajan) ve sistem istemindeki çalışma biçimini değiştirir (derin ajan: önce ilgili dosyaları oku, etkilenen yeri ara, değiştir, doğrula).
- **Dikte tamamen otomatik ve yerel:** mikrofona basılınca `ai:transcribe` sunucu kapalıysa **uygulama kendisi başlatır** (`ensureWhisper`) ve kapanışta durdurur (`stopWhisper`, `will-quit`). Adres süreç başına rastgele yerel port; renderer adres/yol belirleyemez (SSRF yok), model kurulu `ggml-*.bin` dosyalarından **adla** seçilir. Bileşenler `%LOCALAPPDATA%\NovaWhisper\` (`bin\Release\whisper-server.exe`, `models\`, `ffmpeg\bin`; `NOVA_WHISPER_DIR` ile değişir); yoksa `no-whisper` hatası ve kurulum yolu mesajı. Ses cihazdan çıkmaz (KVKK: 3. parti ve yurt dışı aktarım yok), bu yüzden **rıza ayarı yoktur** (`aiVoiceEnabled` 18.11.2026'da kaldırıldı; mikrofon izni sistem/Electron düzeyinde). Ayarlar → Yapay Zekâ → Ses: **Dikte dili** (`aiDictationLang`: arayüz dili [varsayılan] / otomatik algıla) ve **Dikteden sonra otomatik gönder** (`aiDictationAutoSend`, varsayılan kapalı: metin kutuya yazılır). İstekle `temperature=0`, `response_format=json` ve dile göre teknik sözcük ipucu (`prompt`) gider. Sunucu `--convert`, `--no-gpu` (ekran kartı Ollama'ya kalır), `-bs 5`, `--threads` = çekirdek/2 (≤8).
- **Türkçe duyarlılığı:** arayüz dili `tr` ise sistem istemine Türkçe kuralları (ek/noktalama/harfler, sen–siz uyumu, teknik terim dengesi) ve "mesaj dikteyle yazılmış olabilir, hatalı yazımı bağlamdan anla" notu eklenir.
- **Boş sohbet:** hiçbir şey yazılmamış sohbet ne listede görünür ne `localStorage`'a yazılır (`loadSessions`/`saveSessions` boşları atar; başka sohbete geçince bellekten silinir; "yeni" etkin sohbet zaten boşsa yenisini açmaz). Sohbet ve Ajan listeleri ayrıdır (aşağıya bak).

## Sağlayıcı ve modeller (18.11.2026)
- **Tek sağlayıcı: yerel Ollama.** Yerleşik model (`node-llama-cpp`, `electron-llm.cjs`), Anthropic ve OpenAI kodu, API anahtarı alanları (`aiKey_*`), `llm:*` IPC kanalları ve ilgili metinler **silindi**. `electron/ai/ai.cjs` taban adresi sabittir (`safeBase('ollama')`), renderer adres veya sağlayıcı belirleyemez. Uzak adres için rıza/`scrubSecrets` koruması savunma amaçlı motorda ve testlerde durur (renderer bu yola hiç girmez).
- **Model seçimi panelden** (`ModelMenu.tsx`, giriş kutusunun altında model etiketi): Sohbet ve Ajan için **ayrı** model (`aiAskModel`, `aiAgentModel`, varsayılan `qwen2.5-coder:7b`); liste `ai:ollamaModels` ile yerelde kurulu modellerdir, her satırda Hızlı/Güçlü ipucu (≤1,5B hızlı). Seçili model kurulu değilse `ollama pull` ipucu çıkar. Menü her açılışta listeyi yeniden okur. **Ayarlar'da model seçimi yoktur** (şemadaki `hidden` anahtarlar yalnız saklama içindir).
- **Dikte modeli de aynı menüden** (`aiDictationModel`, varsayılan `ggml-small.bin`): `ai:whisperModels` `%LOCALAPPDATA%\NovaWhisper\models` altındaki `ggml-*.bin` dosyalarını (VAD/test hariç) ad ve boyutla listeler; istemci yalnız ad yollar, yol veremez. Model değişince `ensureWhisper(modelId)` sunucuyu yeni modelle yeniden başlatır (medium/large için yükleme bekleme süresi ~72 sn). Bu makinede kurulu: `small` (488 MB), `medium-q5_0` (539 MB; bu CPU'da `small`'dan çok yavaş).
- **Tamamlama modeli varsayılanı** `qwen2.5-coder:0.5b` (hız; `aiCompletionModel`). `settings.ts` v4 geçişi yalnız eski varsayılanda (7b) kalmış kaydı 0.5b'ye taşır; v4 ve sonrası kayıtta bilinçli 7b seçimine dokunmaz. Sohbet/ajan modeli bundan bağımsızdır.

## Ollama kurulumu
**Ollama** anahtarsızdır; kurulu modeller panelden seçilir.
1. [ollama.com](https://ollama.com)'dan Ollama'yı kur ve başlat.
2. Terminalde bir model indir. Kod için öneri: `ollama pull qwen2.5-coder:7b` (zayıf bilgisayarda `qwen2.5-coder:3b`). Görsel için görüntü destekli model (ör. `llama3.2-vision`, `qwen2.5vl`).
3. Panel `ai:ollamaModels` ile çalışıp çalışmadığını ve yüklü modelleri algılar; model giriş kutusunun altındaki model menüsünden seçilir. Çalışmıyorsa/model yoksa panelde kurulum ipucu çıkar.
4. **Bağlam uzunluğu:** Ollama varsayılanı kısadır (~4K); Ajan modu için `OLLAMA_CONTEXT_LENGTH=16384` ortam değişkeniyle başlat. OpenAI uyumlu uç nokta istek başına bağlam ayarı kabul etmez.
5. Araç çağırma (Ajan modu) modele bağlıdır; araç desteklemeyen modelde Sor modunu kullan.
6. **Dikte** tamamen yerel ve otomatiktir (aşağıya bak); elle sunucu adresi yoktur.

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

## Dikte
`useDictation` MediaRecorder → `ai:transcribe` (ana süreç, yerel whisper.cpp). Ayrıntı ve model seçimi yukarıda. Ses diske yazılmaz; en çok 120 sn / 25 MB.

## Özel komutlar (oturum eklentisi)
`<kök>/.nova/commands/<ad>.md` → `/ad argümanlar`. `{{args}}` yer tutucudur; yoksa argümanlar şablonun sonuna eklenir. Yerleşik: `/new`, `/ask`, `/agent`.

## KVKK
Hiçbir veri bilgisayardan çıkmaz: sohbet, kod ve ses yerel Ollama ve yerel Whisper'a gider (3. parti ve yurt dışı aktarım yok; tek dış istek kurulum sırasında model indirmedir, kullanıcı elle yapar). Amaç: kullanıcının istediği yardım; hukuki sebep: kullanıcının açık talebi. Sohbet geçmişi yalnız cihazda (`nova.ai.sessions.v1`, en çok 50 sohbet × 100 ileti, görseller kaydedilmez). Bulut sağlayıcı yeniden eklenirse bu bölüm ve [[security-kvkk]] önce güncellenir.

## Doğrulama
`npx tsc --noEmit`, `npm run brain:check`. Motoru Electron dışında sınamak için `electron` modülünü taklit edip sahte OpenAI uyumlu sunucuya karşı `ai:run` çağır (araç turu, yol kaçışı, gizli dosya, onay, https dışı adres). Gerçek sağlayıcıyla deneme için ayarlardan anahtar gir.

## Denetim düzeltmeleri (17.11.2026)
Otonom komut yalnız güvenilen klasörde onaysız çalışır; ilk komutta "güveniyor musun" kartı. `.git` altına yazma ve ek gizli dosya kalıpları (`.pypirc`, `.docker/config.json`, `.aws/*`, `.ssh/*`, `.kube/config`) engelli. Uzak sağlayıcıda ilk gönderimde kalıcı rıza, mesajlar `scrubSecrets` ile temizlenir (görseller taranamaz). Tamamlama istemi renderer'da yalnız son `prefixChars`/ilk `suffixChars` kadar alır. Kapanışta ajan komutları ve whisper durdurulur; dikte rastgele yerel portta, whisper ikilisi ilk kullanımda hash ile sabitlenir. Test: `ai-security.test.cjs`.

**Ayar çizimi (P-13):** `useSettings()` kaldırıldı; tüketiciler `useSettingValue` / `useSettingsSlice(KEYS, select)` / `useSettingsActions` / `useResolvedMode` kullanır.

## Commit mesajı üretimi (29.11.2026)
Git panelindeki ✦ düğmesi sahnelenen değişikliklerden commit mesajı yazar; yerel Ollama; model sohbet ayarından bağımsız, kurulu modellerden otomatik seçilir (en güçlü, ≤ 9B). Ayrıntı, KVKK etkisi ve sınırlar: [[git-github]] (bölüm "Yapay zekâ ile commit mesajı"). Kod: `electron/ai/ai-commit.cjs`, kanallar `ai:commitMessage` / `ai:commitMessageCancel`.

**MCP araçları (04.12.2026):** ajan modunda hazır MCP sunucularının araçları `mcp__<sunucu>__<araç>` adıyla `TOOLS`'a eklenir; salt-okunur olmayanlar onay ister. Ayrıntı: [[mcp]].

## / ve @ seçici (11.12.2026)
**Güncelleme 12.12.2026 (kurucu isteği):** `/` = komutlar + bağlı (`isMcpLinked`) MCP sunucularının araçları, sunucu başına grup (`buildPickGroups`, başlıkta `McpBrandMark` logo/baş harf, araç sayısı; `/sunucu/sorgu` daraltır, sorgusuz sunucunun kendi araç sırası, en çok 80 araç). Araç seçilince `@sunucu/araç` yazılır (ipucu mantığı aynı). `@` = **eklentiler** (bağlı MCP sunucuları, `kind:'server'`) + dosyalar; `@sunucu/` o sunucunun araçlarına iner; `@sunucu` bahsetmesi modele `mcp__sunucu__*` ipucu verir. Araç işaretleri: yıkıcı (uyarı), salt okunur (göz). Durmuş ya da girişsiz sunucular listelenmez. Test: `mcp-diagnose.test.cjs`.
Sohbet girişi (Ajan penceresi ve panel aynı `AIAssistant.tsx`): `/` yalnız girişin başında komut (yerleşik + `.nova/commands`), `@` boşluktan sonra dosya (`search:files`, yalnız yol, ilk 5000) ve hazır MCP sunucularının araçları (`@sunucu/araç`). Mantık `src/services/composerPicker.ts` (saf; test `composer-picker.test.cjs`), görünüm + veri `ComposerPicker.tsx`. Klavye: ↑↓ gez, Enter/Tab ekle, Esc kapat; komut tam yazılıysa Enter gönderir. Gönderirken bilinen `@` bahsetmeleri modele `[Referenced files…|use these tools…]` ipucu olarak eklenir (görünen ileti değişmez, dosya içeriği gitmez; veri yerel Ollama'dan çıkmaz). Açık: MCP istemleri (`prompts`) henüz listelenmiyor, `aiPickGroupPrompt` anahtarı bunun için hazır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]]
- **Kullanıcı belgesi:** [[Yapay-Zeka-Asistani]] · [[docs/wiki/AI-Assistant|AI-Assistant]] · [[Yerel-Yapay-Zeka]] · [[Local-AI]]
- **Ayrıntı notları:** [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-chat]] · [[ai-completion]]
- **İzlediği kod:** `electron/ai/`, `src/components/AIAssistant.tsx`, `src/services/aiClient.ts`, `src/services/aiCompletion.ts`, `src/services/composerPicker.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Harita:** [[MAP]]
<!-- vault:links:end -->
