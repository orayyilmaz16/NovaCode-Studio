# Editör ve Gezgin

## Editör
Editör **Monaco**'dur (VS Code'un motoru): sözdizimi renklendirme, IntelliSense, bölünmüş editör, Sorunlar paneli, kullanıcı snippet'leri ve klavye kısayolu düzenleyici. Kayıtta biçimlendirme vardır ama varsayılan olarak kapalıdır.

**Dil sunucuları (LSP):** Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua ve YAML için çalışır. Sunucuları sen kurarsın (PATH'ten bulunur), uygulama kurmaz. JS, TS, JSON, CSS ve HTML için Monaco'nun kendisi yeterlidir.

## Mermaid diyagramları ve REST istemcisi
**Mermaid:** Markdown dosyasındaki ```` ```mermaid ```` bloğu önizlemede diyagram olarak çizilir. Kütüphane ilk kullanımda iner, cihazında çalışır ve ağ isteği yapmaz; çıktı temizlenir ve görsel olarak gösterilir, içindeki hiçbir şey çalışmaz.

**REST istemcisi:** `.http` / `.rest` dosyalarında her isteğin üstünde "İsteği gönder" satırı çıkar. İstekleri `###` ile ayır, değişkeni `@ad = değer` ile tanımla, `{{ad}}` ile kullan. İstek yalnız sen tıklayınca gider, yanıt yeni sekmede açılır. Sınırlar: 30 sn, 1 MB istek gövdesi, 2 MB yanıt, yönlendirme izlenmez. Genel adresler çalışır; yerel sunucu için adresi doğrudan `localhost` ya da IP olarak yaz.

**Jupyter defteri (`.ipynb`):** defter dosyaları hücre görünümüyle açılır; kod ve metin hücresi ekleyebilir, taşıyabilir, çalıştırabilirsin. Python hücreleri **bu bilgisayarda**, çalışma klasöründe çalışır (Jupyter kurmana gerek yok; klasördeki `.venv` varsa o kullanılır) ve hiçbir yere gönderilmez. Kod yalnız sen çalıştır'a tıklayınca ve **güvendiğin klasörde** çalışır. Çıktılar yalnız metin ve görsel olarak gösterilir; HTML/JavaScript çıktıları çizilmez. Çıktılar sen kaydedince defter dosyasına yazılır. Her hücrenin yanında **çıktıyı temizle**, **hücreyi çoğalt** (çıktısız kopya) ve **buradan sona kadar çalıştır** düğmeleri vardır.

**SQLite görüntüleyici:** `.db`, `.sqlite`, `.sqlite3`, `.db3` dosyaları tablo listesi ve sonuç tablosuyla açılır. Görünüm **salt okunurdur**: yalnız `SELECT`, `WITH`, `EXPLAIN` çalışır, veritabanı değiştirilemez. Sorgular 5 saniyede durdurulur, en çok 500 satır gösterilir, ikili (BLOB) içerik gösterilmez. Dosya yalnız bu bilgisayarda okunur, hiçbir yere gönderilmez. Sonucu **CSV olarak kaydedebilir** (kayıt penceresiyle, yalnız seçtiğin yere) ya da **panoya kopyalayabilirsin**; dışa aktarma sorguyu yeniden çalıştırır ve ekrandaki 500 satır sınırına takılmaz (en çok 50.000 satır; kesilirse sana söylenir). Excel'de formül olarak çalışmasın diye `=`, `+`, `-`, `@` ile başlayan metin hücrelerinin başına `'` konur. **Sorgu geçmişi** düğmesi bu oturumda çalıştırdığın son 25 sorguyu listeler; geçmiş yalnız bellekte tutulur, uygulamayı kapatınca silinir.

## Gezgin
- Satır içi dosya oluşturma ve yeniden adlandırma
- Sürükle-bırak ile taşıma
- **Çoklu seçim:** Ctrl+tık ekler/çıkarır, Shift+tık aralık seçer, Ctrl+A tümünü seçer, Esc temizler; kopyala, kes, sürükle ve sil toplu çalışır
- **Özellikler ve kopyalama:** sağ tık menüsünden Adı kopyala ve Özellikler (boyut, tarih, öğe sayısı); çoklu seçimde Yolları kopyala. Kısayollar: Alt+Enter Özellikler, Shift+Alt+C yolu kopyala (Ctrl ile göreli yol)
- **Yer imleri listesi:** Git menüsü → Yer imleri… (ya da palette `*`): tüm dosyalardaki yer imlerini arar, seçince satıra gider
- **Sıralama:** gezgin görünüm menüsünden son değiştirilene ya da boyuta göre sıralayabilirsin
- **Gezgin menüsüne görev ekleme:** `.nova/tasks.json` görevine `"explorer": "file"` (ya da `folder`, `any`) ekle; görev sağ tık menüsünde çıkar, komutta `${file}`, `${rel}`, `${dir}`, `${name}` kullanabilirsin (örn. `npx prettier --write ${file}`). Yolunda kabuk özel karakteri olan öğede görev çalışmaz
- **Uzak (SSH) çalışma alanı:** kopyala/yapıştır/çoğalt ve özellikler uzakta da çalışır (sembolik bağlar kopyalanmaz; uzakta kopya Geri al ile geri alınamaz, çünkü sunucuda çöp kutusu yok) Uzak sunucu listesi son kullanıma göre sıralanır, her sunucunun altında en son açtığın klasör görünür ve bağlanınca klasör seçici orada başlar (yol yalnız bu bilgisayarda tutulur). Kayıtlı sunucuyu **kopyala** düğmesiyle çoğaltabilirsin (anahtar dosyası güvenlik için yeniden seçtirilir).
- **Zip'le / Zip'i çıkar:** sağ tık ile seçili öğeleri aynı klasörde `.zip` yaparsın ya da bir `.zip`'i yanına klasör olarak açarsın. Var olanı ezmez; gizli dosyaları ve sembolik bağları arşive almaz; şüpheli arşivleri (klasör dışına yazmaya çalışan, bomba, şifreli) tümden reddeder; Geri al ile geri alınır
- **İçeri aktar:** sağ tık → İçeri aktar… ile dosya/klasörleri yerel seçiciyle çalışma klasörüne kopyalarsın (var olanı ezmez, gizli dosyaları ve sembolik bağları almaz; Geri al ile geri alınır). Sürükle-bırak bilerek yok: güvenlik için kaynak yalnız seçiciden gelir
- **Toplu yeniden adlandırma:** aynı klasörden birkaç öğe seçip sağ tık → Toplu yeniden adlandır; desen `{ad}`, `{ext}`, `{n}`, `{n:3}` (örn. `foto-{n:3}{ext}`), canlı önizleme gösterilir, çakışma varsa uygulanmaz
- **Karşılaştır:** iki dosyayı seçip sağ tık → Seçilenleri karşılaştır; yan yana fark sekmesi açılır (git gerekmez, kaydedilmemiş düzenlemeler dahil)
- **Diskle karşılaştır:** sekmeye sağ tık (ya da palette) → Diskle karşılaştır; kaydedilmemiş içerik ile diskteki dosya yan yana açılır (yalnız satır sonu farkı sayılmaz)
- **Yalnız değişen dosyalar:** gezgin görünüm menüsü (…) → Yalnız değişen dosyalar; Git'te değişenler ve onlara giden klasörler kalır (Git işaretleri açık olmalı)
- **Dosya türüne göre süz:** gezginde Ctrl+F ile açılan filtre kutusuna `ext:ts`, `ext:ts,tsx` ya da `.md` yaz; ad parçasıyla birleştirebilirsin (`ext:ts auth`)
- **Yalnız değişenler kalıcı:** Ayarlar → Dosyalar → "Gezginde yalnız değişen dosyalar" ya da görünüm menüsü; klasör Git deposu değilse ağaç olduğu gibi görünür
- **Değişen dosyalar arasında gez:** komut paleti → Sonraki / Önceki değişen dosya (uçlarda başa/sona sarar; Git durumu ve GitHub hesabı gerekir, yoksa nedenini söyler)
- **Sekme grupları:** komut paleti → Sekme grupları; açık sekmelerini bir adla kaydet, satıra tıklayıp geri yükle, sil ya da Tümünü unut. Yalnız çalışma klasörünün dosya yolları bu cihazda saklanır (içerik değil); geri yüklerken mevcut sekmeler kapanmaz, bulunamayan dosyalar atlanır
- **Değişen dosya gezintisi, ayrıntılar:** Git'in tek satıra daralttığı yeni klasörlerin içindeki dosyalar da gezintiye girer; çalışma klasörün Git deposunun alt klasörüyse yalnız o klasördeki değişiklikler (gezgin işareti, gezinti, arama önayarı) görünür. Kısayollar: Ctrl+Alt+PageDown (sonraki) / Ctrl+Alt+PageUp (önceki); Kısayollar düzenleyicisinden değiştirilebilir
- **Sekme grupları, klasör kapsamı:** kaydederken "Yeni grup yalnız bu klasörde görünsün" seçili gelir (başka klasörde listelenmez); geri yüklerken "grup dışındaki sekmeleri kapat" seçeneği vardır. Kaydedilmemiş sekme varsa Kaydet / Kaydetme / İptal sorulur, İptal'de hiçbir sekme değişmez
- **Süzgeç dışlama ve klasörler:** filtre kutusunda `-ext:map` (ya da `-.map`) o türü gizler, `is:folder` yalnız klasörleri gösterir (`ext:ts -ext:map auth` gibi birleşir)
- **Son değişenleri ara:** Arama → dosya kapsamı → "Son değişenler" ve süre (5 dk, 15 dk, 1 saat, 4 saat, 1 gün); yalnız yerel dosya zamanlarına bakar, 5000 dosyada durur (söyler)
- **Snippet dışa/içe aktarma:** Parçalar penceresinde Dışa aktar / İçe aktar (JSON, en çok 256 KB); metinde anahtar, parola ya da jeton izi varsa uyarır, dışa aktarmak için ikinci kez tıklarsın
- **Seçimi snippet'e dönüştür:** kodu seç, editör bağlam menüsünden "Seçimi snippet'e dönüştür"ü seç; taslak Parçalar penceresinde mevcut parçalara eklenir, Kaydet'e basana dek hiçbir şey yazılmaz.
- **Büyük dosyalar (5 MB ve üstü):** donmadan, salt okunur ve parça parça açılır (başa, önceki, sonraki, sona, yüzdeye atla); düzenleme ve kaydetme kapalıdır, pencerede açıkça yazar. Uzak (SSH) büyük dosyalar bu görünümde açılmaz
- **Kaydedilmedi işareti:** yazdıklarını geri alıp kayıtlı içeriğe dönünce sekmedeki nokta kalkar
- **Girinti çevirme geri alınır:** girintiyi sekmeye/boşluğa çevirip Ctrl+Z yapınca girinti ayarı da eski haline döner (Ctrl+S metni yeniden çevirmez)
- **Sekme sabitleme:** sekmedeki iğneye basınca sekme başa gelir ve Ctrl+W, orta tık ya da X ile kapanmaz; iğneyi tekrar basınca kaldırırsın (yalnız bu cihazda saklanır)
- **Sekme menüsü:** sekmeye sağ tık (klavyede Menü tuşu ya da Shift+F10): Diğerlerini / Sağdakileri / Kaydedilenleri kapat, yolu kopyala, sabitle, sağa böl. Toplu kapatma sabitlenmiş ve kaydedilmemiş sekmeleri atlar
- **Kaydırmayı eşitle:** editör bölünmüşken sekme çubuğundaki ok düğmesi iki grubun kaydırmasını oranlı olarak birlikte hareket ettirir (varsayılan kapalı).
- **Gezinti izi menüsü:** editörün üstündeki yol çubuğunda bir klasöre tıklayınca içeriği listelenir, dosya açabilir ya da alt klasöre girebilirsin; dosya adına tıklayınca dosyadaki bir simgeye atlarsın.
- **Büyük JSON'da yola git:** büyük JSON görüntüleyicisindeki yol kutusu (`$.a.b[3]`) dosyanın tamamını yüklemeden doğrudan düğüme atlar.
- **Parquet önizleme:** `.parquet` dosyaları salt okunur açılır (şema + ilk 200 satır, snappy/gzip). Her şey cihazında kalır.
- **Girinti menüsü:** durum çubuğundaki "Boşluklar: 4" yazısına tıkla: boşluk/sekme, genişlik (2/3/4/8), girintiyi boşluğa ya da sekmeye çevir, dosyadan algıla (yalnız o belge için)
- **Satır ve metin komutları:** komut paletinde (Ctrl+Shift+P) satırları sırala, yinelenenleri sil, ters çevir, boş satırları sil; BÜYÜK/küçük harf, camelCase, snake_case, kebab-case, PascalCase, CONSTANT_CASE. Hepsi tek adımda geri alınır
- **Yer imleri:** Ctrl+Alt+K satıra yer imi koyar/kaldırır, Ctrl+Alt+L sonraki, Ctrl+Alt+J önceki yer imine gider; yalnız bu cihazda saklanır
- **Satır sonu:** durum çubuğundaki LF/CRLF yazısına tıklayınca dosyanın satır sonu çevrilir (geri alınabilir)
- **Klavyeyle seçim:** Shift+Yukarı/Aşağı aralık seçer, Ctrl+Boşluk odaktaki öğeyi ekler/çıkarır; seçim sayısı ekran okuyucuya duyurulur
- **Geri al (Ctrl+Z):** son taşıma, yeniden adlandırma, kopyalama ve yeni dosya/klasör oluşturmayı geri alır (kopya çöp kutusuna gider, kalıcı silme yok)
- **Kopyala / Kes / Yapıştır** (sağ tık ya da Ctrl+C / Ctrl+X / Ctrl+V): uygulama içi panoyla çalışır; kopya yapıştırınca çoğalır, kes yapıştırınca taşınır
- **Ctrl (macOS'ta Option) basılı sürükle-bırak** kopyalar, basılı değilse taşır
- **Çoğalt** (sağ tık): dosya ya da klasörü aynı yerde "ad copy.uzantı" olarak kopyalar; var olanı ezmez, yalnız yerel çalışma klasörü içinde çalışır
- Bulanık filtre ve sıralama
- Yerel **Önerilen** bölümü: sık açılan, birlikte açılan ve Git'te değişen dosyalar (veri cihazdan çıkmaz)

## Akıllı karşılama
Karşılama sayfasında **Senin için** bölümü vardır: kullanımına göre sıralanan üç öneri kartı, kısa "Fark ettiklerim" satırları ve algoritmaları canlı sonuçlarıyla anlatan üç kart (sık ve yakın, sıradaki adım tahmini, günün saati). Her şey bu cihazda hesaplanır. Yalnız özellik adı ve zaman saklanır (dosya adı veya içerik yok), en çok 300 olay ve 30 gün. **Verileri sil** kayıtları temizler, **Kapat** durdurur ve siler.

## Arama ve palet
| Ne | Nasıl |
|---|---|
| Dosya aç | `Ctrl+P` |
| Komut paleti (boş sorguda son kullandığın komutlar önde) | `Ctrl+Shift+P` |
| Satıra git | `Ctrl+G` |
| Snippet | `$` |
| Snippet'leri yedekle / taşı | Snippet düzenleyicisinde Dışa aktar ve İçe aktar (JSON dosyası, en çok 256 KB) |
| Dosyayı belirli satırda aç | `Ctrl+P` → `dosya:satır` (örn. `app.tsx:42`) |
| Projede ara ve değiştir | `Ctrl+Shift+F` |
| Aramayı dosyalarla sınırla | Arama panelinde süzgeç düğmesi: "Dahil edilecek dosyalar" (`src/**, *.ts`) ve "Hariç tutulacak dosyalar" (`**/*.test.ts, docs`); bul-değiştir önizlemesi de bu kapsama uyar; Akıllı/AI aramada ve uzak (SSH) çalışma alanı aramasında da geçerlidir |
| Aramayı açık sekmelerle ya da Git değişiklikleriyle sınırla | Süzgeç düğmesi → Hızlı kapsam: "Yalnız açık sekmeler" / "Git ile değişenler" (Git oturumu yoksa gri ve nedeni yazılı) |
| Markdown'ı HTML olarak kaydet | Önizleme çubuğundaki indir düğmesi (betiksiz tek dosya; PDF için tarayıcıdan Yazdır) |
| Çoklu imleç | `Alt` + tık (Ayarlar → Düzenleyici → İmleç'ten `Ctrl/Cmd` yapılabilir) |
| Projedeki TODO ve FIXME satırları | Komut paleti → "TODO ve FIXME ara" |

**Son klasörler:** Karşılama sayfasında ve boş Gezgin'de her satırın yanındaki X o klasörü listeden çıkarır, üstteki X listeyi temizler. Yalnız bu cihazdaki kayıt silinir; klasörün kendisine dokunulmaz.

**Akıllı arama** üç moddadır: Tam, Akıllı ve AI. Akıllı mod terim genişletme (Türkçe→İngilizce, eş anlamlılar) ve ilgi sıralaması yapar. AI modu yalnız sorgu metnini yerel modele gönderir; dosya adları ve içerik modele gitmez.

- **Uzak klasörde arama (SSH):** Uzak bir klasör açıkken Ctrl+Shift+F yalnız düz metin arar (regex kapalı). Arama SFTP ile, dosya/klasör/boyut/süre sınırları içinde yapılır; büyük klasörlerde sonuç kısmi olabilir ve panel bunu söyler. `.env`, anahtar, ikili dosya ve sembolik bağlar atlanır. İçerik bu makineden dışarı gitmez.

## Yerel geçmiş
Dosya sürümleri bu cihazda tutulur. Ayarlardan kapatılabilir; kapatınca silinir.

## Ayarlar
`Ctrl+,` ile açılır; arama ve canlı önizlemeli tam sayfadır. Tema (koyu/açık/sistem, yüksek kontrast) ve dil buradan değişir. Arapça için sağdan sola yerleşim vardır.

**Markdown önizleme araçları:** önizleme çubuğunda içindekiler (başlığa atla) ve "Editörle birlikte kaydır" düğmesi (varsayılan açık) vardır. Ayarlar'daki **Değiştirilenler** düğmesi yalnız varsayılandan farklı ayarları listeler ve tek seferde sıfırlayabilir.

**Önizleme içeriği:** Markdown önizlemesinde tablolar (sütun hizasıyla), görev listeleri (`- [ ]` / `- [x]`, salt okunur onay kutusu) ve kod bloklarında Kopyala düğmesi bulunur. "Editörle birlikte kaydır" açıkken önizlemeyi kaydırınca editör de ilgili satıra gelir (iki yönlü). HTML olarak kaydedince onay kutuları ☑/☐ yazılır, düğmeler dosyaya girmez.

**Tema dışa/içe aktarma:** Ayarlar > Görünüm'de etkin renk temanı JSON dosyasına yazabilir ya da bir tema dosyası açabilirsin. Açılan tema uygulanmadan önce önizlenir; renk biçimi ve okunabilirlik (metin/zemin kontrastı en az 4.5:1) denetlenir, bozuk dosya reddedilir. Beğenirsen "Özel tema olarak uygula" dersin.

**Tema düzenleyici:** aynı bölümdeki **Temayı düzenle** ile etkin temanın renklerini (zemin, yan çubuk, metin, vurgu, 7 sözdizimi rengi) tek tek değiştirirsin; önizleme ve kontrast oranları anında güncellenir. Metin kontrastı 4,5'in altına inerse kaydedemezsin. Sonuç özel tema yuvalarından birine kaydedilir.

**Tema galerisi:** en çok 5 özel tema yuvan var (Ayarlar > Görünüm > Tema galerisi). Geçerli temanı bir yuvaya kaydedebilir, istediğini tek tıkla uygulayabilir ya da silebilirsin (silmeden ve üzerine yazmadan önce sorulur). İçe aktarılan tema ilk boş yuvaya gider. Temalar yalnız bu cihazda durur.

**Önizlemede dipnot ve tablo sıralama:** Markdown önizlemesi `[^1]` dipnotlarını (metinde numara, altta "Dipnotlar" bölümü, "Metne dön" bağlantısıyla) gösterir; tablo başlığına tıklayınca sütun artan, azalan ve özgün sıraya döner (sayısal sütunlar sayı gibi sıralanır). Sıralama yalnız ekrandadır, dosya değişmez.

**Yalnız değişen ayarları dışa aktar:** Ayarlar > Hakkında'daki düğme yalnız varsayılandan farklı ayarları dosyaya yazar. Kimlik, rıza (analitik), ortak düzenleme sunucusu ve anahtar benzeri ayarlar hiçbir zaman yazılmaz; dosyayı içe aktarınca mevcut ayarların üzerine uygulanır.

## Eklentiler
`Ctrl+Shift+X` ile Open VSX mağazası açılır. Mağazadan **yalnız renk temaları** yüklenir; mağaza eklentilerinin kodu çalışmaz. Ayrıca, Ayarlar → Eklentiler'den "Yerel eklentileri çalıştır (deneysel)" açılırsa (varsayılan kapalı), güvenilen yerel klasördeki `.nova/extensions/<ad>/` eklentileri (`extension.json` + `main.js`) yalıtılmış ortamda çalışır ve komutları komut paletinde görünür. İlk kullanımda onay penceresi çıkar; ayrıntı: Gizlilik ve Güvenlik. Komut paletinde **Eklenti şablonu oluştur** ile `.nova/extensions/<ad>/` altına izinsiz örnek bir eklenti (`extension.json` + `main.js`) yazılır; ad sorulur, yazmadan önce onay istenir, var olan bir klasörün üzerine asla yazılmaz.

## Düzeni özelleştir
Başlıktaki düzen düğmesi (veya Görünüm menüsü ve komut paleti) VS Code benzeri bir pencere açar; ok tuşları ve Enter ile gezilir. Menü, etkinlik, kenar, ikincil (yapay zekâ), panel ve durum çubuğunu aç/kapat; kenar çubuğunu sola/sağa al; komut paletinin konumunu ve düzen yoğunluğunu seç; tam ekran (`F11`), Zen modu (`Ctrl+K Z`, çıkış `Esc Esc`) ve ortalanmış düzeni aç. Sol üstteki geri düğmesi her şeyi varsayılana döndürür.

## Ayrıca bak

[Kısayollar](Kisayollar) · [Git ve GitHub](Git-ve-GitHub) · [Terminal ve Çalıştırma](Terminal-ve-Calistirma)

<!-- vault:lang:start -->
---
🌐 [English](Editor-and-Explorer)
<!-- vault:lang:end -->

## Şablondan yeni proje
**Dosya → Şablondan yeni proje…** (ya da komut paleti): web sayfası, Node.js, Python, REST (.http), Python defteri, Node API, Markdown notları, React + Vite veya Flask şablonunu seç (React ve Flask için kurulumu kendi terminalinde `npm install` / `pip install` ile sen yaparsın), proje adını yaz; üst klasörü sistem penceresinden seçersin. Var olan bir klasörün üzerine **asla yazılmaz**. Komut çalışmaz, ağa çıkılmaz.

## Dev Container
Komut paletinden **Dev Container yapılandırması oluştur** (ya da genişletebileceğin başlangıç Dockerfile'ı için **… (Dockerfile ile)**), sonra **Terminali Dev Container'da aç**. Docker kurulu olmalı. Yalnız hazır `image` (ya da çalışma klasöründeki bir `Dockerfile`, **Dev Container imajını derle** ile) ve portlar okunur; Dockerfile'daki `RUN` adımları derleme sırasında internet erişimiyle proje kodunu çalıştırır, bu yüzden o adımın tam komutu ve Dockerfile özetini gösteren ayrı onayı vardır; kapsayıcı ayrıcalıksız çalışır, yalnız çalışma klasörün bağlanır, yalnız güvendiğin klasörde ve komutu onaylayınca açılır.

## Görüntüleyiciler ve uzak dosyalar
- **CSV/TSV, JSON, görsel:** CSV/JSON/SVG dosyasında araç çubuğundaki tablo düğmesi salt okunur görüntüleyiciyi açar (CSV ızgarası: sıralama, süzme; JSON ağacı: arama, `$.a.b[0]` yol kopyalama). png, jpg, gif, webp görselleri doğrudan açılır (yakınlaştırma, boyut bilgisi, şeffaflık zemini). Büyük dosyalar sınırı aşarsa metin düzenleyicide açılır.
- **Büyük JSON, görsel karşılaştırma, CSV dışa aktarma:** 5 MB üstü JSON dosyasında araç çubuğundaki görüntüleyici düğmesi dosyayı **akışla** açar (en çok 64 MB): dosya diskten parça parça taranır, yalnız açtığın düğümler yüklenir ("Daha fazla yükle"); `C` yolu, `V` değeri kopyalar. Gösterilen diskteki sürümdür. Görselde "Başka bir görselle karşılaştır" (açık sekmelerdeki görseller): **yan yana** (kaydırma ve yakınlaştırma eşli) ya da **üst üste** (kaydırıcı). CSV görüntüleyicide indirme düğmesi, görünen (süzülmüş/sıralı) ya da tüm satırları dosyaya aktarır; `=`, `+`, `-`, `@` ile başlayan metin hücrelerinin başına formül güvenliği için `'` eklenir. SQLite'ta sütun seçip "içerir" ile süzebilirsin (değer sorguya parametre olarak bağlanır; `%` ve `_` düz karakterdir). **Ortak düzenleme:** gezginde bir dosyada kimin olduğu renkli noktalarla görünür (yalnız bu oturumda, zaten paylaşılan durumdan; yeni veri gönderilmez; yalnız aynı dosyadakiler görünür).
- **SFTP aktarma:** Uzak menüsünden "SFTP aktarımları" ya da Gezgin'de uzak dosyaya sağ tık: indir / buraya yükle. İlerleme çubuğu ve iptal vardır; yerel yolu yalnız sistem penceresi seçer. **Klasör** de yüklenip indirilebilir ("Klasör yükle…"; Gezgin'de uzak klasöre sağ tık, "Klasörü SFTP ile indir…"): en çok 5000 dosya, 2000 alt klasör, 16 düzey ve toplam 2 GB; sınır aşılırsa hiçbir şey aktarılmaz. Sembolik bağlar, özel dosyalar ve yüklemede `.env`/anahtar gibi gizli dosyalar atlanır; var olan klasörün üzerine yazılmaz. Dosya ya da klasörü SFTP penceresindeki alana **sürükleyip bırakabilirsin**; göndermeden önce sistem onay penceresi çıkar (klavye için yukarıdaki yükle düğmeleri var). Bağlantı koparsa dosya aktarımı "Kesildi" olur: bağlantı geri gelince **Sürdür** kaldığı yerden devam eder (kaynak değişmediyse ve sunucunun parmak izi aynıysa; aksi halde yarım dosya silinir). Parola saklanmadığı için yeniden bağlanırken tekrar sorulur; ağ geri gelince ajan yönteminde hemen yeniden denenir. Bağlantı koptuğunda açık uzak terminal varsa "Terminalleri yeniden aç" teklifi çıkar. Uzak sunucudaki görseller (en çok 16 MB) görüntüleyicide açılır; içerik diske yazılmaz.

