---
type: ayrinti
parent: performance
purpose: Performans güvenlik sertleştirme ve açık/sonraki işler
status: güncel
---
# Performans: güvenlik sertleştirme ve açık işler

> Üst aksiyon: [[actions/performance|performance]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Güvenlik sertleştirme
- **IPC gönderen koruması** (`electron/security/ipc-guard.cjs`): `ipcMain.handle/on/once` kayıttan önce sarılır; ana pencerenin ana çerçevesi ve uygulamanın kendi adresi dışından gelen her kanal reddedilir (invoke hata, send sessiz, sendSync null). Reddedilen kanalın yalnız adı günlüğe gider.
- **Fuses:** `onlyLoadAppFromAsar`, ASAR bütünlük doğrulaması, `enableCookieEncryption`, `enableNodeOptionsEnvironmentVariable:false`. **Bilinçli istisna:** `runAsNode` ve `enableNodeCliInspectArguments` açık kalır; hata ayıklayıcı (`dev/debug.cjs`) `process.execPath`'i `ELECTRON_RUN_AS_NODE` + `--inspect-brk` ile başlatır.
- **Statik denetim:** `scripts/tests/electron-hardening.test.cjs` (`npm run harden:check`, `npm test` içinde): webPreferences, yasak ayarlar, pencere/gezinme kısıtı, ipc-guard sırası, `shell.openExternal` doğrulaması, fuses, CSP.
- **Güvenlik taraması** (`security.yml`, push + haftalık): OSV-Scanner (`package-lock.json`, SARIF → Code scanning) ve Semgrep (ERROR düzeyi, `--metrics=off`). **16.12.2026'dan beri ikisi de bloklar** (OSV `fail-on-vuln: true`, Semgrep `continue-on-error` yok): önceki koşularda OSV "No issues found", Semgrep 24 kural / 0 bulgu, Code scanning açık uyarı 0 olduğu için. Bu iki iş yalnız `push`/`schedule`'da çalışır (PR'da değil), yani `main`'e girdikten sonra kırılırsa `ci-failure` issue'su açılır.
- Electronegativity eklenmedi: kapsadığı ayarların çoğunu `electron-hardening.test.cjs` denetliyor; yarım bakımlı bir araç ek gürültü olur.

## Açık / sonraki
- `perf:startup` için ilk taban: paketli sürümde bir kez `npm run perf:startup -- --write-baseline` çalıştırıp `perf-baseline.json`'a işle.
- Açık iş kalmadı. İzleme: OSV/Semgrep blokajı ilk gerçek yeni bulguda nasıl davrandığı (yanlış pozitif çıkarsa Semgrep kuralı `--exclude-rule` ile daraltılır, blokaj kapatılmaz).
- **Bağımlılık (16.12.2026):** `semver` ReDoS (GHSA-rfgr-cjwv-66j6, 7.0.0–7.8.5) `electron-updater` ve `app-builder-lib` içindeydi; `npm audit fix --force` `electron-updater`'ı geriye (6.6.8) çekiyordu. Çözüm: `package.json` `overrides` içinde `"semver@^7": "^7.8.6"`. Bu açık CI'ı (`npm audit --omit=dev --audit-level=moderate`) kırıp v1.27.0 sürüm PR'ını da durdurmuştu. Yeni `overrides` satırı eklerken `npm install --ignore-scripts` ile `node_modules`'ı da eşitle (kilit güncel, `node_modules` eski kalınca `npm ls` "invalid" der).

**Paket bütçesi: Prettier worker (06.12.2026):** `prettier.worker-*.js` (~1,3 MB, gzip ~393 KB) gecikmeli yüklenen Web Worker parçasıdır (ilk biçimlendirmede iner, açılış yoluna girmez); `scripts/check-bundle.mjs` bu parça için ham 1500 KB / gzip 450 KB tavan uygular (`MAX_LAZY_WORKER_KB`, `MAX_LAZY_WORKER_GZIP_KB`), diğer parçalar 700 / 230 KB.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
