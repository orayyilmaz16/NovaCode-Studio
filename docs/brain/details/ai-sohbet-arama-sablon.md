---
type: ayrinti
parent: ai-assistant
purpose: Sohbette arama (Ctrl+F), parametreli şablon, iletiden şablon ve şablonu .nova/commands'a yazma ayrıntıları
status: güncel
---
# AI asistanı: sohbette arama ve şablon ikinci tur

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Sohbette arama, parametreli şablonlar, iletiden şablon, klasöre yaz (23.12.2026, ikinci tur)
- **Sohbette arama (`ChatFind.tsx`, `chatSearch.ts`):** açık sohbette `Ctrl+F` (Shift'siz) arama çubuğunu açar; eşleşmeler CSS Özel Vurgu API'siyle (`CSS.highlights`, `::highlight(nova-chat-find[-cur])`, vurgu rengi jetonu, yeni renk yok) boyanır, DOM'a işaret öğesi eklenmez. Enter sonraki, Shift+Enter önceki, Esc kapatır ve odağı giriş kutusuna döndürür. Eşleşme büyük/küçük harf ve Türkçe i/ı/İ farkını yok sayar (`fold` uzunluğu korur), en çok 500 eşleşme, sorgu 200 karakter. Eşleşme tek metin düğümü içinde aranır (kalın/kod gibi satır içi sınırı aşan eşleşme bulunmaz; bilinen sınır). Sayaç `aria-live="polite"` (role yok). Akış sürerken görünüm yalnız sıra/sorgu değişince kaydırılır.
- **Parametreli şablon (`promptLibrary.ts`):** `{{ad:varsayılan}}` (iki nokta zorunlu, `{{ad:}}` boş varsayılan). Ad harfle başlar, en çok 32 karakter, en çok 8 parametre; `args/selection/file` ayrılmış adlardır. Tek `{{ad}}` eskisi gibi düz metin kalır (geriye uyum). `/ad` gönderilince şablonda parametre varsa `PromptParamForm.tsx` (etiketli alanlar, Enter gönderir, Esc vazgeçer) değerleri sorar; `send(raw, değerler)` ile tek geçişte doldurulur (değer içindeki `{{...}}` ve `$&` yeniden yorumlanmaz).
- **İletiden şablon (`SaveAsTemplate.tsx`):** kullanıcı iletisinin yanındaki yer imi düğmesi ad (`suggestName`) ve düzenlenebilir gövdeyle şablon kaydeder. Metinde gizli değer izi varsa (`secretScan.ts`: özel anahtar, GitHub/`sk-`/AWS/Slack belirteci, JWT, `parola=...`, ≥2 satır `.env`) uyarır; cihazdaki kayıt **ikinci onayla** ("Yine de kaydet") yapılır, klasöre yazma kapalıdır.
- **Klasöre yaz (`commandFile.ts` + `electron/ai/command-file.cjs`, IPC `ai:commandWrite`):** şablon `<kök>/.nova/commands/<ad>.md` olarak yazılır (şablon penceresinde satır düğmesi ve iletiden şablon menüsü). Ana süreç yazar; renderer yol vermez (kök `getRoot()`). Kurallar: yalnız **güvenilen** klasör, ad `^[a-z0-9][a-z0-9_-]{0,31}$` (yerleşik `new/ask/agent/test` yasak), metin ≤ 8000 karakter ve NUL yok, `.nova` ve `commands` gerçek klasör olmalı (sembolik bağ/dosya `bad-dir`), hedef sembolik bağsa yazılmaz (`bad-target`), var olan dosya yalnız `overwrite === true` ile ve atomik (geçici dosya + yeniden adlandırma) ezilir; renderer var olan dosya için `window.confirm` ile sorar, onay yoksa dokunulmaz. Yanıtta yalnız göreli yol döner. Gizli değer içeren metin renderer'da reddedilir (dosya Git'e girebilir). Yazılınca `nova:commands-changed` olayı komut listesini yeniler; klasördeki komut aynı adlı kayıtlı şablondan önceliklidir.
- **KVKK:** hiçbir veri cihazdan çıkmaz; şablonlar `nova.ai.prompts.v1` (localStorage, düz metin), klasöre yazılan dosya kullanıcının kendi diskinde. Amaç: kullanıcının kendi istemini yeniden kullanması; hukuki sebep: açık eylem; saklama: kullanıcı silene dek.
- **Testler:** `chat-find`, `prompt-library` (parametre, ad önerisi), `secret-scan`, `command-file` (gerçek geçici klasör, junction, servis). **Gerçek Electron'da denenmedi:** CSS Özel Vurgu boyaması, Ctrl+F odak davranışı, kaydırma, iletiden şablon penceresinin dar panelde yerleşimi, gerçek dosya yazma/onay akışı.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Kayıtlı istem şablonları, tam metin (23.12.2026; üst aksiyondan taşındı)
Sohbet başlığındaki **İstem şablonları** düğmesi (`PromptLibrary.tsx`) küçük bir pencere açar: şablon ekle/düzenle/sil, giriş kutusundaki metni şablon yap, JSON dosyasına dışa/içe aktar. Şablon sohbet girişinde `/ad` ile çağrılır (`/` seçicisinde "Kayıtlı şablon" ipucuyla çıkar). Mantık `src/services/promptLibrary.ts` (saf: ad üretme `slugName`, `upsertPrompt`, `normalizePrompts`, `importPrompts`, `expandTemplate`).
- **Değişkenler:** `{{args}}` (komuttan sonra yazılan; yoksa metnin sonuna eklenir), `{{selection}}` (editör seçimi), `{{file}}` (açık dosya adı). Tek geçişte doldurulur (doldurulan metindeki `{{...}}` yeniden yorumlanmaz). **Gizli dosyada** (`isSecretFileName`: `.env`, anahtar vb.) `{{selection}}` ve `{{file}}` boş bırakılır; bağlam bloğuyla aynı kural. Aynı doldurma `.nova/commands` komutlarında da geçerlidir.
- **Sınırlar:** en çok 50 şablon, metin 8000, ad 32 karakter; ad `[a-z0-9-]` (Türkçe harfler katlanır); `new/ask/agent/test` ayrılmıştır; aynı adda klasör komutu varsa o öncelikli.
- **KVKK:** şablonlar yalnız bu cihazda (`localStorage` `nova.ai.prompts.v1`); dışa aktarma kullanıcının seçtiği yere indirmedir; ağa/3. partiye/analitiğe hiçbir şey gitmez. Gönderilen istem yine yalnız yerel Ollama'ya gider. Metinler `uiTextAiTools.ts` (`ax*`).
- **Test:** `prompt-library.test.cjs`. Gerçek Electron'da elle denenmedi (pencere konumu, dosya seçici, `/` seçicisi).