- **Görüntüleyici araçları:** CSV'de sütun genişliği, ilk sütunu sabitleme ve hücre/sütun/görünen satırları kopyalama; JSON'da değer kopyalama (`V`) ve JSONPath süzme (örn. `$.liste[*].ad`); görselde sürükleyerek kaydırma, renk seçici (HEX panoya) ve EXIF özeti (konum varsa uyarı, varsayılan gizli; her şey yerelde okunur); defterde Markdown/HTML dışa aktarma ve hücre çıktısını ayrı kaydetme.
- **SFTP aktarma:** Uzak menüsünden "SFTP aktarımları" ya da Gezgin'de uzak dosyaya sağ tık: indir / buraya yükle. İlerleme çubuğu ve iptal vardır; yerel yolu yalnız sistem penceresi seçer.
- **Otomatik yeniden bağlanma:** SSH kopunca beklemeyle yeniden denenir. Parola saklanmaz; ajan dışında sorulur. Sunucu parmak izi değiştiyse otomatik bağlanılmaz.
- **SQLite:** tablolarda sayfalama, sütun sıralama, şema görünümü, CSV ayırıcı seçimi, JSON olarak kopyala. **Defter:** .py olarak dışa aktar, hücre süresi. **Ortak düzenleme:** katılımcıya git/takip et; takma ad ve renk yalnız bu cihazda.
- **OpenAPI önizleme:** `openapi.yaml`, `swagger.json` gibi dosyalarda görüntüleyici düğmesi işlemleri etikete göre listeler, süzer; bir isteği (ya da görünenlerin hepsini) `.http` dosyası olarak kopyalar (REST Client biçimi, şemadan örnek gövde; ağ isteği yok, kimlik için yalnız `<TOKEN>` yer tutucusu).

