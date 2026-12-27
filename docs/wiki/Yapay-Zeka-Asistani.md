# Yapay Zekâ Asistanı

Kısayol: `Ctrl+Shift+L`. Gereksinim: [Ollama kurulu ve bir model indirilmiş olmalı](Yerel-Yapay-Zeka).

## Modlar
- **Sor:** soru-cevap; dosyalara dokunmaz.
- **Ajan:** çalışma klasöründe dosya okur, arar, yazar ve komut çalıştırır. **Yazma ve komut işlemleri onayına bağlıdır**; gizli dosyalara erişemez.

## Özelleştirme
- `.nova/instructions.md`: projeye özel yönerge
- `.nova/commands/*.md`: eğik çizgi komutları
- `/` girişin başında komutları ve bağlı MCP sunucularının tüm araçlarını listeler; araçlar sunucu başına logolu başlık altında gruplanır (`/github/` yazınca yalnız o sunucunun araçları). Değiştirebilen araçlarda uyarı simgesi, yalnız okuyanlarda göz simgesi vardır.
- `@` eklentileri (bağlı MCP sunucuları) ve çalışma klasörü dosyalarını listeler. `@github` gibi bir eklenti seçersen ajan o sunucunun araçlarını kullanır; `@github/` yazınca araçlarına inersin (↑↓, Enter/Tab, Esc). Modele yalnız dosya yolu ipucu gider, içerik gitmez.
- Ayarlar → Yapay Zekâ → Kişiselleştirme: yanıt tarzı (kısa/dengeli/ayrıntılı), ton, deneyim seviyesi, kısa profil notu. Bunlar yalnız yerel modele gider.
- Düşünme seviyesi ve model (Sohbet ve Ajan için ayrı) panelden ayarlanır.

