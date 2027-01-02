# Gizlilik ve Güvenlik

Ayrıntılı bildirim: depodaki `PRIVACY.md`.

## Verilerin nerede?
- Kodun, sohbetlerin ve sesin **hiçbir yere gönderilmez**. Yapay zekâ yalnız `localhost` üzerindeki Ollama ve yerel Whisper ile çalışır. (İstisna: senin tanımladığın MCP sunucularına çağırdığın araçların girdisi ve tıklayarak gönderdiğin `.http` isteğinin kendisi.)
- Ayarlar, sohbet oturumları, yerel geçmiş ve SSH profilleri yalnız bu cihazda durur.
- **Çökme günlüğü:** uygulama çökerse kısa bir kayıt (hata türü, sürüm, işletim sistemi, kısaltılmış ileti ve yığın) yalnız bu cihazda tutulur; yollar dosya adına indirilir, kişisel veri ve içerik yazılmaz, en çok 30 kayıt ve 30 gün saklanır. Hiçbir yere gönderilmez; Ayarlar → Hakkında'dan kopyalanır ya da silinir.
- **Akıllı karşılama:** karşılama sayfasındaki öneriler için hangi özelliği ne zaman kullandığının sayacı (yalnız özellik adı ve zaman; dosya adı, yol, içerik yok; en çok 300 olay, 30 gün) yalnız bu cihazda durur, hiçbir yere gönderilmez. Karşılamada "Verileri sil" ya da "Kapat" ile silebilirsin.
- GitHub ve senkron token'ları işletim sistemi şifrelemesiyle (`safeStorage`) saklanır. Parolalar hiç saklanmaz.
- **Kullanım analitiği şu an kapalıdır:** toplama adresi tanımlı değildir. İleride açılırsa yalnız rızanla, kimliksiz ve anonim sayaçlar olarak çalışır.

**Ajan geçmişi (varsayılan kapalı):** Açarsan biten ajanların başlığı, durumu, süresi, değiştirdiği dosya yolları ve adım çizelgesi (yalnız araç adı, süre, sonuç) bu bilgisayarda 30 gün saklanır. İstem, yanıt, araç girdisi/çıktısı ve dosya içeriği saklanmaz; kapatınca ya da "Geçmişi sil" deyince hepsi silinir.

## Uygulamanın bağlandığı adresler
| Adres | Neden |
|---|---|
| `github.com`, `api.github.com` | giriş, PR, güncelleme |
| `open-vsx.org`, `openvsx.eclipsecontent.org` | eklenti mağazası ve indirme ağı |
| `electronjs.org` | Hakkında'daki Electron sürüm bilgisi |
| Senin girdiğin `wss://` adresi | ortak düzenleme |
| Senin girdiğin SSH adresi | uzak çalışma alanı |
| Senin tanımladığın MCP sunucuları | araç çağrıları |
| Gönderdiğin `.http` isteğindeki adres | REST istemcisi (yalnız "İsteği gönder"e tıklayınca) |

## Güvenlik modeli
- `contextIsolation` ve `sandbox` açık; arayüz sürecinde Node erişimi yok.
- IPC girdileri ve dosya yolları ana süreçte doğrulanır.
- Güvenmediğin klasör kısıtlı modda açılır. Bir klasörü ilk açtığında uygulama sorar; varsayılan (Enter) **Kısıtlı modda aç (Güvenli)**. Pencere kısıtlı modda neyin açık (düzenleme, arama, git durumu, onaylı yapay zekâ sohbeti) ve neyin kapalı (dil sunucuları, hata ayıklayıcı, görevler, git yazma, ajanın onaysız komutları) olduğunu gösterir. Seçimin hatırlanır, aynı klasör bir daha sormaz. Sonradan durum çubuğundaki **Kısıtlı mod** rozetinden ya da **Ayarlar → Güven ve rıza → Açık klasör** bölümünden güvenebilir veya **Kısıtlı moda al** ile güveni kaldırabilirsin. Hatırlanan seçim yalnız bu cihazda tutulur.
- Uzak çalışma alanında sunucu parmak izi değişirse bağlantı reddedilir.
- Ortak düzenleme için `wss://` zorunludur; sunucu kendi makinende çalışır.
- Ortak düzenleme GitHub girişi ister: giriş yoksa bağlanmaz. GitHub erişim token'ı arayüze hiç gelmez; uygulama onu yalnız senin girdiğin ve GitHub modundaki sunucuya bir kez gönderir, sunucu token'ı yalnız GitHub'a doğrulatır, saklamaz ve 12 saatlik oturum verir. Sunucu işletmecisine güven gerekir.
- Ortak düzenlemede diğer katılımcılar imlecinde yalnız GitHub kullanıcı adını görür (avatar ve e-posta paylaşılmaz; oturum boyunca bellekte kalır). Ayarlardan kapatırsan "Misafir" görünürsün.