## Tüm projede yeniden adlandır (önizlemeli)
Komut paleti → **Sembolü yeniden adlandır (tüm projede, önizlemeli)** (dil sunucusuyla: Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua, YAML): yeni adı yaz, her dosyanın önce/sonra satırlarını incele, dosyaları işaretle ve uygula. Kaydedilmemiş değişikliği olan dosyalar atlanır. TypeScript/JavaScript için editörün kendi F2 yeniden adlandırması kullanılır.

## Büyük JSON içinde ara
Büyük JSON ağaç görünümünde **Anahtar/değer ara** kutusuna yaz: eşleşmeler tüm dosyada bulunur (en çok 50); Enter / Shift+Enter ya da oklarla gezersin.

## Yapay zekâyla satır içi düzenleme
Kodu seç, `Ctrl+K Ctrl+I` bas (ya da sağ tık → Yapay zekâ ile düzenle), değişikliği yaz, farkı incele; kabul et, reddet ya da yeniden dene. Kabul yalnız açık belgeyi değiştirir, `Ctrl+Z` geri alır. Seçim en çok 1500 karakter; gizli dosyalar hiç gönderilmez; yalnız yerel model.

## Yapay zekâyla belge yorumu ekle
İşlev ya da sınıfları seç, sağ tık menüsünden "Belge yorumu ekle (yapay zekâ, eksikse)"yi seç. Yalnız eksik belge yorumları eklenir; kabul etmeden önce farkı incelersin (Ctrl+Z geri alır).

