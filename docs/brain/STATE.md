# Proje durumu (otomatik üretilir)

> Bu dosya `scripts/brain.mjs` tarafından koddan üretilir; **elle düzenleme**. Yenilemek için `npm run brain`. Bkz. [[BRAIN]].

## Sürümler
- Uygulama: **1.44.75**
- Electron ^45.8.3 · React ^19.3.1 · Vite ^8.4.5 · TypeScript ~7.1.2 · Tailwind ^4.3.5
- Monaco: `@monaco-editor/react` ^4.7.0, `monaco-editor` ^0.58.0
- GitHub OAuth Client ID tanımlı: evet

## npm betikleri
| Betik | Komut |
|---|---|
| `dev` | `vite` |
| `obsidian:check` | `node scripts/obsidian-check.mjs` |
| `hooks:install` | `git config core.hooksPath .githooks` |
| `obsidian:live` | `node scripts/obsidian-live.mjs` |
| `watch:owner` | `node scripts/watch-owner-check.mjs` |
| `not:dogrula` | `node scripts/not-dogrula.mjs` |
| `vault` | `node scripts/vault.mjs` |
| `vault:check` | `node scripts/vault.mjs --check` |
| `taslak` | `node scripts/draft-notes.mjs` |
| `taslak:onayla` | `node scripts/draft-notes.mjs --approve` |
| `repo:meta` | `node scripts/repo-meta.mjs` |
| `repo:meta:check` | `node scripts/repo-meta.mjs --check` |
| `build` | `vite build` |
| `preview` | `vite preview` |
| `electron:dev` | `concurrently -k "cross-env BROWSER=none vite" "wait-on tcp:5173 && cross-env NODE_ENV=development electron ."` |
| `electron:build` | `vite build && electron-builder --publish never` |
| `electron:build:mac` | `vite build && electron-builder --mac --publish never` |
| `electron:build:linux` | `vite build && electron-builder --linux --publish never` |
| `sync:server` | `node server/sync-server.mjs` |
| `analytics:server` | `node server/analytics-server.mjs` |
| `analytics:report` | `node scripts/analytics-report.mjs` |
| `nova-ext` | `node scripts/nova-ext.mjs` |
| `test` | `node scripts/run-tests.mjs` |
| `test:changed` | `node scripts/run-tests.mjs --changed` |
| `docs:sync` | `node scripts/top-docs.mjs sync` |
| `docs:check` | `node scripts/top-docs.mjs lint` |
| `sync:main` | `node scripts/sync-main.mjs` |
| `bugun` | `node scripts/bugun.mjs` |
| `lint` | `biome lint` |
| `coverage` | `node scripts/coverage-report.mjs` |
| `doctor` | `node scripts/doctor.mjs` |
| `durum:add` | `node scripts/durum-add.mjs` |
| `durum:dogrula` | `node scripts/open-items.mjs` |
| `changelog:add` | `node scripts/changelog-add.mjs` |
| `release:draft` | `node scripts/release-draft.mjs` |
| `beta:release` | `node scripts/beta-release.mjs` |
| `brain` | `node scripts/brain.mjs` |
| `karar` | `node scripts/karar.mjs` |
| `kasa:sema` | `node scripts/kasa-sema.mjs` |
| `kasa:sema-ekle` | `node scripts/kasa-sema-ekle.mjs` |
| `beyin` | `node scripts/beyin.mjs` |
| `beyin:iskele` | `node scripts/beyin-iskele.mjs` |
| `kasa:arsiv` | `node scripts/kasa-arsiv.mjs` |
| `kasa:skor` | `node scripts/kasa-skor.mjs` |
| `karar:etiket` | `node scripts/karar-etiket.mjs` |
| `kasa:stil` | `node scripts/kasa-stil.mjs` |
| `katalog` | `node scripts/katalog.mjs` |
| `katalog:check` | `node scripts/katalog.mjs --check` |
| `brain:check` | `node scripts/brain.mjs --check` |
| `links:check` | `node scripts/check-links.mjs` |
| `kasa:bekci` | `node scripts/kasa-bekci.mjs` |
| `docs:secrets` | `node scripts/doc-secrets.mjs` |
| `egress:check` | `node scripts/egress-scan.mjs` |
| `perf` | `node scripts/perf-bench.cjs fs` |
| `perf:check` | `node scripts/perf-bench.cjs fs --check` |
| `perf:report` | `node scripts/perf-report.cjs` |
| `perf:startup` | `node scripts/perf-bench.cjs startup --check` |
| `perf:render` | `node scripts/render-bench.mjs --check` |
| `ci:lint` | `node scripts/ci-lint.mjs` |
| `ci:report` | `node scripts/ci-report.mjs` |
| `perf:sync` | `node scripts/sync-load.mjs --check` |
| `perf:memory` | `node scripts/memory-soak.mjs --check` |
| `ipc:girdi` | `node scripts/ipc-input-report.mjs` |
| `boot:check` | `node scripts/boot-check.cjs` |
| `smoke:ui` | `electron scripts/smoke-ui.cjs` |
| `smoke:a11y` | `electron scripts/smoke-ui.cjs --a11y` |
| `harden:check` | `node scripts/tests/electron-hardening.test.cjs` |
| `audit` | `node scripts/audit-scan.mjs` |
| `ssh:live` | `node scripts/ssh-live.cjs` |
| `e2e:live` | `node scripts/e2e-live.cjs` |
| `sbom` | `npm sbom --package-lock-only --sbom-format cyclonedx --omit dev --sbom-type application > sbom.cdx.json` |
| `smoke:matrix` | `electron scripts/smoke-ui.cjs --matrix` |
| `triage` | `node scripts/triage.mjs` |
| `audit:check` | `node scripts/audit-scan.mjs --check` |
| `health` | `node scripts/health-monitor.mjs` |
| `version:check` | `node scripts/check-version.mjs` |
| `sync` | `node scripts/auto-commit.mjs` |
| `icons:gen` | `node scripts/gen-file-icons.mjs` |
| `test:serial` | `node scripts/run-tests.mjs --serial` |
| `live:check` | `node scripts/live-check.cjs` |
| `a11y:scan` | `node scripts/a11y-scan.cjs` |
| `a11y:audit` | `node scripts/a11y-audit.cjs` |