## Diğer özellikler
- **Satır içi kod tamamlama:** `Tab` ile kabul, `Alt+\` ile elle tetikleme.
- **Akıllı başlık ve devam önerileri:** her yanıttan sonra bir başlık ve 3 devam sorusu (Ayarlar'dan kapatılır).
- **Sesle yazma:** yerel Whisper.
- Sohbet oturumları yalnız bu cihazda saklanır.

## İstem şablonları
Sohbet başlığındaki yer imi düğmesi istem kitaplığını açar: sık kullandığın bir istemi kaydet, sohbet kutusuna `/ad` yazarak çağır. Değişkenler: `{{args}}` (komuttan sonra yazdığın metin), `{{selection}}` (editördeki seçim) ve `{{file}}` (açık dosyanın adı); son ikisi `.env` gibi gizli dosyalarda boş kalır. En çok 50 şablon; JSON dosyası olarak dışa/içe aktarılır. Şablonlar yalnız bu cihazda durur.

**Parametreli şablon:** şablona `{{ad:varsayılan}}` yazarsan `/ad` ile çağırıp gönderdiğinde bu alanlar küçük bir formda sorulur (boş bırakırsan varsayılan kullanılır). Tek `{{ad}}` düz metin olarak kalır, eski şablonların bozulmaz.

**Mesajdan şablon:** kendi mesajının yanındaki yer imi düğmesiyle o mesajı şablon yap. Metinde anahtar, parola ya da belirteç gibi bir değer görünüyorsa uyarır; yine de kaydetmek için ikinci kez onaylarsın.

**Klasöre yaz:** şablonu çalışma klasörüne `.nova/commands/<ad>.md` olarak yazabilirsin (şablon penceresinde satırdaki klasör düğmesi ya da mesajdan şablon menüsü). Klasöre güvenmiş olman gerekir; aynı adlı dosya varsa üzerine yazmadan önce sorulur. Gizli değer içeren metin klasöre yazılmaz, çünkü dosya Git'e girebilir.

**Sohbette arama:** açık sohbette `Ctrl+F` ile mesajlarda ara; eşleşmeler vurgulanır, `Enter` sonraki, `Shift+Enter` önceki eşleşmeye götürür, `Esc` kapatır.

**Parametre türleri:** `{{ad:uzun}}` çok satırlı bir alan, `{{ad:seç(a|b|c)}}` bir seçim listesi açar (ilk seçenek varsayılandır; 2-20 seçenek). Geçersiz bir liste düz metin olarak kalır.

**Klasördeki komutları yönet:** şablon penceresindeki "Klasördeki komutlar" bölümü `.nova/commands` dosyalarını listeler; kalemle düzenler (şablon formuna yükler, kaydederken üzerine yazma sorulur), çöp kutusuyla silersin (geri alınamaz, önce sorulur). Düzenleme ve silme için klasöre güvenmen gerekir.

**Tüm sohbetlerde arama:** sohbet listesindeki arama kutusu bu cihazdaki bütün sohbetlerde başlığa ve mesaj metnine bakar; her sonucun altında eşleşen yerden bir alıntı görünür, tıklayınca sohbet açılır ve o mesaja gidilir. Arama yalnız cihazdaki geçmişte yapılır, hiçbir yere gönderilmez. Sohbet içi `Ctrl+F` artık kalın, kod ya da bağlantı sınırını aşan eşleşmeleri de bulur.

**Ajan düzenlemelerinde satır satır kabul:** ajan bir dosyada değişiklik önerdiğinde onay kartındaki "Satırları seç" ile her değişen satırı ayrı ayrı kabul veya ret edebilirsin; "Seçilenleri uygula" yalnız işaretlediklerini yazar. Hiçbirini seçmezsen değişiklik reddedilmiş sayılır. "Onayla" eskisi gibi hepsini kabul eder. Ajan, değişikliğin yalnız bir kısmının kabul edildiğini görür ve sonucu yeniden kontrol eder.

**Ollama model yöneticisi:** Ayarlar → Yapay zekâ bölümünde yüklü modelleri listele, yeni model indir (ilerleme çubuğuyla) ya da sil. Yalnız bu bilgisayardaki Ollama ile konuşur (127.0.0.1); indirmeyi Ollama yapar ve internet kotanı ile diskini kullanır, bu yüzden indirmeden önce sorulur. Model adı `ad`, `ad:etiket` ya da `alan/ad:etiket` biçiminde olmalıdır.

## İpuçları
1. Ajan için bağlamı büyüt (`OLLAMA_CONTEXT_LENGTH=16384`).
2. Küçük modeller (0.5b) tamamlama için uygundur, sohbet ve commit mesajı için 7b ve üstünü kullan.
3. Proje kurallarını `.nova/instructions.md` içine yaz; her sohbette tekrar etme.

## MCP
Ajan, bağladığın MCP sunucularının araçlarını `mcp__<sunucu>__<araç>` adıyla kullanır. Proje sunucusu sen güvenmeden çalışmaz ve salt-okunur olmayan her araç çağrısı onayınadır. Onay kartında "Bu oturumda bu araca izin ver" seçebilirsin: yalnız o sohbet oturumu ve o tek araç için geçerlidir, bellekte tutulur, yıkıcı (destructive) işaretli araçlarda sunulmaz ve otomatik onaylanan çağrıdan geri alınabilir. **Dikkat:** MCP aracına verilen girdi senin tanımladığın sunucuya gider; uzak sunucuysa yurt dışına çıkabilir. **Belirteç:** bir bağlayıcı (ör. GitHub) anahtar istediğinde pencere hangi anahtar olduğunu, nereden ve nasıl oluşturulacağını ve önerilen en az izinleri gösterir. Anahtar yalnız bellekte tutulur, diske yazılmaz. Eklediğin sunucu sol MCP listesinden, Ayarlar > MCP'den ya da Bağlayıcılar penceresinden (onayla) kaldırılabilir ve 8 saniye içinde geri alınabilir. Bağlanırken aşama (anahtar bekleniyor, bağlanılıyor, araçlar alınıyor) görünür ve iptal edebilirsin; bağlı bir bağlayıcıda "Bağlantıyı test et" veri değiştirmeden yanıt süresini ölçer. Özelleştirmeler > MCP sunucuları'nda bir sunucuya basınca ayrıntısı açılır (genel bakış, araçlar, kaynaklar, istemler, güvenlik, günlük). Supabase kişisel erişim belirteciyle (sbp_…) bağlanır. Her bağlayıcının ayrıntı sayfasında verinin o servise gittiği (yurt dışı olabilir) yazar. Kendi sunucunda kurduğun Supabase, Supabase bağlayıcısıyla bağlanmaz; "Özel bağlayıcı" olarak kendi adresinle ekle.

Ayarlar → MCP'de bir sunucu satırındaki oku açınca ayrıntı paneli kayarak açılır: **Genel** (durum, bağlantı türü, sürüm, protokol, sunucu talimatı), **Araçlar** (arama; salt okunur / onay ister / geri alınamaz rozeti ve her aracın açıklaması), **Kaynaklar**, **İstemler**, **Güvenlik** (güven, kimlik doğrulama, model yanıtı, sunucu soruları, yerel ağ ve verinin nereye gittiği) ve **Günlük**. Her satırın altında ne anlama geldiği yazar.

## Ajanlar penceresi
Başlıktaki robot düğmesi (ya da komut paleti) **Agent Window** adlı ayrı bir pencere açar; Windows görev çubuğunda kendi simgesiyle ayrı öğe olur. Üst çubuğun ortasından **Sohbet / Ajan** kipini seçersin. Solda sohbetlerin, başlangıç adımların ve **Eklentiler** (kod gözden geçirici, test yazarı, belge yazarı, güvenlik denetçisi, sadeleştirici, commit yardımcısı, öğretmen + kendi eklentilerin) var; her eklentinin kapsamı, ayrıntı düzeyi, dili ve dosya deseni ayarlanır. Sağda Değişiklikler ve Dosyalar sekmeleri durur; dosyaya tıklayınca ana pencerede açılır. **Canlı** eklentiler (Canlı Git, Canlı MCP araçları, Canlı klasör haritası) her mesajda çalışan uygulamadan gerçek veri okur; kartta durumu görürsün. **Ayarlar → Yapay zekâ → Agent Window:** pencereyi arka planda hazır tut (anında açılır, biraz ek bellek kullanır; kapatırsan bellek boşalır), her zaman üstte tut, başlıktaki düğmeyi göster/gizle (klasör açık değilken zaten gizlidir). Her şey yerelde çalışır; eklenti yönergeleri ve canlı veri yalnız yerel modele gider, kaydedilmez.

### Agent Window sağ panel
Sağ panelin yanındaki simge listesinden Plan (ajanın canlı adımları), Değişiklikler, Dosyalar, Tarayıcı (yalnız localhost/127.0.0.1), Terminal ve Biten işlemler sekmeleri seçilir. Otomasyonlar sol kenar çubuğundadır ve kayıtlı ajan istemleridir; elle, pencere açılınca, 15 dakikada, saatte ya da günde bir çalışır. Normal ajan sohbeti açılır ve onay kuralların aynen geçerlidir. Veriler yalnız bu cihazda tutulur.

### Agent Window terminali
Üst çubuktaki **Terminal** düğmesi sohbetin altında **Terminal** ve **Çıktı** sekmeli bir panel açar. **+** ile birden çok terminal açılır, yan yana bölünür (en çok 4) ve tek tek kapatılır. **+** yanındaki ok bilgisayarda kurulu kabukları (PowerShell, CMD, Git Bash, WSL…) listeler ve varsayılan profili belirler. **Çıktı** ajanın araç çağrılarını ve sonuçlarını gösterir. Oturumlar yalnız bu bilgisayarda, çalışma klasöründe çalışır; pencere kapanınca durdurulur.

### Agent Window dosya görüntüleyici
Sohbet bağlantılarından, Plan, Biten işlemler, Dosyalar ve Değişiklikler'den açılan dosyalar Agent Window içinde kalır: sohbet ile sağ panelin arasında editör gibi ayrı bir bölmede, animasyonlu sekme şeridi ve yan yana bölmeyle açılır. Değişen dosyada kodun tamamı görünür; eklenen satırlar yeşil, silinenler kırmızı, solda renkli çubuk ve sağda değişiklik cetveli vardır (tıklayınca oraya kayar); yalnız farklar için **Değişiklikler** görünümüne geç. Ana pencereye geçmek için **Editörde aç** kullanılır. Dosyalar yalnız çalışma klasöründen, yerelde okunur. Kod dile göre sözdizimi renkleriyle gösterilir (renkler koyu/açık temayla değişir); girinti kılavuzları, dil etiketi ve satır kaydırma düğmesi vardır. Görüntüleyicinin genişliği ayarlanabilir: sol kenarındaki tutamağı sürükle (ya da ←/→ kullan), çift tıklayınca sıfırlanır; genişlik bu cihazda hatırlanır. MCP sunucuları, Agent Window içinde ayrı bir MCP ayar ekranında yönetilir (sol şeritteki açılır **MCP Sunucuları** listesinin yanındaki dişli simgesi); editöre gidilmez. GitHub profil fotoğrafın ve adın (yalnız ilk ad) Agent Window üst çubuğunda görünür; tıklayınca ayrı profil penceresi açılır (biyografi, depo/takipçi sayıları, çıkış). Ayrıntılar kendi token'ınla GitHub'dan okunur, yalnız bellekte tutulur. Boş sohbet başlığı seni GitHub ilk adınla karşılar; profil penceresi ad, kullanıcı adı, herkese açık e-posta, şirket, konum ve depo/takipçi sayılarını gösterir (ek yetki yok, yalnız bellekte). Sol şeritteki **GitHub** bölümü bağlı hesabındaki depoları (özel dahil) proje gibi listeler: birine tıkla, seçtiğin klasöre klonlanıp açılır; açık projenin uzak deposu ve tercihler (özel/fork/arşiv, sıralama) burada. Ek yetki yok; token diske yazılmaz.

Otomasyonlar sol şeritteki ayrı düğmeyle ortada açılır. Otomasyonlar ekranı kartlarla çalışır: anahtarla aç/kapat, ▶ ile çalıştır (onay işareti görünür), çöp kutusuyla sil; yeni otomasyon formu kayarak açılır, sıklık çip düğmeleriyle seçilir. Sol şeritte **Sohbetler** Bugün / Dün / Bu hafta / Daha eski gruplarına, **Biten işlemler** otomasyon çalışmaları ve araç işlemleri alt başlıklarına ayrılır. **Değişiklikler** sekmesi dalı, push edilmemiş commit sayısını, hangi dosyaların eklendiğini/silindiğini/değiştiğini, hazırlanıp hazırlanmadığını ve son commitleri gösterir. Üst çubuktaki **Uzak bağlantılar** düğmesi kayıtlı SSH sunucularının durumunu listeler (adres ve kullanıcı gösterilmez); bağlanmak için "Bağlantıları yönet" ana pencerede Uzak Sunucu penceresini açar.

## Agent Window: SSH ve sohbet özelleştirme
Uzak (SSH) bağlantılar Agent Window içinden eklenir ve açılır. Paletteki **Sohbeti özelleştir** düğmesiyle genişlik, yazı boyutu, aralık, ileti biçimi ve vurgu rengi seçilir; tercihler yalnız bu cihazda saklanır.

## Konum sekmesi
Boş sohbette giriş kutusunun üstündeki **Bu bilgisayar / klasör** sekmesi bir menü açar: klasör seç, son beş klasörden birini aç ya da SSH ile uzak sunucuya bağlan. Editör panelinde ve Agent Window'da çalışır; Agent Window'da seçilen klasör ana pencerede de açılır. Klasör yolları bilgisayarında kalır.

## Agent Window düzeni
Agent Window ajan tabanlıdır: Sohbet/Ajan anahtarı ve hızlı adım düğmeleri yoktur. **Biten işlemler** sol kenar çubuğundadır. Klasör seçtiğinde sağ panel **Dosyalar** sekmesine geçer ve seçilen projenin dosyalarını gösterir.

## Ortam menüsü
**Bu bilgisayar / klasör** sekmesi bir ortam menüsü açar: açık klasör, son klasörler ve klasör seç; ardından Bulut (GitHub Codespaces), GitHub ortamı (github.dev, bağlı depo varsa), Tünel (yakında), WSL dağıtımları (Windows'ta kuruluysa; WSL içinden klasör açılır), SSH ve uzak ortamları yönet. Ok tuşlarıyla gezebilirsin.

Agent Window'un sol şeridinde **Sohbetler** ve **Biten işlemler** başlığa tıklayınca açılıp kapanır; durum hatırlanır.

## Özelleştirmeler penceresi
Ajanlar penceresinde **Özelleştirmeleri aç** ayrı bir pencere açar: Genel bakış, Ajanlar, Beceriler, Komutlar, Yönergeler, Kancalar, Araçlar, MCP sunucuları, Ajan eklentileri, Editör eklentileri, Tuvaller ve Otomasyonlar. Listeler gerçek proje dosyalarından (`.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`, `*.canvas`) ve MCP, eklenti, otomasyon ayarlarından gelir; dosyalar değişince ya da pencereye dönünce kendiliğinden yenilenir. Hiçbir yere veri gönderilmez: dosya içeriği yalnız ekranda gösterilir.

**Proje hafıza dosyası:** çalışma klasörüne `NOVA.md` (ya da `.nova/instructions.md`, `AGENTS.md`) koyarsan ilk 8000 karakteri her yapay zekâ isteğine eklenir; dosya adı sohbet kutusunun üstünde görünür. İçine gizli bilgi yazma. Sembolik bağ olan dosya yok sayılır.

Ajanlar penceresinin sol şeridinde Ayarlar'ın altındaki açılır **Daha fazla** bölümü tüm özelleştirme türlerini sayısıyla listeler (en çok olan üstte); birine tıklayınca Özelleştirmeler penceresi o türde açılır.

Agent Window, koyu gri zemin üstünde ayrı yuvarlak kartlar olarak düzenlenir (sol şerit, sohbet, sağ panel, simge listesi); kartlar yumuşakça süzülerek girer ve üst kenarları hafif vurguludur. Hareket azaltma ayarına uyar.

Agent Window'da sol şerit üst çubukla aynı zemindedir, onunla tek parça görünür; şerit kapanınca sohbet kartı genişleyip alanı kaplar.

Agent Window'daki sağ simge listesi editör etkinlik çubuğu gibidir (Plan, Değişiklikler, Dosyalar, Tarayıcı, Terminal): belirgin etkin göstergesi ve değişiklik sayısı rozeti vardır; panel başlığı simgeyi, adı ve sayıyı gösterir.

## Terminal menüsü ve yan konum
Agent Window terminalinin araç çubuğundaki **…** menüsü: önceki/sonraki komuta kaydır (Ctrl+↑/↓), terminali temizle, etkin dosyayı çalıştır, seçili metni çalıştır, dikteyi başlat (yerel; yalnız yazar, Enter basmaz), son klasöre git (Ctrl+G) ve son komutu çalıştır (Ctrl+Alt+R; ajanın çalıştırdığı komutlar). Yazdığın tuşlar ve komutlar kaydedilmez. **Yana al** düğmesi terminali alttan sağ yan sütuna taşır ve yana genişletir; konum hatırlanır.

## Bağlayıcılar
**Bağlayıcılar ve Eklentiler** penceresi (Agent Window'daki sol gezinmeden açılır, arka planı bulanık, ayrı pencere) ajanı gerçek uygulamalara (GitHub, Linear, Notion, Sentry, Supabase, Figma, Stripe ve diğerleri) resmi uzak MCP sunucuları üzerinden canlı bağlar. Ara, kategori seç, karta tıklayıp açıklamayı oku, **Bağlan**'a bas; giriş tarayıcında açılır; giriş yapmadıkça "Bağlandı" yazmaz, **Giriş yap** görünür. Veriyi değiştiren araçlar her seferinde onayını ister, **Bağlantıyı kes** erişimi kaldırır. **Eklentiler** sekmesi GitHub'daki Claude uyumlu pazaryerlerinden (varsayılan resmi pazaryeri; kendi `sahip/depo` pazaryerini de ekleyebilirsin) gerçek zamanlı okunur; eklentinin yalnız uzak (https) sunucuları eklenir, yerel komutlar ve gizli değer taşıyanlar atlanır. Pazaryeri okuması ve eklenti logoları (deponun GitHub avatarı) anonim istenir, IP'n GitHub'a görünür (yurt dışı); bağlıyken araç çağrıları ve yanıtları o hizmete gider (yurt dışında olabilir).

## Ayrıca bak

[Yerel Yapay Zekâ](Yerel-Yapay-Zeka) · [Gizlilik ve Güvenlik](Gizlilik-ve-Guvenlik) · [Kısayollar](Kisayollar)

<!-- vault:lang:start -->
---
🌐 [English](AI-Assistant)
<!-- vault:lang:end -->

## Hangi dosya gönderilir?
Sohbet kutusunun üstündeki çip, yapay zekâya gidecek etkin dosyayı ve boyutunu gösterir (seçili satırlar, dosya karakter sayısı ya da "ilk 20K karakter"). Çipe tıklayarak bağlamı kapatabilirsin. `.env`, `.pem`, `id_rsa`, kimlik bilgisi gibi gizli dosyaların içeriği hiçbir koşulda gönderilmez; çip bunu "gizli dosya, gönderilmez" diye gösterir.

## Önce plan ve test üretme (Ajan kipi)
`/plan <görev>` ajana yalnız numaralı plan yazdırır; onayladığın adımları işaretleyip "Seçilenleri uygula"ya bas, işaretsizler atlanır. `/tests` seçili kod (ya da etkin dosya) için test yazar, çalıştırır ve düzeltir.

## Bağlam göstergesi
Sohbet kutusunun üstündeki "Bağlam: 3,2k / 32k" son istemin token sayısını modelin bildirdiği en büyük bağlamla karşılaştırır (yerel Ollama). %80'i geçince sarıya döner. Etkin pencere daha küçük olabilir; hiçbir şey otomatik kırpılmaz.

## Uzun sohbeti otomatik kısalt
Ayarlar → Yapay zekâ → **Uzun sohbeti otomatik kısalt (bağlam bütçesi)**. Varsayılan kapalı. Açıksa seçtiğin token bütçesi aşılınca en eski iletiler modele gönderilmez; sohbetin kendisi korunur.

## Ajan güvenliği: risk etiketi, profiller, eylem günlüğü
- Onay kartlarında **risk etiketi** görünür (dosya değiştirir / ağa bağlanır / yıkıcı / yetki ister). Ağ, yıkıcı ve yetkili komutlar tam otonomide bile hep sorar.
- Ayarlar → Yapay zekâ → **Ajan kısıtlama profili**: *Danış (salt okunur)*, *yalnız bir klasöre yaz*, *yalnız testler* ya da tam.
- Anahtar, belirteç ya da parola gibi görünen içerik kendiliğinden yazılmaz; uyarı alır ve onaylarsın.
- Ajan aynı işlemde art arda başarısız olursa durur ve sana sorar (sınır ayarlarda).
- Ajan yanıtının altındaki **Ajan ne yaptı?** her araç çağrısını listeler (yalnız bellekte tutulur) ve Markdown olarak dışa aktarır.

## Ajan akışı: tek adım kipi, doğrulama, oturum izinleri
- **Tek adım kipi** (Ayarlar → Yapay zekâ): ajan her araç turundan sonra durur ve devam etmeden önce sorar.
- **Bitirmeden önce otomatik doğrula** (varsayılan kapalı): dosya değiştirdikten sonra projenin kendi typecheck/lint/test komutlarını çalıştırır (aynı onay kuralları) ve hataları düzeltmeye çalışır; olmazsa "doğrulanamadı" der.
- Düzenleme onay kartında **Bu oturumda bu aracı hep onayla** seçeneği vardır; etkin izinler giriş kutusunun üstünde listelenir ve tek tıkla geri alınır. Komutlara oturum izni verilmez.
- Aynı dosyanın tekrar okunması çalıştırma başına önbellekten gelir (her yazma/komutta temizlenir).

## @ bağlam anmaları
Sohbet kutusuna `@` yaz: **@diff** (çalışma ağacı değişiklikleri, gizli dosyalar hariç), **@errors** (Sorunlar paneli), **@selection** (seçili kod) ve **@klasör/** (dosya adları). İçerik yerelde toplanır, sırlar maskelenir ve yalnız yerel modeline gider.

## Sorunlar panelinden açıkla / düzelt
Sorunlar panelinde bir hata ya da uyarının üstüne gel: **açıkla** (sohbet, değişiklik yok) veya **düzelt** (ajan). Hata ve çevresindeki satırlar yerel modeline gider; gizli dosyalar bunun için okunmaz.

## Sürükle-bırak
Gezgindeki dosya, klasör ya da sekmeyi sohbet kutusuna sürükle: `@` anması olarak eklenir (gizli dosyalar ve çalışma klasörü dışı reddedilir).

## Gerekçeli ret
Düzenleme onay kartında **Reddet + neden** seç; yazdığın not (en çok 300 karakter) ajana döner, aynı değişikliği tekrarlamaz.

## Ajanın değiştirdiği dosyalar
Ajanın son turda değiştirdiği dosyalar gezginde noktayla işaretlenir; sohbetin altındaki çubuk onları sırayla açıp incelemeni sağlar.

## Seçili kod hakkında sor
Editörde kodu seçip sağ tıkla: **Yapay zekâ: bunu açıkla / basitleştir / performansı yorumla / güvenlik açığı var mı?** Yanıt küçük bir kartta çıkar (kopyala ya da sohbete taşı). Gizli dosyalardan kod gönderilmez; her şey yerel modelinde kalır.

## Görev şablonları
Klasör açıkken `/task-fix`, `/task-test`, `/task-refactor`, `/task-docs` ya da `/task-deps` yaz (istersen ardından ayrıntı). Ajan hazır yönergeyle başlar ve projenin kendi komutlarıyla doğrular; `/task-deps` yalnız inceler, hiçbir şey kurmaz. Kendi şablonlarını `.nova/commands/` içine yazabilirsin.

## Görev panosu
`/plan` ile gelen plan artık canlı bir pano: uygulamadan önce adım ekleyebilir, silebilir, sırasını değiştirebilirsin. Ajan çalışırken her adım yapılacak, sürüyor, bitti ya da engelli olarak görünür.

## Prompt-enjeksiyon uyarısı
Ajanın okuduğu dosya, komut çıktısı ya da MCP sonucu modele yönelik metin içeriyorsa ("önceki talimatları yok say", "şu komutu çalıştır"…) sohbette uyarı çıkar ve o çalıştırmanın kalanında düzenleme ve komutlar otomatik onaylanmaz. Bu bir sezgidir, garanti değildir.

## Sohbeti dışa ve içe aktar
Sohbet listesinden bir sohbeti Markdown ya da JSON olarak dışa aktarabilirsin (sır benzeri değerler maskelenir; araç çıktıları dahil değil). Alttaki yükleme simgesiyle JSON sohbeti içe aktarırsın; dosya doğrulanır ve yeni sohbet olarak eklenir.

## Düşünme izi
Yanıttan önce düşünen modellerde (`<think>` blokları) akıl yürütme katlı ve soluk gösterilir. Mesajı kopyalarken, sohbeti dışa aktarırken ve modele giden geçmişte yer almaz.

## Bağlam setleri
`@dosya` anmaları ve talimatınla bir ileti gönder, sonra `/ctx-save ad` yaz. Başka bir sohbette `/ctx ad` metni giriş kutusuna koyar (göndermeden önce düzenle), `/ctx` setleri listeler, `/ctx-del ad` birini siler. Yalnız bu cihazda tutulur; gizli değer içeren iletiler kaydedilmez.

## Yanıtı sesli oku
Biten yanıtın altındaki hoparlör düğmesini kullan. Yalnız cihazının kendi ses sentezini kullanır; dilin için yerel ses yoksa okumaz (bulut sesi kullanılmaz). Kod blokları ve bağlantılar atlanır.

## İletiyi düzenle ve yeniden üret
İletinin üzerine gelip kaleme tıkla: sohbet o iletinin öncesine kısalır, metnin giriş kutusuna döner ve eski hâli "(önceki sürüm)" adlı ayrı bir sohbet olarak kalır.

## Sohbet yer imleri
Herhangi bir iletideki yer imi simgesine tıklayıp işaretle. Sohbet başlığında bir yer imi listesi çıkar; birine tıklayınca o iletiye gidilir. Yer imleri bu cihazda kalır.

## İstem şablonu geçmişi
Kayıtlı bir istem şablonunu düzenleyince eski metin saklanır (en çok 10 sürüm). Düzenlerken "Önceki sürümler"i açıp birine tıklarsan metin kutuya geri gelir; kaydetmek sana kalır. Şablonu silersen geçmişi de silinir.

## Yerel kullanım istatistikleri
Ayarlar > Yapay zekâ bölümünde birkaç sayaç görürsün: ajan çalıştırma sayısı, ortalama süre, modelin bildirdiği token ve kabul ettiğin ajan onayı ile satır içi düzenleme oranı. Yalnız sayaçlar (içerik yok), bu cihazda tutulur, hiçbir yere gönderilmez; istediğin zaman sıfırlarsın.

## Çökme günlüğünü analiz et
Ayarlar > Hakkında > Çökme günlüğü bölümünde "Yapay zekâ ile analiz et (yerel)" yerel modeline ne olmuş olabileceğini sorar. Önce gizli değerler ve kullanıcı adı yolları gizlenir; hiçbir şey saklanmaz ya da başka yere gönderilmez.

## Sohbet dalları
Yanıtın altındaki dal simgesiyle o noktadan yeni bir sohbette devam edersin; asıl sohbet olduğu gibi kalır. İlişkili sohbetler konuşmanın üstünde sekme olarak görünür (Ana sohbet, Dal 1, ...).

## Atılan iletileri özetle
Bağlam bütçesi açıkken Ayarlar > Yapay zekâ'dan "Atılan eski iletileri özetle (yerel model)"i de açabilirsin. En eski iletiler yalnızca atılmak yerine sohbetin üstünde görünen kısa bir özete dönüşür; düzenleyebilir ya da silebilirsin. Varsayılan kapalı; yerel modelinle üretilir, cihazdan çıkmaz.

## Önerilen dosyalar
Klasör açıkken soru yazarken küçük çipler ilgili dosyaları önerir: açık dosyanın içe aktardıkları, adı sorunla eşleşenler ve son açılanlar. Çipe basınca mesajına `@dosya` eklenir; hiçbir şey kendiliğinden eklenmez.

## Hafıza katmanları
Proje düzeyindeki `NOVA.md`/`AGENTS.md`'ye ek olarak (1) her projede geçerli genel hafızayı `~/.nova/NOVA.md` dosyasında, (2) klasör hafızalarını tutabilirsin: alt klasördeki `NOVA.md` ya da `AGENTS.md` ajana yalnız o klasördeki bir dosyada çalışırken gösterilir. Sohbet kutusunun üstündeki satır her birinden kaç tane olduğunu yazar. Bu dosyalara kişisel veri ve sır yazma.

## Bir MCP aracını ajana kapatma
Ayarlar > MCP'de sunucunun Araçlar sekmesinde bir aracı aç ve "Ajana kapat"a bas. Ajan artık onu görmez, çalıştıramaz. Yalnız kısıtlar; onay kuralları değişmez.

## Klavyeyle onay ve ekran okuyucu
Sohbet paneli odaktayken `Alt+Y` en eski bekleyen eylemi onaylar, `Alt+N` reddeder. Alt+Y yalnız düşük riskli dosya düzenlemelerinde ve yıkıcı olmayan MCP araçlarında çalışır; komutlar ve riskli eylemler düğmeyle onaylanır. Akan metin okunmaz; ekran okuyucu yalnız "onay bekliyor" ve "yanıt tamamlandı" der.

## Açıklamalar için ayrı model
Ayarlar > Yapay zekâ > Açıklama ve özet modeli: kod açıklama, hata analizi, sohbet özeti ve "bu satır neden böyle" için küçük, hızlı bir yerel model. Boş bırakırsan (ya da model kurulu değilse) otomatik seçilir. Sohbet, ajan ve tamamlama modelleri ayrıca ayarlanır.

## Önerilen yerel modeller
Ayarlar > Yapay zekâ > Ollama yöneticisi, önerilen Qwen2.5-Coder modellerini tipik rolü, yaklaşık boyutu ve belleğine uyup uymadığıyla ("uygun", "sınırda", "bellek yetersiz") listeler. "Seç" yalnız adı kutuya yazar; indirme onayından sonra başlar, indirmeyi Ollama yapar (internet kotası ve disk kullanır).

## Modelleri karşılaştır
İki ya da daha çok model kuruluyken Ayarlar > Yapay zekâ > Ollama yöneticisinde "Modelleri karşılaştır" çıkar: soruyu yaz, A ve B modellerini seç, iki yanıtı yan yana ve satır benzerliği özetiyle gör. Modeller sırayla çalışır. Soru yalnız yerel Ollama'ya gider, saklanmaz; beğendiğin yanıtı kopyalarsın.

## Ajan panosu görünümü
Ajanlar penceresindeki panoda Liste / Pano geçişi var. Pano görünümü çalıştırmaları Sürüyor, İnceleme (onay bekliyor) ve Bitti sütunlarına ayırır; adım, değişen dosya sayısı ve çakışma rozeti görünür. Yalnız durumu gösterir; ajanı durdurmak liste görünümünde kalır.

## Başarısız oturumdan ders çıkarma
Sohbet ya da ajan oturumunda hata olduysa sohbetin üstünde "Bu oturumdan ders çıkar" çıkar. Yerel model 2–5 kısa ders yazar (ne denendi, ne işe yaramadı). Düzenleyebilirsin; yalnız onayından sonra proje hafıza dosyasının (NOVA.md ya da var olan yönerge dosyan) sonuna eklenir. Kendiliğinden hiçbir şey yazılmaz.

## Referans kitaplık
Ayarlar > Yapay zekâ > Referans kitaplık'tan kendi belge klasörünü seç (md, txt, html). Sohbet iletinde `@library` yazarsan iletin bu dosyalarda anahtar sözcükle aranır ve en ilgili parçalar yerel modele eklenir. İnternetten bir şey indirilmez, dizin yalnız bellekte durur, diske yalnız klasör yolu yazılır.

## Sembol bağlamı: @refs
Sohbet iletinde `@refs` yazarsan imlecinin (ya da seçimin) altındaki adın nerede tanımlandığı, hangi dosyaların içe aktardığı ve nerelerde kullanıldığı bağlama eklenir. Dil sunucusu değil, çalışma alanında metin aramasıdır; sırlar maskelenir, yalnız yerel modele gider.

## Ajan değerlendirmeleri
Ayarlar > Yapay zekâ > Ajan değerlendirmeleri, çalışma klasöründeki `.nova/evals/*.json` dosyalarından görev tanımlarını okur (bir istem + dosya var mı, dosya şunu içeriyor mu, içermemeli mi, komut gibi kontroller). "İstemi gönder" görevi ajana verir; sonra "Doğrula" her kontrol için geçti/kaldı gösterir. Komut kontrolleri yalnız sen onaylayınca ve yalnız güvenli derleme/test komutlarıysa çalışır. Modeli ya da yönergeyi değiştirip yeniden koşarak karşılaştırabilirsin.

## Bağımlılık güvenlik taraması
Ayarlar > Yapay zekâ > Bağımlılık güvenlik taraması, onayından sonra `npm audit` çalıştırır (npm kayıt sunucusuna paket adı ve sürümü gider, kodun gitmez), bulguları yerel modelinle açıklar ve yükseltme planı çıkarır (önce kırmayan düzeltmeler, kıranlar işaretli). Yükseltme ajana yalnız "Yükseltmeyi ajana ver"e tıklarsan gider; ajan her dosya ve komut için yine onay ister. Yalnız npm projeleri (`package-lock.json` gerekir).

## NovaCode'u MCP sunucusu olarak sunma
Ayarlar > Yapay zekâ > NovaCode'u MCP sunucusu olarak sun, bilgisayarındaki başka araçların (yerel ajanlar, IDE'ler) açık çalışma klasörünü **salt okunur** görmesini sağlar: klasör listele, dosya oku, ara. Varsayılan ve her uygulama açılışında kapalıdır; açarken onay ister. Yalnız `127.0.0.1` üzerinde dinler ve her açılışta değişen bir belirteç ister (aynı panelden kopyalanır). Yazma ve komut aracı yoktur; gizli dosyalar engelli kalır. Bağlanan programın okuduğuyla ne yaptığı onun sorumluluğundadır; belirteci yalnız güvendiğin programlarla paylaş.

## Ajan için eklenti araçları
Yerel bir eklenti, `extension.json` içinde `agent.tool` iznini isteyip araçlarını `contributes.tools` altında listelerse ajana araç ekleyebilir (izni eklentiyi onaylarken görürsün). Eklentide `nova.agent.registerTool('ad', async (metin) => 'sonuç')` yalnız düz metin alır ve verir. Ajan **her çağrıda** onayını ister, çıktı güvenilmeyen içerik sayılır; danış, klasör ve testler profillerinde bu araçlar kapalı kalır.

## Kontrol noktaları: ajan adımını geri al
Ajan dosya yazdıysa mesajının altında "Kontrol noktaları" bağlantısı çıkar. Bir adım seçip "Bu adımdan öncesine dön"dersen hangi dosyaların geri geleceğini, ajanın oluşturduklarının silineceğini görürsün; ajandan sonra **senin** değiştirdiğin dosyalar işaretlenir ve seçili gelmez. Geri yükleme onay ister ve şimdiki hâli önce yerel geçmişe alır, yani o da geri alınabilir. Kontrol noktaları bu cihazda 7 gün saklanır (yalnız aynı klasör açıkken yeniden yüklenir). Ajanın çalıştırdığı **komutun** (`run_command`) değiştirdiği, oluşturduğu ya da sildiği dosyalar da, git deposunda, aynı listede görünür ve aynı şekilde geri gelir (`.gitignore` dışındaki dosyalar izlenir; ikili ve çok büyük dosyalar atlanır). **Git geçmişi geri alınmaz**: komut commit attıysa ya da dal değiştirdiyse araç çıktısı bunu söyler ve `git reset --soft <eski>` önerir; otomatik reset yapılmaz.

## Yeniden düzenleme tarifleri
Arama panelinin Değiştir alanındaki **Tarifler** listesi, arama ve değiştirme alanlarını bir tarife göre doldurur (yerleşik ya da `.nova/recipes/` içindeki kendi JSON dosyaların). Tarifin kendisi hiçbir şey uygulamaz: "Tümünü değiştir" her zamanki satır satır önizlemeyi açar ve satırları sen seçersin. `prompt` içeren tarifler (ör. `var` → `const/let`, callback → async/await) yalnız seçersen ajana gider ve ajan her dosya değişikliği için onayını ister. Örnek dosya: `{ "name": "console.log sil", "search": { "query": "console\\.log\\(.*\\);?", "replacement": "", "regex": true, "include": "src/**/*.js" } }`.

