---
type: ayrinti
parent: qa-automation
purpose: e2e `E2E_ONLY=support`: Sorun bildir ve Yenilikler rozeti (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# e2e `E2E_ONLY=support`: Sorun bildir ve Yenilikler rozeti (24.12.2026)

> Üst aksiyon: [[actions/qa-automation|qa-automation]].

Gerçek Electron'da denendi: ana süreçte `NODE_OPTIONS=--require` ile bir saplama `shell.openExternal`'ı değiştirir (adres dosyaya yazılır, tarayıcı AÇILMAZ, dış ağa gidilmez; saplama yüklenmediyse "tarayıcıda aç" düğmesine hiç basılmaz). Doğrulananlar: sessiz rozet (ilk kurulumda yok, güncellemede görünür, pencereyi zorla açmaz, yeniden başlatmada kalır, açılınca/gizlenince silinir, ayar kapalıyken çıkmaz), Yenilikler penceresi gömülü notları gösterir; Sorun bildir penceresi yalnız sürüm + işletim sistemi ailesini gösterir, Vazgeç/Esc'de çağrı YOK, onayda tam bir çağrı ve adres yalnız `template`/`version`/`platform` taşır (dosya yolu, kullanıcı adı yok). Ayrıca gezginde Delete → ortak onay penceresi (Esc dosyayı silmez). Hata bulunmadı; test düzeni dersi: sayfa yenilenince "güveniyor musun" ve "Önceki oturum" pencereleri tıklamaları yutar (`closeTrust`), `app.call` yenilemeden sonra eski `globalThis`'i kullanır (`callFresh`).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[qa-automation]]
- **Kardeş notlar:** [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] · [[qa-automation-e2e-live-notu-27-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] · [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]] · [[qa-e2e-senaryolari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
