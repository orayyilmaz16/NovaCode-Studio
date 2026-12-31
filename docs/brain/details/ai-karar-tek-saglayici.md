---
type: ayrinti
parent: ai-assistant
purpose: AI asistanı: tek sağlayıcı, tek model kararının gerekçesi ve sonuçları
status: güncel
---
# AI asistanı

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar orada). Bu not tarihli ayrıntıdır; yeni kural üst aksiyona yazılır.

## Karar (12.11.2026): tek sağlayıcı, tek model, ayarda model/sunucu seçimi yok
- **Sağlayıcı sabit (Ollama, `http://localhost:11434/v1`).** Model artık sabit değil, panelden seçilir (yukarıdaki "Sağlayıcı ve modeller"). Ayarlarda sağlayıcı, adres ve API anahtarı yoktur; yerleşik/Anthropic/OpenAI kodu 18.11.2026'da silindi.
- **Mod başına ayarlar (Sohbet / Ajan):** düşünme seviyesi (`aiAskThinking` varsayılan dengeli, `aiAgentThinking` varsayılan derin), yanıt uzunluğu (`aiMaxTokens` 4096, `aiAgentMaxTokens` 8192), açık dosya bağlamı, özel yönerge; yalnız Ajan: otomatik onay, komut izni. **Düşünme seviyesi:** yerel model gerçek "thinking" modu sunmaz; `electron/ai/ai.cjs` → `THINKING` seviyeye göre sıcaklığı (hızlı 0,5/0,3 · dengeli 0,35/0,2 · derin 0,2/0,1, sohbet/ajan) ve sistem istemindeki çalışma biçimini değiştirir (derin ajan: önce ilgili dosyaları oku, etkilenen yeri ara, değiştir, doğrula).
- **Dikte tamamen otomatik ve yerel:** mikrofona basılınca `ai:transcribe` sunucu kapalıysa **uygulama kendisi başlatır** (`ensureWhisper`) ve kapanışta durdurur (`stopWhisper`, `will-quit`). Adres süreç başına rastgele yerel port; renderer adres/yol belirleyemez (SSRF yok), model kurulu `ggml-*.bin` dosyalarından **adla** seçilir. Bileşenler `%LOCALAPPDATA%\NovaWhisper\` (`bin\Release\whisper-server.exe`, `models\`, `ffmpeg\bin`; `NOVA_WHISPER_DIR` ile değişir); yoksa `no-whisper` hatası ve kurulum yolu mesajı. Ses cihazdan çıkmaz (KVKK: 3. parti ve yurt dışı aktarım yok), bu yüzden **rıza ayarı yoktur** (`aiVoiceEnabled` 18.11.2026'da kaldırıldı; mikrofon izni sistem/Electron düzeyinde). Ayarlar → Yapay Zekâ → Ses: **Dikte dili** (`aiDictationLang`: arayüz dili [varsayılan] / otomatik algıla) ve **Dikteden sonra otomatik gönder** (`aiDictationAutoSend`, varsayılan kapalı: metin kutuya yazılır). İstekle `temperature=0`, `response_format=json` ve dile göre teknik sözcük ipucu (`prompt`) gider. Sunucu `--convert`, `--no-gpu` (ekran kartı Ollama'ya kalır), `-bs 5`, `--threads` = çekirdek/2 (≤8).
- **Türkçe duyarlılığı:** arayüz dili `tr` ise sistem istemine Türkçe kuralları (ek/noktalama/harfler, sen–siz uyumu, teknik terim dengesi) ve "mesaj dikteyle yazılmış olabilir, hatalı yazımı bağlamdan anla" notu eklenir.
- **Boş sohbet:** hiçbir şey yazılmamış sohbet ne listede görünür ne `localStorage`'a yazılır (`loadSessions`/`saveSessions` boşları atar; başka sohbete geçince bellekten silinir; "yeni" etkin sohbet zaten boşsa yenisini açmaz). Sohbet ve Ajan listeleri ayrıdır (aşağıya bak).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