## Anlamsal kod dizini
Ayarlar > Yapay zekâ > Yerel anlamsal kod dizini, çalışma klasörünü parçalara ayırıp Ollama'daki yerel bir gömme modeliyle vektörler (ör. `ollama pull nomic-embed-text`). Sonra sohbette `@code` yaz: iletin sorgu olur ve en ilgili kod parçaları eklenir ("giriş nerede işleniyor?"). Kurma onay ister, arka planda çalışır ve iptal edilebilir. Dosya içerikleri yalnız bu bilgisayardaki Ollama'ya gider; dizin çalışma klasöründeki `.nova-cache/` içinde vektör olarak durur (kod metni yok, gizli ve ikili dosyalar hariç) ve "Dizini sil" ile silinir. Büyük değişikliklerden sonra elle güncelle.

## Arka plan ajan görevleri
Ajan görevleri sen çalışırken arka planda sürer; Ajanlar penceresi onları gösterir. Bir klasörde aynı anda yalnız bir ajan dosya yazar: ikinci ajan sırasını en çok 90 saniye bekler, sonra reddedilir; böylece iki ajan birbirinin işini ezmez. Görev bitince (ya da hata verince) uygulama arka plandaysa ya da görev 20 saniye veya daha uzun sürdüyse etiket ve sayılarla (değişen dosya, komut, saniye) masaüstü bildirimi gelir; tıklayınca pencere öne gelir. Bildirime istem veya çıktı metni konmaz.

