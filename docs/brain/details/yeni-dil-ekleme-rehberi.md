---
type: ayrinti
parent: i18n
purpose: Arayüze yeni dil ekleme rehberi (ER7, 01.01.2027): dokunulacak yerler, testler, kurucu kararı gerektiren noktalar
status: güncel
---
# Yeni arayüz dili ekleme rehberi

> Üst aksiyon: [[actions/i18n|i18n]]. Bugünkü diller: tr, en, de, ru, ar, es, fr, az (`UI_LANGS`, `src/i18n/uiText.ts`).

## Önce karar
Her yeni dil, **tüm** arayüz metinlerinin (`src/i18n/` altında onlarca sözlük dosyası) o dilde doldurulması ve bakımı demektir; proje kuralı "her metin tüm dillerde" olduğu için eksik dil kabul edilmez. Bu yüzden yeni dil **kurucu kararıdır** ve çeviriyi sürdürecek bir kişi/topluluk gerekir. Kısmi çeviri ile yayımlama yoktur.

## Dokunulacak yerler (01.01.2027 itibarıyla kodda doğrulandı)
1. `src/i18n/uiText.ts`: `UI_LANGS` dizisine kod eklenir (`UiLang` türü ondan türer); tarayıcı/sistem dili algısı (`detectLang`) ve `setLang` yalnız bu listeyi bilir.
2. `src/i18n/*.ts`: her sözlükteki her anahtara yeni dil alanı eklenir (`{ tr: ..., en: ..., <yeni>: ... }`). Yer tutucular (`{n}`, `{ad}`) birebir aynı kalır; `scripts/tests/i18n.test.cjs` eksik dil ve yer tutucu uyuşmazlığını hata sayar.
3. `scripts/tests/i18n.test.cjs` ve gerektiğinde `scripts/vite-i18n-split.mjs` içindeki dil listesi güncellenir (testler "8 dil dolu" varsayar; yeni dille sayı değişir).
4. `src/services/speak.ts` `langTag`: konuşma/dikte için BCP 47 etiketi eşlemesi.
5. `src/services/whatsNew.ts`: "Yenilikler" sürüm notu dili seçimi (şimdilik yalnız tr/az için Türkçe, diğerleri İngilizce notlar).
6. Sağdan sola yazılan bir dilse (Arapça gibi): düzen yönü ve ikon/metin sırası ayrıca denetlenir (bkz. listedeki ER4).
7. Belgeler: `docs/wiki/` (TR + EN) ve README dil listesi; sürüm notu (`changelog:add`).

## Kalite
Makine çevirisi taslak olabilir ama yayından önce ana dili konuşan biri gözden geçirir; teknik terimler (commit, branch, terminal) tutarlı bırakılır. Tarih GG.AA.YYYY, tutar "1.250 ₺" biçimi dile göre `Intl` ile gösterilir (bkz. ER6).

## Yapılmayacaklar
Bir dili yarım bırakıp listeye eklemek, çeviriyi sohbet/AI çıktısından kontrolsüz almak, kişisel veri içeren örnek metinleri çeviri sözlüğüne koymak.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[i18n]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
