---
type: ayrinti
parent: ci-cd
purpose: CI/CD aksiyonunun tarihli geçmişi: denetim düzeltmeleri, PR #66 incelemesi, masaüstü derleme güvenilirliği
status: güncel
---
# CI/CD: geçmiş düzeltmeler ve tarihli ayrıntılar

> Üst aksiyon: [[actions/ci-cd|ci-cd]] (hat, kurallar ve sorun giderme orada). Bu not o aksiyonun tarihli ayrıntı bölümleridir; yeni kural üst aksiyona yazılır.

## Denetim düzeltmeleri (17.11.2026)
Tüm 3. parti action'lar tam commit SHA'ya sabit (yanında sürüm yorumu). Release işinde `npm ci --ignore-scripts` (native modüller için ilk release'te izle). `CSC_LINK`/`CSC_KEY_PASSWORD` secret'ları tanımlıysa Windows imzası; yoksa imzasız devam (`publisherName` sertifika alınınca eklenir). Dependabot auto-merge yalnız `github_actions` ve `direct:development`. Electron fuse'ları: `onlyLoadAppFromAsar`, asar bütünlüğü. `audit:check` CI adımı ve `security.yml` içinde `audit-scan` işi: [[actions/audit|audit]].

## PR #66 inceleme düzeltmeleri (17.11.2026)
- **gitleaks:** `.gitleaks.toml` varsayılan kuralları genişletir; yalnız `ai-security.test.cjs` ve `syncserver.test.cjs` içindeki bilinen sahte test değerleri (token fixture, standart örnek `Sec-WebSocket-Key`) için dar izin (yol + desen birlikte). Gerçek sır yoktu.
- **CodeQL:** `Preview.tsx` köprüsünde script içine gömülen JSON artık `<`, `>`, `&`, U+2028/2029 için `\u` kaçışı yapar; `audit-scan.mjs` `replace` yerine `split/join`; bilinçli katastrofik regex girdileri içeren `search-redos.test.cjs` yalnız o dosya için `codeql-config.yml` `paths-ignore`.
- gitleaks için `.gitleaksignore` (3 bilinen test parmak izi) ve eski/yeni sürümlerle uyumlu `[allowlist]` regex izni eklendi; gömülü gitleaks çoğul `allowlists` tablo biçimini uygulamadı.
- `dependabot-automerge.yml` içinde `if:` ve `env:` satırları yapışmıştı (geçersiz YAML, workflow hiç çalışmıyordu); düzeltildi. Workflow dosyalarını değiştirirken `node -e "require(\"js-yaml\").load(require(\"fs\").readFileSync(f,\"utf8\"))"` ile ayrıştırmayı doğrula.

## Masaüstü derleme güvenilirliği (25.11.2026)
- Kök neden: `ssh2` isteğe bağlı `cpu-features` (node-gyp) paketini getirdi; `electron-builder` `@electron/rebuild` ile onu derlemeye çalışıp Windows runner'da düştü (`npm ci --ignore-scripts` ile gyp ön dosyası üretilmediği için). Çözüm: `build.npmRebuild:false` + `cpu-features`/`nan` pakete alınmaz (ssh2 saf JS yoluna düşer; `@lydell/node-pty` önceden derlenmiş).
- `desktop-smoke` işi: PR'da paketlemeyi etkileyen dosya (package*.json, electron-*.cjs, electron/, public/, ci-cd.yml) değiştiyse 3 işletim sisteminde (matris) `electron-builder --dir` dener; aksi halde atlanır. **Açılış denetimi (12.12.2026):** Windows'ta paketten sonra `scripts/boot-check.cjs` (`npm run boot:check`) paketli uygulamayı geçici profille gizli açar; ana süreç aşamaları (`main-start` → `deferred-modules-done` → `did-finish-load` → `quit-hooks-done`) tamamlanmazsa, çıkış kodu sıfır değilse ya da çıktıda ana süreç hatası varsa iş kırmızı olur. Birim testler electron'u taklit ettiği için bozuk `require` ya da açılış hatası ancak burada görülür. Süre ölçmez (tavan için `perf:startup`). macOS/Linux adımı doğrulanınca eklenecek (Linux'ta CI'da `--no-sandbox` gerekir, betik bunu yalnız `CI` ortamında ekler).
- Elle yeniden deneme: Actions → CI/CD → Run workflow → `release_tag` (ör. v1.5.1). Derlenen kod, workflow'un çalıştırıldığı dal/commit’tir (etiket eski kodda kalmış olabilir); etiket yalnız Release adı ve notu içindir. Kalite işi yeşilse kurulum ve Release üretilir.
- Hız: `NPM_CONFIG_{FUND,AUDIT}=false`, `PREFER_OFFLINE`, electron/electron-builder önbelleği (SHA sabitli `actions/cache`); eski PR koşuları iptal edilir, main koşuları iptal edilmez.

İlgili: [[docs/brain/actions/release|release]] · [[docs/brain/actions/testing|testing]] · [[docs/brain/actions/security-kvkk|security-kvkk]]

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Depo bilgileri: About, konu etiketleri, etiket açıklamaları (06.12.2026)
Kaynak: `.github/repo-meta.json` (Türkçe açıklama, 16 konu etiketi, varsayılan etiketlerin Türkçe açıklamaları). `npm run repo:meta` uygular, `repo:meta:check` farkı denetler (`gh` oturumu + depo yöneticisi gerekir; Actions'ın `GITHUB_TOKEN`'ı konu etiketini değiştiremez, bu yüzden CI'da değil yerelde). **Otonom (06.12.2026):** konu etiketleri `topics` (elle sabit) ∪ `autoTopics` (package.json'da paket varsa konu otomatik: electron, react, vite, yjs, ssh…) olarak üretilir (`scripts/repo-meta-lib.mjs`). Her Claude turunun sonunda Stop hook (`scripts/doc-sync.mjs` → `repo-meta.mjs --auto`, auto-commit'ten önce) istenen durumun parmak izini `.git/nova-repo-meta.stamp` ile karşılaştırır; farklıysa `gh` ile uygular, aynıysa ağa gitmez. Çevrimdışı/gh yok/yetki yok: sessiz geçer, sonraki turda dener. Güncel durum `docs/brain/STATE.md` → "Depo bilgileri" bölümüne her `npm run brain`'de yazılır. Yeni teknoloji eklenince `autoTopics`'e bir satır eklemek yeter; proje açıklaması değişirse `description` düzenlenir. **Bulut (06.12.2026):** `.github/workflows/repo-meta.yml` aynısını bulutta yapar (main'de `repo-meta.json`/`package.json` değişince, pazartesi 05:23 UTC sapma kontrolü, elle). Yönetici yetkisi için `REPO_META_TOKEN` sırrı gerekir: ince ayarlı kişisel erişim jetonu, yalnız bu depo, **Administration=Read and write, Issues=Read and write**; kurulum `gh secret set REPO_META_TOKEN` (jeton sohbete/koda yazılmaz). Sır yoksa iş uyarı verip atlanır, kırmızı olmaz. **Doğrulama (06.12.2026, sır eklendi):** elle sapma yaratıldı (açıklama "TEST", `ssh`+`prettier` konusu silindi, `bug` etiket açıklaması değişti) → `workflow_dispatch` hepsini geri aldı; yerelde `--auto`: sapmayı uyguladı, parmak izi eşitken ağa gitmedi, `gh` yokken sessiz çıkış 0 ve iz yazılmadı. Not: yerel parmak izi yalnız bu makinenin son uygulamasını bilir; GitHub'dan elle yapılan sapmayı bulut işi (pazartesi) geri alır. Test: `scripts/tests/repo-meta.test.cjs`. Elle: `npm run repo:meta`, `repo:meta:check`. Web sitesi alanı bilerek boş: gerçek adres belli olunca `homepage` eklenir.