## Yorumdan kod üret
İmleci bir yorum satırına koy (ya da birkaç satır seç), sağ tık menüsünden "Yorumdan kod üret (yapay zekâ)"yı seç. Yorum kalır, uygulama altına eklenir; önce farkı incelersin.

## CPU profil görüntüleyici
`.cpuprofile` dosyasını (Chrome DevTools ya da Node `--cpu-prof`) açınca kendi süresine göre en pahalı işlevleri dosya ve satırıyla, ayrıca birkaç sade ipucunu (sıcak işlev, çöp toplama, boşta kalma) görürsün. Salt okunur; hiçbir şey cihazdan çıkmaz.

## Çalışma alanında sembole git
`Ctrl+T`'ye bas (ya da paletin içine `#` yaz) ve bir sınıf, işlev ya da tür adının bir kısmını yaz. Çalışma alanındaki tanımlar listelenir; Enter dosyayı o satırda açar. Tam bir dil dizini değil, tanım başlatan satırları bulur.

## Paletten yapay zekâ komutları
Komut paletinde `>` yazıp "Yapay zekâ" ara: satır içi düzenleme, açıkla, basitleştir, performans, güvenlik, bu satır neden böyle, belge yorumu, yorumdan kod. Seçimle çalışan eylemler için önce kod seç.