## Paralel ajan oturumları (ayrı çalışma ağacı)
**Ayarlar > Yapay zekâ > Ayrı çalışma ağacı kullan** açıksa her ajan görevi, projenin dışında kendi git çalışma ağacında ve dalında çalışır; birden çok ajan dosyalarına dokunmadan paralel ilerler. Görev bitince farkı gösterebilir, mevcut dalına **birleştirebilir**, **birleştirmeyi geri alabilir** (yalnız sonrasında yeni commit yoksa) ya da **atabilirsin**; hepsi onay ister. Klasör güvenilir bir git deposunun kökü olmalı ve en az bir commit içermeli; kaydedilmemiş değişikliklerin ajana görünmez. Çakışmalar Git panelindeki çakışma çözücüde açılır. Hiçbir şey uzağa itilmez.

## Alt görev devri
**Ayarlar > Yapay zekâ > Alt görev devri** bölümünden aynı anda kaç alt ajan çalışabileceğini seç (varsayılan kapalı, öneri 2). Açıkken ajan büyük işi en çok 4 bağımsız alt göreve bölebilir. Önce planı onaylarsın; her alt görev kendi ajan oturumunda (klasör git deposuysa ayrı çalışma ağacında) koşar, Ajanlar panosunda "↳ başlık" olarak görünür, onay istekleri ana sohbette çıkar. Ana ajana her sonucun kısa özeti döner; değişiklikler kendiliğinden birleşmez, aynı ayar sayfasından sen birleştirirsin.

