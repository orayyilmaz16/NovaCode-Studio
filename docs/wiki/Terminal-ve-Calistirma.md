# Terminal ve Çalıştırma

## Terminal
- Gerçek PTY (xterm.js); PowerShell, CMD ve Git Bash, algılanan profiller, çoklu oturum.
- `Ctrl+Tık` ile `yol:satır` ya da bağlantı açılır.
- `Ctrl+F` terminal çıktısında arar: Enter sonraki, Shift+Enter önceki, Esc kapatır; büyük/küçük harf ve düzenli ifade seçenekleri var. Sarılmış uzun satırlar tek satır gibi aranır; sarma sınırını kesen eşleşmeler de bulunur.
- `Ctrl+Tık` ile açılan `yol:satır` bağlantıları terminal genişliğinde bölünen (sarılmış) uzun yollarda da çalışır; geniş (Çince, Japonca, emoji) karakterlerden sonra gelen bağlantı, arama sonucu ve seçim doğru hücreye oturur.
- Başlıktaki **Terminali böl** düğmesi menü açar: **Yan yana böl** ya da **Alt alta böl** yeni bir terminali mevcut terminalin yanına/altına açar. Bölmeye en çok 4 terminal eklenebilir (**Bölmeye terminal ekle**); **Yönü değiştir** yan yana ile alt alta arasında geçer, **Boyutları eşitle** payları eşitler, **Bölmeyi kaldır** hepsini tek görünüme alır (oturumlar sekmelerde kalır). Terminaller arasındaki **ayırıcıyı** fareyle sürükleyerek ya da odaklayıp ok tuşlarıyla (Shift = büyük adım) boyutlandırabilirsin; çift tık eşitler. Boyutlar yön ve terminal sayısı başına bu bilgisayarda hatırlanır. Yazdığın, tıkladığın terminal etkindir. Bölme yalnız gerçek (PTY) terminalde vardır.

- Başlıktaki **indir** düğmesi tüm çıktıyı, **Komut çıktısı** düğmesi yalnız **tek komutun** çıktısını (son komut ya da Ctrl+↑/↓ ile gittiğin komut) panoya kopyalar ya da düz metin dosyasına kaydeder. Kaydetme penceresini uygulamanın ana süreci açar; dosya yalnız senin seçtiğin yere yazılır. Çıktıda parola, anahtar ya da belirteç olabilir: böyle bir şey fark edilirse kısa bir uyarı görünür, paylaşmadan önce gözden geçir. Komut çıktısı yalnız gerçek (PTY) terminalde vardır.
- **Kabuk entegrasyonu (isteğe bağlı):** Ayarlar > Terminal'de açarsan (varsayılan kapalı) yeni terminal oturumlarında komut sınırı ve çıkış kodu kabuktan gelir; başarısız komut işaretlenir ve Ctrl+↑/↓ ile komutlar arasında gezinirsin. PowerShell, bash ve zsh desteklenir (CMD, WSL, SSH desteklenmez). Profil dosyalarına yazılmaz; yalnız o oturum için geçici başlangıç betiği verilir. Ayarı açmadan önce açılmış oturumlar etkilenmez.
- **Portlardan önizlemeye:** Portlar panelinde satırdaki panel düğmesi bulunan yerel portu uygulama içi önizlemede açar (yalnız localhost).
- **Komut bloğunu yeniden çalıştır:** blok menüsünde "Son komutu yeniden çalıştır" / "Görünümdeki komutu yeniden çalıştır" (yalnız tek satırlı komutlar).
- **Oturum kaydı:** blok menüsü → "Oturum kaydını başlat" / "Kaydı durdur ve kaydet (.cast)". Yalnız çıktı, sırlar maskeli, yalnız seçtiğin yere yazılır; asciinema oynatıcısında oynar.
- **Hatayı yapay zekâya sor:** çıkış kodu 0 olmayan komutta başlıkta düğme çıkar. Tıklayınca gidecek metnin tamamını ve alıcıyı (yerel Ollama ya da seçili bulut modeli) gösteren bir onay penceresi açılır; olası parola/anahtar bulunursa ayrıca onaylaman gerekir. Yalnız komut ve çıktının son 200 satırı gider, klasör yolu gitmez; Vazgeç dersen hiçbir şey gönderilmez. Aynı düğme ve onay penceresi Ajanlar penceresinin terminalinde de vardır (kabuk entegrasyonu açıkken); onaydan sonra metin Ajanlar penceresinin sohbetine gider.
- **Renkli HTML kopyala:** komut çıktısı menüsünden komutu ANSI renkleriyle HTML olarak panoya alırsın (yalnız panoya, içerik temizlenir). Aynı menü Ajanlar penceresi terminalinde de vardır.
- **Bölme düzeni ve Alt+Ok:** yön ve boyutlar çalışma klasörü için hatırlanır; Alt+Ok komşu terminale geçer (uçta tuş kabuğa gider).
- İstersen klasik boru terminali seçilebilir.
- PTY ağırlıklı olarak Windows'ta denenmiştir; macOS ve Linux'ta kapsamlı doğrulama yapılmamıştır.

