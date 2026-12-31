---
type: ayrinti
parent: extensions
purpose: Eklenti imzası uygulaması (24.12.2026): doğrulama çekirdeği, yerel TOFU, yerel değişiklik tespiti, nova-ext aracı, KVKK ve test kapsamı
status: güncel
---
# Eklenti imzası uygulaması

> Üst aksiyon: [[actions/extensions|extensions]]. Tasarım ve kararlar: [[eklenti-imza-magaza-tasarimi]].

Kurucu onaylı tasarım: [[eklenti-imza-magaza-tasarimi]] (bölüm 9: kararlar). Kapsam: imza doğrulama çekirdeği + yerel TOFU + `nova-ext` aracı; **mağaza/dizin/iptal listesi ERTELENDİ** (barındırma kararı yok).
- **Çekirdek (tek kaynak):** `electron/workspace/ext-signature.cjs` (ana süreç ve araç aynı kodu kullanır). Paket = eklenti klasörü; `SIGNATURE.json` (katı şema: `v,name,version,publisher,keyId,publicKey,signedAt,minAppVersion,files,signature`) dosya listesi + SHA-256 özetlerini taşır, Ed25519 ile (Node `crypto`, alan ayrımı öneki, kanonik JSON) imzalanır; `keyId` = genel anahtarın SHA-256 parmak izi. Sınırlar: 64 dosya, dosya başı 1 MB, toplam 4 MB, imza dosyası 32 KB, derinlik 6. Yasak: `..`, mutlak/sürücü/ters bölü yolu, ADS, Windows ayrık adları, büyük/küçük harf çakışması, sembolik bağ/junction, özel dosya türü, **listede olmayan dosya**. Sıra: sınırlar → şema → dosya özetleri → anahtar → imza → (iptal: yok) → sürüm düşürme/`minAppVersion`. Arayüz yardımcıları: `src/services/extSignature.ts`.
- **Yerel TOFU (`ext-sandbox.cjs`, `ext-consent.json` genişletildi: `keyId`, `publisher`, `pkgDigest`):** ilk imzalı kurulumda onay penceresi yazar parmak izini (64 hex, 8'li gruplar) ve yayımcıyı gösterir; onay **kullanıcının gördüğü** parmak iziyle yazılır (`extsb:approve` isteğe bağlı 3. argüman `keyId`, hex64; imzalı pakette zorunlu, imzasızda gönderilirse ret). Sonraki sürüm aynı `keyId` ile gelmek zorunda; anahtar değişirse "yazar anahtarı değişti" uyarısı + yeniden onay (sessiz geçiş yok). Aynı anahtarla daha eski sürüm = `downgrade` (engel). İmza dosyası sessizce silinirse `signature-removed` (engel; bilerek dönmek için "eklenti onaylarını kaldır").
- **Yerel değişiklik tespiti:** her tarama/onay/yüklemede paket baştan özetlenir; imzalı eklenti değişmişse (yan dosya dahil) **çalışmaz**, palette "Eklenti engellendi: ad" komutu nedeni söyler, çalışırken değişirse (izleme/odak) neden bildirimi çıkar (`esbSigBlocked`). Engel nedenleri: dosyalar değişti, imza geçersiz, imza kaldırıldı, sürüm düşürme, uygulama eski, paket yapısı.
- **Geliştirici modu KALIR:** imzasız yerel eklenti bugünkü gibi çalışır; onay penceresinde "Geliştirici modu (imzasız)" rozeti + uyarı, palette `(imzasız)` ekidir, durum komutu her satıra `imzasız` ya da `imzalı: yayımcı` ekler.
- **Mesaj dürüstlüğü:** "imza yayımcıyı ve içeriğin değişmediğini gösterir; zararsız olduğunu göstermez; zararı izin modeli ve yalıtım sınırlar; ağ/yazma/arama izinleri imzalı pakette bile her zaman onay ister" (`esbSigNote`). İmza hiçbir izni kendiliğinden vermez; onay yine eklenti başına açık tıktır.
- **`nova-ext` aracı:** `npm run nova-ext -- keygen <dosya>` (özel anahtar yalnız o dosyaya, `wx` + 0600, var olanın üstüne yazmaz, ekrana yalnız parmak izi), `sign <klasör> --key <dosya> --publisher <ad> [--min-app 1.0.0]`, `verify <klasör> [--app-version x]`. Çevrimdışı: ağ ve alt süreç yok; ana süreç özel anahtar işlevlerine hiç başvurmaz (testle denetlenir).
- **KVKK:** kişisel veri toplanmaz; yazar kimliği doğrulama/hesap bağlama yok (`publisher` imzalayanın beyanı). Yerelde tutulan: `keyId`, yayımcı adı, paket özeti (`userData/ext-consent.json`, 0600). Cihazdan çıkan veri yok, yurt dışı aktarım yok.
- **Test:** `ext-signature.test.cjs` (kanonik JSON, yol saldırıları, bozuk/eksik/fazla dosya, kurcalanmış imza, yanlış anahtar, sürüm düşürme, `minAppVersion`, TOFU akışı, yerel değişiklik, imza kaldırma, araç, sözlük). **Gerçek Electron'da denenmedi** (onay penceresi görünümü, palet komutları, RTL, çalışırken değişimde bildirim).
- **Yapılmadı (bilinçli):** mağaza dizini/indirme/iptal listesi/güvenilen mağaza anahtarı; kurumsal "geliştirici modunu kapat" ilkesi; imzalı paket için zip/arşiv biçimi (şimdilik klasör).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[extensions-calisirken-kod-degisimi-algisi-23-12-202]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
