---
tags: [harita]
type: harita
---
# Kasa panosu

> `scripts/vault.mjs` üretir; **elle düzenleme**. Aşağıdaki tablolar Obsidian Bases ile **canlı** gömülüdür (not açıkken güncel kalır). Giriş: [[MAP]] · [[BRAIN]].

**47** aksiyon · **9** tablo · **12** tuval.
**Bulgular** ([[BACKLOG]]): 99 kayıt · giderildi 95 · kısmen 1 · kabul 2 · yapılmadı 1.

## Ajan için okuma sırası
1. [[BRAIN]]: okuma sırası ve aksiyon listesi
2. [[MAP]]: kasanın girişi (türe göre katmanlar, açık işler)
3. İlgili aksiyon notu (`docs/brain/actions/`): ön yazıdaki `watches` (izlenen kod) ve `enforcedBy` (koruyan test)
4. [[AGENT]]: devir notu (Durum) · [[DECISIONS]]: karar günlüğü
5. [[RAPORLAR]]: rapor üreten araçlar, tetikleyiciler, çıktılar (grafik: RAPOR tuvali)

## Tablolar (canlı)

### Kasa: tüm görünümler tek dosyada (sekmelerle gez)
*tüm görünümler tek dosyada; ne aradığına göre sekme seç (aksiyonlar, kararlar, bu hafta değişenler, boyut bütçesi). Ne zaman: genel bakış gerektiğinde.*

![[Kasa.base]]

### Aksiyonlar
*her aksiyonun amacı, tetikleyicisi, yazdığı yerler. Ne zaman: işe başlarken doğru aksiyon notunu bulmak için.*

![[Aksiyonlar.base]]

### Ayrıntı notları
*ayrıntı notları üst aksiyonuna göre gruplu. Ne zaman: bir aksiyonun tarihli ayrıntısını ararken.*

![[Ayrintilar.base]]

### Bakım: büyükten küçüğe
*kasadaki notlar boyuta göre. Ne zaman: bölünecek ya da şişen not ararken.*

![[Bakim.base]]

### Bayat notlar
*en uzun süredir dokunulmayan notlar. Ne zaman: belge temizliği ve gözden geçirme turunda.*

![[Bayat-notlar.base]]

### Devir notları
*oturumlar arası devir notları, yeniden eskiye. Ne zaman: işe başlarken son durumu görmek için.*

![[Devir-notlari.base]]

### Karar arşivi
*aylık karar arşivi dosyaları. Ne zaman: eski bir kararın gerekçesini ararken.*

![[Kararlar.base]]

### Sürüm notu parçaları
*yayımlanmamış sürüm notu parçaları. Ne zaman: sürüm öncesi neyin çıkacağını görmek için.*

![[Surum-parcalari.base]]

### Test kapsamı: aksiyon → denetleyen test
*her aksiyonu hangi testin koruduğu ve hangi kodu izlediği. Ne zaman: değişiklikten sonra hangi testi koşturacağını seçerken.*

![[Test-kapsami.base]]

## Tuvaller
- [[MAP.canvas|MAP]]: katmanlar ve akış, tek bakışta
- [[KOD.canvas|KOD]]: arayüz → köprü → ana süreç modülleri
- [[AKIS.canvas|AKIS]]: bir turun yaşam döngüsü: istem → çalışma → belgeleme → gönderim
- [[SURUM.canvas|SURUM]]: son sürümler ve yayın hattı (changelog parçasından GitHub Release'e)
- [[GUVEN.canvas|GUVEN]]: güvenlik kapıları ve dışarıya veri giden yollar
- [[TEST.canvas|TEST]]: aksiyon ↔ onu koruyan testler (ön yazıdaki enforcedBy'dan sayılır; hiçbir aksiyonda anılmayan test görünür)
- [[RAPOR.canvas|RAPOR]]: rapor üreten araçlar: tetikleyici → üretici → çıktı → sahibi aksiyon
- [[IPC.canvas|IPC]]: preload köprüsü → ana süreç konularındaki IPC kanalları ve onları izleyen aksiyonlar (koddan sayılır)
- [[ISAKISI.canvas|ISAKISI]]: GitHub Actions iş akışları: her push/PR, zamanlı, olay zinciri (gizli anahtarın yalnız adı; koddan sayılır)
- [[BOT.canvas|BOT]]: bot PR hattı: kendi PR açan iş akışları, belirteç türü ve zorunlu kontroller
- [[KARAR.canvas|KARAR]]: karar zaman çizelgesi: ay başına karar sayısı ve en yeni başlıklar
- [[VERI.canvas|VERI]]: dış istek konakları türüne göre (taslak; hukuki onay değildir, KVKK tablosu security-kvkk notunda)

## Grafik görünümü
Süzgeç görünümleri ve renk grupları [[MAP]] içinde listelenir; okunabilirlik ayarları `.obsidian/nova-graph-seed.json` damgasıyla bir kez uygulanır.
