# Kurulum

Güncel kurulum dosyaları: [Releases / En son sürüm](https://github.com/orayyilmaz16/NovaCode-Studio/releases/latest).

| İşletim sistemi | Dosya |
|---|---|
| Windows 10/11 (x64) | `NovaCode-Studio-Setup-<sürüm>.exe` |
| macOS (Intel ve Apple Silicon) | `NovaCode-Studio-<sürüm>-mac-x64.dmg` / `-mac-arm64.dmg` (ve `.zip`) |
| Linux (x64) | `NovaCode-Studio-<sürüm>-linux-x64.AppImage` veya `.deb` |

## İmza uyarıları
Paketlerin hiçbiri imzalı değildir.
- **Windows:** SmartScreen uyarısı çıkabilir.
- **macOS:** ilk açılışta "yine de aç" onayı ister. İmzasız macOS'ta otomatik güncelleme yoktur; yeni sürümü elle indirirsin.

## Güncelleme
Güncellemeler GitHub Releases üzerinden gelir. Açılışta denetim açık, otomatik indirme kapalıdır; "İndir ve güncelle"ye basınca sihirbaz açılmadan arka planda kurulur ve editör yeni sürümle yeniden açılır (kaydedilmemiş değişiklikler taslak olarak geri gelir). Güncellemeden sonraki ilk açılışta durum çubuğunda sessiz bir "Yenilikler" rozeti çıkar (pencere zorla açılmaz; Yardım → Yenilikler ile de açılır); Ayarlar → Hakkında'dan kapatılabilir. Aynı yerden Kararlı ya da Beta güncelleme kanalını seçersin. Güncelleme penceresindeki **Sürümler** sekmesinden istediğin bir sürüme geçebilir, eski bir sürüme de dönebilirsin (Beta kanalında ön sürümler de listelenir); dosyaların ve ayarların silinmez, ama eski sürüm yeni ayarları tanımayabilir.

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