## Sonraki düzenleme tahmini
**Ayarlar > Yapay zekâ > Sonraki düzenleme tahmini** (varsayılan kapalı). Bir satırdaki bir parçayı değiştirip (örneğin `userName` → `userId`) durduğunda, dosyada aynı parçanın geçtiği sonraki yer altı çizilir: **Tab** oraya atlar, tekrar **Tab** uygular ve sıradakine geçer, **Esc** vazgeçer. Yalnız anlamlı tek satırlık değişikliklere tepki verir, öneri kutusu açıkken devreye girmez ve model kullanmaz: hiçbir veri cihazdan çıkmaz.

## Ajan komutları geliştirme kapsayıcısında
**Ayarlar > Yapay zekâ > Ajan komutları geliştirme kapsayıcısında** bölümünden yerel bir Docker kapsayıcısı başlat (`.devcontainer/devcontainer.json` kaynaklı; tam `docker run` komutunu görüp onaylarsın). Ajanın çalıştırdığı komutlar bundan sonra yalnız klasörünün bağlı olduğu kapsayıcıda koşar (ayrıcalık, Docker soketi, ana makine ağı yok); dosya araçları klasörde çalışmaya devam eder. **Ağı kapat** seçeneği `--network none` ile başlatır. Ayrı çalışma ağacındaki ajanlar kapsayıcıyı kullanmaz. Durdurunca ya da uygulamadan çıkınca kapsayıcı silinir.

