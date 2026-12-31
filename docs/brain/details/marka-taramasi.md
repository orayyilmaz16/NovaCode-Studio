---
type: ayrinti
parent: versioning
purpose: "NovaCode Studio" adı için ön marka/ad çakışması taraması (PROJE-YOL-HARITASI B9); hukuki görüş değildir, resmî kayıt taraması kurucuda
status: güncel
---
# Marka ve ad ön taraması (B9, 31.12.2026)

> Bu bir **ön web taramasıdır**, hukuki görüş değildir ve resmî marka kayıtlarını (TÜRKPATENT, EUIPO, WIPO, USPTO) kapsamaz. Yalnız ürün adı aranmıştır; kişisel veri kullanılmadı.

## Bulgular
- **Birebir "NovaCode Studio" adlı ürün bulunamadı** (genel web aramaları). Yakın yazımlı bir ajans adı çıktı (farklı yazım, farklı alan: dijital ajans).
- **"Nova" öneki aynı kategoride yoğun:** Panic'in **Nova** adlı macOS kod editörü (ücretli, yerleşik, aynı ürün türü), **Nova Studio** (Inevitable Software, C# analiz aracı), Amazon **Nova** ürün ailesi. En büyük risk "Nova" kelimesinin tek başına ayırt edici sayılmamasıdır, özellikle macOS kod editörü Nova ile karıştırılma ihtimali.
- **Benzer kayıtlı markalar** (Class 9, yazılım): NOVAKOD (programlama aracı), NOVADB (yazılım geliştirme/SaaS) gibi benzer sesli kayıtlar görüldü; ayrıntılı benzerlik ve sınıf kapsamı resmî veritabanında incelenmeli.
- VS Code Marketplace'te "Nova Code" adlı eklenti bulunamadı.

## Değerlendirme (kurucu için)
| Konu | Risk | Not |
|---|---|---|
| Açık kaynak, ticari satış yok | Düşük-orta | Marka ihlali iddiası ticari kullanım ve karıştırılma üzerine kurulur; yine de ad değişimi sonradan pahalıdır (depo adresi, paket kimliği, güncelleme akışı). |
| "Nova" + "Code" birleşimi | Orta | İkisi de betimleyici/yaygın; ayırt ediciliği düşük, Panic Nova ile aynı kategori. |
| Alan adı / mağaza adı | Bilinmiyor | Bu taramada alan adı ve mağaza adı kullanılabilirliği (örn. .com/.app, Microsoft Store, Mac App Store) kontrol edilmedi. |

## Önerilen adımlar (kurucu)
1. Resmî tarama: TÜRKPATENT marka araştırması + EUIPO TMview (ücretsiz) + WIPO Global Brand Database; "NOVACODE", "NOVA CODE", "NOVAKOD" yazımları ve sınıf 9 + 42.
2. Kararı hukuk danışmanıyla netleştir (özellikle Panic Nova ile karıştırılma).
3. Ad değişirse ne değişir: depo adı/adresi, `package.json` `name` ve `appId`, güncelleme akışı (`latest.yml`), belge ve wiki, kullanıcı verisi klasörü adı (veri taşıma gerekir). Bunun için ayrı bir geçiş planı yazılmalı; şimdi hiçbiri uygulanmadı.
4. Karar verilene kadar ad aynı kalır; risk kaydı DECISIONS'a yazıldı.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[versioning]]
- **Kardeş notlar:** [[versioning-beta-kanali-23-12-2026]] · [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] · [[versioning-bulut-etiket]] · [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