## Çökmeyi sorun olarak bildirme
Ayarlar → Hakkında → çökme günlüğünde **Sorun olarak bildir** düğmesi var. Kendiliğinden hiçbir şey göndermez: sana tam özeti (en yeni çökme kaydı; cihazında arındırılmış: yollar dosya adına indirgenir, e-posta ve kullanıcı adı silinir) gösterir ve yalnız onaylarsan tarayıcıda bir GitHub sorun taslağı açar. Taslağı düzenlemek sende; GitHub sorunları **herkese açıktır** ve veri GitHub'a (ABD) gider, bu yüzden önce gözden geçir, gizli bilgi ekleme.

## Rızaları geri alma
Ayarlar → Güven ve rıza. Sayfanın üstündeki **Veri akışı özeti**, açık ayarlarına göre verinin nereye gidebileceğini (anonim sayaç, ortak düzenleme, güncelleme denetimi, yerel geçmiş, yapay zekâ) tek bakışta gösterir; yalnız okur, ayarları değiştirmez.

## Güvenlik açığı bildirimi
Açığı herkese açık issue'da yazma; depodaki `SECURITY.md` kanalını kullan.

## SSH port tüneli
"Tünel" satırı, bağlı SSH sunucundaki bir portu bu bilgisayarda yalnız `127.0.0.1` üzerinden açar (yerel ağa açılmaz). Trafik yalnız kendi SSH oturumundan geçer; hiçbir şey saklanmaz, 3. tarafa ya da yurt dışına gitmez.

## Ayrıca bak

[Yapay Zekâ Asistanı](Yapay-Zeka-Asistani) · [Yerel Yapay Zekâ](Yerel-Yapay-Zeka) · [Sık Sorulan Sorular](SSS)

> **Çalışma alanı ayarı:** Ayarlar → Hakkında'daki "Çalışma alanı ayarı olarak yaz" değiştirdiğin ayarları açık klasöre `.nova/settings.json` olarak yazar; klasörü paylaştığın kişiler "Çalışma alanı ayarlarını uygula" ile aynı ayarları onaylayarak alır. Yalnız güvendiğin klasörde çalışır. Rıza, kimlik, sunucu, anahtar ve komut çalıştıran ayarlar (çalıştırma komutları, kabuk, ajan özerkliği, AI talimatları, güncelleme ve eklenti ayarları) hiçbir zaman yazılmaz ya da uygulanmaz; dosya her zaman şemaya göre doğrulanır.

<!-- vault:lang:start -->
---
🌐 [English](Privacy-and-Security)
<!-- vault:lang:end -->

## Ortak çalışma daveti ve ajan panosu
- Davet bağlantısı oda kimliği ve sunucu adresini taşır, **belirteci taşımaz**. Başkasından gelen davet sunucu ayarını ancak sunucu adını görüp onaylarsan değiştirir (ortak düzenlemede dosya içeriği o sunucuya gider).
- Ajan panosu istemlerini ve dosya içeriğini tutmaz; yalnız etiket, durum ve göreli dosya yolları bellekte durur. İsteğe bağlı **Geçmiş** varsayılan kapalıdır: açarsan biten ajanların başlığı, durumu, süresi ve dosya yolları yalnız bu bilgisayarda 30 gün (en çok 100 kayıt) saklanır; kapatmak ya da **Geçmişi sil** kayıtları siler.


## Eklentiler ve kod çalıştırma
Open VSX'ten yüklenen eklentiler yalnız **renk teması** katkısıdır; hiçbir eklenti kodu NovaCode içinde çalışmaz. Çalışma klasöründeki `.nova/extensions/<ad>/` **yerel eklentileri** Ayarlar → Eklentiler → "Yerel eklentileri çalıştır (deneysel)" ile çalıştırabilirsin; ayar **varsayılan kapalıdır**. Eklenti yalıtılmış bir ortamda çalışır: ağa çıkamaz, dosya yazamaz, yalnız ileti gösterebilir ve (izin verirsen) etkin dosyanın metnini okuyabilir ya da çalışma klasöründe düz metin arayabilir (`workspace.search`: gizli dosyalar hariç, yalnız göreli yol ve kısa satır döner, sorgu sayısı sınırlı); veri cihazından çıkmaz. Her eklenti için adı, sürümü ve izinleri gösterilir, açık onayın istenir (kod değişirse yeniden sorulur; eklenti çalışırken dosyası değişirse anında algılanır, eklenti durdurulur ve yeniden onay istenir; yalnız eklenti klasörü izlenir). Her eklenti kendi işleminde çalışır; yanıt süresi, CPU ve belleği ölçülür: yavaşlarsa ya da çok bellek kullanırsa uyarılır, aşımda durdurulur (paletten "Eklenti durumunu göster"). Uyarı ve sonlandırma bellek eşiklerini Ayarlar → Eklentiler'den değiştirebilirsin (uyarı 128-512 MB, sonlandırma 384-1536 MB; uyarı hep sonlandırmadan küçüktür). "Yavaş" bildirimini eklenti bazında kapatabilirsin; bu yalnız bildirimi susturur, ölçüm ve sonlandırma sürer, bellek uyarısı susturulamaz. Not: Chromium sert bellek sınırı vermez; aşım ölçümle ve sonradan yakalanır. Ölçüm yalnız cihazında kalır. Güvenilmeyen klasörde ve uzak (SSH) çalışma alanında çalışmaz. Kaynak imzasızdır: yalnız tanıdığın kodu çalıştır. Onayları paletten ("Bu klasördeki eklenti onaylarını kaldır") geri alabilirsin.

