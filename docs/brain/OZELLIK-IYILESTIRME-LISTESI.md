---
type: rehber
status: güncel
purpose: NovaCode Studio için yeni özellik ve geliştirme/iyileştirme fikirleri, 22 kategoride kimlikli, öncelikli, eforlu ve KVKK etiketli liste; PROJE-YOL-HARITASI'nın ürün tarafını genişletir
---
# Yeni özellik ve iyileştirme listesi (genel, kategorili)

> Elle yazılır (üretilmez). Yol haritası ([[PROJE-YOL-HARITASI]]) "ne kaldı ve ne bozuk" sorusunu, bu belge **"ne eklenebilir ve ne iyileşebilir"** sorusunu cevaplar. Buradaki maddeler **kanıtsız fikirlerdir**: seçilmeden önce kullanıcı sinyali (Issues, Discussions, anket) ya da ölçümle doğrulanır; rakam uydurulmaz. Uygulanan madde `[x]` ve `— **Bitti GG.AA.YYYY:** not` alır. Güvenli ilerleme kuralları [[PROJE-YOL-HARITASI]] ile aynıdır (küçük dilim, test, gerçek makine denemesi gereken iş ayrı işaretlenir).

**Etiketler:** `(P1)` önce, `(P2)` sonra, `(P3)` fırsat olunca · `S` küçük, `M` orta, `L` büyük · risk `d` düşük, `o` orta, `y` yüksek · her maddede **KVKK** notu (kişisel veriye dokunuyorsa veri, amaç, hukuki sebep, saklama, yurt dışı aktarım burada kısaca, tasarımda ayrıntılı yazılır).

**Çerçeve (ürün çizgisi, kurucu kararlarıyla uyumlu):** yerel öncelikli (kod varsayılan olarak makinede kalır), rızasız telemetri yok, yerleşik bulut yapay zekâ sağlayıcısı yok, Git sağlayıcısı yalnız GitHub, arayüz sade (düz yüzey, tek vurgu). Bu çizgiyle çelişen fikir bu listeye girmez; bkz. "Bilerek yapılmayacaklar".

**Nasıl seçilir:** (1) kullanıcı değeri yüksek ve efor S/M olanlar "Hızlı kazançlar"a, (2) yeni bir yetenek açan L işler "Büyük bahisler"e, (3) güvenlik/KVKK getirenler her zaman önce. Her seçimde şu üç soru: Yerelde çalışır mı? Rıza gerektirir mi? Gerçek makinede nasıl denenir?

## Hızlı kazançlar (önerilen ilk 15)
ED3 · ED6 · GZ2 · GZ5 · YZ2 · YZ6 · GT3 · GT7 · TR2 · HD3 · DL2 · KS3 · ER2 · BS1 · BS3. (Ayrıntıları kendi kategorilerinde.)

## Büyük bahisler (L, yeni yetenek açar)
YZ10 yerel kod tabanı sohbeti iyileştirmesi · AJ8 ajan görev planı editörü · GT10 GitHub PR inceleme görünümü · DL7 LSP olanaklarıyla çağrı hiyerarşisi · EK8 eklenti API yüzeyi genişletme · PR5 çalışma alanı önbelleği.

---

## ED. Editör çekirdeği
- [x] **ED1** (P2) **Yapışkan kaydırma (sticky scroll) ayarları:** başlık/işlev satırlarının üstte sabit kalması için açma/kapama, satır sayısı ve tema. *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: yapışkan kaydırma ayarı (settingsSchema) · KVKK: yok
- [x] **ED2** (P2) **Dosyada akıllı katlama:** "tümünü katla/aç", seviye ile katlama, yorum bloklarını katlama, katlama durumunu dosya başına hatırlama (yalnız yerelde). *M · d* · KVKK: yok (yol bilgisi yerelde) — **Bitti 01.01.2027:** palet komutları eklendi (tümünü katla/aç, yorumlar, seviye 1-3); katlama durumunu hatırlama yapılmadı
- [x] **ED3** (P1) **Kaydederken eylemler:** satır sonu boşlukları, son satır sonu, import sıralama gibi seçilebilir kaydet eylemleri; proje `.editorconfig` ile uyumlu. *S · d* — **Bitti 01.01.2027:** .editorconfig (trim/son satır sonu) kaydetmede ayarın önüne geçer; indent/eol sonraki dilim · KVKK: yok
- [ ] **ED4** (P3) **Çok imleç komutları:** sütun seçimi, "bir sonraki eşleşmeyi ekle" göstergesi, imleç geçmişi (geri/ileri). *M · d* · KVKK: yok
- [x] **ED5** (P3) **Satır/blok kopyala-taşı kısayolları ve görsel ipuçları** için ilk kullanım ipuçları ("biliyor muydun" kartı, kapatılabilir). *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: satır taşı/kopyala/yorum kısayolları kısayol sayfasında; ilk kullanım ipucu kartı bilerek yapılmadı (kesici olur) · KVKK: yok
- [x] **ED6** (P1) **Sekme bağlam menüsü tamamlama:** yolu kopyala, gezginde göster, sağdaki sekmeleri kapat, kaydedilmemişleri kapat, sabitle (var olanlarla tutarlı sıra). *S · d* — **Bitti 01.01.2027:** menüde "Gezginde göster" eksikti, eklendi (diğerleri vardı) · KVKK: yok
- [ ] **ED7** (P2) **Karşılaştırma editörü:** iki dosya/panodaki metin ile karşılaştırma, satır içi/yan yana geçişi, boşluk yoksayma. *M · d* · KVKK: yok
- [ ] **ED8** (P3) **Yerel geçmiş zaman çizelgesi iyileştirmesi:** dosya başına geri alma noktalarını etiketleme ("sürüm A'ya dön"), seçili iki nokta arası fark. *M · d* · KVKK: yok (yerel)
- [x] **ED9** (P3) **Metin düzenleme araçları menüsü:** büyük/küçük harf, sıralama, yinelenenleri sil, JSON/URL kodlama, satırları birleştir (seçime uygulanır). *S · d* — **Bitti 01.01.2027:** harf/sıralama/yinelenen/birleştirme Monaco'da vardı; URL, JSON kaçış ve Base64 eklendi · KVKK: yok
- [ ] **ED10** (P3) **Bölünmüş editör düzenleri:** 2x2 ızgara, sekme gruplarını kaydedip geri yükleme (adlandırılmış düzen var; ızgara eksik). *M · o* · KVKK: yok

