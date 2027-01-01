---
type: ayrinti
parent: brain-maintenance
purpose: Karar kaydı (ADR) şablonu: DECISIONS.md'ye yeni karar yazarken kullanılacak biçim ve ne zaman yazılacağı (GD5, 01.01.2027)
status: güncel
---
# Karar kaydı şablonu

> Üst aksiyon: [[actions/brain-maintenance|brain-maintenance]]. Kayıtlar: [[DECISIONS]] (en yeni 30), eskileri `docs/brain/decisions/` altında aylık arşivde.

## Ne zaman yazılır
Geri dönüşü pahalı ya da sonradan "neden böyle?" diye sorulacak her seçim: güvenlik/KVKK modeli, veri biçimi, bağımlılık ekleme, kurucu kararı, bilerek yapılmayan bir şey. Küçük düzeltmeler için yazılmaz (Durum notu yeter).

## Biçim
`DECISIONS.md`'de **en üste**, tarihli (GG.AA.YYYY):

```
## GG.AA.YYYY — [etiket] Kısa başlık
Karar: ne seçildi (tek cümle).
Neden: hangi sorun, hangi alternatifler elendi ve neden.
Sonuç: neyi değiştirir/kısıtlar; geri alma nasıl yapılır (yeni kayıtla; eskisi silinmez).
```

- **Etiket:** `[karar]` (kurucu/ürün), `[test]`, `[güvenlik]`, `[ci]`, `[kasa]` gibi mevcut etiketlerden biri.
- Rakam, kullanıcı sayısı ya da referans uydurulmaz; kaynaksız bilgi yer tutucu olarak bırakılır.
- Kurucu kararı ise kararı veren ve tarih yazılır; "onay bekliyor" ise bunu başlıkta belirt.
- Karar bir aksiyon notunu da değiştiriyorsa o notta kısa özet + `DECISIONS` bağlantısı bulunur.

## Arşiv ve dizin
Kasa kendisi en yeni 30 kaydı `DECISIONS.md`'de tutar, eskilerini aylık karar arşivine (`decisions` klasörü) taşır; konu dizini `DECISIONS.md` başındaki otomatik bloktur (`npm run brain`). Elle arşiv/dizin yazılmaz.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[brain-maintenance]]
- **Kardeş notlar:** [[ilk-gun-denemesi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-devam]] · [[is-yuku-7-tur]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