## Kim değiştirdi (Zaman çizelgesi)
Zaman çizelgesinde her sürümün yerine kimin geçtiği görünür: Kullanıcı, Ajan ya da Silme. Tümü / Kullanıcı / Ajan diye süzebilirsin. Ajan düzenlemeleri artık yerel geçmişe de kaydedilir; ajan bir dosyayı değiştirdikten sonra eski haline dönebilirsin. Eski sürümler 'Kullanıcı' görünür.

## Adlandırılmış düzenler
Komut paletinde `>` yazıp "Düzen" ara: Odak (her şey kapalı), İnceleme (Git kenar çubuğu), Hata ayıklama (hata ayıklama kenar çubuğu + terminal) ya da kendi düzenini saklamak için "Mevcut düzeni kaydet". Kayıtlı düzenler aynı listede görünür, oradan silinebilir. Yalnız panellerin açık/kapalı durumu saklanır; açık sekmeler ve panel genişlikleri saklanmaz.

## Maskeli .env değerleri
`.env` dosyalarında `=` sonrasındaki değer gri çubukla kapanır. Bu oturum için görmek istersen komut paletinden ".env gizli değerlerini göster/gizle" çalıştır. Bu yalnız görsel korumadır: seçip kopyalamak değeri yine verir. `.env` dosyaları yapay zekâya hiç gönderilmez.

