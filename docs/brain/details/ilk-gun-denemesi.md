---
type: ayrinti
parent: brain-maintenance
status: taslak
purpose: Yeni katılımcı denemesi kontrol listesi: ONBOARDING "ilk gün" yolunu bir kişiye 30 dakikada uygulat, takıldığı yeri not et
---
# İlk gün denemesi (insan işi, 30 dk)

> Üst aksiyon: [[actions/brain-maintenance|brain-maintenance]]. Yol: [[ONBOARDING]]. Amaç: kasayı ilk kez gören birinin takıldığı yeri bulmak. Bunu yalnız bir insan yapabilir; ajan yerine geçmez.

## Hazırlık
- Denenen kişi projeyi ilk kez görmeli (kasa Obsidian'da açık değil).
- Zaman: 30 dakika; takılınca yardım edilmez, yalnız not alınır.

## Görevler (sırayla)
1. Depoyu klonla, `npm install`, `npm run dev` ile uygulamayı aç. (≈ 10 dk)
2. `docs/brain/BRAIN.md` "İlk 5 dakika"yı oku; `npm run beyin -- ci-cd` çıktısını yorumla.
3. "Terminalde bir komut çalışmıyor" sorusu için doğru aksiyon notunu bul.
4. Küçük bir arayüz metni ekle (8 dil kuralını [[actions/i18n|i18n]] notundan bul).
5. Sürüm notu parçası ekle (`npm run changelog:add`), `npm run brain:check` çalıştır.

## Sonuç tablosu (denemeden sonra doldur)
| Görev | Süre (dk) | Takıldığı yer | Düzeltme önerisi |
|---|---|---|---|
| 1 |  |  |  |
| 2 |  |  |  |
| 3 |  |  |  |
| 4 |  |  |  |
| 5 |  |  |  |

Bulgular `ONBOARDING.md` ya da ilgili aksiyon notuna işlenir; tabloyu doldurduktan sonra bu notun `status` alanını `güncel` yap. Kişisel veri yazma (ad, e-posta): rol ya da "katılımcı 1" yeterli.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[brain-maintenance]]
- **Kardeş notlar:** [[is-yuku-6-tur]] · [[is-yuku-7-tur-devam]] · [[is-yuku-7-tur]] · [[karar-kaydi-sablonu]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
