# Kurulum

Güncel kurulum dosyaları: [Releases / En son sürüm](https://github.com/orayyilmaz16/NovaCode-Studio/releases/latest).

| İşletim sistemi | Dosya |
|---|---|
| Windows 10/11 (x64) | `NovaCode-Studio-Setup-<sürüm>.exe` |
| macOS (Intel ve Apple Silicon) | `NovaCode-Studio-<sürüm>-mac-x64.dmg` / `-mac-arm64.dmg` (`.zip` yalnız imzalı sürümlerde) |
| Linux (x64) | `NovaCode-Studio-<sürüm>-linux-x64.AppImage` veya `.deb` |

## İmza uyarıları
Paketlerin hiçbiri imzalı değildir.
- **Windows:** SmartScreen uyarısı çıkabilir.
- **macOS (deneysel):** ilk açılışta "yine de aç" onayı ister. İmzasız macOS'ta otomatik güncelleme yoktur; yeni sürümü elle indirirsin.

## İndirdiğin dosyayı doğrula
Paketler imzasız olduğu için dosyanın bu depodan, değiştirilmeden çıktığını kendin doğrulayabilirsin (GitHub CLI gerekir):
1. Release sayfasından dosyayı indir.
2. `gh attestation verify <dosya> -R orayyilmaz16/NovaCode-Studio` komutunu çalıştır. Başarılıysa dosya, bu deponun iş akışında üretilmiş (SLSA yapı kanıtı) demektir.
3. Ek olarak `sha512sum <dosya>` ya da Windows'ta `certutil -hashfile <dosya> SHA512` çıktısını Release'teki `latest.yml` içindeki `sha512` değeriyle karşılaştır (o değer base64 yazılır, onaltılık çıktıyı base64'e çevirerek karşılaştır).
Uygulama içi güncelleme de aynı `latest.yml` özetini kendiliğinden doğrular.

## Güncelleme
Güncellemeler GitHub Releases üzerinden gelir. Açılışta denetim açık, otomatik indirme kapalıdır; "İndir ve güncelle"ye basınca sihirbaz açılmadan arka planda kurulur ve editör yeni sürümle yeniden açılır (kaydedilmemiş değişiklikler taslak olarak geri gelir). Güncellemeden sonraki ilk açılışta durum çubuğunda sessiz bir "Yenilikler" rozeti çıkar (pencere zorla açılmaz; Yardım → Yenilikler ile de açılır); Ayarlar → Hakkında'dan kapatılabilir. Aynı yerden Kararlı ya da Beta güncelleme kanalını seçersin. Güncelleme penceresindeki **Sürümler** sekmesinden istediğin bir sürüme geçebilir, eski bir sürüme de dönebilirsin (Beta kanalında ön sürümler de listelenir); dosyaların ve ayarların silinmez, ama eski sürüm yeni ayarları tanımayabilir.

### Hangi platformda güncelleme nasıl?
| Platform | Güncelleme |
|---|---|
| Windows (kurulum) | Uygulama içinden; kurulurken "Güncelleniyor" penceresi görünür. |
| Linux AppImage | Uygulama içi güncelleme beklenir; gerçek Linux makinede henüz denenmedi. |
| Linux `.deb` | Otomatik güncelleme garanti edilmez; yeni sürümü elle kur. |
| macOS | Paketler imzasız olduğundan otomatik güncelleme yok; yeni sürümü elle indir. |

## Güncelleme sonrası açılış yavaşsa

Güncelleme sessiz kurulur: uygulama kapanır, eski sürüm kaldırılır, yeni dosyalar (yaklaşık 370 MB) açılır ve uygulama yeniden başlar. Hızlı bir bilgisayarda bu 10–12 sn sürer. Süre belirgin biçimde daha uzunsa (20 sn üstü) genellikle Windows Defender kurulan her dosyayı tarıyordur. Kurulum klasörünü taramadan çıkarmak süreyi kısaltır.

1. **Windows Güvenliği** → Virüs ve tehdit koruması → Virüs ve tehdit koruması ayarları → **Dışlamaları ekle veya kaldır**.
2. **Dışlama ekle** → **Klasör** → `%LOCALAPPDATA%\Programs\NovaCode Studio` klasörünü seç (kurulumda başka bir klasör seçtiysen onu).
3. Bir sonraki güncellemede süreyi karşılaştır. Ölçülen süre `%APPDATA%\NovaCode Studio\update-timing.json` içindeki `installMs` (milisaniye) değeridir.

Bilmen gerekenler:
- Dışlama, o klasörü gerçek zamanlı taramadan çıkarır. Yalnız NovaCode Studio'nun kendi kurulum klasörünü ekle; kullanıcı klasörünü, projelerini veya `Downloads` klasörünü ekleme.
- Uygulama bu ayarı kendiliğinden yapmaz ve yapmayacaktır; yönetici izni ve senin kararın gerekir.
- Kurum bilgisayarında dışlamaları BT yönetimi belirliyorsa, ekleme için onlara başvur.
- İstemezsen eklemene gerek yok; güncelleme yine çalışır, yalnız biraz daha uzun sürebilir.

## Kaynaktan çalıştırma
```bash
npm install
npm run electron:dev      # masaüstü geliştirme
npm run dev               # web (Vite): http://localhost:5173
npm run electron:build    # Windows kurulumu (release/)
```
Web sürümü yalnız geliştirme ve deneme içindir; dosya sistemi, Git, terminal, yapay zekâ ve SSH çalışmaz.

## Sıradaki adım
[Yerel Yapay Zekâ](Yerel-Yapay-Zeka) sayfasından Ollama'yı kur.

## Ayrıca bak

[Kısayollar](Kisayollar) · [Yerel Yapay Zekâ](Yerel-Yapay-Zeka) · [Sık Sorulan Sorular](SSS)

<!-- vault:lang:start -->
---
🌐 [English](Installation)
<!-- vault:lang:end -->
