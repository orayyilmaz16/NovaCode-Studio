---
action: {{title}}
purpose: Bu aksiyon neyi yapar, bir cümle
status: güncel
reads: [BRAIN]
writes: [DECISIONS]
watches: []
enforcedBy: []
triggers: ["anahtar sözcük"]
type: aksiyon
---
# Aksiyon: {{title}}

Dosya adı = `action` alanı. Ekledikten sonra BRAIN aksiyon tablosuna satır yaz; bağlantı bloğunu `npm run brain` üretir.
**Doldur:** `watches` = bu aksiyonun izlediği kod yolları (ör. `src/services/x.ts`); `enforcedBy` = kuralı koruyan test (`scripts/tests/x.test.cjs`). Boş bırakılırsa denetim "denetleyen test yok" der.

## Ne zaman

## Adımlar
1.

## Sınırlar (güvenlik, KVKK)
- Kişisel veriye dokunuyorsa: veri, amaç, hukuki sebep, saklama, yurt dışı aktarım.

## Doğrulama