## Proje beyni (not gezgini)
Proje klasöründe `docs/brain` varsa komut paletinde "Proje beyni" yaz: notları uygulama içinde **salt okunur** gezersin (not içinde tam metin arama, çift köşeli bağlantıyla geçiş, "bu notu anan notlar", içindekiler, bağlantı grafiği (not ve komşuları), açık dosyayı izleyen aksiyon notları, sabitleme ve son açılanlar, "Editörde aç"). Notlar yalnız bu bilgisayarda okunur, hiçbir yere gönderilmez (sabitlenen ve son açılan listeleri yalnız bu bilgisayarın yerel ayarında tutulur); yazma, silme ya da komut çalıştırma yoktur.

- **.editorconfig:** kaydederken "satır sonu boşluklarını kırp" ve "son satır sonu ekle", projedeki `.editorconfig` dosyasına (`trim_trailing_whitespace`, `insert_final_newline`) uyar; tanımlıysa ayarın önüne geçer. Dosya yalnız yerelde okunur.

- **Sekme menüsü:** sağ tıkla "Gezginde göster" dosyayı işletim sisteminin dosya yöneticisinde seçili açar.

- **Ayar araması eşanlamlıları:** "font", "autosave", "prettier", "wrap" gibi İngilizce/Türkçe eşanlamlı terimler doğru ayarı bulur.

