---
type: ayrinti
parent: ai-assistant
purpose: Sohbet listesi, adlandırma, kategoriler, kişiselleştirme, akıllı başlık, geçmiş, takılma bekçisi ve AI arama ayrıntıları
status: güncel
---
# AI asistanı: sohbet yönetimi

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Sohbet listesi ve otomatik adlandırma
- Liste: sabitlenenler üstte, sonra Bugün / Dün / Bu hafta / Daha eski. Arama başlık **ve ileti metninde** çalışır. Klavye: ↑↓ gezin, Enter aç, F2 yeniden adlandır, Esc kapat. Başlıkta çift tık = yeniden adlandır. Yanıtı akan sohbet silinemez; sohbet değiştirme akış sürerken kapalıdır.
- Ad: elle verilince `titleLocked` olur, otomatik adlandırma dokunmaz; boş bırakılırsa otomatik ad geri gelir.
- **Otomatik ad tamamen yerelde, kural tabanlı** (`smartTitle`/`refineTitle` in `aiClient.ts`): ilk iletiden dolgu sözcükleri (lütfen, can you…) ve kod blokları atılır, ilk cümle kısaltılır; ilk yanıttan sonra bir kez incelir (belirsizse dosya adı, kod dili veya yanıtın ilk cümlesi eklenir). Kural tabanlı ad **yedektir**; `aiSmartInsight` açıkken (varsayılan) yanıttan sonra yerel modelle başlık ve devam önerisi üretilir (bkz. "Akıllı başlık, devam önerileri ve dil notları"): ek istek yalnız yerel Ollama'ya gider, sohbet başka sağlayıcıya gitmez.
- Alanlar: `AiSession.pinned`, `titleLocked`, `autoLevel` (0/1/2). Depo en çok 50 sohbet tutar, sabitlenenler hiç düşmez.

## Sohbet yönetimi: kategoriler, süzgeç, gruplama, sıralama
- **Kategori** (`AiSession.category`, `categoryLocked`; `aiClient.ts` → `CATEGORY_IDS`, `smartCategory`): Hata, Özellik, Açıklama, Refaktör, Test, Belge, Genel. İlk iletiden **yerelde, kural tabanlı** (8 dilde yaygın kök sözcükler) atanır; "genel" çıktıysa ilk yanıttan sonra yanıt metniyle bir kez yeniden denenir. Satırdaki etiket düğmesiyle elle seçilir (kilitlenir), "Otomatik" kilidi kaldırıp yeniden hesaplatır. Veri dışarı gitmez.
- **Liste** (`ChatSessions.tsx`): kategori süzgeç çipleri (sayıyla), gruplama **Tarih / Kategori**, sıralama **Son kullanılan / Ada göre / İleti sayısı** (tercihler `nova.ai.groupBy`, `nova.ai.sortBy`), sabitlenenler hep üstte. Boş durumda önerilen komutlar moda özeldir ve arayüz dilindedir (`aiQuickAgent1..4` ve Sohbet için `aiQuick*`).
- **Düşünme menüsü** (`ThinkingMenu.tsx`): giriş kutusunun altındaki beyin simgesi; etkin modun düşünme seviyesini (hızlı/dengeli/derin) ve yanıt uzunluğunu (token) panelden değiştirir (`aiAskThinking`/`aiAgentThinking`, `aiMaxTokens`/`aiAgentMaxTokens`); Ayarlar'daki değerle aynıdır.
- **Panel iyileştirmeleri:** kayıt 600 ms gecikmeli (akış sırasında her parçada `localStorage` yazımı kasıyordu; kapanışta boşaltılır), başlıktaki çöp kutusu iki tıkla siler, mesaj kopyalama, "en alta in" düğmesi, ada dokunulmazsa otomatik adlandırma kilitlenmez.

## Kişiselleştirme, bağlam önizlemesi, akıllı öneriler (04.12.2026)
- **Ayarlar** (grup `grpAiPersona`): `aiPersonaStyle` (kısa/dengeli/ayrıntılı), `aiPersonaTone` (samimi/nötr/resmi), `aiPersonaLevel` (yeni/orta/deneyimli), `aiPersonaProfile` (≤300 karakter düz metin), `aiContextPreview` (varsayılan açık). Panel bunları `AiRunRequest.persona` olarak yollar.
- **Motor:** `electron/ai/ai-prompts.cjs` → `cleanPersona`: stil/ton/seviye **beyaz listeden** (`PERSONA`, `hasOwnProperty`; bilinmeyen/`__proto__` değer yok sayılır), profil kontrol karakterlerinden ve satır sonlarından arındırılıp 300 karaktere kesilir; sistem istemine "# Kişiselleştirme" bölümü olarak, `cleanInstructions`'tan önce eklenir. Varsayılan değerler istem eklemez. Test: `scripts/tests/ai-persona.test.cjs`.
- **Bağlam önizleme hapı** (`.ai-ctx-chip`, giriş kutusunun üstü): mesajla gidecek dosya adı + "N satır seçili" ya da "dosya başı"; tıklayınca o moda ait `aiIncludeContext`/`aiAgentIncludeContext` açılıp kapanır (kapalıyken kesikli, üstü çizili). Seçim 700 ms'de bir yoklanır, yalnız satır **sayısı** tutulur (metin state'e alınmaz). Şeffaflık amaçlı: ne gittiğini kullanıcı görür.
- **Seçime özel öneriler** (Sohbet modu, seçim varken): Açıkla / Hata bul / Sadeleştir / Yorum ekle (`aiSel*`), `ChipSlider` içinde.
- **KVKK:** profil notu ve tercihler yalnız yerel Ollama'ya gider, cihazdan çıkmaz, ayrıca sunucuya kaydedilmez (yalnız yerel ayar deposu). Ayar açıklamasında "kişisel veri yazma" uyarısı vardır. Amaç: yanıtı kullanıcıya uydurma; hukuki sebep: kullanıcının açık tercihi.
- **Görsel:** Sohbet/Ajan seçicisinde kayan hap (`.ai-seg::before`), mesaj girişi `ai-msg`, asistan mesajında hover `::after` vurgu çizgisi, `.ai-quick` kartı (alt çizgi `::after`), `.ai-chip`. Ayrıntı: [[motion]].

