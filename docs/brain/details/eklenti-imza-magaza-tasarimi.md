---
type: ayrinti
parent: extensions
purpose: Eklenti imzası ve mağaza doğrulaması için güvenlik tasarım notu (24.12.2026, YALNIZ TASARIM, kod yok): tehdit modeli, imza biçimi, anahtar yönetimi, iptal, kurucu kararı gereken noktalar
---
# Eklenti imzası ve mağaza doğrulaması: tasarım notu (kod yok)

> Üst aksiyon: [[actions/extensions|extensions]]. Mevcut yalıtım: [[eklenti-api-tasarimi]]. Kurallar: [[actions/security-kvkk|security-kvkk]]. Bu not **uygulama değildir**; kurucu kararları (bölüm 7) verilmeden kod yazılmaz.

## 1. Bugünkü durum
- Kod çalıştıran eklenti yalnız çalışma klasöründeki `.nova/extensions/<ad>/` yerel eklentisidir (güvenilen klasör, kullanıcı onayı, sandbox iframe + Worker, izin modeli `extSandboxPolicy.ts`). Open VSX paketleri yalnız **tema** katkısıdır, kod çalıştırmaz.
- Dağıtım/mağaza kanalı yok: eklenti klasöre elle konur. Bu yüzden imza şu an zorunlu değil; kod çalıştıran eklentiler **paylaşılmaya** başlarsa (mağaza, depo, e-posta) gerekir.

## 2. Tehdit modeli
| Tehdit | Örnek | Bugünkü karşı önlem | İmza ile eklenen |
|---|---|---|---|
| Kötü niyetli eklenti yazarı | Gizli veri okuyan kod | İzin modeli, sandbox, sınırlar | Yazar kimliği + sorumluluk izi |
| Dağıtım sırasında değişiklik (MITM, ele geçirilmiş depo) | Paket indirilirken `main.js` değişir | Yok (indirme akışı yok) | İçerik özeti imzalı: değişiklik fark edilir |
| Sürüm düşürme | Zaafiyetli eski sürümü geri yüklemek | Yok | İmzalı sürüm + `minVersion` / iptal listesi |
| Ele geçirilmiş yazar anahtarı | Çalınan anahtarla zararlı güncelleme | Yok | İptal listesi, anahtar dönüşümü, ilk kullanımda güven (TOFU) uyarısı |
| Mağaza sahteciliği | Aynı adlı sahte eklenti | Yok | Ad alanı + yazar anahtarı parmak izi gösterimi |
| Yerel dosyayı sessizce değiştirme | Klasöre erişen başka program `main.js`'i değiştirir | Güvenilen klasör onayı (dosya bazında değil) | Kurulumda kaydedilen özet; çalıştırmadan önce yeniden hesapla |

**Kapsam dışı:** imza **güvenlik garantisi vermez**; imzalı eklenti de kötü niyetli olabilir. İmza "kim yayımladı ve değişti mi" sorusunu yanıtlar; zararı yine izin modeli + sandbox sınırlar. Arayüz bunu açıkça söylemeli ("imzalı = güvenli" izlenimi yok).

## 3. İmza biçimi (öneri)
- **Algoritma:** Ed25519 (Node `crypto` ile yerleşik; yeni bağımlılık yok, küçük anahtar/imza, deterministik).
- **Paket:** eklenti klasörü = `extension.json` + `main.js` + isteğe bağlı varlıklar. Düz zip/tar yerine **dosya listesi + SHA-256 özetleri** tutan `SIGNATURE.json`:
  - `files`: `{ "extension.json": "<sha256-hex>", "main.js": "<sha256-hex>" }` (yol sıralı, normalleştirilmiş, `..` ve mutlak yol yasak, sembolik bağ yasak)
  - `name`, `version`, `publisher` (yazar kimliği), `keyId` (genel anahtarın SHA-256 parmak izi), `signedAt`, `minAppVersion`
  - `signature`: yukarıdaki alanların **kanonik JSON** (anahtarlar sıralı, boşluksuz) serileştirmesi üzerinde Ed25519 imzası (base64)
- **Doğrulama sırası:** 1) boyut/dosya sayısı sınırı, 2) manifest ve `SIGNATURE.json` ayrıştır (katı şema), 3) listedeki her dosyanın özeti ve **listede olmayan dosya yok** denetimi, 4) `keyId` güvenilen anahtar kümesinde mi, 5) imza, 6) iptal listesi, 7) sürüm düşürme denetimi. Biri başarısızsa eklenti **çalışmaz** (sessiz geçiş yok).
- **Zaman bağı:** kurulumda kayıt edilen `files` özeti her çalıştırmada yeniden doğrulanır (yerel değişiklik tespiti). İmzasız yerel eklenti "geliştirici modu" olarak çalışır (bugünkü davranış, görünür rozet).

