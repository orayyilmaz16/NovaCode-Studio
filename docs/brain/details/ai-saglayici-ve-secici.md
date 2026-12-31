---
type: ayrinti
parent: ai-assistant
purpose: AI sağlayıcıları ve modeller, Ollama kurulumu, / ve @ seçici, commit mesajı üretimi ve denetim düzeltmeleri ayrıntıları
status: güncel
---
# AI asistanı: sağlayıcılar, kurulum ve seçici

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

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

## / ve @ seçici (11.12.2026)
**Güncelleme 12.12.2026 (kurucu isteği):** `/` = komutlar + bağlı (`isMcpLinked`) MCP sunucularının araçları, sunucu başına grup (`buildPickGroups`, başlıkta `McpBrandMark` logo/baş harf, araç sayısı; `/sunucu/sorgu` daraltır, sorgusuz sunucunun kendi araç sırası, en çok 80 araç). Araç seçilince `@sunucu/araç` yazılır (ipucu mantığı aynı). `@` = **eklentiler** (bağlı MCP sunucuları, `kind:'server'`) + dosyalar; `@sunucu/` o sunucunun araçlarına iner; `@sunucu` bahsetmesi modele `mcp__sunucu__*` ipucu verir. Araç işaretleri: yıkıcı (uyarı), salt okunur (göz). Durmuş ya da girişsiz sunucular listelenmez. Test: `mcp-diagnose.test.cjs`.
Sohbet girişi (Ajan penceresi ve panel aynı `AIAssistant.tsx`): `/` yalnız girişin başında komut (yerleşik + `.nova/commands`), `@` boşluktan sonra dosya (`search:files`, yalnız yol, ilk 5000) ve hazır MCP sunucularının araçları (`@sunucu/araç`). Mantık `src/services/composerPicker.ts` (saf; test `composer-picker.test.cjs`), görünüm + veri `ComposerPicker.tsx`. Klavye: ↑↓ gez, Enter/Tab ekle, Esc kapat; komut tam yazılıysa Enter gönderir. Gönderirken bilinen `@` bahsetmeleri modele `[Referenced files…|use these tools…]` ipucu olarak eklenir (görünen ileti değişmez, dosya içeriği gitmez; veri yerel Ollama'dan çıkmaz). Açık: MCP istemleri (`prompts`) henüz listelenmiyor, `aiPickGroupPrompt` anahtarı bunun için hazır.

## Denetim düzeltmeleri (17.11.2026)
Otonom komut yalnız güvenilen klasörde onaysız çalışır; ilk komutta "güveniyor musun" kartı. `.git` altına yazma ve ek gizli dosya kalıpları (`.pypirc`, `.docker/config.json`, `.aws/*`, `.ssh/*`, `.kube/config`) engelli. Uzak sağlayıcıda ilk gönderimde kalıcı rıza, mesajlar `scrubSecrets` ile temizlenir (görseller taranamaz). Tamamlama istemi renderer'da yalnız son `prefixChars`/ilk `suffixChars` kadar alır. Kapanışta ajan komutları ve whisper durdurulur; dikte rastgele yerel portta, whisper ikilisi ilk kullanımda hash ile sabitlenir. Test: `ai-security.test.cjs`.

**Ayar çizimi (P-13):** `useSettings()` kaldırıldı; tüketiciler `useSettingValue` / `useSettingsSlice(KEYS, select)` / `useSettingsActions` / `useResolvedMode` kullanır.

## Commit mesajı üretimi (29.11.2026)
Git panelindeki ✦ düğmesi sahnelenen değişikliklerden commit mesajı yazar; yerel Ollama; model sohbet ayarından bağımsız, kurulu modellerden otomatik seçilir (en güçlü, ≤ 9B). Ayrıntı, KVKK etkisi ve sınırlar: [[git-github]] (bölüm "Yapay zekâ ile commit mesajı"). Kod: `electron/ai/ai-commit.cjs`, kanallar `ai:commitMessage` / `ai:commitMessageCancel`.

**MCP araçları (04.12.2026):** ajan modunda hazır MCP sunucularının araçları `mcp__<sunucu>__<araç>` adıyla `TOOLS`'a eklenir; salt-okunur olmayanlar onay ister. Ayrıntı: [[mcp]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
