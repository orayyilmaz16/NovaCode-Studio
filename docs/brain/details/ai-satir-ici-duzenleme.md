---
type: ayrinti
parent: ai-assistant
purpose: Editörde seçili kodu doğal dille değiştirme, fark önizleme, kabul/ret (7. iş yükü G31)
status: güncel
---
# AI asistanı: satır içi düzenleme (Ctrl+K Ctrl+I)

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]]. Liste: [[is-yuku-7-tur]] G31. Test: `scripts/tests/inline-edit.test.cjs`.

Kod seçiliyken **Ctrl+K Ctrl+I** (ya da sağ tık → "Yapay zekâ ile düzenle") küçük bir kart açar: talimatı yaz → model önerir → kart **satır farkını** (kırmızı silinen, yeşil eklenen) gösterir → **Kabul / Reddet / Yeniden dene**. Tek istek, ajan döngüsü yok, dosya sistemine dokunmaz; kabul yalnız açık belgedeki seçimi değiştirir (`executeEdits` + `pushUndoStop`, **Ctrl+Z geri alır**). Düz `Ctrl+K` Monaco'nun akor kısayollarını (Ctrl+K Ctrl+F vb.) bozmasın diye akor seçildi.

- **Servis:** `src/services/inlineEdit.ts` (`buildInlineContext`, `parseEditResult`, `diffOps`, `inlineEdit`), kart `InlineEditCard.tsx` (yalnız ana editör grubu), eylem `EditorArea.tsx` (`nova.inlineEdit`, salt okunur belgede kapalı).
- **Model:** `ai:explain` türü `code-edit` (ai-prompts.cjs `buildExplainPrompt`): "yalnız düzenlenmiş kodu tek kod çitinde ver, uygulanamazsa aynen döndür". Çıktı sınırı 1400 token.
- **Güvenlik/veri:** seçim ≤1500 karakter (aşarsa modele gitmez), talimat ≤300; gizli dosyalardan (`SECRET_PATH_RE`: .env, anahtar…) hiç alınmaz; ana süreçte `scrubSecrets`; yalnız loopback Ollama; saklanmaz, kayıt yok. Sonuç düz metin (HTML basılmaz).
- **Koruma:** çıktı 3000 karaktere ulaştıysa kesik sayılır ve uygulanmaz; değişiklik yoksa "model değişiklik önermedi"; kart açıkken belge seçimi değiştiyse kabul reddedilir ("seçili kod değişti").
- **KVKK:** veri = seçili kod + talimat; amaç = kullanıcının istediği düzenleme; hukuki sebep = kullanıcının açık eylemi; saklama yok; yurt dışı aktarım yok (yerel model).
- **Açık:** fark kartta gösterilir, editörün içine (Monaco satır içi fark) gömülmedi; çok satırlı büyük seçimler için sınır düşük; gerçek Ollama ile elle denenmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Belge yorumu üretici (G36, 25.12.2026)
Seçili kod için sağ tık → **Belge yorumu ekle (yapay zekâ, eksikse)** (`nova.docGen`): satır içi düzenleme kartı (G31) **hazır talimatla** (`DOC_GEN_INSTRUCTION`, `InlineEditDetail.preset`) açılır ve kendiliğinden çalışır; model yalnız yorumsuz işlev/yöntem/sınıflara dile uygun belge yorumu (JSDoc/TSDoc, docstring…) ekler, kodu ve var olan yorumları değiştirmez, hepsi belgeliyse aynen döner (kartta "değişiklik önermedi"). Sonuç yine **fark olarak onaya** sunulur; kabul yalnız açık belgeyi değiştirir (Ctrl+Z). Tüm G31 sınırları/KVKK notları geçerli (≤1500 karakter, gizli dosya yok, yerel model). Açık: **toplu "belgesiz dışa aktarımlar" listesi yapılmadı** (madde kısmi sayılır); "değişiklik yok" iletisi talimat netliği önerir, belge üretici için özel metin yok. Test: `doc-gen.test.cjs`.

## Yorumdan kod üretme (G33, 25.12.2026)
Sağ tık → **Yorumdan kod üret (yapay zekâ)** (`nova.fromComment`): seçili yorum ya da (seçim yoksa) imlecin olduğu **yorum satırı** (`//`, `#`, `--`, `;`, `/*`, `*`; satır sonu yorumu sayılmaz) G31 kartına `FROM_COMMENT_INSTRUCTION` ile gider; yorum korunur, uygulama hemen altına eklenir, başka koda dokunulmaz. Sonuç fark olarak onaya sunulur (Ctrl+Z). Aynı G31 sınırları/KVKK geçerli (≤1500 karakter, gizli dosya yok, yalnız yerel model). Açık: tek satır yorum kapsamı (çok satırlı yorum bloğu için seçim gerekir); bağlam olarak çevre dosya gönderilmez, yalnız yorum. Test: `from-comment.test.cjs`.