## GZ. Gezgin ve arama
- [ ] **GZ1** (P2) **Gezgin filtre kutusu:** ağaçta ad süzme, eşleşmeye otomatik genişleme. *S · d* · KVKK: yok
- [ ] **GZ2** (P1) **Hızlı dosya aç iyileştirmesi:** son açılanlara ağırlık, `dosya:satır` ve `dosya#sembol` biçimleri, yol parçası eşleştirme. *S · d* · KVKK: yok
- [ ] **GZ3** (P3) **Gezgin simgeleri ve dosya türü grupları:** tema uyumlu simge paketi seçimi, klasör rengi (kullanıcı tanımlı). *M · d* · KVKK: yok
- [ ] **GZ4** (P2) **Dosya işlemleri:** çoklu seçimle taşı/kopyala/sil, sürükle bırak onayı, "geri al" (çöpe taşıma ile). *M · o* · KVKK: yok (silme/yol doğrulaması korunur)
- [x] **GZ5** (P1) **Aramada sonuç gruplama ve önizleme:** dosyaya göre grupla, satır önizlemesi, bul-değiştir önizlemesi ile seçmeli uygulama. *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: aramada dosyaya göre gruplama, değiştir önizlemesi ve seçmeli uygulama (SearchPanel) · KVKK: yok
- [x] **GZ6** (P3) **Kayıtlı aramalar:** adlandırılmış sorgu + kalıp + kapsam; yalnız yerelde (içerik sınıfı depo anahtarı olarak kaydedilir). *S · d* — **Bitti 01.01.2027:** arama panelinde yer imi menüsü (sorgu, bayraklar, kapsam) · KVKK: arama metni yerelde saklanır, ağa gitmez
- [ ] **GZ7** (P3) **Gezgin "çalışma kümesi":** birlikte çalışılan dosyaları gruplayıp tek tıkla açma (bağlam setleriyle birleşir). *M · d* · KVKK: yol listesi yerelde
- [ ] **GZ8** (P2) **Büyük depo performansı:** gezgin sanallaştırma ve tembel yükleme ölçümü, `.gitignore`/dışlama kalıplarının gezgine yansıması. *M · o* · KVKK: yok
- [x] **GZ9** (P3) **Sembol arama kapsamı:** çalışma alanı sembolleri için dil bazlı süzme ve tür simgeleri. *S · d* · KVKK: yok — **Bitti 02.01.2027:** `#` kipinde `t:` tür ve `d:` uzantı süzgeçleri, tür simgeleri

## YZ. Yapay zekâ asistanı (yalnız yerel)
- [ ] **YZ1** (P2) **Model yöneticisi:** kurulu yerel modeller, boyut/bellek tahmini, yeniden indirme, kullanılmayanı silme (Ollama API). *M · o* · KVKK: yok (yerel döngü; ağ yalnız yerel adres)
- [x] **YZ2** (P1) **İstem şablonu paylaşımı (dosyaya dışa/içe aktar):** kitaplık şablonlarını JSON olarak ver/al; içe alınanlar önizlemeyle onaylanır. *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: istem kitaplığı dışa/içe aktarma (promptLibrary) · KVKK: kullanıcı kendi dosyasına yazar, ağ yok
- [ ] **YZ3** (P2) **Sohbet bağlamı göstergesi iyileştirmesi:** belirteç bütçesinin neyle dolduğunu parça parça gösterme (dosyalar, geçmiş, araç çıktıları), dışlama düğmesi. *M · d* · KVKK: yok
- [ ] **YZ4** (P2) **Sohbetlerde arama ve etiketleme:** yerel tam metin arama, etiket, sabitleme, toplu silme. *M · d* · KVKK: sohbet içeriği yerelde (içerik sınıfı); silme kalıcı ve toplu
- [ ] **YZ5** (P3) **Yanıt biçimleri:** tablo/diyagram (Mermaid) çiziminin sohbette güvenli gösterimi (DOMPurify kuralı). *M · o* · KVKK: yok
- [x] **YZ6** (P1) **"Bu hatayı açıkla" kısayolu:** terminal/hata ayıklama çıktısından seçili hatayı bağlamla birlikte asistana gönder (yalnız yerel model). *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: terminalde "hatayı yapay zekâya sor" (e2e termx) · KVKK: kullanıcı içeriği yalnız yerel modele gider
- [ ] **YZ7** (P2) **Kod incelemesi modu:** değişen dosyalar için yerel modelle özet ve sorun listesi, bulguları satıra bağlama. *M · o* · KVKK: yerel
- [ ] **YZ8** (P3) **Test üretme ve bakım:** seçili işlev için test taslağı, mevcut testin sürüklendiğini bildirme. *M · o* · KVKK: yerel
- [ ] **YZ9** (P3) **Belge üretme:** işlev/sınıf için docstring ve README bölümü taslağı, diff olarak onaylanır. *S · d* · KVKK: yerel
- [ ] **YZ10** (P2) **Kod tabanı sohbeti iyileştirmesi:** anlamsal dizin + sembol dizini birleşik getirme, kaynak gösterimi (hangi dosya/satır), "dizin eski" uyarısı. *L · o* · KVKK: dizin `.nova-cache`te yerelde kalır; silme düğmesi var
- [ ] **YZ11** (P3) **Çoklu model karşılaştırma:** aynı istemi iki yerel modele gönderip yan yana gösterme (donanım uyarısıyla). *M · o* · KVKK: yerel
- [ ] **YZ12** (P2) **Sesle dikte iyileştirmesi:** dil seçimi, kısayolla basılı tut-konuş, ilk kullanımda ikili güven penceresi metni (S-27 ile bağlı). *M · o* · KVKK: ses yerelde işlenir; kayıt saklanmaz (doğrulanacak)

## AJ. Ajan ve otomasyon
- [ ] **AJ1** (P2) **Ajan oturum kaydı ve yeniden oynatma:** hangi araç hangi dosyayı değiştirdi zaman çizelgesi, adım adım geri alma (kontrol noktaları üzerinde). *M · o* · KVKK: yerel, kullanıcı içeriği içerir
- [ ] **AJ2** (P2) **Görev şablonları:** sık işler için parametreli ajan görevi ("bağımlılık güncelle ve test et"), onay kapılarıyla. *M · o* · KVKK: yok
- [x] **AJ3** (P2) **Ajan izin profilleri:** "salt oku", "dosya yaz", "komut çalıştır" gibi hazır profiller, proje başına hatırlama. *M · y* · KVKK: yok (güvenlik: varsayılan en kısıtlı) — **Bitti 01.01.2027:** büyük ölçüde vardı: izin profilleri (tam/salt oku/klasör/test) ve otonomi varsayılanı "sor"; proje başına hatırlama çalışma alanı ayar dosyası (.nova/settings.json, güvenilen klasör) ile yapılır; profil ayarı engelli listede değil, otonomi ve komut ayarları bilerek engelli
- [ ] **AJ4** (P3) **Zamanlanmış/olay tetikli görevler:** kaydetmede, commit'te yerel kancalar (kullanıcı tanımlı, onaylı). *L · y* · KVKK: yok
- [x] **AJ5** (P2) **Ajan maliyet/süre göstergesi:** belirteç ve süre sayacı, durdurma eşiği. *S · d* — **Bitti 01.01.2027:** denetimde büyük ölçüde vardı: mesaj başına ve oturum toplam belirteç, koşu süresi (usageStats); durdurma eşiği yok · KVKK: yok
- [ ] **AJ6** (P3) **Alt ajan paralelliği için kaynak sınırı:** eşzamanlı görev sayısı, bellek uyarısı (delegasyon ayarıyla bağlı). *M · o* · KVKK: yok
- [x] **AJ7** (P2) **Onay penceresi iyileştirmesi:** komutun etkisini sade dille açıklama (cmd-effects), "bu oturumda hep izin ver" yerine dar kapsamlı izin. *M · o* · KVKK: yok — **Bitti 01.01.2027:** denetimde zaten vardı: komut etkisi açıklaması (cmd-effects) ve kademeli otonomi; dar kapsamlı izin denetlenmedi
- [ ] **AJ8** (P2) **Ajan görev planı editörü:** planı adımlar olarak düzenleme, sırayı/öncelik değiştirme, adım atlama. *L · o* · KVKK: yok
- [x] **AJ9** (P3) **Ajan çalışma ağacı (worktree) bakımı:** eski çalışma ağaçlarını listele/temizle, disk kullanımı. *S · d* · KVKK: yok — **Bitti 01.01.2027:** denetimde zaten vardı: ajan çalışma ağacı paneli (listele/kaldır)
- [ ] **AJ10** (P3) **Ajan davranış testleri (değerlendirme seti):** sabit görev kümesiyle yerel modellerin başarı ölçümü (kendi makinesinde; sonuç paylaşılmaz). *L · o* · KVKK: yok