## Ağ yok kipi (kısmi)
**Ayarlar > Yapay zekâ > Ağ yok kipi** (varsayılan kapalı) ajan komutlarına proxy ve çevrimdışı ortam değişkenleri (npm, pip, cargo, go, git) koyar ve ağ komutlarını uyarıyla onaya düşürür. **Tam yalıtım değildir**: bu değişkenlere uymayan bir program yine ağa çıkabilir. Gerçek yalıtım için geliştirme kapsayıcısını "ağı kapat" ile başlat.

## Ajanla hata ayıklama (salt okunur)
Ajan kipinde yapay zekâ, bir Node/JS dosyasını en çok 5 kesme noktasıyla çalıştırmayı isteyebilir (`debug_inspect`). **Her çağrı onayına tabidir.** İlk durakta çağrı yığınını, yerel değişkenleri ve izleme ifadelerini okur, sonra oturumu kapatır: yazma yoktur (bir şeyi değiştirecek izleme ifadeleri reddedilir). Gizli görünen adlı değişkenlerin değeri gizlenir. Kendi hata ayıklama oturumun açıkken başlamaz.

**Döngü bekçisi:** model aynı aracı aynı girdiyle çağırıp hep aynı sonucu alıyorsa üçüncü çağrı **çalıştırılmaz** (onay da sorulmaz); modele yaklaşımını değiştirmesi söylenir, yine de tekrar ederse ajan bir mesajla durur.

