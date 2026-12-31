---
type: ayrinti
parent: ci-cd
purpose: CI/CD yol haritasında yalnız kurucunun hesabıyla yapılabilen işler: tam adımlar, neden, etkisi (30.12.2026)
status: güncel
---
# Kurucu adımları (CI/CD)

> Üst aksiyon: [[actions/ci-cd|ci-cd]]. Bu işler GitHub/SignPath hesabı ya da tarayıcı oturumu ister; ben (Claude) yapamam. Her biri bağımsızdır, istediğin sırayla yap; bitince söyle, gerisini (iş akışı değişikliği, doğrulama) ben yaparım.

## E9: Kod imzalama (en yüksek değer)
- **Neden:** Windows Defender/SmartScreen uyarısı azalır; macOS'ta otomatik güncelleme zip'i geri gelir (şimdi yalnız dmg).
- **Adım:** [SignPath Foundation](https://signpath.org/) açık kaynak başvurusu (MFA'lı hesap; depo MIT, uygun). Onaylanınca bana proje/organizasyon kimliğini ver (gizli anahtar değil); ben `ci-cd.yml`'e imza adımını ve `latest.yml` `publisherName` doğrulamasını (E8) eklerim. Ücretli alternatif: OV/EV sertifika (`CSC_LINK` + `CSC_KEY_PASSWORD` secret'ları, `production` ortamına konur; B4 bunun için hazır). Ayrıntı: [[details/kod-imzalama-arastirma|araştırma]].
- **KVKK:** imza servisi yalnız derlenmiş paketi görür; kişisel veri yok.

## E4: GitHub App ile `RELEASE_TOKEN`
- **Neden:** auto-release / runtime-watch / test-weights PR'larının CI'ı kendiliğinden tetiklemesi; kişisel PAT'e bağımlılığın kalkması.
- **Durum (31.12.2026):** iş akışları hazır (opt-in). `APP_CLIENT_ID` **değişkeni** tanımlıysa üç iş akışı `actions/create-github-app-token` (SHA sabit, v3.5.0) ile kısa ömürlü belirteç üretir; tanımlı değilse bugünkü sıra sürer: `RELEASE_TOKEN` (PAT) → `GITHUB_TOKEN`. Bu yüzden App kurulmadan hiçbir şey değişmez.
- **Senin adımların (anahtarı sohbete yapıştırma):**
  1. Settings → Developer settings → GitHub Apps → **New GitHub App**: Webhook kapalı; izinler yalnız **Contents: Read and write**, **Pull requests: Read and write** (Metadata otomatik okunur). "Only on this account".
  2. Oluşturduktan sonra **Client ID**'yi kopyala; **Generate a private key** ile `.pem` indir.
  3. App'in **Install App** sayfasından yalnız bu depoya kur (Only select repositories → NovaCode-Studio).
  4. Depo Settings → Secrets and variables → Actions: **Variables** → `APP_CLIENT_ID` = Client ID; **Secrets** → `APP_PRIVATE_KEY` = `.pem` dosyasının tüm içeriği. `.pem`'i sonra sil.
  5. Doğrula: "Otomatik sürüm hazırlığı" iş akışını elle çalıştır (workflow_dispatch) ya da sonraki push'u bekle; bot PR'ında "Kalite, Güvenlik ve Performans" kendiliğinden başlamalı. Olmazsa değişkeni sil: eski davranışa döner (geri dönüş).
- **KVKK:** kişisel veri yok; App yalnız bu depoya içerik/PR yazar. Eski `RELEASE_TOKEN` (PAT) çalıştığı doğrulanınca silinebilir.

## D5: Kuruluşa taşıma (isteğe bağlı)
- **Neden:** merge queue, ortam onaycıları ve ruleset rolleri kişisel hesapta yok ya da kısıtlı.
- **Adım:** Yalnız bu özelliklere gerçekten ihtiyaç doğarsa: Settings → Transfer ownership (kuruluşa). Depo adresi değişir (yönlendirme otomatik); `orayyilmaz16/NovaCode-Studio` geçen her yer (README, `package.json` publish ayarı, güncelleyici `latest.yml` kaynağı) güncellenmeli. Şimdilik **önermiyorum** (güncelleyici adresi kırılırsa kurulu uygulamalar güncelleme bulamaz).

## E7: İmzalı commit zorunluluğu (denendi, geri alındı)
`required_signatures` kuralı 30.12.2026'da `main-koruma`'ya eklendi ve **aynı gün geri alındı**: main'deki 100 commit imzalıydı (GitHub squash birleşmelerini imzalar) ama kural PR'daki **dal commit'lerinin** de imzalı olmasını ister; otomatik commit'ler (`chore(auto)`, kullanıcı `autopilot`) imzasız olduğundan tüm kontroller yeşilken PR'lar `BLOCKED` kaldı. Tekrar denemek için önce bu makinede commit imzalama kurulmalı: SSH imza anahtarı üret (`ssh-keygen -t ed25519`), `git config --global gpg.format ssh`, `user.signingkey`, `commit.gpgsign true`, genel anahtarı GitHub'a **Signing key** olarak ekle (özel anahtarı paylaşma). Sonra `scripts/auto-commit.mjs`'in commit'leri imzaladığını bir deneme PR'ıyla doğrulayıp kuralı eklemeyi ben yaparım. Olmadan açma.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## E7 hazırlığı: commit imzalama kuruldu (30.12.2026)
`node scripts/setup-signing.mjs --apply` bu depo için özel, parolasız bir SSH imza anahtarı üretti (`~/.ssh/nova_signing_ed25519`; yalnız imza, GitHub erişimi yok; özel anahtar paylaşılmaz) ve yalnız **yerel** git ayarına yazdı (`--undo` ile kalkar). Commit'ler artık imzalı atılır ama GitHub'da **Unverified** görünür; doğrulanması için genel anahtarı eklemen gerekir (tek seferlik, sende):
1. `gh auth refresh -s admin:ssh_signing_key` (tarayıcıda onayla)
2. `gh ssh-key add ~/.ssh/nova_signing_ed25519.pub --type signing --title nova-signing`
Sonra bana "imza anahtarı eklendi" de: bir deneme PR'ında dal commit'lerinin `verified: true` olduğunu ölçüp `required_signatures` kuralını yeniden eklerim (önce yedek, ölçüm PR dal commit'leri üzerinden).