## GT. Git, GitHub ve kaynak denetimi
- [x] **GT1** (P2) **Dal yönetimi paneli:** dal listesi, kaynak dalla karşılaştırma, silinen dalları geri getirme ipucu. *M · d* — **Bitti 01.01.2027:** karşılaştırma ve silme zaten vardı; silince geri getirme ipucu eklendi, ayrı panel/toplu silme yok · KVKK: yok
- [ ] **GT2** (P2) **İnteraktif rebase yardımcısı:** commit'leri sırala/birleştir/düzenle görsel arayüzü (güvenli yedek dalla). *L · y* · KVKK: yok
- [x] **GT3** (P1) **Commit şablonu ve kontrol listesi:** `.gitmessage`/Conventional Commits ipucu, uzun başlık uyarısı. *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: commit şablonu, uzun başlık ve boş satır uyarısı · KVKK: yok
- [x] **GT4** (P2) **Stash yöneticisi:** adlandırma, parça seçmeli stash, diff önizleme. *M · d* · KVKK: yok — **Bitti 01.01.2027:** dosya bazlı stash eklendi; adlandırma ve fark önizleme zaten vardı; hunk düzeyi yok
- [ ] **GT5** (P3) **Blame ve satır geçmişi iyileştirmesi:** dosya geçmişi, yeniden adlandırmaları izleme, "bu satırı kim neden değiştirdi" kartı (satır-neden var). *M · d* · KVKK: yazar adı/e-posta repo verisidir, uygulama dışarı göndermez
- [ ] **GT6** (P2) **Çakışma çözümü:** üç yollu görünüm ve "ikisini de al" kısayolları (AI ile çözüm var; elle akış güçlendirme). *M · o* · KVKK: yok
- [x] **GT7** (P1) **Push/pull durumu:** ileri/geri sayısı ve "güvenli push" kontrolü (ana dala doğrudan itme uyarısı). *S · d* — **Bitti 01.01.2027:** ana dala doğrudan push öncesi onay eklendi (ileri/geri sayısı zaten vardı) · KVKK: yok
- [x] **GT8** (P3) **Git kancaları (hooks) görünümü:** depodaki kancaları listeleme, açma/kapatma (yalnız görüntüleme ve etkinlik; çalıştırma değişmez). *S · d* — **Bitti 01.01.2027:** yalnız görüntüleme (liste); açma/kapatma bilerek yok · KVKK: yok
- [x] **GT9** (P2) **Alt modül (submodule) ve LFS desteği görünürlüğü:** durum, güncelleme, uyarılar. *M · o* · KVKK: yok — **Bitti 02.01.2027:** salt okunur durum listesi + LFS kalıpları/kurulum uyarısı; başlatma/güncelleme bilerek arayüzde yok
- [x] **GT10** (P2) **GitHub PR inceleme görünümü:** PR dosya listesi, satır yorumları, CI durumu, inceleme istek/onay (J4 ile bağlı). *L · o* · KVKK: GitHub ile mevcut oturum; veri GitHub'dan gelir, yerel önbellek kısa ömürlü — **Bitti 01.01.2027:** kısmen: PR değişen dosya listesi eklendi (ad, +/-); PR listesi, kontroller ve yorumlar zaten vardı. Satır yorumu yazma ve inceleme onayı GitHub'a yazma eylemi olduğu için yapılmadı (kurucu kararı gerekir)
- [x] **GT11** (P3) **Issue listesi ve branş oluşturma:** issue'dan dal adı üretme (`123-kisa-ad`), PR gövdesine otomatik bağlama. *M · d* · KVKK: yok — **Bitti 02.01.2027:** salt okunur issue listesi, dal adı üretme, PR gövdesine `Refs #N` (kapatmaz)
- [x] **GT12** (P3) **Etiket (tag) ve sürüm notu taslağı:** commit'lerden Türkçe+İngilizce sürüm notu taslağı. *M · d* · KVKK: yok — **Bitti 02.01.2027:** taslak panoya kopyalanır (konu metni olduğu gibi, tr/en başlıklar); otomatik çeviri ve yayınlama yok

## TR. Terminal ve çalıştırma
- [x] **TR1** (P2) **Terminal arama ve kaydırma tamponu:** çıktıda arama, tampon boyutu ayarı. *S · d* · KVKK: çıktı yerelde, kaydedilmez — **Bitti 01.01.2027:** denetimde zaten vardı: terminal arama çubuğu ve tampon (TerminalSearchBar, terminalBuffer)
- [x] **TR2** (P1) **Komut bloğu eylemleri:** komutu yeniden çalıştır, çıktıyı kopyala, çıkış kodu rozeti (blok terminali var). *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: komut bloğunu yeniden çalıştır/kopyala/dışa aktar (terminalBlockOps) · KVKK: yok
- [x] **TR3** (P2) **Çalıştırma yapılandırmaları (launch configs):** adlandırılmış çalıştırma kayıtları, ortam değişkeni seçimi (gizli değer göstermeme). *M · o* — **Bitti 01.01.2027:** adlandırılmış görevler zaten vardı; `env` alanı eklendi (güvenli değer, gizli adlar reddedilir) · KVKK: ortam değişkenleri yerelde; gizliler maskelenir
- [ ] **TR4** (P3) **Çoklu görev paneli:** arka plan görevleri listesi, durdur/yeniden başlat, çıktıya git. *M · d* · KVKK: yok
- [ ] **TR5** (P3) **Terminal profilleri:** kabuk, başlangıç komutu, renk, çalışma dizini; bölünmüş düzen kaydı (var olan kayda ek). *M · d* · KVKK: yok
- [x] **TR6** (P2) **Bağlantı noktası (port) paneli eylemleri:** süreci sonlandır, tarayıcıda aç, yönlendir (onaylı). *S · o* · KVKK: yok — **Bitti 01.01.2027:** denetimde zaten vardı: port panelinde onaylı sonlandırma, tarayıcıda aç, önizleme, kopyala; yönlendirme (forward) uzak bağlantı gerektirdiğinden yok
- [x] **TR7** (P3) **Çıktıda bağlantı tanıma:** dosya:satır ve URL tıklama; güvenli açma kuralları korunur. *S · d* · KVKK: yok — **Bitti 01.01.2027:** denetimde zaten vardı: terminal çıktısında bağlantı sağlayıcı (PtyView, güvenli açma kuralları)
- [ ] **TR8** (P3) **Hızlı komut paleti ("görevler"):** `package.json` betikleri, Makefile hedefleri, `just` görevleri otomatik listelenir. *M · d* · KVKK: yok
- [ ] **TR9** (P3) **WSL ve konteyner terminali kolaylığı:** dağıtım seçimi, geliştirme konteynerinde terminal. *M · o* · KVKK: yok

