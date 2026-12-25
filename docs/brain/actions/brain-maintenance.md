---
action: brain-maintenance
purpose: Proje beynini (docs/brain) güncel ve tutarlı tutmak
reads: [BRAIN, AGENT, STATE]
writes: [BRAIN, STATE, DECISIONS, AGENT]
watches: [scripts/brain.mjs, scripts/vault.mjs, scripts/vault-lib.mjs]
enforcedBy: [scripts/tests/topdocs.test.cjs, scripts/tests/electron-layout.test.cjs]
triggers: ["beyin", "md güncelle", "bağlam", "dokümantasyon"]
type: aksiyon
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
- **Ayrıntı notları:** [[is-yuku-6-tur]] · [[is-yuku-7-tur]]
- **Denetleyen testler:** `topdocs.test.cjs`, `electron-layout.test.cjs`
- **İzlediği kod:** `scripts/brain.mjs`, `scripts/vault.mjs`, `scripts/vault-lib.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[obsidian]] (kod ×2)
- **Açık işler:** [[20261225-083213-is-yuku-7-tur-ef27|25.12.2026 · is-yuku-7-tur]]: maddeler sırayla küçük dilimlerle alınacak; G60/G61/G69/G50/G14 başlamadan tasarım notu v… · [[20261224-175318-ozellik-f37-baba|24.12.2026 · ozellik-f37]]: F37 için izinli eylem kimliği kaydı tasarımı. · [[20261224-163553-is-yuku-6-tur-ae3c|24.12.2026 · is-yuku-6-tur]]: 6. iş yükü özellikleri sırayla alınacak, kurucu kararı bekleyenler listenin sonunda.
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Editör sekme bağlam menüsü, girinti menüsü, satır/metin komutları (yeni bağımlılık yok, veri cihazdan çıkmaz)|23.12.2026 — Editör: sekme bağlam menüsü, girinti menüs…]] · [[karar-2026-12#23.12.2026 — Sohbet bağlamında gizli dosya koruması|23.12.2026 — Sohbet bağlamında gizli dosya koruması]] · [[karar-2026-12#04.12.2026 — AI asistanı kişiselleştirme ve bağlam şeffaflığı|04.12.2026 — AI asistanı: kişiselleştirme ve bağlam şef…]]
- **Son sürümler (tahmini):** [[v1.17.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
