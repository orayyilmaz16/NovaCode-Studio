# NovaCode Studio

Yerel yapay zekâ destekli, VS Code çizgisinde modern bir kod editörü. **Masaüstü uygulaması (Electron)** olarak tam çalışır; web sürümü geliştirme ve deneme içindir. Arayüz 8 dilde (tr, en, de, ru, ar, es, fr, az), koyu/açık/sistem temalıdır ve ayarlar gerçek zamanlı uygulanır.

**Yapay zekâ bu bilgisayardan çıkmaz:** tek sağlayıcı yerel [Ollama](https://ollama.com)'dır. Bulut sağlayıcı, API anahtarı ve hesap yoktur.

---

## İndir

Güncel kurulum dosyaları: **[Releases / En son sürüm](https://github.com/orayyilmaz16/NovaCode-Studio/releases/latest)**. Sürüm notları Türkçe ve İngilizce yazılır.

<!-- latest:start -->
Şu anki sürüm: **v1.44.58** · [sürüm notları](release-notes/v1.44.58.md)
<!-- latest:end -->

| İşletim sistemi | Dosya |
|---|---|
| Windows 10/11 (x64) | `NovaCode-Studio-Setup-<sürüm>.exe` |
| macOS (Intel ve Apple Silicon) | `NovaCode-Studio-<sürüm>-mac-x64.dmg` / `-mac-arm64.dmg` (`.zip` yalnız imzalı sürümlerde) |
| Linux (x64) | `NovaCode-Studio-<sürüm>-linux-x64.AppImage` veya `.deb` |

> **İmza durumu:** Windows, macOS ve Linux paketlerinin hiçbiri imzalı değildir. Windows'ta SmartScreen uyarısı çıkabilir, macOS desteği **deneyseldir** (imzasız ve notarize edilmemiş; kurucu kararı 31.12.2026): ilk açılışta "yine de aç" onayı ister. İmzasız macOS'ta otomatik güncelleme çalışmaz; yeni sürümü elle indir. Güncelleme dosyaları SHA-512 ile doğrulanır.
>
> **Kaynak doğrulaması:** kod imzası olmasa da Release dosyalarının bu depodan, bu iş akışıyla üretildiğini doğrulayabilirsin: `gh attestation verify <dosya> -R orayyilmaz16/NovaCode-Studio` (SLSA provenans, Sigstore; ayrıca Release ekinde `sbom.cdx.json`).

---

## Özellikler

### MCP (Model Context Protocol) (en yeni)
- **İstemci:** yerel (stdio) veya uzak (Streamable HTTP / eski SSE) MCP sunucularına bağlanır; araçları yapay zekâ ajanına `mcp__<sunucu>__<araç>` adıyla verir. Kaynaklar (URI şablonlu ve canlı izlemeli) ve istemler de desteklenir. Yapılandırma VS Code biçimindedir: kullanıcı `mcp.json`, proje `.vscode/mcp.json` ve `.mcp.json`.
- **Onay ve geri alma:** Ajanın değiştiren MCP araç çağrıları onaylıdır; istersen "bu oturumda bu araca izin ver" seçebilirsin (yalnız o sohbet ve o araç, bellekte, yıkıcı araçlarda yok, geri alınabilir). Bağlanma iptal edilebilir, sunucu kaldırma 8 saniye içinde geri alınır, bağlı bağlayıcıda "Bağlantıyı test et" vardır.
- **Hızlı kenar çubuğu:** Etkinlik çubuğundaki MCP simgesi sunucu durumunu, tek tıkla başlat/durdur/güven/giriş eylemlerini ve araç listesini gösterir. Her sunucu logosuyla görünür; açınca sorunun nedeni ve ne yapılacağı (komut bulunamadı, belirteç reddedildi, özel ağ engeli…), sunucu sürümü, bağlantı, maskelenmiş komut/adres, araç/kaynak/istem sayıları, günlük ve bağlantı testi gelir. Sohbette `/` araçları sunucuya göre gruplar, `@` eklentileri (MCP sunucuları) listeler. Rozet, ilgi bekleyen veya çalışan sunucu sayısıdır. Görünüm menüsünde ve komut paletinde de vardır. Ayrıntılı yönetim: Ayarlar → MCP.
- **Sunucu ayrıntı paneli:** Ayarlar → MCP'de sunucu satırı kayarak açılır; Genel, Araçlar (salt okunur / onay ister / geri alınamaz rozetli), Kaynaklar, İstemler, Güvenlik ve Günlük sekmeleri her alanı açıklar. Güvenlik sekmesi güveni, kimlik doğrulamayı ve verinin yerel programa mı uzak adrese mi (yurt dışı olabilir) gittiğini gösterir. Yeni veri akışı yoktur; her şey cihazda gösterilir.
- **Güven ve onay:** Proje sunucusu sen güvenmeden çalışmaz; komut veya adres değişirse güven düşer. Salt-okunur olmayan her araç çağrısı onayına bağlıdır. Alt sürece ana sürecin sırları geçmez, günlükler gizli değerlerden temizlenir.
- **Uzak sunucu girişi:** OAuth 2.1 (PKCE) ve cihaz kodu. Tarayıcı kendiliğinden açılmaz, yalnız "Giriş yap"a basınca açılır. Token'lar işletim sistemi şifrelemesiyle saklanır.
- **Varsayılan kapalı, sunucu başına açılan yetenekler:** sampling (yerel modelden yanıt, her istek onaylı) ve elicitation (sunucunun sana form göstermesi; parola/anahtar alanları reddedilir).
- **NovaCode'u MCP sunucusu olarak aç (varsayılan kapalı):** başka araçlar `127.0.0.1` üzerinden Bearer token ile dosya okuyabilir/arayabilir. Yazma araçları ayrı bir anahtardır ve her çağrı onaylıdır; komut çalıştırma aracı yoktur.

### Git ve GitHub
- **GitHub oturumu olmadan yerel Git:** durum, sahneleme, commit, dal, stash, geçmiş ve fark yerelde çalışır; yalnız push/pull/fetch/eşzamanla gibi uzak işlemler GitHub oturumu ister (düğmeler kapalı ve ipucu gösterir). Satır bazlı sahneleme/geri alma, geçmişte "Daha fazla yükle" ve HEAD ile karşılaştırma eklidir.
- **Blok bazlı sahneleme:** Fark sekmesinin altındaki "Değişiklik blokları" çubuğundan dosyanın tamamını değil, yalnız seçtiğin bloğu sahnele ya da sahneden çıkar. Dosya arada değişirse hiçbir şey yazılmaz. Bir bloğun satırlarını tek tek de seçebilir (sahnele, sahneden çıkar, onayla geri al), yerel Git işlemlerini GitHub hesabı bağlamadan kullanabilirsin; yalnız gönder/çek/getir/eşzamanla/yayınla hesap ister. Yama ana süreçte üretilir ve `git apply --check` geçmeden uygulanmaz.
- **Çakışma çözücü ve kenar çubuğundan satır seçimi:** Birleştirme, cherry-pick, revert, rebase ya da stash çakışmasında "Çakışmaları çöz" penceresi dosyaları listeler; metin dosyalarında blok başına bizimki/onlarınki/ikisi, üç yönlü görünüm, otomatik sahneleme, yazmadan önce `.git` içine yedek ve "tümünü geri al" vardır; çakışma işareti kalan dosya sahnelenmez. Fark editöründe kenar çubuğundaki onay kutuları (fare, Shift ile aralık, Boşluk/Ctrl+Enter/Esc) satır seçimi yapar; 400 satırdan büyük blokta satırlar sayfa sayfa seçilir. Hepsi yerel çalışır, veri cihazdan çıkmaz.
- **Sahnelemeden commit:** Sahne boşken Commit düğmesi tüm değişiklikleri (yeni dosyalar dahil) onayınla sahneleyip commit eder. Gizli dosyalar (`.env`, anahtarlar) hiç sahnelenmez, çakışma varken kapalıdır, commit başarısız olursa sahneleme geri alınır.
- **Yapay zekâ ile commit mesajı (✦):** Değişiklikleri okuyup Conventional Commits biçiminde mesaj yazar. Model, kurulu Ollama modellerinden bu iş için otomatik seçilir; gizli, kilit ve ikili dosya içeriği gönderilmez. Mesajı kutuya yazar, commit'i sen atarsın.
- **Commit kutusu:** `Ctrl/⌘+Enter` ile commit, ilk satır 72 karakteri aşınca uyarı, mesaj taslağı depo başına yerelde saklanır, "Commit ve eşzamanla" / "Commit + push" / "Eşzamanla".
- **Akıllı ana düğme:** Commit düğmesi duruma göre sıradaki eyleme dönüşür: değişiklik varken Commit, ardından Dalı yayınla, Gönder ↑N, Çek ↓N veya Eşzamanla ↑N ↓M. Ctrl/⌘+Enter yalnız commit atar.
- **Dalı yayınla:** Dal uzak depoda yokken dal bölümünde "Dalı yayınla" düğmesi çıkar; yayınlanınca kaybolur ve ↑/↓ sayacı görünür.
- **Revert ve cherry-pick:** Geçmişte bir commit'i açınca "Geri al (revert)" ve "Bu dala al (cherry-pick)" düğmeleri çıkar. İkisi de yeni commit oluşturur, geçmişi yeniden yazmaz; çakışma çıkarsa işlem otomatik iptal edilir ve hiçbir şey değişmez (birleştirme commit'leri desteklenmez). Rebase, `reset --hard`, force push ve uzak dal silme bilerek yoktur.
- **Dosya geçmişi ve stash önizlemesi:** gezgin sağ tık → Dosya geçmişini göster (o dosyanın commit'leri, tıklayınca fark); stash satırına tıklayınca içindeki dosyalar ve farkları.
- **Satır blame:** durum çubuğunda imlecin satırı için yazar, zaman ve commit özeti (yerel `git blame`, dışarı gönderilmez; tıklayınca karma kopyalanır).
- **Diğer:** fark sekmesi (yan yana veya satır içi), stash, dal ve etiket oluşturma/silme/gönderme, birleştirme (dal bölümündeki simgeden; çakışma çözme, iptal, devam), son commit'i düzeltme veya geri alma, commit geçmişi ve dal grafiği.
- **GitHub:** hesabını uygulama içinden bağla (cihaz kodu akışı), PR aç, depoyu yayınla, açık PR ve Actions durumunu gör. Git işlemleri GitHub bağlıyken açılır.

### Editör ve gezgin
- **Proje uyumu ve güvenli akış:** kaydederken `.editorconfig` (satır sonu boşluğu, son satır sonu) uygulanır; ana dala doğrudan push onay ister; test panelinde "Yalnız başarısızları çalıştır" vardır.
- **Gezgin süzgeci ve sekme grupları:** gezginde tür süzgeci (`ext:ts`, `.md`) ve "yalnız değişen dosyalar", sonraki/önceki değişen dosya komutları; sekme grupları (yalnız yollar, cihazda), sekme menüsünden "Diskle karşılaştır", girinti menüsü ve satır/metin dönüştürme komutları (sırala, yinelenenleri sil, harf biçimi). Hepsi cihaz içidir.
- **Monaco** (VS Code motoru): sözdizimi renklendirme, IntelliSense, bölünmüş editör, Sorunlar paneli, kayıtta biçimlendirme (varsayılan kapalı), kullanıcı snippet'leri, klavye kısayolu düzenleyici, zaman çizelgesi, test paneli.
- **Akıllı arama:** Tam / Akıllı / AI modları; terim genişletme (Türkçe→İngilizce, eş anlamlılar), ilgi sırası (idf, kapsam, yakınlık, sık açılan dosyalar), terimleri tek dokunuşla aç/kapa, son aramalar. AI modu yalnız yerel Ollama kullanır ve yalnız arama metnini gönderir; kod ve dosya yolları bilgisayarından çıkmaz.
- **Gezgin:** satır içi oluşturma ve yeniden adlandırma, sürükle-bırak taşıma, **çoklu seçim**, **Geri al** (Ctrl+Z), **Kopyala/Kes/Yapıştır** (Ctrl+C/X/V), **Çoğalt** (sağ tık, yalnız çalışma klasörü içinde, var olanı ezmez), **Özellikler** (Alt+Enter; salt okunur boyut/tarih/öğe sayısı), Adı ve Yolları kopyala (Shift+Alt+C), klavyeyle çoklu seçim (Shift+ok, Ctrl+Boşluk), **iki dosyayı karşılaştırma** (git gerekmez), **toplu yeniden adlandırma** (desen + önizleme), **içeri aktar** (yerel seçici; gizli dosyaları ve sembolik bağları almaz), **zip'le / zip'i çıkar** (güvenli, bağımlılıksız), editörde **sekme sabitleme**, **yer imleri** (Ctrl+Alt+K/L/J, yalnız cihazda) ve durum çubuğundan LF/CRLF çevirme, bulanık filtre (`ftree` → FileTree) ve sıralama, yerel "Önerilen" bölümü (sık, birlikte açılan ve Git'te değişen dosyalar; yalnız cihazda saklanır, dışarı gönderilmez), çöp kutusuna silme, `.gitignore` desenleri, dosya türü simgeleri, dosya sistemi izleyicisi (dışarıdan değişen dosyalar anında yenilenir).
- **Düzeni özelleştir:** VS Code benzeri pencere (başlık düğmesi, Görünüm menüsü, komut paleti): çubukların görünürlüğü, kenar çubuğu ve komut paleti konumu, yoğunluk, tam ekran, Zen modu ve ortalanmış düzen; tercihler cihazda ayar olarak saklanır.
- **Akıllı karşılama:** karşılama sayfasında kullanımına göre öneri kartları ve bilgi satırları; sık-yakın puanı, Markov zinciri ve günün saati eğilimi tamamen cihazda hesaplanır (yalnız özellik adı + zaman, en çok 300 olay/30 gün; "Verileri sil" ve "Kapat" düğmeleri).
- **Arama ve palet:** `Ctrl+P` dosya, `Ctrl+Shift+P` komut, `Ctrl+G` satır, `$` snippet, `Ctrl+Shift+F` proje araması ve değiştirme.
- **Yerel geçmiş:** dosya sürümleri bu cihazda tutulur (ayardan kapatılabilir, kapatınca silinir).

### Terminal, çalıştırma ve hata ayıklama
- **Terminal:** gerçek PTY (xterm.js), PowerShell, CMD ve Git Bash, algılanan profiller, çoklu oturum, `Ctrl+Tık` ile yol:satır veya bağlantı açma. Klasik boru terminali de seçilebilir. Terminal 2-4 bölmeye yan yana ya da alt alta bölünür (sürüklenen ayırıcı, boyutlar hatırlanır); tek komutun çıktısı kopyalanır ya da dosyaya kaydedilir (kayıt penceresini ana süreç açar, olası parola/anahtar için uyarı verir; veri cihazdan çıkmaz). **Bağlantı noktaları** sekmesi bu bilgisayarda dinleyen portları listeler (tarayıcıda aç, kopyala, onaylı sonlandır; veri yalnız yerelde okunur).
- **Çalıştır (F5):** kaydedilmiş dosyayı terminalde çalıştırır (Node, TypeScript, Python, Go, PHP); HTML, SVG ve Markdown için ayrı köken sandbox önizlemesi; localhost önizlemesi.
- **Hata ayıklayıcı:** Node/JavaScript için kesme noktası, adım adım, değişkenler, çağrı yığını, ifade değerlendirme, yan etkisiz izleme (watch) listesi; bölümler akıcı açılıp kapanır ve durumunu korur. **Yapay zekâ ile açıkla:** hata ve başarısız testler için yerel modelle (Ollama) kısa neden/çözüm analizi; bağlam bu bilgisayardan çıkmaz, saklanmaz, gizli değerler maskelenir.
- **Dil sunucuları (LSP):** Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua, YAML. Sunucuları kendin kurarsın (PATH'ten bulunur), uygulama kurmaz. JS, TS, JSON, CSS, HTML için Monaco'nun kendisi yeterlidir.

### Yapay zekâ asistanı (yalnız yerel Ollama)
- **Sor** ve **Ajan** modları. Ajan, çalışma klasöründe dosya okur, arar, yazar ve komut çalıştırır; yazma ve komut işlemleri onayına bağlıdır, gizli dosyalara erişemez.
- **Ajanlar penceresi:** başlıktaki robot düğmesi (ya da komut paleti) "Agent Window" adlı ayrı bir pencere açar (Windows'ta kendi görev çubuğu öğesi ve simgesi). Ortada Sohbet / Ajan anahtarı, solda sohbetler ve **Eklentiler** (7 yerleşik + özel, yerel modele giden yönergeler), sağda (yanındaki simge listesiyle) Plan, Değişiklikler, Dosyalar, Tarayıcı (yalnız localhost), Terminal ve Biten işlemler sekmeleri, solda ayrı bir Otomasyonlar görünümü (kayıtlı ajan istemleri; onay kuralları aynen geçerli, veri yalnız cihazda) bulunur; Değişiklikler sekmesi commit/hazırlanma durumunu ve dosya başına eklenen/silinen satırı gösterir, üst çubuktaki Uzak bağlantılar düğmesi SSH durumunu (yalnız okunur) listeler. **Canlı** eklentiler (Git, MCP araçları, klasör haritası) her mesajda çalışan uygulamadan gerçek veri okur; veri kaydedilmez ve yalnız yerel modele gider. Aynı yerel motoru kullanır, veri akışı değişmez. Pencere açılıştan sonra gizli hazırlanır (anında açılır, kapatınca gizlenir); Ayarlar → Yapay zekâ → Agent Window'dan kapatılabilir, her zaman üstte tutulabilir, başlık düğmesi gizlenebilir. Ağ veya veri akışı değişmez.
- **Depo dosyaları Agent Window içinde:** GitHub deposundaki dosyalar klonlamadan, sağdaki görüntüleyicide salt okunur açılır (sekme, bölme, boyutlandırma); en çok 1 MB, ikili dosya yok. İçerik kendi token'ınla GitHub'dan okunur, diske yazılmaz.
- **Agent Window'da commit ve push:** Değişiklikler sekmesinde dosya seç, mesaj yaz (elle ya da yerel yapay zekâ), commit ve push et; editöre ya da GitHub sitesine gitmeden. Git işleri yerelde çalışır, GitHub bağlı olmalıdır.
- **Klasör seçiminin yanında GitHub düğmesi:** Agent Window'da sohbet kutusunun üstündeki GitHub menüsü (ve soldaki GitHub bölümü) bağlı GitHub hesabındaki depoları (özel dahil) listeler; seçince klasöre klonlanıp açılır. Liste yalnız bellekte tutulur, token renderer'a gelmez.
- **Agent Window'da SSH ve sohbet merkezi:** uzak (SSH) bağlantı ekleme, parmak izi onayı ve klasör seçme pencerenin içinde yapılır. Sohbet yöneticisi ortada; genişlik, yazı boyutu, aralık, ileti biçimi ve vurgu rengi özelleştirilir (tercihler yalnız bu cihazda).
- **Bağlayıcılar ve Eklentiler:** Agent Window'dan bağımsız, arka planı bulanık pencere. Bağlayıcılar ajanı gerçek uygulamalara (GitHub, Linear, Notion, Sentry, Supabase, Figma, Stripe…) resmi logo ve açıklamalarıyla resmi uzak MCP sunucuları üzerinden bağlar (OAuth tarayıcıda; giriş yapılmadıkça "Bağlandı" denmez). Eklentiler GitHub'daki Claude uyumlu pazaryerlerinden gerçek zamanlı okunur; kart logosu için deponun GitHub avatarı da github.com'dan istenir (anonim, IP'n GitHub'a görünür, yurt dışı); yalnız uzak (https) MCP sunucuları eklenir, yerel komutlar atlanır. Araç verisi bağlanılan hizmete gider (yurt dışı olabilir), değiştiren araçlar her seferinde onay ister.
- **Konum sekmesi:** boş sohbette giriş kutusunun üstündeki "Bu bilgisayar / klasör" sekmesinden klasör seçilir, son klasörler açılır, SSH ile uzak sunucuya bağlanılır (editör panelinde ve Agent Window'da). Ajan penceresinden klasör açma ana süreçte yalnız o pencereye ve doğrulanmış son klasör yollarına açıktır; yollar yerelde kalır. Menü VS Code gibi ortamları da listeler: Bulut (Codespaces), github.dev, WSL dağıtımları (Windows) ve SSH; yalnız mevcut olanlar etkindir. WSL klasörü ana süreçte doğrulanmış dağıtım adıyla açılır.
- **Ajan tabanlı Agent Window:** Sohbet/Ajan anahtarı ve hızlı adım düğmeleri yoktur; Biten işlemler sol kenar çubuğunda, klasör değişince sağ panel Dosyalar sekmesini açar.  Dosya/fark görüntüleyicinin genişliği sol kenar tutamağıyla ayarlanır (yalnız cihazda saklanır); MCP sunucuları Agent Window içindeki ayrı MCP ayar ekranından yönetilir (veri akışı değişmez). Üst çubukta GitHub profil fotoğrafın ve yalnız adın görünür; tıklayınca ayrı profil penceresi açılır (ayrıntılar kendi token'ınla GitHub'dan okunur, yalnız bellekte tutulur, kaydedilmez). Boş sohbet başlığı GitHub ilk adınla karşılar; profil penceresi ad, kullanıcı adı, GitHub'da herkese açık e-posta, şirket, konum ve depo/takipçi sayılarını gösterir (ek yetki istenmez, veriler yalnız bellekte tutulur). Sol şeritteki **GitHub** bölümü bağlı hesabındaki depoları (özel dahil) klasör/proje gibi listeler; tıklayınca seçtiğin klasöre klonlanıp açılır, açık projenin uzak deposu ve tercihler (özel/fork/arşiv, sıralama) orada görünür. Yeni yetki istenmez; veri kendi token'ınla GitHub'dan okunur, yalnız bellekte tutulur, klonlama git ile yapılır ve token diske yazılmaz.
- **Agent Window terminali:** VS Code tarzı "…" menüsü (komutlar arası gezinme, temizle, dosya/seçim çalıştır, dikte, son klasör/komut) ve alttan sağ yan sütuna alınabilir; yazdığın tuşlar komut geçmişine kaydedilmez, dikte yerel whisper ile yapılır.
- **Agent Window alt terminali:** üst çubuktaki Terminal düğmesi sohbetin altında VS Code tarzı bir panel açar: Terminal ve Çıktı (ajan araç sonuçları) sekmeleri, çoklu oturum, yan yana bölme, kabuk profili seçimi ve varsayılan profil. Oturumlar yalnız bu bilgisayarda, çalışma klasöründe açılır; pencere kapanınca durdurulur.
- **Agent Window dosya görüntüleyici:** sohbetteki, Plan'daki, Dosyalar'daki ve Değişiklikler'deki dosyalar editöre gitmeden sohbet ile sağ panel arasında editör gibi ayrı bir bölmede (sekmeler, yan yana bölme) açılır; değişen dosyada kodun tamamı üzerinde eklenen/silinen satırlar yeşil/kırmızı işaretlenir. Okuma yalnız çalışma klasörü içinden, yerelde yapılır. Kod dile göre renklenir (tema uyumlu), girinti kılavuzları ve satır kaydırma vardır.
- **Özelleştirmeler penceresi:** Agent Window sol şeridindeki "Özelleştirmeleri aç" ayrı bir pencere açar: ajanlar, beceriler, komutlar, yönergeler, kancalar, araçlar, MCP, ajan ve editör eklentileri, tuvaller (`*.canvas`), otomasyonlar. Liste çalışma klasöründeki gerçek dosyalardan (`.claude/`, `.github/`, `CLAUDE.md`, `AGENTS.md`) ve uygulama ayarlarından canlı okunur; dosya değişince ya da pencereye dönünce kendiliğinden yenilenir. İçerik yalnız ekranda gösterilir, yapay zekâya veya üçüncü tarafa gönderilmez.
- Model panelden seçilir (Sohbet ve Ajan için ayrı), düşünme seviyesi ayarlanır, oturumlar yalnız bu cihazda saklanır, `.nova/instructions.md` ve `.nova/commands/*.md` ile özel yönerge ve eğik çizgi komutları tanımlanır. Görüntü destekli bir model kuruluysa görsel girdi çalışır. Sohbet girişinde `/` komutları, `@` ise çalışma klasörü dosyalarını ve bağlı MCP araçlarını listeler (↑↓, Enter/Tab, Esc); anılan dosya içeriği gönderilmez, yalnız yol ipucu gider. Kayıtlı istem şablonları `{{ad:varsayılan}}` parametreleri sorar, bir mesajdan şablon yapılabilir ve `.nova/commands/<ad>.md` olarak çalışma klasörüne yazılır (güvenilen klasör, üzerine yazma onayı, gizli değer yazılmaz); `Ctrl+F` açık sohbette arar.
- Ajan bir dosyayı değiştirmeyi önerdiğinde onay kartında değişen satırları tek tek kabul/ret edebilirsin; yalnız seçtiklerin yazılır. Ayarlar → Yapay zekâ'da yerel Ollama modellerini listeleyebilir, indirebilir ve silebilirsin (yalnız 127.0.0.1, onayla). Ayarlar → Hakkında'dan değiştirdiğin ayarları çalışma klasörüne `.nova/settings.json` olarak yazabilirsin (rıza, kimlik, sunucu, anahtar ve komut ayarları hiç yazılmaz/uygulanmaz); Ayarlar → Görünüm'de 5 özel tema yuvalı yerel bir tema galerisi vardır.
- **Kişiselleştirme ve bağlam önizlemesi:** Ayarlar → Yapay Zekâ → Kişiselleştirme'den yanıt tarzı (kısa/dengeli/ayrıntılı), ton, deneyim seviyesi ve kısa bir profil notu seçilir; yalnız yerel modele gider. Giriş kutusunun üstündeki hap, mesajla gidecek dosyayı veya seçimi gösterir, tıklayınca bağlamı kapatır; kod seçiliyken seçime özel öneriler çıkar.
- **Akıllı başlık ve devam önerileri:** Her yanıttan sonra yerel model sohbete bir başlık ve 3 devam sorusu önerir (Ayarlar'dan kapatılır; veri cihazdan çıkmaz). Dile özel notlarla ("python: tip ipuçları kullan") yalnız açık dosyanın diline uyan tercih modele gider.
- **Satır içi kod tamamlama:** yerel FIM (varsayılan `qwen2.5-coder:0.5b`, hız için küçük), `Tab` ile kabul, `Alt+\` ile elle tetikleme.
- **Sesle yazma:** yerel Whisper (whisper.cpp); uygulama sunucuyu kendisi başlatır ve durdurur. Ses cihazdan çıkmaz.
- Kısayol: `Ctrl+Shift+L`.

### Uzak çalışma, ortak düzenleme ve eklentiler
- **Uzak çalışma alanı (SSH/SFTP):** sunucudaki klasörü Gezgin'de aç, düzenle, kaydet, uzak terminal. Parola hiç saklanmaz; sunucu parmak izi değişirse bağlantı reddedilir. Uzakta Git paneli, arama, yapay zekâ ajan araçları, LSP ve hata ayıklayıcı kapalıdır. **SSH port tüneli:** konum menüsündeki "Tünel" ile bağlı sunucudaki bir portu bu bilgisayarda yalnız `127.0.0.1` üzerinden aç (en çok 8 tünel; trafik yalnız SSH oturumundan geçer, kaydedilmez). **SFTP aktarımı:** dosya ve klasör yükle/indir, sürükle-bırak (göndermeden önce yerel onay), kopan aktarımı kaldığı yerden sürdür (kaynak ve sunucu parmak izi aynıysa); sembolik bağlar ve gizli dosyalar atlanır, kota aşılırsa hiçbir şey aktarılmaz.
- **Ortak düzenleme (Yjs):** kendi sunucunda çalıştırdığın açık kaynak senkron sunucusu ([`server/sync-server.mjs`](server/sync-server.mjs), `wss://` zorunlu, token şifreli saklanır; GitHub girişi ister, sunucu `NOVA_SYNC_GITHUB_AUTH=1` ile GitHub kimliğini bir kez doğrulayıp 12 saatlik oturum verir, token'ı saklamaz; token arayüze hiç gelmez). Katılımcıların imleci GitHub kullanıcı adıyla etiketlenir (yalnız ad, avatar/e-posta yok; ayardan kapatılır, kapalıyken "Misafir"; ad istemci beyanıdır, doğrulanmış kimlik değil). Docker + Caddy kurulum paketi: [`server/deploy`](server/deploy).
- **Eklentiler:** Open VSX mağazası; yalnız **renk temaları** (kod çalıştıran eklenti desteklenmez). Yükle, güncelle, kaldır (`Ctrl+Shift+X`). Yerel eklentiler (varsayılan kapalı) isteğe bağlı olarak imzalanabilir: `npm run nova-ext -- keygen|sign|verify`; imzasız eklenti "geliştirici modu" rozetiyle çalışır, imza zararsızlık garantisi vermez.

### Güvenlik, güncelleme ve ayarlar
- **Güven ve kısıtlı mod:** güvenmediğin klasör kısıtlı açılır (LSP ve hata ayıklayıcı kapalı, git salt okunur). İlk açılışta sorar; varsayılan seçim "Kısıtlı modda aç (Güvenli)", seçim hatırlanır. Açık klasör Ayarlar → Güven ve rıza'dan güvenilir yapılır ya da kısıtlı moda alınır; güven ve rızalar oradan geri alınır.
- **Güncelleme:** GitHub Releases üzerinden, indirme yüzdesi ve sürüm notlarıyla. Açılışta denetim açık, otomatik indirme kapalı, kurulum onayınla: "İndir ve güncelle" sihirbazsız, çubuk dolunca arka planda kurar ve editörü yeni sürümle açar; ilk açılışta durum çubuğunda sessiz bir "Yenilikler" rozeti çıkar (pencere zorla açılmaz; Yardım menüsü ve paletten de açılır, notlar uygulamanın içindedir, ağ isteği yok). Ayarlar → Hakkında → Güncelleme kanalı ile Kararlı ya da Beta (ön sürüm) seçilir.
- **Sorun bildir** (Yardım menüsü ve komut paleti): sürüm, işletim sistemi ailesi ve kanalı hazır bir GitHub hata bildirimi taslağına yazar ve tarayıcıda yalnız onaylayınca açar. Hiçbir şey kendiliğinden gönderilmez; dosya yolu, kod ve hesap bilgisi eklenmez; gönderdiğin bildirim herkese açıktır.
- **Çökme günlüğü:** Ayarlar → Hakkında'da yerel çökme kaydını görürsün; hata bildirirken kopyalayıp paylaşabilir ya da silebilirsin.
- **Ayarlar** (`Ctrl+,`): arama ve canlı önizlemeli tam sayfa. Kategoriler: Görünüm, Editör, Dosyalar, Çalıştır, Terminal, Git, Eklentiler, MCP, Yapay Zekâ, Ortak düzenleme, Güven ve rıza, Kısayollar, Hakkında/yedek (ayarları JSON olarak dışa/içe aktar). Tam liste şemadan üretilir: [`docs/brain/STATE.md`](docs/brain/STATE.md).
- **Tema ve dil:** koyu/açık/sistem, hazır renk temaları, Nova ve VS editör temaları, yüksek kontrast; Arapça için sağdan sola yerleşim.

---

## Gizlilik ve ağ

Ayrıntı: [`PRIVACY.md`](PRIVACY.md). Kısaca:
- Kodun, sohbetlerin ve sesin **hiçbir yere gönderilmez** (senin kendi tanımladığın MCP sunucularına çağırdığın araçların girdisi hariç, aşağıya bak). Yapay zekâ yalnız `localhost` üzerindeki Ollama ve yerel Whisper ile çalışır.
- Ayarlar, sohbet oturumları, yerel geçmiş ve SSH profilleri yalnız bu cihazda tutulur. GitHub ve senkron token'ları işletim sistemi şifrelemesiyle (Electron `safeStorage`) saklanır; parolalar hiç saklanmaz.
- **Çökme günlüğü:** uygulama çökerse veya beklenmedik hata verirse kısa bir kayıt (hata türü, sürüm, işletim sistemi, kısaltılmış ileti ve yığın) yalnız bu cihazda tutulur. Yollar dosya adına indirilir, kişisel veri ve içerik yazılmaz; en çok 30 kayıt, 30 gün. Hiçbir yere gönderilmez; Ayarlar → Hakkında'dan kopyalanır ya da silinir.
- Uygulamanın bağlandığı dış adresler: `github.com` ve `api.github.com` (giriş, PR, güncelleme), `open-vsx.org` (eklentiler), senin girdiğin `wss://` senkron adresi ve SSH adresi, bir de **senin tanımladığın MCP sunucuları** (ve OAuth girişi için o sunucunun yetkilendirme adresi). Başka adres yoktur.
- **MCP verisi:** Bir MCP aracını çağırırsan araç girdisi ve çıktısı senin tanımladığın sunucuya gider; uzak sunucuysa yurt dışına çıkabilir. Saklama sunucunun sorumluluğundadır. Uygulama bu veriyi kendiliğinden analitiğe veya yapay zekâya göndermez.
- **Kullanım analitiği şu an kapalıdır:** toplama adresi tanımlı değildir, hiçbir veri sayılmaz ve gönderilmez. İleride açılırsa yalnız rızanla, kimliksiz ve anonim sayaçlar olarak çalışır.
- `contextIsolation` ve `sandbox` açıktır, renderer'a Node erişimi yoktur, IPC girdileri ve dosya yolları ana süreçte doğrulanır. Güvenlik açığı bildirimi: [`SECURITY.md`](SECURITY.md).

---

## Bilinen sınırlar

- Paketler imzasızdır (yukarıya bak); imzasız macOS'ta otomatik güncelleme yoktur.
- Terminal (PTY) ağırlıklı olarak Windows'ta denenmiştir; macOS ve Linux'ta kapsamlı doğrulama yapılmamıştır.
- Hata ayıklayıcı yalnız Node/JavaScript içindir. Eklentiler yalnız renk temasıdır.
- Blok ve satır sahneleme yeni/silinen, ikili, UTF-8 dışı ve sonunda satır sonu olmayan dosyalarda kapalıdır (dosyanın tamamı yine sahnelenebilir); 400 satırdan büyük blok yalnız blok olarak işlenir.
- MCP sunucuları senin kurup tanımladığın programlardır; NovaCode onların içeriğinden sorumlu değildir. Sampling yalnız yerel modelle çalışır; sampling'de ses içeriği desteklenmez. Uzak MCP adreslerinde DNS yeniden bağlama ve özel ağ erişimine karşı koruma vardır; IP veya localhost adresi yalnız sen açıkça istersen kullanılır.
- Yapay zekâ özellikleri Ollama kurulu ve bir model indirilmiş olmasını gerektirir. Küçük modeller (örn. 0.5b) commit mesajı için yetersizdir; 7b ve üstü önerilir.
- Web sürümünde dosya sistemi, Git, terminal, yapay zekâ ve SSH gibi masaüstüne bağlı özellikler çalışmaz.

---

## Yerel yapay zekâyı kur

1. [ollama.com](https://ollama.com)'dan Ollama'yı kur ve başlat.
2. Kod için bir model indir: `ollama pull qwen2.5-coder:7b` (zayıf bilgisayarda `qwen2.5-coder:3b`). Kod tamamlama için ayrıca küçük model: `ollama pull qwen2.5-coder:0.5b`.
3. Uygulamayı aç; model, yapay zekâ panelindeki model menüsünden seçilir. Commit mesajı modeli kurulu olanlar arasından kendisi seçilir.
4. Ajan modu için bağlamı büyüt: Ollama'yı `OLLAMA_CONTEXT_LENGTH=16384` ortam değişkeniyle başlat.

Sesle yazma için whisper.cpp sunucusu ve `ggml-*.bin` modeli gerekir; ayrıntı: [`docs/brain/actions/ai-assistant.md`](docs/brain/actions/ai-assistant.md).

---

## Kaynaktan çalıştır

```bash
npm install
npm run dev                    # web (Vite): http://localhost:5173
npm run electron:dev           # masaüstü geliştirme
npm run build                  # web derlemesi
npm run electron:build         # Windows NSIS kurulumu (release/)
npm run electron:build:mac     # macOS .dmg + .zip (macOS makinesinde)
npm run electron:build:linux   # Linux AppImage + .deb (Linux makinesinde)
```

### GitHub hesabı bağlama (uygulama sahibi için tek seferlik)
1. GitHub → Settings → Developer settings → **OAuth Apps** → New OAuth App; **Enable Device Flow** kutusunu işaretle.
2. Client ID'yi `package.json` içindeki `novaGithubClientId` alanına yaz. (Gizli değil; **client secret'ı hiçbir yere yazma**.)
3. Uygulamada Git sekmesi → **GitHub ile giriş yap**. Kod önceden doldurulmuş GitHub sayfası açılır, onaylayınca bağlanır.

---

## Geliştirme

| Komut | Ne yapar |
|---|---|
| `npx tsc --noEmit` | Tip denetimi (`build` tipleri denetlemez) |
| `npm test` | Tüm testler (gerçek git ve geçici depolar, sahte Ollama dahil) |
| `npm run vault` / `npm run vault:check` | Obsidian bağlantı sistemi: kasa haritası (`docs/brain/MAP.md`), aksiyon bağlantı blokları, durum/sürüm notu dizinleri, wiki TR↔EN geçişi, grafik renkleri (not türüne göre), kasa tuvali (`MAP.canvas`), karar günlüğü aylık arşivi ve Bases tabloları/şablonlar üretilir; denetim tüm notların tek, bağlı bir grafikte olduğunu doğrular (`brain` ve `brain:check` ikisini de çalıştırır) |
| `npm run taslak` / `npm run taslak:onayla` | Devir/karar notu taslağı: değişen dosya yollarından (içerik yok) git dışı taslak üretir; `<…>` alanları doldurulmadan onaylanmaz, onayda `durum.d` notu ve karar günlüğü kaydı yazılır |
| `npm run beyin:iskele -- <klasör>` | Yeni projeye `docs/brain` iskeleti kurar (varsayılan deneme; `--apply` yazar, var olanın üzerine yazmaz) |
| `npm run kasa:skor` | Kasa sağlık skoru (hedef ≥ 95); `-- --kaydet` haftalık zaman serisine satır ekler |
| `npm run kasa:arsiv` / `npm run karar:etiket` | 12 aydan eski aylık karar arşivini `docs/brain/arsiv/`a taşır; karar başlıklarına konu etiketi ekler (ikisi de varsayılan deneme) |
| `npm run beyin -- <aksiyon>` | Bir alan için okuma planı: aksiyon, ayrıntı notları, izlenen kod, koruyan testler, ilgili kararlar |
| `npm run katalog` / `npm run katalog:check` | Koddan üretilen kataloglar (`docs/brain/katalog/`): iş akışları, betikler, testler, ortam, lisans, i18n, analitik, güvenlik eşlemesi |
| `npm run kasa:stil` | Kasa yazım ve tutarlılık denetimi (ISO tarih, e-posta, anahtar kalıbı, sayı sapması, bağlam bütçesi) |
| `npm run kasa:bekci` | Haftalık kasa raporu (bayat belge, boyut bütçesi + bölme taslağı, karar yaşlanması, gizli bilgi şüphesi, dış istek envanteri); hiçbir dosyayı değiştirmez, CI'da haftalık tek issue açar |
| `npm run docs:secrets` | Belgelerde API anahtarı/IP/e-posta/UUID taraması (değer raporlanmaz); `--strict` bulguda çıkış 1 |
| `npm run egress:check` | Koddaki dış konakları KVKK envanteriyle karşılaştırır; listede olmayan konak hata |
| `npm run links:check` | Belgelerdeki dış http(s) adreslerinin yaşadığını doğrular (README, SECURITY, wiki, docs/brain); CI'da haftalık çalışır. Yalnız halka açık adreslere genel User-Agent'la gider, kişisel veri gitmez |
| `npm run obsidian:check` | Obsidian kasası denetimi: depo kökü kasa olarak açılır (`.obsidian/`), bağlantılar ve kasa ayarı doğrulanır; kurulum: [`docs/brain/actions/obsidian.md`](docs/brain/actions/obsidian.md) |
| `npm run bugun` | Tek komutta proje durumu: dal, son etiket, açık PR/issue, son main CI, açık iş sayısı (yalnız okur; `gh` gerekir). |
| `npm run lint` | Biome lint (yalnız `src/`): hata düzeyi kural 0, React bağımlılık uyarıları `scripts/lint-baseline.json` tabanını aşmamalı. |
| `npm run coverage` | Bağımlılıksız V8 bayt kapsamı raporu (ana süreç, sunucu, betikler; bilgi amaçlı, eşik yok; yaklaşık 4 dk). |
| `npm run doctor` | Geliştirme ortamı denetimi (Node, git, bağımlılık, Electron, port, izlenen gizli dosya adı; yalnız okur) |
| `npm run brain` / `npm run brain:check` | Proje beynini üret / tutarlılığı denetle (md bağlantıları, IPC, i18n, ayar şeması, README/SECURITY/CLAUDE/AGENT/LICENSE tutarlılığı) |
| `npm run docs:sync` / `npm run docs:check` | README ve SECURITY'deki otomatik blokları (sürüm, aksiyon listesi) güncelle / güncel mi denetle |
| `npm run audit:check` | Sezgisel güvenlik ve performans denetimi |
| `npm run sbom` | Üretim bağımlılıklarının CycloneDX SBOM'u (`sbom.cdx.json`, git'e girmez; ağ yok, `package-lock.json`'dan üretilir) |
| `npm run sync:server` | Ortak düzenleme sunucusunu çalıştır |
| `npm run smoke:ui` | Arayüz duman testi (gerçek Electron, ayrı profil, ekran dışı pencere) |
| `npx electron scripts/make-icons.cjs` | Uygulama simgesini `public/logo.svg`'den üret |

Arayüze eklenen her metin 8 dilde olmalıdır. Kod haritası, mimari ve kurallar için **proje beynine** bak.

### Dökümantasyon haritası

| Dosya | İçerik |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Kalıcı proje kuralları (kısa) |
| [`AGENT.md`](AGENT.md) | İş akışı, sürüm ve CI, döngü kuralları, **Durum** (devir notu) |
| [`docs/brain/BRAIN.md`](docs/brain/BRAIN.md) | **Proje beyni**: okuma sırası, aksiyon tablosu, haberleşme kuralları |
| [`docs/brain/PROJECT.md`](docs/brain/PROJECT.md) | Ürün, mimari, süreçler, veri akışları |
| [`docs/brain/DECISIONS.md`](docs/brain/DECISIONS.md) | Tarihli karar günlüğü (neden böyle yaptık) |
| [`docs/brain/STATE.md`](docs/brain/STATE.md) | Koddan otomatik üretilen durum (dosya haritası, IPC, i18n, ayarlar, iş akışları) |
| [`docs/brain/actions/`](docs/brain/actions) | Alan başına oyun kitabı (git-github, ai-assistant, terminal, ssh, ci-cd, security-kvkk ve diğerleri) |
| [`CHANGELOG.md`](CHANGELOG.md) | Sürüm notları (TR + EN) |
| [`PRIVACY.md`](PRIVACY.md) | Gizlilik bildirimi |
| [`SECURITY.md`](SECURITY.md) | Güvenlik açığı bildirimi |
| [`LICENSE`](LICENSE) | Lisans (değişiklik kurucu onayına bağlı) |

<details>
<summary>Aksiyon oyun kitapları (otomatik liste)</summary>

<!-- actions:start -->
- [`agent-board`](docs/brain/actions/agent-board.md): Çoklu ajan panosu: eşzamanlı ajan çalıştırmalarının durumu ve dosya çakışması uyarısı
- [`ai-assistant`](docs/brain/actions/ai-assistant.md): Yapay zekâ asistanı: çoklu sağlayıcı, Ask/Agent modları, araçlar, oturumlar, görsel girdi, sesli dikte, özel komutlar
- [`analytics`](docs/brain/actions/analytics.md): Anonim, rızaya bağlı kullanım sayacı: ne sayılır, ne gönderilir, nerede toplanır, KVKK ve geri alma
- [`audit`](docs/brain/actions/audit.md): Sürekli denetim: güvenlik açıkları, performans kayıpları, hatalar, arayüz ve özellik eksikleri
- [`autopilot`](docs/brain/actions/autopilot.md): Sprint, proje ve kalite otomasyonu: zamanlanmış tarama, issue açma ve kapatma, proje durumu, sprint devri, mekanik düzeltme PR'ı; hepsi CI ile birlikte izlenir
- [`brain-maintenance`](docs/brain/actions/brain-maintenance.md): Proje beynini (docs/brain) güncel ve tutarlı tutmak
- [`ci-cd`](docs/brain/actions/ci-cd.md): GitHub Actions, audit, bundle bütçesi ve yayın hattı (sıradaki işler: details/ci-cd-yol-haritasi)
- [`collab-invite`](docs/brain/actions/collab-invite.md): Ortak çalışma daveti: oda kimliği + sunucu adresi tek satırda paylaşılır, belirteç davete girmez
- [`data-viewers`](docs/brain/actions/data-viewers.md): CSV/TSV ızgara, JSON ağaç ve görsel görüntüleyici (salt okunur); metin dosyasında araç çubuğundan geçiş, ikili görselde doğrudan açılış
- [`debugging`](docs/brain/actions/debugging.md): Hata ayıklayıcı (Node/JavaScript): kesme noktası, adım adım, değişkenler, çağrı yığını
- [`devcontainer`](docs/brain/actions/devcontainer.md): Dev Container desteği: yapılandırma üretme ve terminali güvenli kapsayıcıda açma (Docker)
- [`doc-sync`](docs/brain/actions/doc-sync.md): Her istem ve değişiklikte proje beyninin otomatik güncel tutulması (hatırlatma, denetim, değişiklik günlüğü)
- [`editor-tools`](docs/brain/actions/editor-tools.md): Editör yardımcıları: yer imleri (Ctrl+Alt+K/L/J), satır sonu (LF/CRLF), sekme bağlam menüsü, girinti menüsü, satır/metin dönüştürme komutları
- [`explorer`](docs/brain/actions/explorer.md): Gezgin (dosya ağacı): görünüm seçenekleri, filtre, sürükle-bırak taşıma, bağlam menüsü, simge stilleri, güvenlik kuralları
- [`extensions`](docs/brain/actions/extensions.md): Eklenti mağazası (Open VSX): arama, yükleme, güncelleme, kaldırma; tema katkısı
- [`git-github`](docs/brain/actions/git-github.md): Git paneli, GitHub hesabı bağlama, PR, eşzamanlama ve canlı takip
- [`http-client`](docs/brain/actions/http-client.md): .http / .rest istemcisi (editörde "İsteği gönder"), Markdown içinde Mermaid diyagramı
- [`i18n`](docs/brain/actions/i18n.md): Arayüze metin eklemek (8 dil zorunlu)
- [`lsp`](docs/brain/actions/lsp.md): Dil sunucuları (LSP): Monaco'nun yerleşik desteği olmayan diller için tamamlama, üzerine gelme, tanıma git, tanılama
- [`mcp`](docs/brain/actions/mcp.md): MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir
- [`merge-conflicts`](docs/brain/actions/merge-conflicts.md): Dal ile main birleşirken sık çıkan çakışmaları dosya başına bilinen kurala göre otomatik çözmek (npm run sync:main)
- [`monitoring`](docs/brain/actions/monitoring.md): Sürekli sağlık, güvenlik ve performans izleme: açık, eğilim ve servis sağlığı otomatik ölçülür, loglanır, tek issue ile bildirilir
- [`motion`](docs/brain/actions/motion.md): Geçiş, animasyon, hover, after ve gecikme efektleri; tek hareket dili
- [`notebook`](docs/brain/actions/notebook.md): Jupyter defteri (.ipynb) görünümü ve Jupyter gerektirmeyen yerel Python çekirdeği
- [`obsidian`](docs/brain/actions/obsidian.md): Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları
- [`performance`](docs/brain/actions/performance.md): Performans ölçümü ve sertleştirme: açılış/kapanış süresi, dosya işleme bütçesi, IPC gönderen koruması, Electron fuses, ek zaafiyet taraması
- [`preview`](docs/brain/actions/preview.md): HTML/SVG/Markdown önizleme, yerel sunucu önizleme, Çalıştır (F5) ve çalıştırma ayarları
- [`qa-agile`](docs/brain/actions/qa-agile.md): QA ve çevik süreç: iş akışı, Hazır/Bitti tanımları, test seviyeleri, sprint takvimi, GitHub Project ve etiketler
- [`qa-automation`](docs/brain/actions/qa-automation.md): Otomatik arayüz/çökme kalite sistemi: duman testi ve dil/boyut matrisi (smoke:ui/matrix), yerel çökme günlüğü, bulgu önceliklendirme skoru (triage), günlük QA kapısı ve sınırlar
- [`release`](docs/brain/actions/release.md): Değişiklikleri commitle, sürümü belirle, push et, CI'yı izle
- [`remote-ssh`](docs/brain/actions/remote-ssh.md): Uzak çalışma alanı (VS Code Remote-SSH benzeri): SSH ile sunucuya bağlan, uzak klasörü Gezgin'de aç/düzenle/kaydet (SFTP), uzak terminal
- [`search-palette`](docs/brain/actions/search-palette.md): Komut paleti (Ctrl+P / >), proje araması, satıra git
- [`security-kvkk`](docs/brain/actions/security-kvkk.md): IPC, dosya sistemi, token ve kişisel veriye dokunan her değişikliğin güvenlik ve KVKK kapısı
- [`settings`](docs/brain/actions/settings.md): Ayarlar sistemi: yeni ayar eklemek, tema/yazı tipi/editör davranışları, kalıcılık ve gizli değerler
- [`shortcuts`](docs/brain/actions/shortcuts.md): Klavye kısayolları hızlı başvurusu (Ctrl+F1), "Başlarken" listesi, ekran okuyucu duyuruları ve yüksek kontrast
- [`smart-welcome`](docs/brain/actions/smart-welcome.md): Karşılama sayfasında cihaz içi alışkanlık modeline dayalı öneri ve bilgi kartları (frecency, Markov, gün saati); KVKK uyumlu, kapatılabilir
- [`source-control`](docs/brain/actions/source-control.md): Kaynak denetimi: fark sekmesi, dal/etiket seçici, birleştirme, stash, geçmiş; Sorunlar (hata/uyarı) sayacı ve renkleri
- [`sqlite-viewer`](docs/brain/actions/sqlite-viewer.md): SQLite dosyası görüntüleyici (.db/.sqlite/.sqlite3/.db3): tablolar ve salt okunur sorgu
- [`sync-deploy`](docs/brain/actions/sync-deploy.md): Senkron sunucusunu (Yjs) TLS/wss ile kendi sunucuna kurma paketi: Docker + Caddy, alan adsız sslip.io, token, sağlık izleme
- [`templates`](docs/brain/actions/templates.md): Başlangıç şablonları: seçilen üst klasörün altında yeni proje klasörü oluşturup açar
- [`terminal`](docs/brain/actions/terminal.md): Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı
- [`testing`](docs/brain/actions/testing.md): Değişikliği doğrulamak: tip, derleme, birim ve entegrasyon testleri, uygulamayı çalıştırma
- [`text-buffer`](docs/brain/actions/text-buffer.md): Özel metin tamponu (piece table) ve ajanın edit_lines aracı
- [`ui-design`](docs/brain/actions/ui-design.md): Arayüz, tema, logo ve animasyon değişiklikleri
- [`updates`](docs/brain/actions/updates.md): Uygulama güncelleme sistemi: denetle, indir (yüzde), yeniden başlat ve kur; sürüm notları; yayın hattı
- [`versioning`](docs/brain/actions/versioning.md): SemVer sürümleme otomasyonu: patch/minor/major kararı, sürüm notları, sürüm geçmişi, etiket ve GitHub Release
- [`wiki`](docs/brain/actions/wiki.md): GitHub Wiki içeriği: kaynak docs/wiki/ klasöründe (TR + EN), wiki deposuna yayınlama ve güncel tutma
<!-- actions:end -->

</details>

Bu sayfadaki sürüm bilgisi ve aksiyon listesi `scripts/top-docs.mjs` ile `package.json` ve `docs/brain/actions/` klasöründen üretilir; `npm run docs:check` tutarsızlığı yakalar. Elle yazma.

## Sürüm ve yayın

SemVer; tek kaynak `package.json`. Sürüm düzeyini `CHANGELOG.md` içindeki "Unreleased" maddeleri belirler. Bir bot sürüm PR'ı açar; PR birleşince CI etiketi atar ve Windows, macOS, Linux paketleriyle GitHub Release'i Türkçe ve İngilizce notlarla yayınlar. Ayrıntı: [`docs/brain/actions/versioning.md`](docs/brain/actions/versioning.md), [`docs/brain/actions/ci-cd.md`](docs/brain/actions/ci-cd.md).

## Katkı

Katkı kuralları, PR akışı ve kontrol listesi: [CONTRIBUTING.md](CONTRIBUTING.md) (TR + EN).

## Lisans

[MIT](LICENSE)
