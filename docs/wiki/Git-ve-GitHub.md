# Git ve GitHub

## GitHub hesabını bağla
Git sekmesi → **GitHub ile giriş yap**. Cihaz kodu akışı kullanılır: kod önceden doldurulmuş GitHub sayfası açılır, onaylayınca bağlanır. Token işletim sistemi şifrelemesiyle saklanır. Hesap yalnız uzak işlemler için gerekir: gönder, çek, getir, eşzamanla ve dalı yayınla. Durum, sahneleme, commit, dal, fark, geçmiş, stash ve karşılaştırma hesap bağlamadan da çalışır.

## Günlük akış
1. **Fark sekmesi:** değişiklikleri yan yana ya da satır içi gör.
2. **Blok bazlı sahneleme:** dosyanın tamamını değil, yalnız seçtiğin bloğu sahnele ya da sahneden çıkar. Bloktaki satırları tek tek de seçebilirsin (aşağıya bak). Yeni, silinen ve izlenmeyen dosyalarda yalnız satır seçimi vardır; ikili ve UTF-8 dışı dosyalarda kapalıdır (dosyanın tamamı yine sahnelenebilir).
3. **Commit:** sahne boşken Commit düğmesi tüm değişiklikleri (yeni dosyalar dahil) onayınla sahneleyip commit eder. Gizli dosyalar (`.env`, anahtarlar) hiç sahnelenmez.
4. **✦ ile commit mesajı:** yerel model değişiklikleri okuyup Conventional Commits biçiminde mesaj yazar. Gizli, kilit ve ikili dosya içeriği modele gönderilmez.
5. **Akıllı ana düğme** duruma göre değişir: Commit → Dalı yayınla → Gönder ↑N → Çek ↓N → Eşzamanla ↑N ↓M.

`Ctrl/⌘+Enter` yalnız commit yapar. İlk satır 72 karakteri aşınca uyarı çıkar; mesaj taslağı depo başına yerelde saklanır.

Konu satırında tür öneki (`feat:`, `fix:` …) yoksa, noktayla bitiyorsa ya da gövdeden önce boş satır yoksa tek satırlık sessiz bir ipucu da çıkar. İpuçları commit'i hiçbir zaman engellemez.

**Çalışma ağaçları:** Git panelinde **Çalışma ağaçları** bölümü var: yeni ya da var olan dal için çalışma ağacı ekle (klasör deponun yanına önerilir) ya da kaldır. Kaldırma onay ister ve zorlamaz: kaydedilmemiş değişiklik varsa git reddeder. Ana ve kilitli ağaçlar kaldırılamaz.


## Dallar ve geçmiş
- Dal ve etiket oluşturma, silme, gönderme
- Birleştirme (çakışma çözme, iptal, devam)
- Stash
- Son commit'i düzeltme ya da geri alma
- **Revert** ve **cherry-pick:** geçmişte bir commit'i açınca düğmeler çıkar. İkisi de yeni commit oluşturur, geçmişi yeniden yazmaz.

## GitHub
PR aç, depoyu yayınla, açık PR ve Actions durumunu gör.

## Tuzaklar
- Dosya sahneleme sırasında değişirse işlem yapılmaz; yenileyip tekrar dene.
- Çakışma varken Commit kapalıdır; önce çakışmayı çöz.

## Agent Window'da GitHub depoları

Agent Window'da sohbet kutusunun üstünde, klasör düğmesinin yanındaki "GitHub" düğmesi bağlı GitHub hesabındaki depoları (özel dahil) listeler. Depoyu seçince seçtiğin klasöre klonlanır ve proje olarak açılır; daha önce klonladıysan doğrudan açılır. GitHub bağlı değilse menüden "GitHub'a bağlan" ile giriş yapılır.

Depoya tıklayınca klonlanmaz: sağ panel depo görünümüne geçer; son commit'leri (tıklayınca değişen dosyalar, +/− satırlar) ve dosya boyutlarıyla klasör yapısını gösterir. Yerel klasör olarak açmak için panelde "Klonla ve aç"a bas.

## Agent Window'da commit ve push

"Değişiklikler" sekmesinde dosya kutularıyla commit'e girecekleri seç, mesajı yaz (isteğe bağlı yerel yapay zekâ önerir) ve "Commit" ya da "Commit ve push"a bas. Editöre ya da GitHub sitesine gitmen gerekmez. GitHub hesabın bağlı olmalıdır.

