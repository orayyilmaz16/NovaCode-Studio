---
action: brain-maintenance
purpose: Proje beynini (docs/brain) güncel ve tutarlı tutmak
reads: [BRAIN, AGENT, STATE]
writes: [BRAIN, STATE, DECISIONS, AGENT]
watches: [scripts/brain.mjs, scripts/vault.mjs, scripts/vault-lib.mjs]
enforcedBy: [scripts/tests/topdocs.test.cjs, scripts/tests/electron-layout.test.cjs]
triggers: ["beyin", "md güncelle", "bağlam", "dokümantasyon"]
type: aksiyon
status: güncel
---
# Aksiyon: Beyin bakımı

## Otomatik
- Her Claude turu sonunda hook (`scripts/auto-commit.mjs`) önce `node scripts/brain.mjs` çalıştırır → [[STATE]] yeniden üretilir ve aynı commit'e girer.
- CI `npm run brain:check` ile yapıyı denetler (bağlantılar, aksiyon başlıkları, IPC, i18n).

- Her istemde `UserPromptSubmit` hook'u belgeleme kuralını hatırlatır; tur sonunda `scripts/doc-sync.mjs` kod var/belge yok durumunu bir kez engeller ve [[LOG]]'a kayıt yazar. Ayrıntı: [[doc-sync]].

## Elle
| Ne değişti | Ne güncellenir |
|---|---|
| Mimari / süreç / veri akışı | [[PROJECT]] |
| Bir karar alındı veya geri alındı | [[DECISIONS]] (yeni kayıt, tarihli) |
| Yeni iş türü | `docs/brain/actions/<ad>.md` + [[BRAIN]] tablosu |
| Kalıcı kural | [[CLAUDE]] / [[AGENT]], sonra ilgili aksiyon |
| Görev bitti | [[AGENT]] **Durum** (tarihli, ≤10 satır, eskileri sil) |

## Aksiyon dosyası şablonu
Baştaki alanlar: `action`, `purpose`, `reads`, `writes`, `triggers`. Gövde: ön koşul, kurallar, adımlar, çıktı. Başka dosyaya çift köşeli parantezli bağlantıyla işaret et; bilgiyi kopyalama.

## Kontrol
`npm run brain:check` — hata varsa düzelt; `npm run brain` — [[STATE]]'i yeniden üret.

## Pano üretimi (22.12.2026)
`docs/brain/PANO.md` kasa üreticisinin (`scripts/vault.mjs`) ürünüdür: elle yazılmaz, `npm run brain` yeniler; `brain.mjs` denetimi `.base`/`.canvas` hedefli bağları md olmayan ek sayar.

## Şablon ve tuval üretimi (22.12.2026)
Şablonlar (`sablonlar/`) ve tuval gezinti kutusu `scripts/vault.mjs` üreticisinden gelir (şablon yoksa oluşturulur, `decorateCanvas` tuvale gezinti ve kenar rengi ekler); elle düzenlenen şablon ezilmez. Ayrıntı: [[details/obsidian-gorunum-ve-dogrulama|obsidian-gorunum-ve-dogrulama]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[AGENT]] · [[STATE]]
- **Yazar:** [[BRAIN]] · [[STATE]] · [[DECISIONS]] · [[AGENT]]
- **Ayrıntı notları:** [[ilk-gun-denemesi]] · [[is-yuku-6-tur]] · [[is-yuku-7-tur-devam]] · [[is-yuku-7-tur]] · [[karar-kaydi-sablonu]]
- **Denetleyen testler:** `topdocs.test.cjs`, `electron-layout.test.cjs`
- **İzlediği kod:** `scripts/brain.mjs`, `scripts/vault.mjs`, `scripts/vault-lib.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[obsidian]] (kod ×2)
- **İlgili kararlar (tahmini):** [[DECISIONS#31.12.2026 — kasa Beyin gezgini v2 (Dalga 8)|31.12.2026 — [kasa  Beyin gezgini v2 (Dalga 8)]] · [[DECISIONS#30.12.2026 — kasa Kasa ve beyin iyileştirme akışı (kurucu onayı)|30.12.2026 — [kasa  Kasa ve beyin iyileştirme akışı (ku…]] · [[karar-2026-12#26.12.2026 — ai Alt ajanlara sınırlı ana bağlam (G27)|26.12.2026 — [ai  Alt ajanlara sınırlı ana bağlam (G27)]] · [[karar-2026-12#23.12.2026 — genel Editör sekme bağlam menüsü, girinti menüsü, satır/metin komutları (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — [genel  Editör: sekme bağlam menüsü, girin…]] · [[karar-2026-12#23.12.2026 — ai Sohbet bağlamında gizli dosya koruması|23.12.2026 — [ai  Sohbet bağlamında gizli dosya koruması]]
- **Son sürümler (tahmini):** [[v1.42.0]] · [[v1.17.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
