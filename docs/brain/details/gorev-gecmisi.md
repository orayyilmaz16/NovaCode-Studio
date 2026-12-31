---
type: ayrinti
parent: search-palette
purpose: Görev çalıştırıcı geçmişi: son çalıştırılan görevler, tek tıkla yeniden çalıştır (7. iş yükü G74)
status: güncel
---
# Görev çalıştırıcı geçmişi

> Üst aksiyon: [[actions/search-palette|search-palette]]. Liste: [[is-yuku-7-tur]] G74. Test: `scripts/tests/task-history.test.cjs`.

"Görevi çalıştır" penceresi (`TaskPicker`) arama kutusu boşken en üstte **Son çalıştırılanlar** (en çok 5 gösterilir) listeler: görev adı, komut, kaç kez ve ne zaman. Tıklayınca aynı görev yeniden çalışır (`runTask`: doğrulama ve güvenilmeyen klasör onayı aynen geçerli). **Geçmişi temizle** düğmesi klasörün kayıtlarını siler.

- **Kayıt:** `taskHistory.ts` `recordRun` — yalnız `runTask` doğrulama/güven onayından SONRA ve komut çalıştırılmadan önce; aynı (klasör, ad, komut) tekrar çalışınca sayaç artar ve başa taşınır; klasör başına 8, toplam 40 kayıt.
- **Güvenlik:** ad/komut/cwd `tasks.ts` doğrulayıcılarından geçer (kontrol karakteri, `..` cwd yok); komut gizli değer izi içeriyorsa (`hasSecret`) kaydedilmez; yüklerken bozuk/güvensiz kayıtlar elenir.
- **KVKK:** veri = görev adı + komut + klasör yolu + zaman; amaç = yeniden çalıştırma kolaylığı; hukuki sebep = kullanıcının eylemi; saklama = yalnız bu cihazın `localStorage` (`nova.task.history`), temizle düğmesiyle silinir; ağ ve yurt dışı aktarım yok.
- **Açık:** **çıkış kodu ve süre yok** — görevler ortak terminalde çalışır, kabuk bütünleşmesi blokları (`ShellBlockTracker`) görevle eşleştirilmedi; ileride görev başına ayrı çalıştırma ya da blok eşleştirme gerekir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[search-palette]]
- **Kardeş notlar:** [[anlamsal-kod-dizini]] · [[arama-tarifleri]] · [[search-akilli-ai-gecmis]] · [[sembol-arama]] · [[yapisal-arama]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
