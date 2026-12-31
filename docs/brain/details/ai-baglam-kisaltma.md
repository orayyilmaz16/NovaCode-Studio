---
type: ayrinti
parent: ai-assistant
purpose: İsteğe bağlı otomatik bağlam kısaltma (aiCtxBudget) ayrıntıları
status: güncel
---
# AI asistanı: otomatik bağlam kısaltma

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar ve doğrulama orada).

### Otomatik bağlam kısaltma (25.12.2026)
Ayar **"Uzun sohbeti otomatik kısalt"** (`aiCtxBudget`; varsayılan **Kapalı**, 4096/8192/16384/32768 token). Açıksa istek kurulurken `trimHistory` (`contextMeter.ts`) kaba tahminle (~3,5 karakter/token) bütçeyi aşan geçmişin EN ESKİ iletilerini gönderilen kopyadan çıkarır; son ileti (yeni istek) hep kalır, geçmiş kullanıcı iletisiyle başlar, saklanan sohbet değişmez ve kullanıcıya "N eski ileti gönderilmedi" duyurulur. Etkin Ollama penceresi bilinemediği için bütçeyi kullanıcı seçer; kendiliğinden devreye girmez. Veri akışı değişmez (daha az veri gider). Test: `context-meter.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