## 4. Anahtar yönetimi
- **Yazar anahtarı:** yazarın makinesinde üretilir; özel anahtar **asla** uygulamaya girmez. Uygulama yalnız imza **doğrular**. Bir `nova-ext sign` komutu ancak yerel ve çevrimdışı olur (kurucu kararı: ayrı araç mı, repo betiği mi).
- **Güven kökü (iki aşama):** (a) *Ürün anahtarı:* NovaCode mağaza imza anahtarı genel kısmı uygulamaya gömülür; yalnız mağaza tarafından imzalanmış paketler "doğrulanmış" olur. (b) *TOFU:* mağaza dışı eklentide ilk kurulumda yazar parmak izi gösterilir ve kullanıcı onaylar; sonraki güncellemeler aynı anahtarla gelmek zorunda.
- **Dönüşüm/iptal:** mağaza anahtarı için yıllık dönüşüm, uygulama iki genel anahtarı birlikte tanır (geçiş penceresi). İptal listesi (`keyId` + `name@sürüm`) imzalı bir JSON olarak mağazadan alınır; **yalnız çevrimiçi ve kullanıcı izniyle**; alınamazsa son bilinen liste kullanılır, yaşı gösterilir (kurucu kararı: bayat liste sınırı).
- **Özel anahtar kaybı/sızıntısı:** yazar yeni anahtar yayımlar; mağaza eski `keyId`'yi iptal eder; kullanıcı arayüzde "yazar anahtarı değişti" uyarısı görür ve yeniden onaylar.

## 5. Mağaza doğrulaması
- Mağaza bir **dizin** sunar (`index.json`: ad, sürüm, `publisher`, `keyId`, paket özeti, imzalı dizin imzası). İstemci dizini ve paketi ayrı ayrı doğrular (dizin imzası + paket imzası).
- İndirme **yalnız HTTPS**, istemci tarafında sertifika sabitleme gerekmez (imza zaten bütünlük sağlar), ancak mevcut ağ koruması (`security/` modülü, SSRF/özel ağ engeli) uygulanır. İndirme boyut sınırı, zaman aşımı, zip bombası/yol geçişi (zip-slip) koruması zorunlu; tercihen zip yerine yukarıdaki dosya listesi + tek tek indirme.
- Kurulum **kullanıcı onayı** ister: yazar adı, parmak izi, istenen izinler (`extSandboxPolicy.ts` izin listesi), sürüm. Güncelleme izinleri **genişletirse** yeniden onay.
- Mağazadan sürüm düşürme engellenir (kurulu sürümden düşük imzalı sürüm yok sayılır).

## 6. KVKK ve gizlilik
- **Veri:** mağaza istekleri IP ve istenen eklenti adını sunucuya gösterir; kullanıcı kodu/içeriği/çalışma klasörü yolu **gönderilmez**. Kurulu eklenti listesi sunucuya yüklenmez (güncelleme denetimi için dizinin tamamı indirilir, eşleştirme yerelde yapılır).
- **Amaç/hukuki sebep:** hizmetin sunulması (KVKK m.5/2-c/f); analitik **kapalı varsayılır** (rıza yoksa mağaza çağrısında kimlik/çerez yok). **Yurt dışı aktarım:** mağaza sunucusu nerede barındırılırsa oradır (kurucu kararı: AB/Türkiye barındırma tercih edilir); aydınlatma metni güncellenir.
- **Saklama:** sunucu erişim günlükleri en çok 7 gün (kurucu kararı gerekir); istemci tarafında yalnız imza özeti ve güvenilen `keyId` listesi yerelde, anahtar/parola yok.

## 7. Kurucu kararı gereken noktalar
1. Mağaza gerçekten kurulacak mı, kim işletecek, nerede barındırılacak (yurt dışı aktarım)? Kurulmayacaksa yalnız yerel imza (TOFU) yeterli mi?
2. Özel imza anahtarı kimde ve nasıl saklanır (donanım anahtarı/yedek)? Anahtar kaybı olağanüstü durum planı.
3. İmzasız yerel eklenti ("geliştirici modu") bırakılacak mı, yoksa kurumsal kullanımda kapatılabilir mi (ayar/ilke)?
4. İptal listesi: zorunlu mu (bayat liste sınırı), çevrimdışıyken ne olsun?
5. Hangi izinler imzalı pakette bile **her zaman** kullanıcı onayı ister (örn. ağ, `workspace.search`, yazma)?
6. Open VSX paketlerinin (tema) doğrulaması: Open VSX'in kendi imzasına güvenilecek mi, yoksa mevcut "yalnız tema, kod yok" sınırı yeterli mi (öneri: yeterli, dokunma)?
7. Yazar kimliği doğrulama (GitHub hesabı bağlama vb.) KVKK etkisi: kişisel veri toplar; gerekli mi?

## 8. Uygulama sırası (karar sonrası, öneri)
1. İmza doğrulama çekirdeği (saf işlev, `extSandboxPolicy.ts` komşusu): kanonik JSON, özet, Ed25519 doğrulama + kapsamlı birim testi (bozuk/eksik/fazla dosya, sürüm düşürme, zip-slip yolları). **Efor M.**
2. Yerel TOFU akışı + "geliştirici modu" rozeti. **S-M.**
3. `nova-ext sign` aracı (çevrimdışı). **S.**
4. Mağaza dizini + indirme + iptal listesi. **L** (barındırma ve işletme kararına bağlı).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-api-tasarimi]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