Depo görünümünde bir dosyaya tıklayınca GitHub'a yönlendirmez: dosya sağdaki görüntüleyicide salt okunur sekme olarak açılır (en çok 1 MB, ikili dosyalar gösterilmez). Düzenlemek için "Klonla ve aç" kullan.

## Ayrıca bak

[Editör ve Gezgin](Editor-ve-Gezgin) · [Gizlilik ve Güvenlik](Gizlilik-ve-Guvenlik) · [Kısayollar](Kisayollar)

<!-- vault:lang:start -->
---
🌐 [English](Git-and-GitHub)
<!-- vault:lang:end -->

## Satır blame
Durum çubuğunda imlecin bulunduğu satırı en son kimin, ne zaman değiştirdiği görünür ("Ad, 3 gün önce · commit özeti"). Tıklayınca kısa commit karması panoya kopyalanır. Bilgi yerel `git blame` çıktısıdır, hiçbir yere gönderilmez.

## Dosya geçmişi ve stash önizlemesi
Gezginde bir dosyaya sağ tıklayıp **Dosya geçmişini göster**'i seçince Git panelinde o dosyayı değiştiren commit'ler listelenir; birine tıklayınca fark açılır. Stash listesinde bir satıra tıklarsan stash'in içindeki dosyaları görür, birine tıklayınca farkını açarsın. Hepsi yerel git verisidir.

## Dal karşılaştırma
Dal satırındaki karşılaştırma düğmesiyle iki dalı (ya da uzak dal/etiketi) karşılaştırırsın. Panel kaç commit önde/geride olduğunu, karşılaştırılan dalda olup temelde olmayan commit'leri ve ortak atadan beri değişen dosyaları gösterir; dosyaya tıklayınca fark açılır. Tarafları değiştirme düğmesi yönü çevirir. Hiçbir şey değişmez, yalnız okunur.

## Geçmişte arama ve süzgeç
Geçmiş bölümündeki arama kutusu commit mesajında, yazar adında ve karmada arar (en çok 100 karakter; yazdığın metin düz metin sayılır). Yanındaki seçiciyle yalnız bir dalın, uzak dalın ya da etiketin geçmişini görürsün. Arama sonuçları düz listedir (dal şeritleri çizilmez). 300'den uzun listelerde yalnız görünen satırlar çizilir; en çok 20.000 commit yüklenir, daha eskisi için aramayı kullan. Her şey yerel git ile yapılır, veri cihazdan çıkmaz.

## İki sürümü karşılaştırma
Dosya geçmişinde iki sürümün kutusunu işaretle, **Seçili iki sürümü karşılaştır**'a bas: eski sürüm solda, yenisi sağda açılır.

## Stash yönetimi
**Raf (stash)** bölümünde ileti yazıp (isteğe bağlı) izlenmeyen dosyalarla birlikte stash oluşturabilir, listeden uygulayabilir, uygulayıp silebilir, yeniden adlandırabilir (yeni ad listenin başına geçer) ve silebilirsin. Silmeden önce uygulama içi onay istenir. Bir satıra tıklayınca dosyalar listelenir, dosyaya tıklayınca fark açılır.

## Bisect: hatayı getiren commit'i bul
**Hata avı (bisect)** bölümünde kötü (hata var) ve iyi (hata yok) bir commit seç, **Aramayı başlat**'a bas. Her adımda proje o sürüme geçer; dene ve **İyi**, **Kötü** ya da **Atla**'ya bas. İlk kötü commit bulunduğunda gösterilir; **Bitir** ilk dala döner. Takip edilen dosyalarda kaydedilmemiş değişiklik varsa başlamaz.
## Commit türü ve şablon
Commit kutusunun yanındaki düğme Conventional Commits türünü (feat, fix, docs…) mesajın başına yazar ya da var olan türü değiştirir. "Projenin commit şablonunu ekle" `commit.template` ayarındaki dosyayı ekler (yalnız proje ya da ev klasöründeki, en çok 16 KB). Yazdığın metin silinmez.

