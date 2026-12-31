---
type: ayrinti
parent: ai-assistant
purpose: Yapay zekâ yan özellikleri: dikte, özel komutlar, sohbet bağlamı şeffaflığı ve gizli dosya koruması
status: güncel
---
# Yapay zekâ: dikte, özel komutlar, bağlam şeffaflığı

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (mimari, modlar ve bozulmaz güvenlik kuralları orada). Bu not yan özelliklerin ayrıntısıdır.

## Dikte
`useDictation` MediaRecorder → `ai:transcribe` (ana süreç, yerel whisper.cpp). Ayrıntı ve model seçimi yukarıda. Ses diske yazılmaz; en çok 120 sn / 25 MB.

## Özel komutlar (oturum eklentisi)
`<kök>/.nova/commands/<ad>.md` → `/ad argümanlar`. `{{args}}` yer tutucudur; yoksa argümanlar şablonun sonuna eklenir. Yerleşik: `/new`, `/ask`, `/agent`.

## Sohbet bağlamı şeffaflığı ve gizli dosya koruması (23.12.2026)
Sohbet/ajan penceresinde mesaja eklenen etkin dosya bağlamı `src/services/aiContext.ts` içinde tek yerde hesaplanır (`contextInfo`, `buildContextBlock`); bağlam çipi aynı hesabı gösterir: seçimde "N satır", dosyada "12,1K karakter", büyük dosyada "ilk 20K karakter" (üst sınır `MAX_CONTEXT_CHARS` = 20.000). **Güvenlik düzeltmesi:** önceki sürümde etkin dosya `.env`, `.pem`, `id_rsa`, `credentials.json` gibi gizli dosya olsa bile içeriği sohbet bağlamına (ve yerel sohbet geçmişine) eklenebiliyordu (ajan araçları ve satır içi tamamlama zaten `electron/security/secret-files.cjs` ile korunuyordu, sohbet bağlamı korunmuyordu). Artık aynı desen (`SECRET_FILE_RE`, ana süreçteki ile birebir; `ai-context.test.cjs` kaynak karşılaştırması yapar) gizli dosyanın içeriğini ve seçimini hiç göndermez, çip kilitli görünür ("gizli dosya, gönderilmez"). Dosya adındaki etiket bozan karakterler temizlenir. KVKK: tek sağlayıcı yerel Ollama'dır, bağlam cihazdan çıkmaz; yine de gizli dosya içeriği modele, sohbet geçmişine (yerel saklama) ve dışa aktarılan sohbete girmemeli (derinlemesine savunma). Bu turda yeni veri akışı eklenmedi, mevcut akış daraltıldı.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