**Eklenti imzası:** yerel eklenti klasöründe `SIGNATURE.json` varsa paket doğrulanır (Ed25519, dosya listesi + SHA-256). İlk kurulumda yazarın parmak izi gösterilir ve sen onaylarsın; sonraki sürümler aynı anahtarla gelmek zorundadır, anahtar değişirse uyarı çıkar ve yeniden onay istenir. İmzalı eklentinin dosyası sonradan değişirse (yan dosya dahil) eklenti **çalışmaz** ve nedeni gösterilir; daha eski sürüme dönmek ve imzayı sessizce silmek engellenir. İmzasız eklenti "geliştirici modu" rozetiyle eskisi gibi çalışır. İmza yayımcıyı ve içeriğin değişmediğini gösterir, **zararsız olduğunu göstermez**; zararı izin modeli ve yalıtım sınırlar, izinler imzalı pakette bile senden onay ister. Yazar kimliği doğrulanmaz, kişisel veri toplanmaz; kayıtlı parmak izi cihazında kalır. Kendi eklentini `npm run nova-ext -- keygen|sign|verify` ile çevrimdışı imzalayabilirsin.

> **Güncelleme kanalı:** Ayarlar → Hakkında → Güncelleme kanalı (varsayılan Kararlı). Beta, GitHub ön sürümlerini de önerir; denetimde yine yalnız IP ve uygulama sürümü github.com'a gider.

## İşbirliğinde sohbet ve satır yorumu
Ortak düzenleme odasında kısa mesaj (imlecinde görünür) gönderebilir, satırlara yorum yazabilirsin. Bunlar **geçicidir**: yalnız aynı dosya odasındakiler görür, eşzamanlama sunucusunun belleğinde durur ve son kişi çıkınca silinir; diske veya günlüğe yazılmaz. Eşzamanlama sunucusu Türkiye dışında olabiliyorsa özellik, **sen** açık rıza verene kadar kapalı kalır (6698 sayılı KVKK m.9) — sunucu başına ve istediğin an geri alınabilir. Sunucu senin ve Türkiye'deyse bunu beyan edebilirsin. İşlenen veri: mesaj/yorum metni, GitHub kullanıcı adın, satır konumu, zaman. Eşzamanlama sunucusunu kendin çalıştırıyorsan oda başına bellek de sınırlıdır: belge boyutu (`NOVA_SYNC_MAX_DOC_BYTES`, varsayılan 64 MB) ve satır yorumu sayısı (`NOVA_SYNC_MAX_COMMENTS`, varsayılan 250); sınırı aşan bağlantı kapatılır.

- **Yerel verilerim:** Ayarlar > Hakkında bölümünde cihazdaki yerel kayıtların özeti (değerler gösterilmez), dışa aktarma (varsayılan yalnız tercihler) ve silme (içerik / hepsi) bulunur. Her şey yalnız bu cihazda kalır.

- **Bellek kullanımı:** Ayarlar > Hakkında süreç türüne göre bellek kullanımını gösterir; 1.500 MB üstünde uyarır.

- **Ağ etkinliği:** Ayarlar > Hakkında, uygulama penceresinin bu oturumda hangi ana bilgisayarlara kaç istek gönderdiğini gösterir (yol ve içerik yok; arka plan istekleri kapsam dışı).

- **Güvenlik tanı raporu:** Ayarlar > Hakkında > Rapor oluştur; sürümleri, pencere güvenlik ayarlarını ve CSP özetini kopyalanabilir metin olarak verir (yol ve kişisel veri yok).

- **Disk kullanımı:** Ayarlar > Hakkında bölümü uygulama verisinin (yerel geçmiş, eklentiler, önbellekler) boyutunu gösterir; hiçbir şey silmez.

- **Ortam kontrolü:** Ayarlar > Hakkında bölümü Node, Git ve Python sürümlerini gösterir; tanıyı kopyalayabilirsin (yol içermez).
