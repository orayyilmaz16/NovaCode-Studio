---
type: ayrinti
parent: ai-assistant
purpose: Şablonlar, sohbette arama, komut yöneticisi, proje hafızası ve plan onayı ayrıntıları (ai-assistant'tan taşındı)
status: güncel
---
# AI asistanı: şablonlar, arama ve plan onayı

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]].

## Kayıtlı istem şablonları (23.12.2026)
Sohbet başlığındaki **İstem şablonları** düğmesi (`PromptLibrary.tsx`) şablon ekler/düzenler/siler, `/ad` ile çağrılır; şablonlar yalnız cihazda (`nova.ai.prompts.v1`), en çok 50, değişkenler `{{args}}`/`{{selection}}`/`{{file}}` (gizli dosyada boş). Ayrıntı ve sınırlar: [[ai-sohbet-arama-sablon]]. Test: `prompt-library.test.cjs`.

## Sohbette arama, parametreli şablonlar, iletiden şablon, klasöre yaz (23.12.2026, ikinci tur)
Ayrıntı: [[ai-sohbet-arama-sablon]]. Kurallar burada: `Ctrl+F` ile sohbet içi arama (CSS Özel Vurgu, yeni renk yok); parametre söz dizimi `{{ad:varsayılan}}` (tek `{{ad}}` düz metin kalır); şablon klasöre yalnız yeni IPC `ai:commandWrite` ile yazılır (ana süreç yazar, güvenilen klasör, katı ad deseni, sembolik bağ/dosya engeli, üzerine yazma yalnız açık onayla, gizli değer içeren metin yazılmaz); iletiden şablon kaydında gizli değer uyarısı ikinci onay ister. Hiçbir veri cihazdan çıkmaz.

## Üçüncü tur: arama, komut yöneticisi, Ollama, satır satır kabul (24.12.2026)
Ayrıntı: [[ai-ayar-onizleme-uc]]. Kurallar: oturumlar arası sohbet araması yalnız cihazdaki geçmişte (`searchSessions`), sonuç düz metin alıntıdır. `.nova/commands` yönetimi (liste/sil/düzenle) yalnız güvenilen klasörde ve onayla; liste sembolik bağ/dizin atlar. **Ollama yöneticisi** (`ollama-manager.cjs`) yalnız loopback (`safeBase`+`isLoopback`), model adı `[alan/]ad[:etiket]` (özel kayıt sunucusu yasak), çek/sil `confirmed === true` ister. **Satır satır kabul** (`partial-edit.cjs`): onay yanıtı boolean ya da sıra numarası dizisidir (`cleanApproval`); ana süreç yalnız seçilen satırları yazar, boş seçim ret. Uygulama içi onay `ConfirmDialog` (`window.confirm` yok; kendi alanımızdaki çağrılar taşındı).

### Proje hafızası dosyası (24.12.2026)
Çalışma klasöründeki yönerge dosyası her isteğin sistem istemine eklenir. Öncelik: **`NOVA.md`** > `.nova/instructions.md` > `AGENTS.md` (ilk bulunan; ilk 8000 karakter). Sohbet girişinin üstünde hangi dosyanın gittiği görünür ("Yönergeler: NOVA.md"); ipucu "ilk 8000 karakter her istekte sağlayıcıya gider, gizli bilgi yazma" der (`ai:projectInstructions` yalnız ad/karakter/kesildi döndürür, içerik dönmez). **Güvenlik:** sembolik bağ olan yönerge dosyası yok sayılır (kök dışı dosya sızmaz); önceki sürüm bağı izliyordu. **KVKK:** kullanıcının kendi yazdığı proje notu, amaç yapay zekâ yanıtlarını projeye uydurmak, hukuki sebep kullanıcının dosyayı kendisinin oluşturması (açık eylem); sağlayıcı yerel Ollama (loopback) olduğundan yurt dışı aktarım yok; saklama: dosya kullanıcıda, uygulama kopyası tutmaz. Test: `project-instructions.test.cjs`.

### Ajan planı onayı ve test üretme (25.12.2026)
Ajan kipinde **`/plan <görev>`**: ajana yalnız numaralı plan yazdırılır (dosya değiştirme/komut yok; okuma serbest). Yanıtın altında `PlanApproval` adımları onay kutularıyla gösterir; **"Seçilenleri uygula"** ajanı yalnız seçili adımlarla çalıştırır, seçilmeyenler açıkça "atla" diye bildirilir; adım fazlasını gerektirirse durup sorması istenir. **`/tests [not]`**: seçili kod (yoksa etkin dosya) için ajan projenin test düzenini bulur, taslak yazar, çalıştırır, kırmızıysa önce testi düzeltir (yalnız gerçek hata bulursa kaynağa dokunur ve bunu söyler). Tamamen istem düzeyi: yeni IPC/yetki yok, uygulama adımları mevcut özerklik/onay kurallarına tabi. Gizli dosyada seçim modele gitmez (buildContext ile aynı kural), seçim 6000 karakterle sınırlı. Test: `agent-plan.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-ayar-onizleme-uc]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## İstem sürümleme (G78, 25.12.2026)
Kayıtlı istem şablonu **güncellenince eski metin** sürüm geçmişine yazılır (`promptHistory.ts`, anahtar `nova.ai.prompts.history.v1`, yalnız bu cihaz): şablon başına en çok 10 sürüm (en yeni başta), toplam 50 şablon (en eski etkinlik düşer), aynı/boş metin eklenmez, metin ≤8000 karakter, bozuk/prototip kayıtlar yüklenirken elenir. Şablon düzenlenirken "Önceki sürümler (n)" katlısı çıkar; bir sürüme tıklamak metni **düzenleme kutusuna geri koyar, kendiliğinden kaydetmez** (kaydedince şu anki metin de sürüm olur). Şablon silinince geçmişi de silinir. Geçmiş yalnızca başarılı doğrulama (ad/metin/yinelenen ad) sonrası yazılır. KVKK: veri = kullanıcının kendi istem metni; yerelde kalır, ağ yok. Açık: **özel yönerge (persona) ve klasör komutları (`.nova/commands/*.md`) için sürüm geçmişi yok** (klasör komutları Git ile sürümlenir); dışa aktarma dosyasına geçmiş girmez. Test: `prompt-history.test.cjs`.
