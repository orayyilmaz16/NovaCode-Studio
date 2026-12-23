# Terminal ve Çalıştırma

## Terminal
- Gerçek PTY (xterm.js); PowerShell, CMD ve Git Bash, algılanan profiller, çoklu oturum.
- `Ctrl+Tık` ile `yol:satır` ya da bağlantı açılır.
- `Ctrl+F` terminal çıktısında arar: Enter sonraki, Shift+Enter önceki, Esc kapatır; büyük/küçük harf ve düzenli ifade seçenekleri var. Sarılmış uzun satırlar tek satır gibi aranır; sarma sınırını kesen eşleşmeler de bulunur.
- Terminal başlığındaki **Terminali yan yana böl** düğmesi yeni bir terminali mevcut terminalin yanına açar (iki oturum yarı yarıya görünür; yazdığın, tıkladığın terminal etkindir). **Bölmeyi kaldır** ikisini tekrar tek görünüme alır; oturumlar sekmelerde kalır. Bölme yalnız gerçek (PTY) terminalde vardır.

- `Ctrl+F` terminal çıktısında arar: Enter sonraki, Shift+Enter önceki, Esc kapatır; büyük/küçük harf ve düzenli ifade seçenekleri var. Satır sarmasında bölünen eşleşmeler bulunmaz.
- Başlıktaki **indir** düğmesi çıktıyı düz metin dosyası olarak kaydeder (kaydetme penceresi açılır; çıktıda parola olabilir, paylaşmadan önce gözden geçir).
- İstersen klasik boru terminali seçilebilir.
- PTY ağırlıklı olarak Windows'ta denenmiştir; macOS ve Linux'ta kapsamlı doğrulama yapılmamıştır.

## Çalıştır (F5)
Kaydedilmiş dosyayı terminalde çalıştırır: Node, TypeScript, Python, Go, PHP.
HTML, SVG ve Markdown için ayrı köken sandbox önizlemesi vardır. Localhost önizlemesi de desteklenir.

## Hata ayıklayıcı
**Yalnız Node/JavaScript** içindir: kesme noktası, adım adım ilerleme, değişkenler, çağrı yığını, ifade değerlendirme ve yan etkisiz izleme (watch) listesi.

## Güvenli mod
Güvenmediğin bir klasör **kısıtlı** açılır: dil sunucuları ve hata ayıklayıcı kapalı, Git salt okunur. Güveni Ayarlar → Güven ve rıza bölümünden verir ya da geri alırsın.

## Ayrıca bak

[Kısayollar](Kisayollar) · [Editör ve Gezgin](Editor-ve-Gezgin) · [Git ve GitHub](Git-ve-GitHub)

<!-- vault:lang:start -->
---
🌐 [English](Terminal-and-Run)
<!-- vault:lang:end -->
