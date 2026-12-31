---
type: ayrinti
parent: ai-assistant
purpose: edit_lines aracı ve yapay zekâ paneli düzeni ayrıntıları (ai-assistant notundan taşındı)
status: güncel
---
# Yapay zekâ: edit_lines aracı ve panel düzeni

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar, güvenlik sınırları orada). Bu not o aksiyonun ayrıntı bölümüdür.

## edit_lines aracı
Ajan satır aralığını `edit_lines` ile değiştirebilir (piece table, atomik, onay önizlemesi diff ile). Ayrıntı: [[text-buffer]].

## Panel düzeni
Üstte sohbet seçici (`ChatSessions.tsx`: açılır liste, arama, tarih grupları, sabitleme, yeniden adlandırma, Markdown dışa aktarma, silme) + eylemler, altında Sor/Ajan geçişi, uyarı kartları (kurulum, Ollama, anahtar), kaydırılan ileti alanı (`min-h-0`, yatay taşma yok; kod blokları kendi içinde kayar), altta otomatik büyüyen giriş kutusu (en çok ~8 satır) ve araç çubuğu (görsel, mikrofon, model etiketi, gönder/durdur). Genişlik sürüklenerek 300–720 px ayarlanır (`nova.aiWidth`). Kullanıcı en alttaysa akış izlenir, yukarı kaydırdıysa yerinde kalır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