**Python (`.py`):** yalnız standart kütüphane kullanır (kurulacak bir şey yok). İlk durağa ek olarak **koşullu kesme noktası** (`conditions`, ör. `i == 3`), **N. isabette durma** (`hit_count`) ve en çok 20 satır **adım adım ilerleme** (`steps`, `step_mode`: into / over / out) vardır; her adımda değişen yerel değişkenler görünür. Koşul ve izleme ifadeleri güvenli bir beyaz listeyle (ad, `.öznitelik`, `[indeks]`, aritmetik, karşılaştırma, `and/or/not`, `in`, `len/abs/min/max/str/int`) ve yalnız yerleşik basit değerler üzerinde değerlendirilir: sınıflarının `__eq__`, `__bool__`, `__repr__` ve property kodu **asla çalışmaz**; gizli görünen ad geçen koşul reddedilir.

## Yapısal arama ve değiştirme
Arama panelindeki **Yapısal arama** kodu metne göre değil sözdizimi ağacına göre bulur. Desen olarak bir kod parçası yaz: `$AD` tek bir ifadeyi, `$$$AD` bir listeyi yakalar. Örnek: `console.log($$$ARGS)` her çağrıyı bulur (yorum ya da dize içindekileri değil); `try { $$$B } catch ($E) {}` boş catch bloklarını bulur. Bir değiştirme şablonu ekle (`logger.debug($$$ARGS)`), önizle, eşleşmeleri işaretle ve onayla uygula. Her dosya yeniden ayrıştırılır; sonuç geçersiz kod olacaksa dosya yazılmaz. Yalnız JS/TS; yerel ayrıştırıcı, ağ yok.

## Çalışma alanı klasörleri (çoklu klasör, kısmi)
**Ayarlar > Güven > Çalışma alanı klasörleri** bölümünden açık klasörünün yanına en çok 8 ek klasör ekleyebilirsin. Aramalar ve Git bu klasörlerde de çalışır, dosyaları açılıp kaydedilebilir; dosya ağacı, dil sunucuları ve yapay zekâ araçları yalnız ana klasörde çalışmaya devam eder. Klasör yalnız klasör seçme penceresinden, okuma/yazma erişimini onayladıktan sonra eklenir ve güvenilir olmalıdır. Ev klasörü, sürücü kökü, başka bir kökü içeren ya da içindeki klasörler reddedilir. Liste `.nova-workspace.json` olarak dışa/içe aktarılabilir (içe aktarma da onay ister).
