---
type: ayrinti
parent: ci-cd
purpose: CI/CD aksiyonunun tarihli geçmişi: denetim düzeltmeleri, PR #66 incelemesi, masaüstü derleme güvenilirliği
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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
