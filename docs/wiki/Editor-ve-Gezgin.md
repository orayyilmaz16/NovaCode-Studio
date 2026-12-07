# Editör ve Gezgin

## Editör
Editör **Monaco**'dur (VS Code'un motoru): sözdizimi renklendirme, IntelliSense, bölünmüş editör, Sorunlar paneli, kullanıcı snippet'leri ve klavye kısayolu düzenleyici. Kayıtta biçimlendirme vardır ama varsayılan olarak kapalıdır.

**Dil sunucuları (LSP):** Python, Rust, Go, C/C++, C#, PHP, Ruby, Lua ve YAML için çalışır. Sunucuları sen kurarsın (PATH'ten bulunur), uygulama kurmaz. JS, TS, JSON, CSS ve HTML için Monaco'nun kendisi yeterlidir.

## Gezgin
- Satır içi dosya oluşturma ve yeniden adlandırma
- Sürükle-bırak ile taşıma
- Bulanık filtre ve sıralama
- Yerel **Önerilen** bölümü: sık açılan, birlikte açılan ve Git'te değişen dosyalar (veri cihazdan çıkmaz)

## Akıllı karşılama
Karşılama sayfasında **Senin için** bölümü vardır: kullanımına göre sıralanan üç öneri kartı, kısa "Fark ettiklerim" satırları ve algoritmaları canlı sonuçlarıyla anlatan üç kart (sık ve yakın, sıradaki adım tahmini, günün saati). Her şey bu cihazda hesaplanır. Yalnız özellik adı ve zaman saklanır (dosya adı veya içerik yok), en çok 300 olay ve 30 gün. **Verileri sil** kayıtları temizler, **Kapat** durdurur ve siler.

## Arama ve palet
| Ne | Nasıl |
|---|---|
| Dosya aç | `Ctrl+P` |
| Komut paleti | `Ctrl+Shift+P` |
| Satıra git | `Ctrl+G` |
| Snippet | `$` |
| Projede ara ve değiştir | `Ctrl+Shift+F` |

**Akıllı arama** üç moddadır: Tam, Akıllı ve AI. Akıllı mod terim genişletme (Türkçe→İngilizce, eş anlamlılar) ve ilgi sıralaması yapar. AI modu yalnız sorgu metnini yerel modele gönderir; dosya adları ve içerik modele gitmez.

## Yerel geçmiş
Dosya sürümleri bu cihazda tutulur. Ayarlardan kapatılabilir; kapatınca silinir.

## Ayarlar
`Ctrl+,` ile açılır; arama ve canlı önizlemeli tam sayfadır. Tema (koyu/açık/sistem, yüksek kontrast) ve dil buradan değişir. Arapça için sağdan sola yerleşim vardır.

## Eklentiler
`Ctrl+Shift+X` ile Open VSX mağazası açılır. **Yalnız renk temaları** desteklenir; kod çalıştıran eklenti desteklenmez.

## Düzeni özelleştir
Başlık çubuğundaki düzen düğmesi (veya Görünüm menüsü ve komut paleti) kenar çubuğu konumunu, kenar çubuğunu, etkinlik ve durum çubuğunu, terminali, yapay zekâ panelini ve başlıktaki yapay zekâ düğmesini tek yerden açıp kapatır. Düğme gizliyken panel `Ctrl+Shift+L` ile açılır.
