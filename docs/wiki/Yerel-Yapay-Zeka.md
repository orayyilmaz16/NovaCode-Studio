# Yerel Yapay Zekâ

NovaCode'un tek yapay zekâ sağlayıcısı yerel [Ollama](https://ollama.com)'dır. Kodun ve sohbetlerin bilgisayarından çıkmaz.

## Kurulum
1. [ollama.com](https://ollama.com)'dan Ollama'yı kur ve başlat.
2. Kod için bir model indir:
   ```bash
   ollama pull qwen2.5-coder:7b     # zayıf bilgisayarda qwen2.5-coder:3b
   ```
3. Satır içi kod tamamlama için ayrıca küçük bir model indir:
   ```bash
   ollama pull qwen2.5-coder:0.5b
   ```
4. Uygulamayı aç. Modeli yapay zekâ panelindeki model menüsünden seç (Sohbet ve Ajan için ayrı seçilir).
5. Ajan modu için bağlamı büyüt: Ollama'yı `OLLAMA_CONTEXT_LENGTH=16384` ortam değişkeniyle başlat.

## Model seçimi
| İş | Öneri |
|---|---|
| Sohbet ve ajan | 7b ve üstü |
| Satır içi tamamlama | 0.5b (hız için küçük) |
| Commit mesajı | 7b ve üstü; 0.5b gibi küçük modeller yetersizdir |

Commit mesajı modeli, kurulu modeller arasından otomatik seçilir.

## Sesle yazma (isteğe bağlı)
Yerel Whisper (whisper.cpp) kullanır; sunucuyu uygulama başlatır ve durdurur. `ggml-*.bin` modeli gerekir. Ses cihazdan çıkmaz.

## Sorun giderme
- **Model listesi boş:** Ollama çalışıyor mu ve en az bir model indirdin mi?
- **Ajan bağlamı unutuyor:** `OLLAMA_CONTEXT_LENGTH` değerini yukarıdaki gibi büyüt.
- Daha fazlası için [SSS](SSS).

## Ayrıca bak

[Yapay Zekâ Asistanı](Yapay-Zeka-Asistani) · [Gizlilik ve Güvenlik](Gizlilik-ve-Guvenlik) · [Kurulum](Kurulum)

<!-- vault:lang:start -->
---
🌐 [English](Local-AI)
<!-- vault:lang:end -->