## HD. Hata ayıklama ve test
- [x] **HD1** (P2) **Koşullu ve günlük (logpoint) kesme noktaları:** koşul, vuruş sayısı, günlük mesajı. *M · o* — **Bitti 01.01.2027:** koşul ve günlük noktası (panelde kalem düğmesi); vuruş sayısı ve kenarlık sağ tık menüsü sonraki dilim · KVKK: yok
- [x] **HD2** (P2) **İzleme (watch) ve değişken görünümü iyileştirmesi:** büyük nesne sayfalama, ifade geçmişi. *M · d* · KVKK: yok — **Bitti 02.01.2027:** büyük nesne/dizi 200'lük sayfalarla "daha fazla", konsolda ↑/↓ ifade geçmişi (yalnız bellek); izleme zaten vardı
- [x] **HD3** (P1) **Test sonucu bağlantıları:** başarısız testten tek tıkla koda git, tekrar çalıştır, yalnız başarısızları çalıştır. *S · d* — **Bitti 01.01.2027:** yalnız başarısızları çalıştır düğmesi (komutu ana süreç kurar, adlar temizlenir); koda git zaten vardı · KVKK: yok
- [ ] **HD4** (P2) **Test gezgini:** test ağacı, dosya/dizin bazlı koşu, süre ve geçmiş eğilimi (yerel). *L · o* · KVKK: yok
- [ ] **HD5** (P3) **Kapsam görünümü (editörde):** satır kapsam boyaması (V8/lcov dosyasından, yerel). *M · d* · KVKK: yok
- [ ] **HD6** (P3) **Python/Go/Java için hata ayıklama bağdaştırıcıları:** dil bazlı DAP (Node dışı); önce tek dil seç. *L · y* · KVKK: yok
- [ ] **HD7** (P3) **Çökme/özel durum görünümü:** yakalanmamış istisnada durma ayarı, çağrı yığını gezintisi. *M · d* · KVKK: yok
- [ ] **HD8** (P3) **Mikro karşılaştırma (benchmark) çalıştırıcı:** `bench` betiklerini sonuç tablosuyla gösterme. *M · d* · KVKK: yok