## Akıllı başlık, devam önerileri ve dil notları (04.12.2026)
- **Model tabanlı başlık + devam önerileri** (`aiSmartInsight`, varsayılan açık): yanıt bitince (iptal/hata değilse) renderer `ai.insight` çağırır → ana süreç `ai:insight` → `generateInsight` yerel Ollama `/api/chat` (`stream:false`, `format:json`, `num_predict` 180, sıcaklık 0,3, zaman aşımı 25 sn). Girdi: ilk kullanıcı iletisi (≤600) + yanıt (≤1200), `scrubSecrets` ile maskelenir; model adı `INSIGHT_MODEL_RE` ile doğrulanır (geçersizse varsayılan). Çıktı `parseInsight` ile ayrıştırılır: HTML etiketi/kontrol karakteri/satır sonu atılır, başlık ≤60, en çok 3 öneri (≤80, tekrarsız), başlıkta tırnak/nokta yok. Başlık `titleLocked` değilse uygulanır (`autoLevel` 2); öneriler yalnız **son yanıtta** `ai-chip` olarak çıkar, tıklayınca gönderilir (`ChatMsg.followups`). Hata/kapalıyken kural tabanlı ad (`smartTitle`/`refineTitle`) aynen çalışır; **bu yüzden bu bölüm yukarıdaki "model tabanlı başlık eklenecekse" notunun uygulanmış halidir.**
- **KVKK:** ek istek yalnız loopback'e (yerel Ollama) gider, saklanmaz, 3. tarafa/yurt dışına çıkmaz; aktarılan veri sohbetin ilk iletisi ve yanıtın başıdır, amaç sohbet başlığı ve öneri, hukuki sebep kullanıcının açık tercihi (ayar kapatılabilir). GPU'yu kısa süre meşgul eder; kapalı tutmak ek yükü sıfırlar.
- **Dile özel notlar** (`aiPersonaLangNotes`, ≤600): "dil: not; dil2: not" (satır sonu da ayırır; `ts, tsx: ...` çoklu anahtar). `src/services/personaLang.ts` (`pickLangNote`, saf, takma adlar: js/ts/py/rs/…; dil kimliği yoksa dosya uzantısı) açık dosyanın diline uyan **tek** notu (≤200) `persona.langNote` olarak yollar; motor `cleanPersona` "Açık dosyanın diline özel tercih" satırı ekler. Diğer dillerin notları modele gitmez.
- Testler: `scripts/tests/ai-insight.test.cjs` (ayrıştırma/temizlik, sahte Ollama uçtan uca, gizli değer maskeleme, geçersiz model, dil notu).