## Dosya haritası (özet)
Dosya başına ayrıntı: [[KOD-HARITASI]] (kod yolu → aksiyon → denetleyen test).

| Grup | Dosya | Satır | En büyük 3 |
|---|---|---|---|
| Ana süreç ve preload | 119 | 21677 | `git.cjs` 1092, `ai.cjs` 974, `fs-ipc.cjs` 758 |
| Arayüz kabuğu | 3 | 2337 | `types.ts` 1161, `App.tsx` 1126, `main.tsx` 50 |
| Bileşenler | 202 | 30858 | `SettingsPage.tsx` 1236, `GitPanel.tsx` 1166, `FileTree.tsx` 1153 |
| Servisler | 294 | 22392 | `settings.ts` 461, `extSandboxPolicy.ts` 417, `editorBridge.ts` 374 |
| i18n | 53 | 13301 | `uiText.ts` 1087, `uiTextDev.ts` 922, `uiTextAgentWin.ts` 902 |
| Betikler | 99 | 15299 | `e2e-live.cjs` 2662, `vault.mjs` 1628, `health-monitor.mjs` 679 |
| Testler | 427 | 33180 | `github.test.cjs` 502, `vault.test.cjs` 499, `update.test.cjs` 486 |
| Sunucu | 3 | 672 | `sync-server.mjs` 506, `analytics-server.mjs` 136, `invite.mjs` 30 |

