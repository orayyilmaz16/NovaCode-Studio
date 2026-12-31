---
type: ayrinti
parent: extensions
purpose: Çalışırken kod değişimi algısı (23.12.2026) (ana nottan taşındı, 30.12.2026)
---
# Çalışırken kod değişimi algısı (23.12.2026)

> Üst aksiyon: [[actions/extensions|extensions]].

`extSandboxRuntime.ts`: ayar açıkken pencere `focus` olayında (en çok 1,5 sn'de bir) `extsb:scan` yeniden çalışır ve klasör imzası (`dir:digest`) son taramayla karşılaştırılır. Çalışan bir eklentinin özeti değiştiyse eklenti durdurulur (`syncExtSandbox` her şeyi durdurup yeniden tarar), değişen eklenti onaysız kalır ("Etkinleştir" komutu döner = yeniden onay) ve kullanıcıya bildirim gider (`oiExtChanged`, `uiTextOpenItems.ts`). Değişmeyen eklentilerin onayı korunur ve yeniden başlar; değişim yoksa iş ve bildirim yok. Ana süreç zaten her yüklemede özeti doğrular (`extsb:load`), bu yalnız çalışan eklentiyi de kapsar. Ayar kapanınca dinleyici kaldırılır. Gerçek Electron: `E2E_ONLY=extsandbox` adım 11b. **Sınır (güncellendi, aşağıdaki "Dosya izleme" bölümü):** odak tabanlı yakalama ikinci ağ olarak kalır; çalışırken dosya izleme eklendi. Sert bellek sınırı mümkün değil (ölçüme dayalı sonlandırma var); imza altyapısı hâlâ yok.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[extensions]]
- **Kardeş notlar:** [[eklenti-ajan-araclari]] · [[eklenti-api-tasarimi-ikinci-tur]] · [[eklenti-api-tasarimi]] · [[eklenti-imza-magaza-tasarimi]] · [[eklenti-imza-uygulama]] · [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] · [[extensions-eklenti-sablon-turleri-24-12-2026]] · [[extensions-yerel-eklenti-calisma-ortami-23-12-2026-]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