## Sohbet ve Ajan: ayrı sohbetler, ayrı ayarlar
- **İki ayrı dal:** Sohbet ve Ajan birbirinden bağımsızdır; mod değiştirmek bir sohbeti öbür moda **çevirmez** ve aynı sohbet üzerinden devam etmez. Her modun kendi listesi, kendi etkin sohbeti (`lastActive` ile hatırlanır), kendi taslağı ve kendi (boş) yeni sohbeti vardır. Sekmeye basınca o modun son bakılan sohbetine (yoksa en yeni dolu sohbetine, o da yoksa boş yeniye) geçilir.
- **Ayrı sohbetler:** her sohbet tek bir moda aittir (`AiSession.mode`, sonradan değişmez). Liste, arama ve "sabitlenmemişleri sil" yalnız etkin modun sohbetlerini gösterir/etkiler. Mod sekmesine basmak o modun **son sohbetine** geçer (yoksa yeni açılır); boş bir sohbetteyken sekme değiştirmek yeni liste kurmaz, boş sohbeti o moda çevirir. Taslak metin mod başına hatırlanır. Sekmede dolu sohbet sayısı görünür. Akış sürerken mod değiştirilemez. `/ask` ve `/agent` aynı geçişi yapar. Sekme adı "Sohbet" (kimlik `ask`), "Ajan" (`agent`).
- **Ayrı ayarlar** (Ayarlar → Yapay Zekâ, alt başlıklar: Genel / Sohbet / Ajan / Ses; şemada `group`): model seçimi ayarda değil panelde (`aiAskModel`/`aiAgentModel`/`aiDictationModel`, `hidden`). Moda özel: açık dosya bağlamı (`aiIncludeContext`/`aiAgentIncludeContext`), yanıt uzunluğu (`aiMaxTokens`/`aiAgentMaxTokens`, varsayılan 4096/8192), özel yönerge (`aiAskInstructions`/`aiAgentInstructions`, ≤600 karakter). Yalnız Ajan: otonomi, adım sınırı, `aiAllowCommands`. Ses: `aiDictationLang`, `aiDictationAutoSend`.
- **Özel yönerge:** istekle `AiRunRequest.instructions` olarak gider, `electron/ai/ai-prompts.cjs` → `cleanInstructions` (kontrol karakterleri atılır, ≤1500) ile sistem istemine "Kullanıcı yönergeleri" olarak eklenir; proje yönergesine ek çalışır. **KVKK:** yönerge metni yerel Ollama'ya gider, cihazdan çıkmaz.

## Geçmiş sohbet işlemleri (04.12.2026)
`busy` artık sohbet seçme/silme/toplu silmeyi kilitlemez (akış `sessionId/msgId` ile kendi sohbetine yazar). Akan sohbet silinirse önce `cancel` çağrılır; "sabitlenmemişleri sil" akan sohbeti korur.

Satır silme onayı (`ChatSessions`): onay açılınca başlık gizlenir, satır "Silinsin mi? · Sohbeti sil · Vazgeç" etiketli düğmelerle dolar (`aiDeleteCancel`, 8 dil); "Sil" düğmesi odak alır.

## Takılma bekçisi ve akış (04.12.2026)
`callOpenAI` artık sarmalayıcıdır: ilk bayt için 180 sn, sonrasında jetonlar arası 60 sn (`STALL_FIRST_MS`/`STALL_NEXT_MS`); dolunca istek kesilir, renderer'a `error: stall` gider (`aiErrStall`, 8 dil); kullanıcı iptali ayrı kalır. `generateInsight`: ≤1,5B modellerde atlanır (`isTinyModel`), yer tutucu yankısı `ECHO_RE` ile elenir, `num_ctx`/`keep_alive` tamamlama ile aynı (farklı değer Ollama'da model yeniden yüklemesine yol açar), yeni `ai:run` başlayınca iptal edilir. Renderer: `text` olayları ~30 ms'de toplu yazılır (`textBuf`), diğer olaylardan önce boşaltılır. Test: `scripts/tests/ai-insight.test.cjs`. Bilinen sınır: sohbet `/v1` uç noktasını kullanır; `num_ctx` gönderemez (yerel modelde sohbet ile tamamlama bağlamı farklıysa ilk istek yeniden yükleme bekleyebilir).

## AI arama (04.12.2026)
Arama sekmesinin AI modu `electron/ai/ai-search.cjs` ile doğal dil sorgusunu arama terimlerine çevirir (yerel Ollama, yalnız sorgu metni). Ayrıntı ve sınırlar: [[search-palette]].

## Dışa aktarmada sır maskeleme (24.12.2026)
Sohbet Markdown dışa aktarma (`sessionToMarkdown`) çıkan metni `maskSecrets` (`src/services/secretMask.ts`) ile süzer: bilinen belirteç biçimleri (OpenAI/Anthropic `sk-`, GitHub, AWS, Slack, JWT, Bearer), özel anahtar blokları ve `api_key/secret/token/password = değer` atamaları `«gizli»` olur. Muhafazakâr: kısa/boş değerler ve düz yazı değişmez; iki kez maskeleme sayıyı artırmaz. **KVKK/güvenlik:** dosya kullanıcının indirdiği yerel dosyadır, ağa gitmez; maskeleme sızıntıyı azaltır, kusursuzluk garantisi vermez. Test: `secret-mask.test.cjs` (sahte değerler çalışma anında üretilir).

## Oturum token toplamı (24.12.2026)
Giriş kutusunun üstünde, oturumda en az bir iletide kullanım verisi varsa tek satırlık **"Oturum toplamı: X giriş / Y çıkış token"** çıkar (`chatUsage.ts`: `sessionUsage` + `compactCount`, dil bağımsız `1.2k`/`12k`/`1.3M`). Veri yeni toplanmaz: her iletinin zaten kayıtlı `usage` sayıları toplanır; ileti içeriği okunmaz (testle kilitli). Geçersiz değerler (negatif, NaN, metin, sonsuz) 0 sayılır. Sağlayıcı bazlı toplam ve maliyet (fiyat bilgisi gerekir) kapsam dışı. KVKK: yeni veri/aktarım yok. Test: `chat-usage.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
