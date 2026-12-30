---
type: ayrinti
parent: ci-cd
purpose: CI/CD yol haritasında yalnız kurucunun hesabıyla yapılabilen işler: tam adımlar, neden, etkisi (30.12.2026)
---
# Kurucu adımları (CI/CD)

> Üst aksiyon: [[actions/ci-cd|ci-cd]]. Bu işler GitHub/SignPath hesabı ya da tarayıcı oturumu ister; ben (Claude) yapamam. Her biri bağımsızdır, istediğin sırayla yap; bitince söyle, gerisini (iş akışı değişikliği, doğrulama) ben yaparım.

## E9: Kod imzalama (en yüksek değer)
- **Neden:** Windows Defender/SmartScreen uyarısı azalır; macOS'ta otomatik güncelleme zip'i geri gelir (şimdi yalnız dmg).
- **Adım:** [SignPath Foundation](https://signpath.org/) açık kaynak başvurusu (MFA'lı hesap; depo MIT, uygun). Onaylanınca bana proje/organizasyon kimliğini ver (gizli anahtar değil); ben `ci-cd.yml`'e imza adımını ve `latest.yml` `publisherName` doğrulamasını (E8) eklerim. Ücretli alternatif: OV/EV sertifika (`CSC_LINK` + `CSC_KEY_PASSWORD` secret'ları, `production` ortamına konur; B4 bunun için hazır). Ayrıntı: [[details/kod-imzalama-arastirma|araştırma]].
- **KVKK:** imza servisi yalnız derlenmiş paketi görür; kişisel veri yok.

## E4: GitHub App ile `RELEASE_TOKEN`
- **Neden:** auto-release/test-weights PR'larının CI'ı kendiliğinden tetiklemesi; kişisel PAT'e bağımlılığın kalkması.
- **Adım:** Settings → Developer settings → GitHub Apps → New: izinler `contents: write`, `pull-requests: write` (yalnız bu depo). App ID ve private key'i depo secret'ı olarak ekle (`APP_ID`, `APP_PRIVATE_KEY`; **anahtarı sohbete yapıştırma**). Sonra bana "App hazır" de; `actions/create-github-app-token` (SHA sabit) adımını iki iş akışına ben eklerim.

## D5: Kuruluşa taşıma (isteğe bağlı)
- **Neden:** merge queue, ortam onaycıları ve ruleset rolleri kişisel hesapta yok ya da kısıtlı.
- **Adım:** Yalnız bu özelliklere gerçekten ihtiyaç doğarsa: Settings → Transfer ownership (kuruluşa). Depo adresi değişir (yönlendirme otomatik); `orayyilmaz16/NovaCode-Studio` geçen her yer (README, `package.json` publish ayarı, güncelleyici `latest.yml` kaynağı) güncellenmeli. Şimdilik **önermiyorum** (güncelleyici adresi kırılırsa kurulu uygulamalar güncelleme bulamaz).

## E7: Zaten yapıldı
`main-koruma`'ya `required_signatures` eklendi (30.12.2026): main'deki son 100 commit'in tamamı doğrulanmıştı (GitHub squash birleşmeleri imzalar). Doğrudan imzasız push zaten PR zorunluluğuyla kapalıydı. Geri almak: ruleset'ten kuralı çıkar (yedek: scratchpad `ruleset-yedek-2.json`).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-gecmis]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
