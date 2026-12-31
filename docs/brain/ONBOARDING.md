---
tags: [onboarding, rehber]
type: rehber
---
# Yeni katkıcı rehberi

> İlk gün için kısa yol. Büyük resim [[MIMARI]], terimler [[SOZLUK]], okuma sırası [[BRAIN]], harita [[MAP]]. Kurallar kısa: proje kuralları `CLAUDE.md` içinde, tam akış `AGENT.md` içinde.

## İlk gün: 5 not, bu sırayla
1. [[BRAIN]]: okuma sırası ve aksiyon listesi.
2. [[MAP]]: kasanın girişi, açık işler.
3. [[MIMARI]]: ana süreç, renderer, IPC ve güvenlik sınırları.
4. İşin alanına ait aksiyon notu (`docs/brain/actions/`): kural, izlenen kod (`watches`), koruyan test (`enforcedBy`).
5. [[DECISIONS]]: neden böyle? Bir dosya için `npm run karar -- --yol <dosya>`, bir konu için `npm run karar -- "metin"`.

### Grafikte yönelmek (3 satır)
- Bir notu açıp sağ üstten **yerel grafik**i aç, derinlik 1 (doğrudan komşular), gerekirse 2; tüm grafik yerine önce bunu kullan.
- Tüm grafikte [[MAP]] içindeki **Grafik görünümleri** ve **Göreve göre odak** listesinden uygun süzgeci süzgeç kutusuna yapıştır; kalabalıksa "Hub'sız sade grafik"i dene.
- Renkler türe göre sabit (aksiyon mavi-mor, karar sarı, rehber yeşil, harita gök mavisi); kayboldu hissedersen [[MAP]]'a dön, her not oradan erişilebilir.

## 1. Kur ve çalıştır
1. Depoyu klonla, `npm install`.
2. Web: `npm run dev`. Masaüstü: `npm run electron:dev`.
3. Doğrulama: `npm test` (paralel, ~80 sn), `npx tsc --noEmit`, `npm run brain:check`.

## 2. İşe başlarken
1. [[MAP]] → işe uygun aksiyon notu (`docs/brain/actions/<ad>.md`). Tüm repoyu tarama: önce `Grep`/`Glob`, sonra gereken satırlar.
2. Kodun sahibi olan aksiyon, notun ön yazısındaki `watches` alanıdır; hangi testlerin korunduğu `enforcedBy`'dedir. [[KOD-HARITASI]] kod → aksiyon tablosunu gösterir.
3. Küçük değişiklik = düzenleme, dosyayı baştan yazma. Mevcut stile uy (Tailwind 4, fonksiyonel React, TypeScript strict).

## 3. Değişmeyen kurallar
- **Güvenlik gevşetilmez:** IPC'de yol doğrulama, `contextIsolation` açık, renderer'a Node yok, HTML'de `dompurify` ([[actions/security-kvkk|security-kvkk]]).
- **Her arayüz metni 8 dilde** (tr, en, de, ru, ar, es, fr, az) ([[actions/i18n|i18n]]).
- **Sır yok:** anahtar, token, sunucu IP'si koda/commit'e/çıktıya yazılmaz; `<API_KEY>` gibi yer tutucu.
- **Kişisel veri:** 3. partiye giden her şey için veri, amaç, hukuki sebep, saklama, yurt dışı aktarım yazılır ([[PRIVACY]]).

## 4. Bitirirken (çoğu otomatik)
1. İlgili aksiyon notu, gerekiyorsa tarihli karar ([[DECISIONS]]).
2. Kullanıcıya görünen değişiklikte `changelog.d/` parçası (tr+en) ve wiki TR+EN ([[actions/versioning|versioning]], [[actions/wiki|wiki]]).
3. Devir notu: `npm run durum:add`. Açık iş `Açık: …` diye yazılır; aynı cümle birden çok notta varsa haritada yalnız en yenisi görünür.
4. `npm run brain` üretilenleri yeniler, `npm run brain:check` bağlantıları denetler. Stop hook eksik belgeyi tek sefer söyler ve dokunduğun alanların testlerini önerir ([[actions/doc-sync|doc-sync]]).
5. Commit/push otomatiktir ([[actions/autopilot|autopilot]]); `main` korumalıdır, değişiklik PR ile gider ve CI yeşilse birleşir ([[actions/ci-cd|ci-cd]]). CI yeşil olmadan "yayında" denmez.

## 5. Sık takılınanlar
- **Üretilen dosya çakıştı** (`STATE`, `changelog.d/README`, tuvaller): elle çözme; `npm run brain` ile yeniden üret.
- **Yeni `electron/` ya da `src/` dosyası "izlenmiyor" hatası:** ilgili aksiyonun `watches` satırına ekle ([[actions/obsidian|obsidian]]).
- **Obsidian'da görünüm:** depo kökünü kasa olarak aç; tuvaller `docs/brain/*.canvas`; yerelde gerçek çizim denetimi `npm run obsidian:live`.