## IPC kanalları
366 kanal; tam liste: [[IPC-REFERANS]] (`docs/brain/katalog/IPC-REFERANS.md`, bu betikle üretilir). Görsel harita: [[IPC.canvas]].

## i18n
- 2091 anahtar; her biri 8 dilde (tr, en, de, ru, ar, es, fr, az) dolu olmalı. Denetim: `npm run brain:check`.

## Ayarlar
165 ayar, 13 kategori; tam tablo: [[AYARLAR]] (`docs/brain/katalog/AYARLAR.md`). Tek kaynak: `src/services/settingsSchema.json`. Ekleme kuralı: [[settings]].

## Depo bilgileri (GitHub About)
- Açıklama: Yapay zekâ destekli masaüstü ve web kod editörü: Monaco, entegre terminal, Git/GitHub, MCP ve gerçek zamanlı ortak çalışma. Electron + React + TypeScript.
- Konu etiketleri (19): `ai-assistant`, `auto-update`, `code-editor`, `desktop-app`, `developer-tools`, `electron`, `git`, `ide`, `mcp`, `monaco-editor`, `prettier`, `react`, `ssh`, `tailwindcss`, `terminal`, `turkish`, `typescript`, `vite`, `yjs`
- Kaynak: `.github/repo-meta.json` (+ bağımlılıklardan türetme); uygulayıcı: `scripts/repo-meta.mjs` (Stop hook `--auto`, elle `npm run repo:meta`)
- Doğrulama: geçerli