## Çalıştır (F5)
Kaydedilmiş dosyayı terminalde çalıştırır: Node, TypeScript, Python, Go, PHP.
HTML, SVG ve Markdown için ayrı köken sandbox önizlemesi vardır. Localhost önizlemesi de desteklenir.

## Hata ayıklayıcı
**Yalnız Node/JavaScript** içindir: kesme noktası, adım adım ilerleme, değişkenler, çağrı yığını, ifade değerlendirme ve yan etkisiz izleme (watch) listesi.

## Güvenli mod
Güvenmediğin bir klasör **kısıtlı** açılır: dil sunucuları ve hata ayıklayıcı kapalı, Git salt okunur. Güveni Ayarlar → Güven ve rıza bölümünden verir ya da geri alırsın.

## Ayrıca bak

[Kısayollar](Kisayollar) · [Editör ve Gezgin](Editor-ve-Gezgin) · [Git ve GitHub](Git-ve-GitHub)

<!-- vault:lang:start -->
---
🌐 [English](Terminal-and-Run)
<!-- vault:lang:end -->

## Terminal kayıtlarını oynat
Bir `.cast` kaydını (asciicast v2) editörde aç; uygulama içinde oynar: oynat/duraklat, başa sar, sarma çubuğu, 1x/2x/4x hız. Uzun boşluklar kısaltılır. Salt okunur; hiçbir şey cihazdan çıkmaz.

## Hataları kopyala
Başarısız komuttan sonra **Hataları kopyala** yalnız hata satırlarını (bir satır bağlamla) panoya alır. Yerelde çalışır, hiçbir yere gönderilmez.

## Doğal dilden komut
Ayarlar → Terminal'de *'# istek' ile komut öner* seçeneğini aç. İstemde `# büyük dosyaları bul` yazıp Enter'a bas: yerel model tek bir komut önerir, satıra yazar ve riskini etiketler. Sen Enter'a basmadıkça çalışmaz. İsteğin yalnız bu bilgisayardaki Ollama'ya gider.

## Başarısız testleri yapay zekâyla düzelt
Test sekmesinde **Yapay zekâ ile düzelt**, ajana hataları, ilgili test dosyalarını ve yeniden çalıştırma komutunu verir. Aynı testler 3 denemede düzelmezse durur ve elle bakmanı ister (yine de denemek için tekrar bas).

## Son çalıştırılan görevler
Görevi Çalıştır penceresi, listenin üstünde son çalıştırdığın görevleri (kaç kez, ne zaman) gösterir; birine tıklayınca yeniden çalışır. Geçmişi aynı listeden temizlersin. Çıkış kodu ve süre henüz gösterilmiyor.

## Kapsam boşlukları
Test sekmesinde "Kapsam boşluklarını bul" `coverage/lcov.info` (ya da istanbul `coverage-final.json`) dosyasını okur ve en çok kapsanmayan satır ve dal içeren dosyaları listeler. "Test öner" ajanı tam bu satırlar için başlatır. Rapor cihazından çıkmaz.

- **Yalnız başarısızları çalıştır:** Test panelinde başarısız test varsa (jest, vitest, node test, pytest) tek düğmeyle yalnız onlar yeniden koşar.

- **Koşullu kesme noktası ve günlük noktası:** hata ayıklama panelinde kesme noktası satırındaki kalem düğmesiyle koşul (`i > 3`) ya da günlük noktası (`log: i={i}`) gir; günlük noktası durmadan konsola yazar.

- **Görevlerde ortam değişkeni:** `.nova/tasks.json` görevine `"env": {"NODE_ENV": "test"}` ekleyebilirsin; yalnız güvenli değerler kabul edilir, anahtar/token/parola adları reddedilir.