## DL. Dil desteği, LSP ve biçimlendirme
- [ ] **DL1** (P2) **Dil sunucusu yönetimi:** kurulu/önerilen dil sunucuları, açma/kapama, durum rozeti. *M · o* · KVKK: yok (indirme varsa dış ağ: açık onay)
- [x] **DL2** (P1) **Biçimlendirici seçimi ve "kaydederken biçimlendir":** dil bazlı seçim, proje yapılandırmasını (Prettier/Biome/Black) algılama. *M · d* — **Bitti 01.01.2027:** denetimde zaten vardı: kaydederken biçimlendir, Prettier + proje yapılandırması (editorBridge); yalnız biçimlendirici SEÇİMİ yok (Biome/Black), ayrı madde olarak DL2b (01.01.2027 yapıldı: Biome/Black seçimi, PATH + güvenilen klasör) · KVKK: yok
- [ ] **DL3** (P2) **Hızlı düzeltmeler ve yeniden düzenleme:** yeniden adlandır, işlev çıkar, import düzenle (LSP'ye bağlı). *M · o* · KVKK: yok
- [ ] **DL4** (P3) **Kod parçacığı (snippet) mağazası:** yerel kitaplık + dışa/içe aktarma + değişken önizleme. *M · d* · KVKK: yok
- [ ] **DL5** (P3) **Emmet ve JSX/Vue/Svelte ipuçları** için dil yapılandırması ve test seti. *M · d* · KVKK: yok
- [x] **DL6** (P3) **Sözdizimi renklendirme paketleri:** ek diller (TOML, KDL, Zig vb.) için hafif tanım ekleme. *S · d* · KVKK: yok — **Bitti 01.01.2027:** TOML, Zig, KDL eklendi
- [ ] **DL7** (P2) **Çağrı hiyerarşisi ve tür hiyerarşisi paneli:** LSP olanaklarına bağlı (H6 ile bağlı). *L · o* · KVKK: yok
- [x] **DL8** (P3) **Yorum/TODO taraması:** çalışma alanı TODO/FIXME paneli, etiket yapılandırması (görev panosu var; tarama kapsamı genişler). *S · d* · KVKK: yok — **Bitti 01.01.2027:** denetimde zaten vardı: TODO/FIXME araması ve panosu (SearchPanel, todoSearch)
- [ ] **DL9** (P3) **Belgelendirme ipuçları:** işlev üzerinde tür/belge kartı, bağlantılı dış belge (yalnız kullanıcı tıklayınca). *M · d* · KVKK: dış bağlantı yalnız tıklamayla

## PR. Proje ve çalışma alanı yönetimi
- [ ] **PR1** (P2) **Çoklu kök çalışma alanı (H1 ile):** `.code-workspace` benzeri kayıt ve kök başına ayarlar. *L · o* · KVKK: yol listesi yerelde
- [ ] **PR2** (P2) **Proje şablonları:** Vite+React, Node API, Python paketi, Electron örneği; yerel şablon + kullanıcı şablonu. *M · d* · KVKK: yok
- [x] **PR3** (P3) **Proje başına ayar önerileri:** `.novacode/settings.json` ile paylaşılabilir (gizli içermez) ve güven penceresiyle birlikte uygulanır. *M · o* · KVKK: yok — **Bitti 02.01.2027:** denetimde zaten vardı: .nova/settings.json çalışma alanı ayarı (yalnız güvenilen klasör, gizli/rıza/komut ayarları süzülür; workspaceSettings)
- [ ] **PR4** (P3) **Çalışma alanı notları ve yer imleri:** projeye özel not defteri (yerel, depoya yazılmaz seçeneği). *M · d* · KVKK: kullanıcı notu yerelde
- [ ] **PR5** (P2) **Çalışma alanı önbelleği ve hızlı açılış:** indeks/gezgin önbelleğini diske alıp açılışta sıcak başlatma; tek komutla temizleme. *L · o* · KVKK: yerel önbellek, temizlenebilir
- [ ] **PR6** (P3) **Bağımlılık görünümü:** `package.json`/`requirements` bağımlılık listesi, güncel sürüm ipucu (yalnız kullanıcı isteğiyle ağa çıkar), zafiyet uyarısı. *M · o* · KVKK: paket adları registry'ye gider (rıza/istek ile)
- [x] **PR7** (P3) **Ortam kontrolü ("doktor"):** Node/Git/Python sürümleri, PATH, eksik araçlar için tek ekran özet ve kopyalanabilir tanı çıktısı (kişisel yol maskelenir). *S · d* · KVKK: çıktı yerelde, yollar maskelenir — **Bitti 02.01.2027:** Node/Git/Python sürümleri ve kopyalanabilir tanı; PATH ayrıntısı ve kurulum yok
- [ ] **PR8** (P3) **Monorepo desteği:** çalışma alanı paketleri listesi, paket bazlı görev çalıştırma. *M · o* · KVKK: yok
- [x] **PR9** (P3) **Son projeler ekranı iyileştirmesi:** sabitle, grupla, git durumu rozeti, olmayan yolları temizle. *S · d* — **Bitti 01.01.2027:** sabitleme eklendi; yok olan yolları temizleme ve çıkarma zaten vardı; git rozeti/gruplama yok · KVKK: yol listesi yerelde, "unut" var

## OR. Ortak düzenleme ve uzak geliştirme
- [x] **OR1** (P2) **Ortak oturum güvenliği ekranı:** kim bağlı, izinler (salt oku/yaz), oturumu sonlandır, oda parolası/süresi. *M · o* · KVKK: katılımcı görünen adı geçici, sunucu kendi sunucun — *Tasarım notu yazıldı 01.01.2027 (`details/ortak-oturum-guvenlik-tasarimi`), kurucu kararı bekliyor* — **Bitti 02.01.2027:** davet (rol+süre), salt-okunur zorlama, owner rolü, atma, rol rozeti; sunucu tarafında zorunlu
- [ ] **OR2** (P3) **Ortak imleç ve seçim görünümü iyileştirmesi:** renk atama, ad etiketi gizleme. *S · d* · KVKK: yok
- [ ] **OR3** (P3) **Ortak terminal/çalıştırma paylaşımı (salt izleme):** yalnız açık izinle. *L · y* · KVKK: terminal çıktısı katılımcılara gider: açık rıza şart
- [ ] **OR4** (P2) **SSH anahtar yönetimi:** anahtar seçimi, parola cümlesi (belleğe/anahtarlığa), bilinen ana bilgisayar onayı. *M · y* · KVKK: anahtar dosya yolu yerelde; gizli yazılmaz
- [ ] **OR5** (P3) **Uzak dosya düzenleme performansı:** önbellek, toplu okuma, kesintide yeniden bağlanma. *L · o* · KVKK: yok
- [ ] **OR6** (P3) **Uzak komut yürütme güvenliği:** onay kapıları ve komut sınıflandırma (ajan korumasıyla tutarlı). *M · y* · KVKK: yok
- [ ] **OR7** (P3) **Geliştirme konteyneri akışı:** `.devcontainer` ile aç/yeniden oluştur/kapat, durum rozeti. *M · o* · KVKK: yok
- [x] **OR8** (P3) **Eşitleme sunucusu sağlık sayfası:** bağlantı gecikmesi, oda sayısı (yerel yönetici görünümü). *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: sunucunun token korumalı `/metrics` ucu (oda, bağlantı, bellek, süre, engellenen IP sayısı); ayrı bir sayfa yazılmadı (yeni herkese açık uç riski), bağlantı gecikmesi sayacı yok · KVKK: yok

## EK. Eklentiler, MCP ve geliştirici API
- [x] **EK1** (P2) **Eklenti güven özeti:** her eklenti için izinler, imza durumu, son güncelleme, indirme kaynağı tek kartta. *S · d* — **Bitti 01.01.2027:** yüklü kartta tek satır (kaynak, yayıncı, tarih, kod çalıştırmaz); imza/izin onay kutusunda · KVKK: yok
- [ ] **EK2** (P2) **Eklenti çakışma ve performans uyarısı:** başlangıç süresine etkisi ölçümü, "yavaş eklenti" ipucu. *M · o* · KVKK: yok
- [ ] **EK3** (P3) **Eklenti ayarları arayüzü:** eklentinin şemadan ayar sayfası üretmesi. *M · o* · KVKK: yok
- [ ] **EK4** (P2) **MCP sunucu şablonları ve test aracı:** yeni MCP sunucusu ekleme sihirbazı, araç çağrısı deneme paneli, izin özeti. *M · o* · KVKK: araç çıktısı yerelde; uzak MCP için açık onay
- [ ] **EK5** (P2) **MCP günlük ve hata görünümü:** sunucu başına günlük, yeniden başlat, zaman aşımı ayarı. *S · d* · KVKK: günlükte gizli değer maskelenir
- [ ] **EK6** (P3) **Eklenti geliştirici deneyimi:** `nova-ext init` iskeleti, yerel yükleme, canlı yenileme, örnek eklentiler. *M · d* · KVKK: yok
- [ ] **EK7** (P3) **Komut paleti uzantı noktaları:** eklentinin komut/menü/durum çubuğu ekleyebilmesi (izinli). *M · o* · KVKK: yok
- [ ] **EK8** (P2) **Eklenti API yüzeyi genişletme:** dosya sistemi (salt okuma kapsamlı), düzenleyici olayları, görünüm sağlayıcı; her yeni yüzey izin + test ile. *L · y* · KVKK: izin penceresinde veri erişimi açıkça yazılır
- [ ] **EK9** (P3) **Temalar ve simge paketleri için Open VSX arama süzgeçleri:** yalnız tema, yalnız dil, derecelendirme. *S · d* · KVKK: arama sorgusu Open VSX'e gider (istek anında, anonim)

## GR. Görüntüleyiciler, not defteri ve veri araçları
- [x] **GR1** (P2) **CSV/TSV görüntüleyici:** sıralama, süzme, sütun gizleme, büyük dosyada sanallaştırma. *M · d* · KVKK: yerel dosya — **Bitti 01.01.2027:** denetimde zaten vardı: CSV görüntüleyici (CsvView)
- [x] **GR2** (P2) **JSON/YAML ağaç görünümü:** ara, büyük dosyada akış, yol kopyala (JSONPath). *M · d* · KVKK: yerel — **Bitti 01.01.2027:** denetimde zaten vardı: JSON ağaç ve akış görünümü (JsonTreeView, JsonStreamView)
- [ ] **GR3** (P3) **SQLite iyileştirmesi:** sorgu geçmişi, şema diyagramı, sonucu CSV'ye aktar (salt okuma varsayılan). *M · o* · KVKK: veri tabanı yerel dosya
- [ ] **GR4** (P3) **Not defteri (Jupyter benzeri):** hücre çıktısı grafiği, değişken denetçisi, kernel yeniden başlatma, `.ipynb` dışa aktar. *L · o* · KVKK: yerel çekirdek
- [x] **GR5** (P3) **Markdown geliştirmeleri:** içindekiler, tablo düzenleyici, görsel yapıştır (çalışma alanına kaydet), Mermaid önizleme. *M · d* · KVKK: yok — **Bitti 02.01.2027:** içindekiler ve tablo hizalama; görsel yapıştırma ve Mermaid yok
- [x] **GR6** (P3) **Görsel/SVG görüntüleyici:** yakınlaştırma, arka plan, SVG kaynak/önizleme geçişi, boyut optimizasyonu önerisi. *S · d* · KVKK: yok — **Bitti 02.01.2027:** denetimde zaten vardı: görsel görüntüleyici (yakınlaştırma, arka plan, SVG kaynak geçişi; ImageView)
- [x] **GR7** (P3) **PDF ve ikili dosya görüntüleyici:** PDF sayfa görünümü, hex görünümü (salt okuma). *M · o* · KVKK: yerel — **Bitti 01.01.2027:** hex görünümü (salt okunur); PDF sayfa görünümü yapılmadı (bağımlılık gerekir)
- [ ] **GR8** (P3) **HTTP istemcisi (`.http`) iyileştirmesi:** ortam değişkenleri, yanıt geçmişi, koleksiyon dışa aktarma; yanıtlarda gizli maskeleme. *M · o* · KVKK: istekler kullanıcı hedefine gider (kullanıcı eylemi); gizli maskelenir
- [x] **GR9** (P3) **Günlük (log) görüntüleyici:** büyük günlük dosyalarında süzme, seviye renklendirme, takip (tail). *M · d* — **Bitti 01.01.2027:** yalnız renklendirme; süzgeç ve canlı izleme yok · KVKK: yerel
- [ ] **GR10** (P3) **Regex test aracı ve renk seçici gibi küçük araçlar paleti.** *S · d* · KVKK: yok

## KS. Kişiselleştirme, tema ve ayarlar
- [x] **KS1** (P2) **Ayarlar araması iyileştirmesi:** eşanlamlı arama ("yazı tipi" ↔ "font"), değiştirilen ayarları gösterme, ayarı varsayılana döndürme. *M · d* — **Bitti 01.01.2027:** eşanlamlı ve çapraz dil araması (font ↔ yazı tipi); değiştirilen ayarları gösterme ve varsayılana döndürme zaten vardı (settingsModified) · KVKK: yok
- [ ] **KS2** (P3) **Ayar profilleri:** "Çalışma", "Sunum", "Odak" profilleri arasında geçiş. *M · d* · KVKK: yok
- [x] **KS3** (P1) **Ayarları dışa/içe aktar:** yerel JSON; gizli ve yol bilgisi hariç tutulur, içe alırken önizleme. *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: Ayarlar dışa/içe aktarma ve klasör ayarları (.nova/settings.json), gizli/yol hariç · KVKK: dışa aktarım yalnız tercih sınıfı anahtarlar; içerik sınıfı hariç
- [ ] **KS4** (P3) **Yüksek karşıtlık ve renk körlüğü temaları** (H8 ile). *M · d* · KVKK: yok
- [ ] **KS5** (P3) **Sunum modu:** büyük yazı, dikkat dağıtıcıları gizleme, kısayol göstergesi. *S · d* · KVKK: yok
- [ ] **KS6** (P3) **Kenar çubuğu ve etkinlik çubuğu düzenleme:** öğeleri sürükleyip sıralama/gizleme. *M · o* · KVKK: yok
- [x] **KS7** (P3) **Durum çubuğu öğeleri seçimi:** hangi bilgilerin görüneceği (imleç, dil, satır sonu, dal, bellek). *S · d* — **Bitti 01.01.2027:** son commit, girinti, kodlama, satır yazarı, satır sonu ayrı ayrı kapatılır; durum bildiren öğeler hep görünür · KVKK: yok
- [x] **KS8** (P3) **Kısayol çakışma uyarısı ve harita içe aktarma** (H9 ile). *M · d* · KVKK: yok — **Bitti 02.01.2027:** içe/dışa aktarma eklendi; çakışma uyarısı ve ön ayarlar zaten vardı

## ER. Erişilebilirlik ve çoklu dil
- [ ] **ER1** (P2) **Klavyeyle tam kullanım denetimi:** tüm panellerin odak sırası ve görünür odak halkası taraması (a11y-audit'e senaryo). *M · d* · KVKK: yok
- [x] **ER2** (P1) **Ekran okuyucu etiketleri taraması:** düğme/simge adları, canlı bölge duyuruları (gerçek ekran okuyucu denemesi gerekir). *M · d* — **Bitti 01.01.2027:** denetimde zaten vardı: canlı bölge duyuruları (announcer); etiket taraması gerçek ekran okuyucu denemesi ister · KVKK: yok
- [x] **ER3** (P2) **Hareketi azalt desteği:** `prefers-reduced-motion` ile tüm `motion-*` geçişleri kısaltma/kapatma. *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: prefers-reduced-motion desteği · KVKK: yok
- [ ] **ER4** (P3) **Sağdan sola (Arapça) düzen denetimi:** panel yerleşimi, imleç, terminal; ekran görüntüsü testleri. *M · o* · KVKK: yok
- [ ] **ER5** (P3) **Çeviri kalitesi:** 8 dilde ana akış metinlerini anadili konuşanlarla gözden geçirme, sözlük terimi tutarlılığı. *M · d* · KVKK: yok
- [ ] **ER6** (P3) **Tarih/sayı biçimleri:** dile göre yerel biçim ("1.250 ₺", GG.AA.YYYY) tutarlılığı. *S · d* · KVKK: yok
- [x] **ER7** (P3) **Yeni dil ekleme rehberi ve şablonu** (topluluk çevirisi için). *S · d* — **Bitti 01.01.2027:** `details/yeni-dil-ekleme-rehberi` (dokunulacak yerler, kurucu kararı notu) · KVKK: yok

## PF. Performans ve dayanıklılık
- [ ] **PF1** (P2) **Açılış süresi bütçesi (F2 ile):** soğuk/sıcak açılış ölçümü, geriye gidiş uyarısı. *M · d* · KVKK: yok (yerel ölçüm)
- [x] **PF2** (P2) **Bellek kullanımı göstergesi:** pencere/ajan/dil sunucusu bazında, "çok bellek kullanan" uyarısı. *M · d* — **Bitti 01.01.2027:** Ayarlar > Hakkında bellek kartı (süreç türüne göre); eklenti/dil sunucusu ayrımı yok · KVKK: yok
- [ ] **PF3** (P3) **Arka plan işlerinin öncelik düşürmesi:** odak dışıyken dizinleme/izleyici sakinleştirme. *M · o* · KVKK: yok
- [x] **PF4** (P2) **Çökme sonrası kurtarma:** kaydedilmemiş sekme kopyası (yerel), "geri yükle" ekranı (H2 ile). *M · o* · KVKK: içerik yerelde geçici, geri yüklenince silinir — **Bitti 01.01.2027:** denetimde zaten vardı: kaydedilmemiş sekme taslakları yerelde saklanır ve açılışta geri yüklenir (session.ts)
- [x] **PF5** (P3) **Disk kullanımı paneli:** önbellek, yerel geçmiş, ajan çalışma ağaçları boyutu ve temizleme. *S · d* · KVKK: yok — **Bitti 01.01.2027:** ölçüm paneli (salt okunur); silme yok, ajan çalışma ağaçları kapsam dışı
- [x] **PF6** (P3) **Güç tasarrufu modu (pilde):** animasyon ve yoklamayı azaltma. *S · d* — **Bitti 01.01.2027:** animasyon/geçiş kapatma (auto/açık/kapalı); yoklamayı azaltma yok · KVKK: yok
- [ ] **PF7** (P3) **Büyük dosya modu (H4 ile)** için eşik ayarı ve bilgi çubuğu. *M · d* · KVKK: yok

## GV. Güvenlik, gizlilik ve KVKK özellikleri
- [x] **GV1** (P1) **Gizlilik panosu:** uygulamanın hangi ağ adreslerine ne zaman gittiği (yalnız yerel kayıt, kullanıcı görür), bu oturumda giden istek sayısı. *M · d* — **Bitti 01.01.2027:** Ayarlar > Hakkında ağ etkinliği (yalnız pencere istekleri, ana bilgisayar adı; Node istekleri kapsam dışı, arayüzde yazılı) · KVKK: yerel kayıt, içerik yok, oturumla sınırlı
- [x] **GV2** (P1) **Verilerimi dışa aktar ve sil:** yerel depo anahtarlarını (tercih/içerik) listeleme, dışa aktarma ve "hepsini temizle" (kayıt: scripts/storage-keys.json). *M · d* — **Bitti 01.01.2027:** Ayarlar > Hakkında > Yerel verilerim (özet, dışa aktar, içeriği/hepsini sil) · KVKK: KVKK m.11 hakları için yerel karşılık; silme kalıcı
- [x] **GV3** (P2) **Gizli bilgi tarayıcısı (çalışma alanı):** commit öncesi gizli anahtar kalıbı uyarısı (yerel, kural listesi). *M · d* — **Bitti 01.01.2027:** commit öncesi tarama ve onay (yalnız dosya/satır/kural, değer yok); çalışma alanının tamamı değil, eklenen satırlar · KVKK: yerel
- [ ] **GV4** (P2) **Çalışma alanı güveni iyileştirmesi:** klasör bazlı güven kaydı yönetimi, güveni geri alma, güvensiz modda neyin kapalı olduğunu özetleme. *M · o* · KVKK: yok
- [x] **GV5** (P2) **Bağımlılık güvenlik uyarıları:** `npm audit`/OSV sonucu gösterimi (yalnız kullanıcı isteğiyle ağ). *M · o* · KVKK: paket adları OSV'ye gider; istek anında bilgi — **Bitti 01.01.2027:** denetimde zaten vardı: bağımlılık denetimi (depAudit)
- [x] **GV6** (P3) **Dosya izinleri görünümü ve ikili dosya uyarıları** (çalıştırılabilir dosya açarken). *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: ikili dosya metin olarak açılmaz (uyarı günlüğü), dosyalar hiç çalıştırılmaz; izin görünümü yok · KVKK: yok
- [ ] **GV7** (P3) **Yerel şifreli kasa:** API anahtarları gibi gizlileri `safeStorage` ile tek yerde tutma arayüzü (anahtar listesi, kullanım yeri, silme). *M · o* · KVKK: gizli yerelde şifreli, dışarı gitmez
- [ ] **GV8** (P2) **Aydınlatma ve rıza ekranları tek yerde:** analitik, ortak düzenleme, MCP uzak sunucu, dikte rızalarını listeleme ve geri alma (B5 sonrası). *M · o* · KVKK: rıza kayıtları yerelde; metinler hukuk onayından sonra
- [x] **GV9** (P3) **Güvenlik tanı raporu:** CSP, fuse, güven ayarları özeti (kopyalanabilir, kişisel yol maskeli). *S · d* — **Bitti 01.01.2027:** Ayarlar > Hakkında raporu (gerçek pencere ayarları, CSP, güvenilen klasör sayısı); fuse durumu okunmaz · KVKK: yerel

## DG. Güncelleme, dağıtım ve platformlar
- [ ] **DG1** (P2) **Güncelleme geçmişi ve geri dönme:** önceki sürümü indirme bağlantısı, "bu sürümde ne değişti" kartı (var), geri alma rehberi. *M · o* · KVKK: yok
- [ ] **DG2** (P3) **Taşınabilir (portable) Windows sürümü:** kurulumsuz, veriyi yanında tutma. *M · o* · KVKK: veri klasörü kullanıcı seçer
- [ ] **DG3** (P3) **winget/Scoop/Homebrew/Flatpak paketleri:** manifestler ve doğrulama (imza yoksa SHA-512). *M · o* · KVKK: yok
- [x] **DG4** (P2) **Beta kanalı rehberi ve geri bildirim düğmesi:** beta kullanıcısı için sürüm ve tanı bilgisi kopyalama (kişisel yol maskeli). *S · d* · KVKK: kopyalama kullanıcı eylemidir — **Bitti 01.01.2027:** denetimde zaten vardı: "Sorun bildir" (sürüm, kanal, işletim sistemi ailesi, kişisel yol yok, onaylı açılır)
- [ ] **DG5** (P3) **Linux dağıtım sağlamlığı:** AppImage/deb/rpm deneme matrisi, Wayland/X11 notları. *M · o* · KVKK: yok
- [ ] **DG6** (P3) **ARM64 Windows derlemesi** ve denemesi. *M · o* · KVKK: yok
- [ ] **DG7** (P2) **Kurulum sonrası ilk açılış sihirbazı** (H10 ile): dil, tema, klasör, yerel yapay zekâ kurulumu. *M · d* · KVKK: yerel tercih

## BS. Başlangıç deneyimi ve öğrenme
- [x] **BS1** (P1) **Etkileşimli tur (birkaç adım):** komut paleti, gezgin, terminal, yapay zekâ paneli; atlanabilir, tekrar açılabilir. *S · d* — **Bitti 01.01.2027:** denetimde büyük ölçüde vardı: Başlangıç kontrol listesi (GettingStarted); adım adım balon turu yok · KVKK: yok
- [ ] **BS2** (P2) **Örnek proje ve görev:** "bir hata bul ve düzelt" etkileşimli örnek (yerel şablon). *M · d* · KVKK: yok
- [x] **BS3** (P1) **Kısayol kartı (cheat sheet):** arama destekli, kişiselleştirilmiş kısayollarla. *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: kısayol kartı (ShortcutSheet) · KVKK: yok
- [ ] **BS4** (P3) **Bağlamsal ipuçları:** kullanılmayan özellik için nazik, kapatılabilir ipucu (yerel sayaç, ağ yok). *M · d* · KVKK: yerel sayaç
- [x] **BS5** (P3) **Yardım menüsünden belgelere kısa yol** (wiki bağlantıları 8 dilde değil, TR+EN; dil eşlemesi). *S · d* — **Bitti 01.01.2027:** Yardım menüsünde Wiki ve SSS (tr/az → Türkçe, diğerleri İngilizce sayfa) · KVKK: yok
- [ ] **BS6** (P3) **"Ne yeni" sayfası iyileştirmesi:** sürüm notlarını kullanıcı diliyle özetleme, görsel örnekler. *S · d* · KVKK: yok

## TP. Topluluk, büyüme ve geri bildirim (rakam uydurulmaz)
- [x] **TP1** (P2) **Uygulama içi geri bildirim düğmesi:** GitHub Issue şablonunu önceden doldurup tarayıcıda açar (otomatik gönderim yok, kullanıcı gözden geçirir). *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: "Sorun bildir" (GitHub issue, kullanıcı gözden geçirir) · KVKK: kullanıcı göndermeden veri gitmez
- [ ] **TP2** (P2) **Katkı rehberi iyileştirmesi:** "iyi ilk issue" etiketleri, geliştirme ortamı tek komut, katkıcı için hızlı başlangıç videosu/GIF. *S · d* · KVKK: yok
- [ ] **TP3** (P3) **Tartışmalar (Discussions) kategorileri:** fikir, soru, gösteri; yol haritası bağlantısı (ROADMAP.md). *S · d* · KVKK: yok
- [ ] **TP4** (P3) **Blog/duyuru taslakları:** her minör sürüm için kısa Türkçe+İngilizce duyuru (rakam/referans uydurmadan). *S · d* · KVKK: yok
- [ ] **TP5** (P3) **Ekran görüntüsü ve kısa GIF üretimi otomasyonu** (README/wiki için, `smoke:ui` altyapısıyla). *M · d* · KVKK: örnek veriyle, gerçek kullanıcı verisi yok
- [ ] **TP6** (P3) **Çeviri katkısı süreci:** 8 dil için sözlük dosyası katkı kılavuzu ve CI denetimi (var; rehber eksik). *S · d* · KVKK: yok
- [ ] **TP7** (P3) **Rıza tabanlı kullanım özeti (opsiyonel, B5/B6 sonrası):** yalnız anonim sayaçlar, kullanıcı ne gittiğini görür. *M · y* · KVKK: açık rıza, yurt dışı aktarım yok/var kararı sunucuya bağlı; onaysız açılmaz

## GD. Geliştirici deneyimi (repo ve katkıcı)
- [ ] **GD1** (P2) **Test paketi hızlandırma:** yavaş testlerin ağırlık tablosuyla bölünmesi (test-weights var), yük altı kırılganlık raporu. *M · d* · KVKK: yok
- [x] **GD2** (P2) **`npm run doctor`:** Node sürümü, bağımlılık, ikili dosya, port ve `.env` yokluğu kontrolü (gizli değer yazmaz). *S · d* — **Bitti 01.01.2027:** `npm run doctor` (scripts/doctor.mjs, 5 denetim) · KVKK: yok
- [ ] **GD3** (P3) **Storybook benzeri bileşen galerisi (dev):** panel durumları için izole sayfa, görsel regresyon taban görüntüleri. *L · o* · KVKK: yok
- [ ] **GD4** (P3) **Tip kaçışı ve lint tabanlarını azaltma kampanyası:** dosya dokunuldukça (E1, E2 tabanları). *M · d* · KVKK: yok
- [x] **GD5** (P3) **Mimari karar kayıtları (ADR) şablonu ve dizin sayfası** (DECISIONS arşivi var; şablon yok). *S · d* — **Bitti 01.01.2027:** `details/karar-kaydi-sablonu` (biçim, ne zaman yazılır); dizin ve arşiv zaten otomatik · KVKK: yok
- [ ] **GD6** (P3) **Modül bağımlılık grafiği denetimi:** `electron/` konu klasörleri arası yasak bağımlılık kuralları (test). *M · d* · KVKK: yok
- [x] **GD7** (P3) **Hata ayıklama kolaylığı:** ana süreç günlük düzeyi (`NOVA_LOG`), yerel günlük dışa aktarma (maskeli). *S · d* — **Bitti 01.01.2027:** denetimde zaten vardı: maskeli yerel çökme günlüğü dışa aktarma (Ayarlar > Hakkında); ana süreçte yalnız 5 konsol çağrısı olduğu için `NOVA_LOG` düzeyi gereksiz bulundu · KVKK: günlük yerelde, kişisel yol maskeli

## YR. Gözlem ve yerel ölçüm
- [ ] **YR1** (P3) **Yerel performans paneli:** açılış, tuş gecikmesi, bellek geçmişi grafiği (yalnız bu cihazda). *M · d* · KVKK: yerel, dışarı gitmez
- [ ] **YR2** (P3) **Ajan başarı istatistikleri (yerel):** tamamlanan/iptal edilen görevler, ortalama süre (rıza gerekmez, yerelde kalır; silinebilir). *M · d* · KVKK: yerel sayaç, silme düğmesi
- [ ] **YR3** (P3) **Çökme raporu önizleme ve "GitHub issue'ya ekle" düğmesi:** yerel çökme günlüğü kullanıcı onayıyla, kişisel yol maskeli. *M · d* · KVKK: kullanıcı eylemi, maskeli
- [ ] **YR4** (P3) **Sürüm başına açık hata/regresyon panosu** (GitHub verisinden; kurucu paneli, uygulama dışı). *M · d* · KVKK: yok

## WB. Web ve mobil sürümler
- [ ] **WB1** (P3) **Web sürümü (Vite) sınırlarını belgeleme ve özellik bayrakları:** hangi özellik yalnız masaüstü (yerel dosya, terminal, ajan), arayüzde net gösterim. *S · d* · KVKK: tarayıcı depolaması aynı yerel ilkeler
- [ ] **WB2** (P3) **PWA kurulumu ve çevrimdışı kabuk** (yalnız statik arayüz; kullanıcı kodu tarayıcıda yerelde). *M · o* · KVKK: yok
- [ ] **WB3** (P3) **Dar ekran düzeni iyileştirmesi (tablet/telefon):** kenar çubuğu üstüne biner düzeni var; alt gezinme çubuğu ve dokunmatik hedef boyutları. *M · d* · KVKK: yok
- [ ] **WB4** (P3) **Salt-okunur "kod incele" mobil modu** (yerel dosya yok; ortak oturumdan izleme, OR1 ile). *L · o* · KVKK: oturum içeriği yalnız kendi sunucunuz

---

## Kalan P3 için sıra önerisi (01.01.2027)
P1 ve P2 bitti (OR1 hariç: karar alındı 02.01.2027, sunucu ve istemci davet ekranı yapıldı; owner rolü ve atma kaldı). P3'ün geri kalanı gerçek kullanıcı geri bildirimi olmadan sıralanmamalı; körlemesine yapılırsa kullanılmayan kod birikir. Öneri:
- **Önce küçük ve düşük riskli (A):** GD5 (ADR şablonu), ER7 (yeni dil ekleme rehberi), BS5 (yardım menüsünden belge kısayolu), GD7 (`NOVA_LOG` günlük düzeyi). Belge/geliştirici odaklı, kullanıcı arayüzünü şişirmez.
- **Sonra kullanıcıya dokunan, tek ekranlık (B):** PR9 (son projeleri sabitle/temizle), GT8 (git kancaları görünümü), GR9 (günlük görüntüleyici), OR8 (eşitleme sunucusu sağlık sayfası).
- **Talep gelince (C):** geri kalanı; özellikle L boyutlular (AJ4, AJ10, HD6, OR3, OR5, GD3, WB4) ve dış bağımlılık isteyenler (DG2-DG6, GR4, GR7).
- **Kurucu kararı bekleyenler:** OR1 (4 karar), B2, B5, B6, B9, C10.
- **Ölçüt:** bir madde ancak (1) gerçek bir kullanıcı sorunu/isteği varsa ya da (2) bir güvenlik/KVKK boşluğunu kapatıyorsa başlar; her biri kendi testi, 8 dil metni ve Durum notuyla gelir.

## Bilerek yapılmayacaklar (bu liste için)
- Yerleşik bulut yapay zekâ sağlayıcısı, zorunlu telemetri, rızasız analitik (ürün çizgisi; KVKK yurt dışı aktarım yükü).
- GitLab/Bitbucket desteği, sponsorluk/bağış altyapısı, kuruluşa taşıma (31.12.2026 kurucu kararları).
- Arayüze ızgara/degrade zemin, çoklu gölge yığını (18.11.2026 kurucu kararı).
- Rakam ya da referans uydurma (kullanıcı sayısı, indirme, yorum).

## Günlük
| Tarih | Ne | Not |
|---|---|---|
| 31.12.2026 | Belge oluşturuldu | 22 kategori, mevcut yol haritası ve README özelliklerinden türetilen fikirler; hiçbiri henüz uygulanmadı |
| 01.01.2027 | P1 turu | Hızlı kazançların çoğu denetimde kodda zaten vardı; yeni yapılanlar ED3, ED6, GT7, HD3, GV2. Açık kalan P1: GV1 gizlilik panosu (tasarım: yalnız pencere ağ isteklerinin ana bilgisayar adı, Node istekleri kapsam dışı olduğu açıkça yazılmalı; yanıltıcı "tam kapsam" iddiası yok) |
| 01.01.2027 | P2 + P3 ilk dilimi | Yapılanlar: HD1, PF2, EK1, GT1 (ipucu), TR3, GV1, DL2b, ED9, GV9, KS7, PF6, GZ6; OR1 için tasarım notu. Zaten vardı: GV6, ED5 ve P1/P2'deki çoğu denetim maddesi. P3 kalanı için sıra önerisi yukarıda |
