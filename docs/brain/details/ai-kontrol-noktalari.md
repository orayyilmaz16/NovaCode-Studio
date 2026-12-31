---
type: ayrinti
parent: agent-board
purpose: Ajan kontrol noktaları (G2): yazmadan önce eski içerik, "bu adımdan öncesine dön", kullanıcı değişikliği koruması, sınırlar
status: güncel
---
# Ajan kontrol noktaları (G2)

`electron/ai/checkpoints.cjs` + sohbette `CheckpointBar.tsx` (ajan araç kullandıysa mesajın altında "Kontrol noktaları (N)").

## Nasıl çalışır
- Ajan `write_file`/`edit_lines`/`replace_in_file` ile yazmadan **önce** `ctx.snap` dosyanın eski içeriğini (ya da "yoktu") adım numarasıyla saklar (adım = bir asistan turu; `run.cpN`); araç bitince `seal` ajanın bıraktığı içeriği kaydeder.
- "Bu adımdan öncesine dön" önce **plan** gösterir: dosya başına geri gelecek/silinecek içerik özeti (`diffLines`), ajan yeni dosya yarattıysa "silinecek".
- Ajandan **sonra** kullanıcı bir dosyayı değiştirdiyse (şimdiki ≠ ajanın bıraktığı) satır uyarılır ve **varsayılan seçilmez**; yalnız açıkça seçilirse ezilir. Zaten eski hâlinde, çok büyük (>1 MB) ya da ikili dosya seçilemez.
- Geri yükleme `confirmed: true` + onay penceresi ister; yazmadan önce şimdiki içerik yerel geçmişe (`localHistory`, kaynak `agent`) alınır, yani geri alma da geri alınabilir. Yol `resolveInRoot` (kök içi, gizli dosya yok); dosya adları renderer'dan değil kayıtlı listeden eşleşir.

## Sınırlar / KVKK
- Yalnız bellekte (uygulama kapanınca silinir; en çok 20 run, run başına 200 dosya, toplam 20 MB). Veri cihazdan çıkmaz; saklama = oturum.
- `run_command` ile (derleyici, formatlayıcı, `git checkout` vb.) olan dosya değişiklikleri izlenmez.
- Git kimliği/durumu geri alınmaz (yalnız çalışma ağacı dosyaları).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[agent-board]]
- **Kardeş notlar:** [[agent-board-alt-gorev-devri-g27]] · [[ajan-eval-kosucusu]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
