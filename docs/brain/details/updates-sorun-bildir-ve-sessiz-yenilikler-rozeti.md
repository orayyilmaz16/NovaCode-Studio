---
type: ayrinti
parent: updates
purpose: Sorun bildir ve sessiz Yenilikler rozeti (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Sorun bildir ve sessiz Yenilikler rozeti (24.12.2026)

> Üst aksiyon: [[actions/updates|updates]].

- **Sorun bildir** (Yardım menüsü + palet): `reportIssue.ts` sürüm, işletim sistemi AİLESİ (Windows/macOS/Linux; sürüm/ayrıntı yok) ve kanalı (kararlı/beta/web/dev) `bug_report.yml` şablonunun `version` ve `platform` alanlarına ön doldurma adresi olarak yazar. `ProductHost` önce onay penceresi gösterir (tam olarak neyin yazılacağı, "otomatik gönderilmez", "herkese açık olur, gizli bilgi yazma"); adres yalnız "Taslağı tarayıcıda aç" tıklanınca açılır (`github:openExternal`, ana süreç izinli liste: github.com). Yol, kod, dosya adı, hesap, ham userAgent eklenmez; sürüm alanı yalnız sürüm biçimine uyan metni geçirir.
- **Yenilikler:** gömülü `release-notes/*.md` (derlemede `import.meta.glob`, `dist` içine girer; `build.files` ek kural istemez) tr/en bölümü arayüz diline göre `WhatsNew` penceresinde, Markdown `Markdown.tsx` ile çizilir (HTML basılmaz: dompurify gerektirmeyen React öğeleri). Pencere ARTIK ZORLA AÇILMAZ: güncellemeden sonraki ilk açılışta `noteLaunch` yalnız `nova.whatsNewPending` (iki sürüm numarası, yerel depo) yazar, durum çubuğunda "Yenilikler" rozeti (+ gizle düğmesi) görünür. Açma yolları: rozet, Yardım → Yenilikler, palet. `whatsNewOnUpdate` kapalıysa rozet çıkmaz. Menü/palet App'e bağlanmaz: `nova:whats-new` / `nova:report-issue` olayları `ProductHost`'a gider.
- **KVKK:** yeni IPC yok, yeni veri toplanmaz; bildirim GitHub'a ancak kullanıcı kendi hesabıyla gönderirse gider (içerik herkese açık). Rozet için saklanan tek ek veri sürüm numaraları (cihazda).
- **Elle denenmedi (gerçek Electron izni yoktu):** tarayıcıda taslak adresinin açılması, GitHub formunun `version`/`platform` ön doldurması, rozetin durum çubuğunda görünümü, RTL yerleşim. Test: `product-support.test.cjs` (adres, süzgeç, şablon uyumu, rozet mantığı, kablolama, 8 dil).

### "Denemek için tıkla" bağlantıları (24.12.2026)
Sürüm notunda (changelog/release-notes) `[Komut paletini dene](nova-try:palette)` biçiminde bağlantı yazılırsa Yenilikler penceresinde tıklanınca ilgili eylem başlar ve pencere kapanır. **Yalnız sabit liste** (`tryActions.ts`): `palette`, `quickopen`, `settings`, `snippets`, `themes`, `timeline`; liste dışı/biçimsiz kimlik hiçbir şey yapmaz, bağlantı ağa gitmez, veri taşımaz. GitHub Release sayfasında bu bağlantı çalışmaz (yalnız uygulama içinde anlamlı); bu yüzden notlarda kısa tutulur. Test: `try-actions.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