- **Eklenti güven özeti:** yüklü eklenti kartı kaynağı, yayıncıyı, yükleme tarihini ve kod çalıştırıp çalıştırmadığını gösterir.

- **Biçimlendirici seçimi:** Ayarlar > Dosyalar > Biçimlendirici ile Prettier, Biome (JS/TS/JSON/CSS) ya da Black (Python) seçilir. Harici araçlar PATH'te kurulu olmalı ve klasör güvenilen olmalı; proje içindeki ikili dosyalar çalıştırılmaz.

- **Metin araçları:** metni seçip sağ tık ya da F1 ile URL, JSON kaçışı ve Base64 kodla/çöz; hatalıysa metne dokunulmaz.

- **Durum çubuğu öğeleri:** Ayarlar > Görünüm'den son commit, girinti, kodlama, satır yazarı ve satır sonu öğelerini tek tek gizleyebilirsin.

- **Güç tasarrufu:** Ayarlar > Görünüm > Güç tasarrufu; Otomatik seçiliyken pildeyken animasyonlar kapanır.

- **Kayıtlı aramalar:** arama panelindeki yer imi düğmesiyle sorguyu, seçenekleri ve kapsamı adla kaydet; tek tıkla yeniden uygula.

- **Son projeleri sabitle:** karşılama ekranında son açılan klasörün yanındaki iğneyle klasörü listenin başına sabitle.

