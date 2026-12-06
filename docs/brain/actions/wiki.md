---
action: wiki
purpose: GitHub Wiki içeriği: kaynak docs/wiki/ klasöründe (TR + EN), wiki deposuna yayınlama ve güncel tutma
reads: [BRAIN, PROJECT, security-kvkk]
writes: [DECISIONS, CHANGELOG]
triggers: ["wiki", "kullanım kılavuzu", "rehber", "yardım sayfası", "dokümantasyon sitesi"]
---
# Aksiyon: GitHub Wiki

Kaynak gerçek **`docs/wiki/`** klasörüdür (sürüm kontrolünde, PR ile incelenir). GitHub Wiki ayrı bir git deposudur (`<repo>.wiki.git`); içerik buradan oraya kopyalanır.

## Yapı
- Türkçe sayfalar ana adla (`Kurulum`, `Git-ve-GitHub` …), İngilizce karşılıkları İngilizce adla (`Installation`, `Git-and-GitHub` …); giriş `Home` (TR) ve `Home-EN`.
- `_Sidebar.md` ve `_Footer.md` GitHub'ın özel dosyalarıdır.
- Bağlantılar `[Metin](Sayfa-Adi)` biçiminde, uzantısız.

## Yazım kuralları
- Yalnız README, PRIVACY ve kodla doğrulanan bilgi yazılır; özellik uydurulmaz. Rakam ve sürüm numarası sayfaya gömülmez (sürüm için Releases'e bağlantı).
- Gizlilik/ağ bilgisi README "Gizlilik ve ağ" bölümüyle birebir tutarlı olmalı. Sunucu IP'si, token, gerçek kullanıcı verisi yazılmaz.
- Özellik, kısayol veya gizlilik davranışı değişince ilgili sayfa aynı PR'da TR + EN güncellenir.
- Wiki metni uygulama arayüzü değildir; 8 dil kuralı arayüz içindir. Wiki TR + EN.

## Yayınlama (ilk kez)
GitHub wiki deposu, ilk sayfa web arayüzünden oluşturulana kadar yoktur. 1) Repo → Wiki → "Create the first page" (içerik önemsiz). 2) `git clone https://github.com/<sahip>/NovaCode-Studio.wiki.git` 3) `docs/wiki/*.md` dosyalarını kopyala (`Home.md` ilk sayfayı ezer). 4) commit + push. Geri dönüş: wiki deposunda `git revert`.