## Satır satır sahneleme ve geri alma
Fark sekmesindeki **Değişiklik blokları** çubuğunda bir bloğun yanındaki **Satırları seç** düğmesi satırları onay kutusu olarak açar. İstediklerini işaretle, sonra **Seçili satırları sahnele** (sahne farkında: **sahneden çıkar**) ya da **Seçili satırları geri al**'a bas. Geri alma çalışma ağacındaki dosyayı değiştirir ve geri alınamaz; onay ister. Klavye: Boşluk seçer, Yukarı/Aşağı ok satırlar arasında gezer, Ctrl+Enter uygular, Esc kapatır. Dosya arada değiştiyse ya da yama oturmuyorsa hiçbir şey yazılmaz ve liste yenilenir. Çok büyük bloklarda (400 satırdan fazla) yalnız blok olarak işlenir. Yeni/silinen/izlenmeyen dosyada "geri al" yoktur; gizli dosyalar (.env, anahtarlar) sahnelenmez. İndeks ile çalışma ağacının satır sonları farklıysa (LF/CRLF) işlemden sonra uyarı görünür; "n satır uygulandı" mesajı liste yenilense de kalır.

## Fark editöründe kenar çubuğundan satır seçimi
Fark sekmesinde, değişen satırların yanındaki kenar çubuğunda küçük onay kutuları görünür. Kutuya tıklayarak satırı seç ya da bırak; **Shift+tık** iki tık arasındaki tüm satırları seçer. Klavyeyle: editör odaktayken **Boşluk** imlecin satırını seçer, **Shift+Boşluk** aralık seçer, **Ctrl/⌘+Enter** uygular, **Esc** seçimi temizler. Seçim varken blok çubuğunda **Seçili satırları sahnele** (sahne farkında: sahneden çıkar) ve **Seçili satırları geri al** düğmeleri çıkar; birden çok bloktan satır seçebilirsin. Her seçim ekran okuyucuya duyurulur. Satır içi görünümde kaldırılan satırlar kenardan seçilemez; blok listesindeki **Satırları seç** kullanılır. 400 satırdan büyük bloklarda satırlar sayfa sayfa listelenir, seçimin sayfalar arasında korunur.

## Çakışma çözücü
Birleştirme, cherry-pick, revert, rebase ya da stash uygulaması çakışma çıkarınca Git panelindeki çakışma bölümünde **Çakışmaları çöz** düğmesi görünür. Pencerede çakışmalı dosyalar listelenir. Metin dosyalarında her çakışma bloğu için **Bizimki**, **Onlarınki**, **İkisi** (varsa **Ortak ata**) seçersin; **Üç yönlü** sekmesi ortak ata, bizimki ve onlarınkini yan yana gösterir. **Kaydet** dosyayı yazar, **Kaydet ve sahnele** hiçbir blok açık değilse sahneler. İkili, silinmiş, özel ve gizli dosyalarda yalnız **Dosya: bizimki / onlarınki** seçilir. Dosyaya yazmadan önce özgün hâli `.git` klasörüne yedeklenir; çakışma işareti (`<<<<<<<`) kalan dosya sahnelenmez. **Tümünü geri al** bu oturumda çözdüklerini özgün çakışmaya döndürür (onay ister). Hepsi çözülünce **İşlemi sürdür** commit'i atar ya da işlemi bitirir; **İşlemi iptal et** her şeyi işlemden önceki hâle getirir. Veri cihazdan çıkmaz.

## Geçmişte daha fazla commit
Commit grafiği ilk 150 commit'i gösterir. Altındaki **Daha fazla yükle** eski commit'leri 100'er 100'er ekler (en çok 2000). Dal ve birleştirme çizgileri sürer; bu görünüm salt okunurdur.

## Git HEAD ile karşılaştır
Gezginde bir dosyaya sağ tıklayıp **Git HEAD ile karşılaştır**'ı seç: HEAD sürümü solda, çalışma ağacındaki güncel dosya sağda açılır. **Dosya geçmişini göster** listesinde her commit'in yanındaki karşılaştır düğmesi o sürümü güncel dosyayla karşılaştırır.

## Pull request'ler (salt okunur)
GitHub hesabın bağlıyken Git panelindeki **Pull request'ler** bölümü açık PR'ları listeler; birini seçince değişen dosya sayısı, kontrol durumu, açıklama ve son yorumlar görünür. Birleştirme ve yorum yazma GitHub'da kalır.

## Etkileşimli rebase
Git paneli → **Etkileşimli rebase**: son N commit'i yükle; her birini olduğu gibi bırak, iletisini değiştir, birleştir (squash/fixup) ya da sil, ▲▼ ile sırala. Önce `nova-backup/...` yedek dalı açılır (geri dönüş: `git reset --hard <yedek>` ya da `git reflog`). Temiz çalışma ağacı gerekir; çakışmada çakışma çözücü sürdürür ya da iptal eder. Yayınlanmış commit'ler işaretlenir; zorla itmeyi sen yaparsın.