## GitHub Actions
| Dosya | Ad | İşler |
|---|---|---|
| `.github/workflows/auto-fix.yml` | Otomatik düzeltme (mekanik kapı, ücretsiz) | `fix` (Düzelt, dal aç, PR aç, CI'ı tetikle) |
| `.github/workflows/auto-release.yml` | Otomatik sürüm hazırlığı | `prepare` (Sürümü hazırla ve PR aç) |
| `.github/workflows/backfill-desktop.yml` | Eski sürümlere macOS ve Linux paketi ekle | `plan`, `build` (${{ matrix.tag }} (${{ matrix.os }})) |
| `.github/workflows/beta-haftalik.yml` | Haftalık beta (ön sürüm) | `beta` (Beta çıkar (bekleyen madde varsa)) |
| `.github/workflows/ci-cd.yml` | CI/CD - Kalite, Güvenlik, Sürüm, Masaüstü Release | `hizli` (Hızlı kapı (tip, hijyen, güvenlik, bütçe)), `testler` (Testler (${{ matrix.shard }}/3)), `cizim` (Renderer çizim sayımı (kapı)), `bellek` (Bellek sızıntısı denetimi (kapı)), `quality` (Kalite, Güvenlik ve Performans), `version` (Otomatik Sürümleme), `desktop-smoke` (Masaüstü paketleme denetimi (${{ matrix.label }})), `build-desktop` (Paket (${{ matrix.label }})), `release-desktop` (GitHub Release (Windows, macOS, Linux)), `verify-release` (Yayın imzası doğrulama), `kurulum-duman` (Yayın sonrası kurulum duman testi (Windows)), `sure-ozeti` (CI süre özeti) |
| `.github/workflows/ci-failure-issue.yml` | CI hata bildirimi (otomatik issue) | `report` (Issue aç / güncelle / kapat) |
| `.github/workflows/ci-trend.yml` | CI süre trendi (haftalık) | `trend` (Trend yorumu) |
| `.github/workflows/dep-advisory.yml` | Bağımlılık açığı otopilotu | `advisory` (Açık yama, PR aç) |
| `.github/workflows/dep-autopilot.yml` | Bağımlılık otopilotu | `autopilot` (Rapor, güncelle, PR aç) |
| `.github/workflows/dep-review.yml` | Bağımlılık PR incelemesi | `review` (Sürüm farkı raporu) |
| `.github/workflows/dependabot-automerge.yml` | Dependabot güvenli güncellemeleri otomatik birleştir | `automerge` (Patch/minor ise auto-merge) |
| `.github/workflows/docker.yml` | Docker - Derle, Test, Yayınla, Dağıt | `image` (İmaj (${{ matrix.name }})), `deploy` (Dağıt (${{ matrix.name }})), `docs` (Docker belgesi) |
| `.github/workflows/health-monitor.yml` | Sağlık ve güvenlik izleme | `monitor` (Ölç, logla, bildir) |
| `.github/workflows/kasa-bekci.yml` | Kasa bekçisi | `bekci` (Haftalık kasa raporu) |
| `.github/workflows/kuyruk-bekci.yml` | Takılı koşu bekçisi | `bekci` (Takılı koşuları bul ve iptal et) |
| `.github/workflows/link-check.yml` | Dış bağlantı denetimi | `links` (Dış adresleri doğrula) |
| `.github/workflows/pr-conflict.yml` | PR çakışma bildirimi | `scan` (Çakışan PR'ları işaretle) |
| `.github/workflows/pr-etiket.yml` | PR etiketleme | `etiketle` (Yola göre etiket) |
| `.github/workflows/pr-summary.yml` | PR özeti | `summary` (PR özeti (bilgi)) |
| `.github/workflows/project-sync.yml` | Proje senkronu (issue ve PR → Projects) | `sync` (Kartı ve durumu güncelle) |
| `.github/workflows/qa-sweep.yml` | Kalite taraması (otomatik) | `sweep` (Tara ve bildir) |
| `.github/workflows/release-beta.yml` | Beta (ön sürüm) etiketle ve yayınla | `beta` (Beta etiketi) |
| `.github/workflows/release-finalize.yml` | Sürüm etiketini tamamla | `finalize` (Etiketsiz sürüm varsa etiketle ve yayınla) |
| `.github/workflows/repo-meta.yml` | Depo bilgileri (About ve etiketler) | `sync` (Depo bilgilerini uygula) |
| `.github/workflows/rollout.yml` | Kademeli yayın (elle) | `yuzde` (Yüzdeyi uygula) |
| `.github/workflows/runtime-watch.yml` | Electron, Chromium ve Node.js izleyici | `watch` (Yeni Electron varsa yükselt ve tara) |
| `.github/workflows/scorecard.yml` | OpenSSF Scorecard (haftalık) | `analiz` (Scorecard analizi) |
| `.github/workflows/security.yml` | Güvenlik Taraması | `codeql` (CodeQL), `secrets` (Gizli anahtar taraması (gitleaks)), `dependency-review` (Bağımlılık incelemesi), `audit-scan` (Sürekli denetim raporu), `audit-weekly` (Haftalık npm audit), `osv-scanner` (Açık taraması (OSV, package-lock)), `osv-scanner-pr` (Açık taraması (OSV, PR farkı)), `semgrep` (Statik kod taraması (Semgrep)) |
| `.github/workflows/sprint-cadence.yml` | Sprint otomasyonu (haftalık) | `cadence` (Sprint takvimi ve devir) |
| `.github/workflows/template-fresh.yml` | Şablon güncelliği | `fresh` (Şablon aralıklarını doğrula) |
| `.github/workflows/test-weights.yml` | Test ağırlıklarını yenile (haftalık) | `yenile` (Ağırlıkları ölç ve gerekirse PR aç) |
| `.github/workflows/wiki-sync.yml` | Wiki yayınla | `publish` (Wiki deposuna aynala) |
| `.github/workflows/windows-tests.yml` | Windows ve macOS testleri (gece) | `testler` (Testler (${{ matrix.label }})), `bildir` (Issue aç / güncelle / kapat) |

## Md haritası
252 md dosyası; tam tablo (ad, yol, amaç): [[MD-HARITASI]] (`docs/brain/katalog/MD-HARITASI.md`). Gezinme için [[MAP]].

