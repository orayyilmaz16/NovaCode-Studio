---
type: katalog
purpose: Koddaki process.env adları ve iş akışı değişkenleri (değer yok)
kaynak-ozeti: 8bab1254b8f6
---
# Ortam değişkeni envanteri

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `8bab1254b8f6`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

Kod içinde `process.env` ile okunan adlar (105) ve iş akışı değişkenleri (`vars.*`, 2). **Değer yazılmaz.**

## Kodda okunan
| Ad | Okunduğu dosyalar |
|---|---|
| `A11Y_DEBUG` | `scripts/a11y-audit.cjs` |
| `A11Y_PORT` | `scripts/a11y-audit.cjs` |
| `ANALYTICS_DATA` | `server/analytics-server.mjs` |
| `ANALYTICS_TOKEN` | `scripts/analytics-report.mjs`, `server/analytics-server.mjs` |
| `ANALYTICS_TRUST_PROXY` | `server/analytics-server.mjs` |
| `ANALYTICS_URL` | `scripts/analytics-report.mjs` |
| `APPDATA` | `scripts/perf-report.cjs` |
| `CHROME_BIN` | `scripts/memory-soak.mjs`, `scripts/render-bench.mjs` |
| `DEP_OUT` | `scripts/dep-update.mjs` |
| `E2E_DEBUG` | `scripts/e2e-live.cjs` |
| `E2E_MODEL` | `scripts/e2e-live.cjs` |
| `E2E_ONLY` | `scripts/e2e-live.cjs` |
| `E2E_PORT` | `scripts/e2e-live.cjs` |
| `FORCE_COLOR` | `scripts/tests/testrun.test.cjs` |
| `GH_BIN` | `scripts/auto-commit.mjs` |
| `GH_TOKEN` | `scripts/qa-sweep.mjs`, `scripts/sprint-cadence.mjs` |
| `GIT_SSH_COMMAND` | `electron-main.cjs` |
| `GITHUB_EVENT_NAME` | `scripts/project-sync.mjs` |
| `GITHUB_EVENT_PATH` | `scripts/project-sync.mjs` |
| `GITHUB_OUTPUT` | `scripts/check-hygiene.mjs`, `scripts/dep-update.mjs`, `scripts/health-monitor.mjs` (+2) |
| `GITHUB_REF_NAME` | `scripts/qa-sweep.mjs` |
| `GITHUB_REPOSITORY` | `scripts/autopilot-lib.mjs`, `scripts/ci-report.mjs`, `scripts/ci-timing.mjs` (+3) |
| `GITHUB_RUN_ID` | `scripts/qa-sweep.mjs` |
| `GITHUB_SERVER_URL` | `scripts/qa-sweep.mjs` |
| `GITHUB_SHA` | `scripts/perf-bench.cjs`, `scripts/qa-sweep.mjs` |
| `GITHUB_STEP_SUMMARY` | `scripts/changelog-gate.mjs`, `scripts/check-bundle.mjs`, `scripts/health-monitor.mjs` (+6) |
| `GITHUB_TOKEN` | `scripts/health-monitor.mjs`, `scripts/qa-sweep.mjs`, `scripts/sprint-cadence.mjs` |
| `GOPROXY` | `scripts/tests/agent-nonet.test.cjs` |
| `HOME` | `electron/terminal/shell-integration.cjs` |
| `HOST` | `server/analytics-server.mjs` |
| `HTTPS_PROXY` | `scripts/tests/agent-nonet.test.cjs` |
| `LOCALAPPDATA` | `electron/ai/whisper.cjs`, `scripts/obsidian-live.mjs` |
| `MAX_CSS_KB` | `scripts/check-bundle.mjs`, `scripts/health-monitor.mjs` |
| `MAX_GZIP_JS_KB` | `scripts/check-bundle.mjs`, `scripts/health-monitor.mjs` |
| `MAX_JS_KB` | `scripts/check-bundle.mjs`, `scripts/health-monitor.mjs` |
| `MAX_LAZY_TS_KB` | `scripts/check-bundle.mjs`, `scripts/health-monitor.mjs` |
| `MAX_LAZY_WORKER_GZIP_KB` | `scripts/check-bundle.mjs`, `scripts/health-monitor.mjs` |
| `MAX_LAZY_WORKER_KB` | `scripts/check-bundle.mjs`, `scripts/health-monitor.mjs` |
| `MOCK_EXIT_ON_START` | `scripts/tests/mcp-mock-server.cjs` |
| `MOCK_NO_EXTRAS` | `scripts/tests/mcp-mock-server.cjs` |
| `MOCK_NOISE` | `scripts/tests/mcp-mock-server.cjs` |
| `MOCK_STDERR` | `scripts/tests/mcp-mock-server.cjs` |
| `NODE_ENV` | `electron-main.cjs` |
| `NODE_OPTIONS` | `scripts/e2e-live.cjs` |
| `NOVA_ACTIONS_DIR` | `scripts/durum-add.mjs` |
| `NOVA_AI_NO_NET` | `scripts/tests/agent-nonet.test.cjs` |
| `NOVA_ANALYTICS_URL` | `electron/app/analytics.cjs` |
| `NOVA_AUTO_DRY` | `scripts/auto-commit.mjs` |
| `NOVA_BRAINGATE` | `scripts/doc-sync.mjs` |
| `NOVA_CACHE_DIR` | `scripts/error-loop.mjs` |
| `NOVA_DEV_PORT` | `electron-main.cjs`, `scripts/boot-profile.cjs`, `scripts/memory-soak-desktop.cjs` |
| `NOVA_DOCSYNC` | `scripts/doc-sync.mjs` |
| `NOVA_E2E_OPEN_LOG` | `scripts/e2e-live.cjs` |
| `NOVA_ERRORLOOP` | `scripts/error-loop.mjs` |
| `NOVA_FLAKY_OUT` | `scripts/run-tests.mjs` |
| `NOVA_GITHUB_CLIENT_ID` | `electron/git/github.cjs` |
| `NOVA_HEADLESS` | `electron-main.cjs`, `electron/app/agent-window.cjs` |
| `NOVA_HELPER_E2E` | `scripts/tests/update-helper.test.cjs` |
| `NOVA_I18N_SPLIT` | `scripts/vite-i18n-split.mjs` |
| `NOVA_JOB` | `electron/workspace/sqlite.cjs` |
| `NOVA_NO_UPDATE_HELPER` | `electron/app/update.cjs` |
| `NOVA_PERF` | `electron-main.cjs` |
| `NOVA_PERF_EXIT` | `electron-main.cjs` |
| `NOVA_PERF_FILE` | `electron-main.cjs` |
| `NOVA_PERF_IPC` | `electron-main.cjs`, `scripts/memory-soak-desktop.cjs` |
| `NOVA_PERF_IPC_FILE` | `electron-main.cjs` |
| `NOVA_PREPUSH_LIVE` | `scripts/pre-push.mjs` |
| `NOVA_RELEASE` | `scripts/doc-sync.mjs` |
| `NOVA_SYNC_ALLOW_ANON` | `server/sync-server.mjs` |
| `NOVA_SYNC_ALLOW_QUERY_TOKEN` | `server/sync-server.mjs` |
| `NOVA_SYNC_ALLOWED_ORIGINS` | `server/sync-server.mjs` |
| `NOVA_SYNC_GITHUB_AUTH` | `server/sync-server.mjs` |
| `NOVA_SYNC_GITHUB_USERS` | `server/sync-server.mjs` |
| `NOVA_SYNC_HEALTH_URL` | `scripts/health-monitor.mjs` |
| `NOVA_SYNC_INVITE_SECRET` | `server/sync-server.mjs` |
| `NOVA_SYNC_METRICS_TOKEN` | `scripts/health-monitor.mjs` |
| `NOVA_SYNC_REQUIRE_INVITE` | `server/sync-server.mjs` |
| `NOVA_SYNC_SESSION_SECRET` | `server/sync-server.mjs` |
| `NOVA_SYNC_TOKEN` | `server/sync-server.mjs` |
| `NOVA_SYNC_TRUST_PROXY` | `server/sync-server.mjs` |
| `NOVA_TEST_PATH` | `scripts/tests/lsp.test.cjs` |
| `NOVA_UPDATE_FEED` | `electron/app/update.cjs`, `scripts/tests/update.test.cjs` |
| `NOVA_VAULTGUARD` | `scripts/vault-hook.mjs` |
| `NOVA_VAULTHOOK` | `scripts/vault-hook.mjs` |
| `NOVA_WEIGHTS_OUT` | `scripts/run-tests.mjs` |
| `NOVA_WHISPER_DIR` | `electron/ai/whisper.cjs` |
| `OBSIDIAN_PATH` | `scripts/obsidian-live.mjs` |
| `OWN_VAR` | `scripts/tests/mcp-mock-server.cjs` |
| `PARENT_SECRET` | `scripts/tests/mcp-mock-server.cjs` |
| `PATH` | `electron/dev/format-ext.cjs`, `electron/dev/lsp.cjs`, `electron/terminal/pty.cjs` (+4) |
| `PIP_NO_INDEX` | `scripts/tests/agent-nonet.test.cjs` |
| `PORT` | `electron/workspace/templates.cjs`, `server/analytics-server.mjs`, `server/sync-server.mjs` |
| `PROJECT_OWNER` | `scripts/project-sync.mjs` |
| `PROJECT_TOKEN` | `scripts/project-sync.mjs`, `scripts/qa-sweep.mjs` |
| `RB_DEBUG` | `scripts/render-bench.mjs` |
| `RELEASE_REF` | `scripts/perf-bench.cjs` |
| `RETENTION_DAYS` | `server/analytics-server.mjs` |
| `SECRET` | `scripts/tests/struct-search.test.cjs` |
| `SECURITY_ALERTS_TOKEN` | `scripts/health-monitor.mjs` |
| `SHELL` | `electron/terminal/pty.cjs` |
| `SMOKE_RENDER_BUDGET_MS` | `scripts/smoke-ui.cjs` |
| `SSH_AUTH_SOCK` | `electron/remote/ssh.cjs`, `scripts/tests/ssh-sftp.test.cjs` |
| `TOKEN_VALUE` | `scripts/tests/secret-scan.test.cjs` |
| `XDG_CONFIG_HOME` | `scripts/perf-report.cjs` |
| `ZDOTDIR` | `electron/terminal/shell-integration.cjs` |

## İş akışı değişkenleri (vars)
| Ad | İş akışları |
|---|---|
| `APP_CLIENT_ID` | `auto-release.yml`, `runtime-watch.yml`, `test-weights.yml` |
| `EGRESS_POLICY` | `ci-cd.yml` |