## PR taslağı
Commit kutusunun altındaki **PR taslağı yaz**, dalının commit edilmiş değişikliklerinden yerel modelle başlık ve açıklama yazar. Düzenleyip kopyalayabilirsin; hiçbir şey yayınlanmaz, gizli dosyalar gönderilmez. Testleri kendin doğrula.

## Bu satırı kim, neden değiştirdi?
Editörde bir satıra sağ tıklayıp "Bu satırı kim, neden değiştirdi? (yapay zekâ)"yı seç. Yerel modelin git blame, commit konusu ve o commit'in bu dosyadaki farkından açıklar. Hiçbir şey cihazdan çıkmaz; yazar adı yalnız yerel modele gösterilir.

## Yapay zekâ ile kod inceleme
Yerel değişiklik ve kurulu yerel model varken Git panelinde "Değişiklikleri yapay zekâ ile incele" çıkar. Model eklenen satırlara yorum yazar (hata, stil, güvenlik); farkla eşleşmeyen yorumlar atılır. "Düzeltmeye çevir" ajanı başlatır, düzenlemeler yine onayına tabidir. Fark yalnız yerel modeline gider.

## Çakışmalarda yapay zekâ önerisi
Çakışma çözücüde her blokta "Yapay zekâ önerisi" var (yerel model gerekir). Her tarafın ne yaptığını özetler ve Bizimki, Onlarınki ya da İkisi önerir. "Öneriyi seç" yalnız seçimi doldurur; sen onaylamadan hiçbir şey yazılmaz. Kod birleştirip yazmaz, gizli dosyalarda hiç kullanılmaz.

## Commit bölme önerisi
3 ya da daha çok değişen dosya ve yerel model varken Git panelinde "Commit bölme önerisi" çıkar. Yerel modele yalnız dosya yolları gider (içerik değil; gizli dosyalar hariç). Önerilen her grup dosyalarıyla görünür; "Bu grubu sahnele" yalnız o grubu sahneler (sahnedeki diğer dosyaları çıkarmadan önce sorar) ve commit mesajını doldurur. Senin yerine commit atılmaz.

## Ajanın değişikliklerini incele
Ajan bir turda dosya değiştirdiyse Git panelindeki kod inceleme bölümünde "Ajanın değişikliklerini incele" çıkar. Yalnız ajanın dokunduğu dosyaları aynı salt okunur yerel model incelemesiyle gözden geçirir; bulguyu "Düzelt" ile ajana geri verebilirsin. Kendiliğinden başlamaz.

- **Ana dala push onayı:** ana dala (main/master ya da deponun varsayılan dalı) doğrudan gönderirken kaç commit gideceğini gösteren bir onay çıkar; diğer dallarda sormaz.

- **Commit öncesi gizli bilgi uyarısı:** eklenen satırlarda anahtar/token/parola kalıbı bulunursa commit öncesi dosya, satır ve kural adı listelenir ve onay istenir (değer gösterilmez, her şey yerelde). Kesin koruma değildir; yine de commit edebilirsin.

- **Silinen dalı geri getirme ipucu:** dal silince bildirimde son commit kodu görünür; o commit'ten yeni dal açarak geri getirirsin.

- **Git kancaları:** Git panelindeki Git kancaları bölümü depodaki kancaları salt okunur listeler; içerik gösterilmez, çalıştırılmaz.

- **PR dosyaları:** Git panelinde PR ayrıntısı, değişen dosyaları ve +/- sayılarını da listeler (salt okunur).

- **Tek dosya stash:** Değişiklikler listesinde bir dosyanın yanındaki arşiv düğmesi yalnız o dosyayı stash'e alır.

- **Sürüm notu taslağı:** Git panelindeki dal menüsünden son etiketten beri commitlerden gruplanmış bir taslak panoya kopyalanır; yayınlamadan önce kendin gözden geçir.

- **Issue'dan dal:** Git panelindeki Issue'lar bölümünde açık issue'lar listelenir; dal simgesiyle `123-kisa-ad` adlı dal açılır. Dal adı numarayla başlıyorsa PR gövdesine `Refs #123` eklenir.

- **Alt modül ve LFS:** Git panelindeki "Alt modüller ve LFS" bölümü alt modüllerin durumunu ve `.gitattributes` içindeki LFS kalıplarını gösterir; Git LFS kurulu değilse uyarır. Yalnız okur, hiçbir şey çalıştırıp değiştirmez.
