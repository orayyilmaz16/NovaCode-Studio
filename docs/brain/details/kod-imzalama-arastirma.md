---
type: ayrinti
parent: ci-cd
purpose: Windows kod imzalama: bugünkü durum, ücretsiz açık kaynak imza programı (SignPath Foundation) uygunluğu, kurucunun yapacakları, riskler (29.12.2026 araştırma)
status: güncel
---
# Kod imzalama araştırması (29.12.2026)

> Üst aksiyon: [[actions/ci-cd|ci-cd]]. Bu not **karar değil araştırmadır**; başvuru, hesap açma ve yayıncı adı kurucu kararıdır.

## Bugünkü durum
- Windows kurulum dosyası **imzasız** çıkıyor (`no code signing certificate configured, signing is skipped`).
- `ci-cd.yml` zaten `CSC_LINK` (base64 `.pfx`/`.p12` ya da https bağlantısı) + `CSC_KEY_PASSWORD` secret'larını destekliyor; secret tanımsızsa imza atlanır. Yani ücretli sertifika alınırsa koda dokunmadan secret eklemek yeter.
- Etki: imzasız exe'de SmartScreen "bilinmeyen yayıncı" uyarısı çıkar; kurulum sonrası ilk çalıştırmada Defender'ın tarama yükü de itibarsız dosyada daha yüksektir (ölçüldü: kullanıcı makinesinde 23,9 sn, Defender dışlamasıyla 20,7 sn, taban 10–12 sn). **İmzanın Defender tarama süresini kısaltacağı kesin değildir**; SmartScreen uyarısını azaltması ve itibar kazandırması beklenir. Yayından önce sınanmalı.

## Seçenekler
| Seçenek | Maliyet | Not |
|---|---|---|
| **SignPath Foundation** (açık kaynak için ücretsiz Authenticode) | 0 ₺ | Aşağıdaki koşullar; yayıncı adı "SignPath Foundation" görünür |
| Ücretli kod imzalama sertifikası (OV/EV) | yıllık ücret | `CSC_LINK` ile hazır; yayıncı adı kendi adın/şirketin; fiyatlar değişir, güncel liste alınmalı |
| İmzasız devam | 0 ₺ | Bugünkü durum |

## SignPath Foundation koşulları (resmî sayfalarda teyit edilmeli)
- Proje tamamen açık kaynak olmalı (özel bileşen olmamalı); kaynak herkese açık depoda, lisans OSI onaylı. **NovaCode Studio: depo herkese açık, MIT. Uygun görünüyor.**
- Yapım süreci tamamen otomatik ve depoyla bağlantılı olmalı (GitHub Actions ile imza isteği gönderilir, imza SignPath tarafında atılır). **`ci-cd.yml` Windows derlemesini zaten Actions'ta yapıyor.**
- Ekip üyelerinin hepsi SignPath ve GitHub'da çok faktörlü doğrulama kullanmalı.
- Sertifika SignPath Foundation adına verilir; yayıncı adı o olur. İmzalı sürümlerde "Free code signing provided by SignPath.io, certificate by SignPath Foundation" ibaresi gerekir (imza politikası sayfası; örnek: pandoc, diğer projeler).
- SignPath Foundation, imzaladığı yazılımdan doğan zararlar için sorumluluk kabul etmez.
- Daha önce en az bir sürüm yayınlanmış olması istenir (üçüncü taraf kılavuz; resmî başvuru sayfasından teyit et). Bizde 40'tan fazla sürüm var.
- Kaynaklar: [SignPath for Open Source](https://signpath.io/product/open-source) · [Şartlar](https://signpath.org/terms) · [Vakıf](https://signpath.org/).

## Kurucunun yapacakları (ben yapamam)
1. SignPath Foundation başvurusu (proje bilgisi, depo, lisans) ve MFA'lı hesap. 
2. Başvuru onaylanınca bana: proje/organizasyon kimliği (gizli değil), imza politikası adı.
3. SignPath erişim jetonu GitHub **secret** olarak tanımlanır (`<API_KEY>`; koda/belgeye yazılmaz).
4. "İmza politikası" sayfasını (yayıncı, ekip rolleri, gizlilik) repoya ekleriz; imzalı sürümlerde ibareyi sürüm notuna/Hakkında'ya koyarız.

## Bizim tarafımızda yapılacak iş (onaydan sonra)
- `ci-cd.yml` Windows işine: imzasız `.exe`'yi artifact yükle → SignPath eylemiyle imza isteği → imzalı dosyayı Release'e koy. Blockmap ve `latest.yml` sha512 değeri **imzalandıktan sonra** hesaplanmalı (imza dosyayı değiştirir; yoksa güncelleyici sağlama toplamı hatası verir). `electron-builder` imza kancası ya da imzayı bekleyip blockmap'i yeniden üreten adım gerekir.
- `win.publisherName`: electron-updater imzalı güncellemede yayıncıyı doğrulayabilir; imzaya geçişte eski (imzasız) kurulumlar doğrulama yapmadığı için güncellenir, yeni kurulumlar yayıncı adına bağlanır. Yayıncı adı SignPath'inki olacağı için ayar buna göre yazılmalı.
- Önce **beta kanalında** denenir (`beta.yml`), kararlıya geçmeden gerçek makinede kurulum + güncelleme + ilk açılış süresi ölçülür.

## KVKK etkisi
- Veri: kurucunun SignPath hesabı (ad, e-posta, MFA) ve imzalanan uygulama paketi (herkese açık kod; kişisel veri yok). Kullanıcı verisi gitmez.
- Amaç: yazılım bütünlüğünü ve yayıncıyı doğrulamak. Hukuki sebep: sözleşmenin ifası (SignPath hizmeti) ve meşru menfaat.
- Yurt dışı aktarım: SignPath hizmeti yurt dışındadır; konum ve veri işleme şartları başvuruda teyit edilmeli. Kullanıcı verisi dışarı çıkmadığı için aydınlatma metni değişmez; kurucunun hesap verisi için hizmetin kendi gizlilik şartları geçerlidir.
- Saklama: hesap bilgisi hesap açık kaldığı sürece; imza kayıtları SignPath politikasına göre.

## Riskler
- İmza adımı CI'a bağımlılık ekler: SignPath erişilemezse Windows sürümü çıkmaz. Yedek: imza adımı başarısız olursa imzasız çıkar (sürüm notunda belirt) ya da yayın beklesin: kurucu kararı.
- Sağlama toplamı sırası yanlış kurulursa güncelleme sağlama hatası verir (yukarıda).
- Sertifika iptal edilirse imzalı eski sürümler uyarı verebilir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