- **Günlük dosyaları:** `.log` dosyaları zaman damgası, seviye (ERROR/WARN/INFO/DEBUG) ve yığın izine göre renklenir.

- **Ek diller:** `.toml`, `.zig` ve `.kdl` dosyaları renklendirilir.

- **Katlama:** komut paletinden tümünü katla/aç, yorum bloklarını katla ve seviye 1-3 komutları kullanılabilir.

- **Hex görünümü:** komut paletinden "Hex görünümü" etkin dosyanın ham baytlarını salt okunur gösterir.

- **Markdown araçları:** Markdown dosyasında sağ tıkla "içindekiler ekle" ve seçili tablo için "tabloyu hizala" kullanılabilir.

- **Katlama ve konum hatırlanır:** Bir dosyayı kapatıp yeniden açtığında imleç, kaydırma ve katlanmış bölümler bu cihazda hatırlanır.

- **.editorconfig girinti ve satır sonu:** `indent_style`, `indent_size`, `tab_width` açılan dosyaya, `end_of_line` kaydederken uygulanır.

- **Süreli davet:** Ayarlar > ortak çalışmada rol (salt okunur / düzenleyebilir) ve süre seçip davet bağlantısı oluştur. Salt-okunur katılımcı yazamaz. Sunucuda `NOVA_SYNC_INVITE_SECRET` tanımlı olmalı.

- **Sembol arama süzgeçleri:** Komut paletinde `#` ile ararken adın yanına `t:class`, `t:function`, `t:type` ve `d:ts` gibi süzgeçler ekleyebilirsin; sonuçlarda tür simgesi görünür.

- **Hata ayıklama:** büyük dizi ve nesneler 200'lük sayfalarla açılır ("Daha fazla göster"); konsolda ↑/↓ ile önceki ifadeler gelir (yalnız bellekte, diske yazılmaz).

- **Ortak oturumda atma:** "Yönetici (atabilir)" rolüyle davet edilen kişi, katılımcı listesinden birini iki tıkla odadan çıkarabilir. Çıkarılan aynı davetle o odaya geri giremez. Listede rol rozetleri görünür.
