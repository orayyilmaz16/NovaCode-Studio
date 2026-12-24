---
tags: [harita]
type: harita
---
# Kod → aksiyon haritası

> `scripts/vault.mjs` üretir (aksiyon ön yazısındaki `watches` ve `enforcedBy`'dan); **elle düzenleme**. Bir kod dosyasını ya da klasörü değiştirince hangi aksiyon notunu (ve hangi testi) gözden geçireceğini söyler. Bağlam: [[MAP]].

416 izlenen yol, 46 aksiyon. Klasör yolu (`/` ile biten) altındaki her dosyayı kapsar.

| Kod yolu | Aksiyon | Denetleyen test |
|---|---|---|
| `.claude/settings.json` | [[doc-sync]] | `docsync.test.cjs`, `open-items.test.cjs`, `error-loop.test.cjs` |
| `.githooks/pre-push` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `.github/pull_request_template.md` | [[qa-agile]] | `autopilot.test.cjs`, `repo-meta.test.cjs` |
| `.github/workflows/` | [[ci-cd]] | `repo-meta.test.cjs`, `deps.test.cjs` |
| `.github/workflows/link-check.yml` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `.github/workflows/wiki-sync.yml` | [[wiki]] | `wiki.test.cjs`, `obsidian.test.cjs` |
| `.obsidian/` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/AKIS.canvas` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/GUVEN.canvas` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/IPC.canvas` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/KOD.canvas` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/MIMARI.md` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/ONBOARDING.md` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/SOZLUK.md` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/brain/SURUM.canvas` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `docs/wiki/` | [[wiki]] | `wiki.test.cjs`, `obsidian.test.cjs` |
| `electron-main.cjs` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `electron-preload.cjs` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `electron/ai/` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `electron/ai/ai.cjs` | [[agent-board]] | `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs` |
| `electron/ai/run-board.cjs` | [[agent-board]] | `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs` |
| `electron/ai/run-history.cjs` | [[agent-board]] | `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs` |
| `electron/app/agent-window.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `electron/app/analytics.cjs` | [[analytics]] | `analytics.test.cjs` |
| `electron/app/crashlog.cjs` | [[qa-automation]] | `e2e-live.test.cjs`, `triage.test.cjs`, `crashlog.test.cjs` |
| `electron/app/perf.cjs` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `electron/app/update.cjs` | [[updates]] | `update.test.cjs`, `whats-new.test.cjs` |
| `electron/dev/` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `electron/dev/http-client.cjs` | [[http-client]] | `http-client.test.cjs` |
| `electron/dev/notebook-kernel.cjs` | [[notebook]] | `notebook.test.cjs`, `viewers.test.cjs` |
| `electron/git/` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `electron/mcp/` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `electron/remote/` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `electron/security/` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `electron/terminal/` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `electron/workspace/ext-sandbox.cjs` | [[extensions]] · [[security-kvkk]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `electron/workspace/ext.cjs` | [[extensions]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` |
| `electron/workspace/fs-ipc.cjs` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `electron/workspace/history.cjs` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `electron/workspace/preview.cjs` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `electron/workspace/search-glob.cjs` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `electron/workspace/search-rules.cjs` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `electron/workspace/search.cjs` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `electron/workspace/snippets.cjs` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `electron/workspace/sqlite.cjs` | [[sqlite-viewer]] | `sqlite-viewer.test.cjs`, `db-history.test.cjs`, `viewers.test.cjs` |
| `electron/workspace/templates.cjs` | [[templates]] | `templates.test.cjs`, `template-fresh.test.cjs` |
| `electron/workspace/textbuffer.cjs` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `electron/workspace/wsl.cjs` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `electron/workspace/zip.cjs` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `scripts/audit-scan.mjs` | [[docs/brain/actions/audit|audit]] | `sbom.test.cjs`, `audit.test.cjs`, `obsidian.test.cjs`, `session-restore.test.cjs`, `accept-review.test.cjs`, `release-verify.test.cjs` |
| `scripts/auto-commit-lib.mjs` | [[autopilot]] | `autopilot.test.cjs`, `autocommit.test.cjs`, `autocommit-subject.test.cjs`, `autofix.test.cjs`, `triage.test.cjs`, `pr-summary.test.cjs` |
| `scripts/auto-commit.mjs` | [[autopilot]] | `autopilot.test.cjs`, `autocommit.test.cjs`, `autocommit-subject.test.cjs`, `autofix.test.cjs`, `triage.test.cjs`, `pr-summary.test.cjs` |
| `scripts/autopilot-lib.mjs` | [[qa-agile]] | `autopilot.test.cjs`, `repo-meta.test.cjs` |
| `scripts/brain.mjs` | [[brain-maintenance]] | `topdocs.test.cjs`, `electron-layout.test.cjs` |
| `scripts/check-bundle.mjs` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `scripts/check-links.mjs` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `scripts/doc-secrets.mjs` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `scripts/doc-sync.mjs` | [[doc-sync]] | `docsync.test.cjs`, `open-items.test.cjs`, `error-loop.test.cjs` |
| `scripts/draft-notes.mjs` | [[doc-sync]] | `docsync.test.cjs`, `open-items.test.cjs`, `error-loop.test.cjs` |
| `scripts/e2e-live.cjs` | [[qa-automation]] | `e2e-live.test.cjs`, `triage.test.cjs`, `crashlog.test.cjs` |
| `scripts/egress-scan.mjs` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `scripts/error-loop.mjs` | [[doc-sync]] | `docsync.test.cjs`, `open-items.test.cjs`, `error-loop.test.cjs` |
| `scripts/not-dogrula.mjs` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `scripts/obsidian-live.mjs` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `scripts/pre-push.mjs` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `scripts/project-sync.mjs` | [[qa-agile]] | `autopilot.test.cjs`, `repo-meta.test.cjs` |
| `scripts/release-verify.mjs` | [[docs/brain/actions/audit|audit]] | `sbom.test.cjs`, `audit.test.cjs`, `obsidian.test.cjs`, `session-restore.test.cjs`, `accept-review.test.cjs`, `release-verify.test.cjs` |
| `scripts/release.mjs` | [[release]] · [[versioning]] | `release.test.cjs`, `release-beta.test.cjs`, `changelog-fragments.test.cjs` |
| `scripts/render-bench.mjs` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `scripts/run-tests.mjs` | [[testing]] | `run-tests.test.cjs`, `testrun.test.cjs`, `testparse.test.cjs`, `boot-check.test.cjs` |
| `scripts/ssh-live.cjs` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `scripts/ssh-testserver.cjs` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `scripts/sync-main.mjs` | [[merge-conflicts]] | `sync-main.test.cjs` |
| `scripts/triage.mjs` | [[qa-automation]] | `e2e-live.test.cjs`, `triage.test.cjs`, `crashlog.test.cjs` |
| `scripts/vault-hook.mjs` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `scripts/vault-lib.mjs` | [[brain-maintenance]] · [[obsidian]] | `topdocs.test.cjs`, `electron-layout.test.cjs`, `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `scripts/vault.mjs` | [[brain-maintenance]] · [[obsidian]] | `topdocs.test.cjs`, `electron-layout.test.cjs`, `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `scripts/vite-i18n-split.mjs` | [[i18n]] · [[performance]] | `i18n.test.cjs`, `i18n-chunks.test.cjs`, `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `scripts/watch-owner-check.mjs` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs`, `check-links.test.cjs`, `kasa-bekci.test.cjs`, `watch-coverage.test.cjs`, `canvas.test.cjs`, `not-dogrula.test.cjs`, `pre-push.test.cjs` |
| `server/analytics-deploy/` | [[analytics]] | `analytics.test.cjs` |
| `server/sync-server.mjs` | [[sync-deploy]] | `sync.test.cjs`, `syncserver.test.cjs`, `syncserver-github.test.cjs` |
| `src/AgentApp.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/App.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/AccordionMenu.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/ActivityBar.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/AgentBoardPane.tsx` | [[agent-board]] | `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs` |
| `src/components/AgentCommitBar.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentFileView.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentGithub.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentHeroDiagram.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentRemote.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentRepoPane.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentSidePanes.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentTerminal.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AgentWindow.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AIAssistant.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AiCommitButton.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AiExplain.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/AppDialogs.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/BranchPicker.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/ChatAppearance.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/ChatFind.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/ChatSessions.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/ChipSlider.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/CollabPeerList.tsx` | [[collab-invite]] | `collab-invite.test.cjs`, `collab-peers.test.cjs` |
| `src/components/CommandPalette.tsx` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/CommitHistoryMenu.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/CommitTemplateButton.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/CompletionIcon.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/CompletionMenu.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/ComposerPicker.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/ConnectorsHost.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/ConnectorsIcon.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/ConnectorsWindow.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/CsvView.tsx` | [[data-viewers]] | `viewers.test.cjs` |
| `src/components/customizationCats.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/CustomizationsWindow.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/DataViewer.tsx` | [[data-viewers]] | `viewers.test.cjs` |
| `src/components/DbView.tsx` | [[sqlite-viewer]] | `sqlite-viewer.test.cjs`, `db-history.test.cjs`, `viewers.test.cjs` |
| `src/components/DebugConsolePanel.tsx` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `src/components/DebugPanel.tsx` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `src/components/DiffHunks.tsx` | [[git-github]] · [[source-control]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs`, `source-control.test.cjs` |
| `src/components/EditorArea.tsx` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/components/EditorNavHost.tsx` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/ErrorBoundary.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/ExtensionsPanel.tsx` | [[extensions]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` |
| `src/components/ExtSandboxUi.tsx` | [[extensions]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` |
| `src/components/FileTree.tsx` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/FileTypeIcon.tsx` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/GettingStarted.tsx` | [[docs/brain/actions/shortcuts|shortcuts]] · [[smart-welcome]] | `help-a11y.test.cjs`, `keybindings.test.cjs`, `smart-welcome.test.cjs` |
| `src/components/GitCompare.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/GitHistory.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/GithubAccount.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/GithubProfile.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/GithubProfileWindow.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/GitPanel.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/GitPrimaryButton.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/components/HelpLayer.tsx` | [[docs/brain/actions/shortcuts|shortcuts]] · [[ui-design]] | `help-a11y.test.cjs`, `keybindings.test.cjs`, `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs` |
| `src/components/HoverTip.tsx` | [[lsp]] | `lsp.test.cjs` |
| `src/components/ImageView.tsx` | [[data-viewers]] | `viewers.test.cjs` |
| `src/components/JsonTreeView.tsx` | [[data-viewers]] | `viewers.test.cjs` |
| `src/components/KeybindingsEditor.tsx` | [[settings]] · [[docs/brain/actions/shortcuts|shortcuts]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs`, `help-a11y.test.cjs` |
| `src/components/LandingPage.tsx` | [[smart-welcome]] | `smart-welcome.test.cjs`, `help-a11y.test.cjs` |
| `src/components/LayoutMenu.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/LocationPicker.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/Logo.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/Markdown.tsx` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/components/McpActivity.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpApprovalDialog.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpAskDialog.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpBrandMark.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpDetail.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpPanel.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpSettings.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpUndoToast.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/McpWindow.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/MdCodeBlock.tsx` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/components/MdPreviewTools.tsx` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/components/Menu.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/MenuBar.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/MermaidBlock.tsx` | [[http-client]] | `http-client.test.cjs` |
| `src/components/ModelMenu.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/NewProjectDialog.tsx` | [[templates]] | `templates.test.cjs`, `template-fresh.test.cjs` |
| `src/components/NotebookView.tsx` | [[notebook]] | `notebook.test.cjs`, `viewers.test.cjs` |
| `src/components/OutputPanel.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/PaneSwitcher.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/PortsPanel.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/Preview.tsx` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/components/ProblemsPanel.tsx` | [[source-control]] | `source-control.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-hunks.test.cjs`, `git-ui-actions.test.cjs` |
| `src/components/PromptLibrary.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/PromptParamForm.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/PtyView.tsx` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/components/RailSection.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/RemoteDialog.tsx` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `src/components/RemoteMenu.tsx` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `src/components/RemoteReconnect.tsx` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `src/components/ResizableBody.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/ResizeHandle.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/SaveAsTemplate.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/components/SearchPanel.tsx` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/SettingsPage.tsx` | [[collab-invite]] · [[settings]] | `collab-invite.test.cjs`, `collab-peers.test.cjs`, `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/components/SftpTransfers.tsx` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `src/components/ShortcutSheet.tsx` | [[docs/brain/actions/shortcuts|shortcuts]] | `help-a11y.test.cjs`, `keybindings.test.cjs` |
| `src/components/SidebarSection.tsx` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/SmartWelcome.tsx` | [[smart-welcome]] | `smart-welcome.test.cjs`, `help-a11y.test.cjs` |
| `src/components/SnippetsEditor.tsx` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/components/SplashScreen.tsx` | [[smart-welcome]] | `smart-welcome.test.cjs`, `help-a11y.test.cjs` |
| `src/components/StatusCursor.tsx` | [[editor-tools]] · [[ui-design]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/StatusIndent.tsx` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/TabContextMenu.tsx` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/TabSetsDialog.tsx` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/components/TaskPicker.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/Terminal.tsx` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/components/TerminalAskDialog.tsx` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/components/TerminalDividers.tsx` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/components/TerminalSearchBar.tsx` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/components/TestPanel.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/ThemeIo.tsx` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/components/ThinkingMenu.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/TimelinePanel.tsx` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/components/TokenGuideBody.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/TrustDialog.tsx` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `src/components/TunnelDialog.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/TunnelHost.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/UpdateDialog.tsx` | [[updates]] | `update.test.cjs`, `whats-new.test.cjs` |
| `src/components/WhatsNew.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/components/WindowControls.tsx` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/data/fileIconLoaders.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/i18n/` | [[i18n]] | `i18n.test.cjs`, `i18n-chunks.test.cjs`, `i18n-split.test.cjs` |
| `src/i18n/uiTextAiChat.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/i18n/uiTextAiTools.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/i18n/uiTextCollabInvite.ts` | [[collab-invite]] | `collab-invite.test.cjs`, `collab-peers.test.cjs` |
| `src/i18n/uiTextDevContainer.ts` | [[devcontainer]] | `devcontainer.test.cjs` |
| `src/i18n/uiTextEdExplorer.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/i18n/uiTextEditor.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/i18n/uiTextExplorerNav.ts` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/i18n/uiTextExtSandbox.ts` | [[extensions]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` |
| `src/i18n/uiTextGitLocal.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/i18n/uiTextHelp.ts` | [[docs/brain/actions/shortcuts|shortcuts]] | `help-a11y.test.cjs`, `keybindings.test.cjs` |
| `src/i18n/uiTextOpenItems.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/i18n/uiTextPrivacy.ts` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `src/i18n/uiTextRemoteIo.ts` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `src/i18n/uiTextShellInt.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/i18n/uiTextTemplates.ts` | [[templates]] | `templates.test.cjs`, `template-fresh.test.cjs` |
| `src/i18n/uiTextTerm.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/i18n/uiTextViewers.ts` | [[data-viewers]] | `viewers.test.cjs` |
| `src/i18n/uiTextWorkflow.ts` | [[editor-tools]] · [[explorer]] · [[terminal]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/main.tsx` | [[i18n]] · [[ui-design]] | `i18n.test.cjs`, `i18n-chunks.test.cjs`, `i18n-split.test.cjs`, `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/mockFiles.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/agentActiveRepo.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/agentAutomations.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/agentGithubOpen.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/agentPaneUtils.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/agentRuns.ts` | [[agent-board]] | `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs` |
| `src/services/agentTerminals.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/agentTimeline.ts` | [[agent-board]] | `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs` |
| `src/services/aiBridge.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/aiClient.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/aiCommitButton.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/aiCompletion.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/aiContext.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/analytics.ts` | [[analytics]] | `analytics.test.cjs` |
| `src/services/announcer.ts` | [[docs/brain/actions/shortcuts|shortcuts]] · [[ui-design]] | `help-a11y.test.cjs`, `keybindings.test.cjs`, `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs` |
| `src/services/appHelpers.ts` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `src/services/appMenus.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/blame.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/bookmarkEditor.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/bookmarks.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/brandIcons.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/bulkRename.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/changedFilter.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/changedNav.ts` | [[editor-tools]] · [[explorer]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs` |
| `src/services/chatPrefs.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/chatSearch.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/collabPeers.ts` | [[collab-invite]] | `collab-invite.test.cjs`, `collab-peers.test.cjs` |
| `src/services/collabRoom.ts` | [[collab-invite]] | `collab-invite.test.cjs`, `collab-peers.test.cjs` |
| `src/services/commandFile.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/commitType.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/compareDisk.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/completionSchedule.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/completionShape.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/composerPicker.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/connectorCatalog.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/connectorConfig.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/csvGrid.ts` | [[data-viewers]] | `viewers.test.cjs` |
| `src/services/cursorStore.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/customizations.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/dbBrowse.ts` | [[sqlite-viewer]] | `sqlite-viewer.test.cjs`, `db-history.test.cjs`, `viewers.test.cjs` |
| `src/services/dbHistory.ts` | [[sqlite-viewer]] | `sqlite-viewer.test.cjs`, `db-history.test.cjs`, `viewers.test.cjs` |
| `src/services/debugAi.ts` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `src/services/debugEditor.ts` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `src/services/debugStore.ts` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `src/services/devContainer.ts` | [[devcontainer]] | `devcontainer.test.cjs` |
| `src/services/dirtyState.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/editorBridge.ts` | [[editor-tools]] · [[preview]] · [[text-buffer]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs`, `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/services/editorTheme.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/editorToolCommands.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/environments.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/exclusiveMenu.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/explorerSmart.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/extensionsService.ts` | [[extensions]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` |
| `src/services/extSandboxHost.ts` | [[extensions]] · [[security-kvkk]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `src/services/extSandboxPolicy.ts` | [[extensions]] · [[security-kvkk]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `src/services/extSandboxRuntime.ts` | [[extensions]] · [[security-kvkk]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `src/services/extSandboxStore.ts` | [[extensions]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` |
| `src/services/fileHistoryBridge.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/fileOps.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/fileTreeUtils.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/fileUndo.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/formatConfig.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/formatStatus.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/formatter.ts` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/services/gettingStarted.ts` | [[docs/brain/actions/shortcuts|shortcuts]] · [[smart-welcome]] | `help-a11y.test.cjs`, `keybindings.test.cjs`, `smart-welcome.test.cjs` |
| `src/services/gitCompare.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/gitExplain.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/gitFormatOnly.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/gitGraph.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/githubName.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/gitPrimaryAction.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/habits.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/historyFilter.ts` | [[agent-board]] | `agent-steps.test.cjs`, `agent-timeline.test.cjs`, `history-filter.test.cjs`, `agent-board.test.cjs`, `run-history.test.cjs` |
| `src/services/httpClient.ts` | [[http-client]] | `http-client.test.cjs` |
| `src/services/httpFile.ts` | [[http-client]] | `http-client.test.cjs` |
| `src/services/imageInfo.ts` | [[data-viewers]] | `viewers.test.cjs` |
| `src/services/indentTools.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/indentUndo.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/jsonTree.ts` | [[data-viewers]] | `viewers.test.cjs` |
| `src/services/keybindings.ts` | [[settings]] · [[docs/brain/actions/shortcuts|shortcuts]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs`, `help-a11y.test.cjs` |
| `src/services/lang.ts` | [[i18n]] | `i18n.test.cjs`, `i18n-chunks.test.cjs`, `i18n-split.test.cjs` |
| `src/services/lineDiff.ts` | [[source-control]] | `source-control.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-hunks.test.cjs`, `git-ui-actions.test.cjs` |
| `src/services/lspClient.ts` | [[lsp]] | `lsp.test.cjs` |
| `src/services/lspStore.ts` | [[lsp]] | `lsp.test.cjs` |
| `src/services/mcpDiagnose.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/mcpRemove.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/mcpSessionAllow.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/mcpSignInError.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/mcpStore.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/mcpSummary.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/mcpTemplate.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/mdBlocks.ts` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/services/mdExport.ts` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/services/mdOutline.ts` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/services/monacoShim.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/newProject.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/notebook.ts` | [[notebook]] | `notebook.test.cjs`, `viewers.test.cjs` |
| `src/services/palettes.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/panelLayout.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/panelSections.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/personaLang.ts` | [[i18n]] | `i18n.test.cjs`, `i18n-chunks.test.cjs`, `i18n-split.test.cjs` |
| `src/services/pinnedTabs.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/ports.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/prettierCore.ts` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/services/previewKind.ts` | [[preview]] | `md-export.test.cjs`, `preview-csp.test.cjs`, `md-outline.test.cjs`, `md-blocks.test.cjs` |
| `src/services/problems.ts` | [[source-control]] | `source-control.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-hunks.test.cjs`, `git-ui-actions.test.cjs` |
| `src/services/promptLibrary.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/ptyBus.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/quickOpenQuery.ts` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/recentCommands.ts` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/recentFiles.ts` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/recentFolders.ts` | [[explorer]] · [[ui-design]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/searchPresets.ts` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/searchSmart.ts` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/secretScan.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs`, `ai-context.test.cjs`, `prompt-library.test.cjs`, `chat-find.test.cjs`, `command-file.test.cjs`, `secret-scan.test.cjs` |
| `src/services/session.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/settings.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/SettingsContext.tsx` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/settingsDiff.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/settingsModified.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/settingsNav.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/settingsSearch.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/sftpTransfer.ts` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `src/services/shortcutHandler.ts` | [[performance]] · [[docs/brain/actions/shortcuts|shortcuts]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs`, `help-a11y.test.cjs`, `keybindings.test.cjs` |
| `src/services/shortcutSheet.ts` | [[docs/brain/actions/shortcuts|shortcuts]] | `help-a11y.test.cjs`, `keybindings.test.cjs` |
| `src/services/snippetsIo.ts` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/services/splitLayout.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/sshReconnect.ts` | [[remote-ssh]] | `ssh-search.test.cjs`, `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs`, `ssh-transfer.test.cjs`, `ssh-reconnect.test.cjs` |
| `src/services/tabMenu.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/tabSets.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/tasks.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/terminalAsk.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalBlockOps.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalBridge.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalBuffer.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalExport.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalHtml.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalHtmlClip.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalLayout.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalLinks.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalMenu.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalOsc.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalSearch.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/terminalText.ts` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs` |
| `src/services/testParse.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/testRunStore.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/textTransforms.ts` | [[editor-tools]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/themeIo.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs`, `settings-modified.test.cjs`, `theme-io.test.cjs`, `settings-diff.test.cjs` |
| `src/services/timeAgo.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/todoSearch.ts` | [[search-palette]] | `search-scope.test.cjs`, `quick-open-query.test.cjs`, `recent-commands.test.cjs`, `todo-search.test.cjs`, `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs`, `recent-files.test.cjs`, `tasks.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/tokenGuides.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/treeFilter.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/trustService.ts` | [[security-kvkk]] | `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs`, `data-flow-summary.test.cjs`, `external-url.test.cjs`, `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs`, `egress.test.cjs`, `doc-secrets.test.cjs`, `ipc-input-report.test.cjs` |
| `src/services/updateService.ts` | [[updates]] | `update.test.cjs`, `whats-new.test.cjs` |
| `src/services/useBackgroundUpdates.ts` | [[updates]] | `update.test.cjs`, `whats-new.test.cjs` |
| `src/services/useCollabToken.ts` | [[collab-invite]] | `collab-invite.test.cjs`, `collab-peers.test.cjs` |
| `src/services/useConsoleLogs.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useCustomizations.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useDevContainer.ts` | [[devcontainer]] | `devcontainer.test.cjs` |
| `src/services/useDictation.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useEvent.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useExtSandbox.ts` | [[extensions]] | `extensions.test.cjs`, `ext-sandbox.test.cjs`, `ext-sandbox-host.test.cjs` |
| `src/services/useFileMoves.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/useFileOperations.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/useFocusTrap.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useGitHistoryPages.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/useGithubAuth.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/useGitRefresh.ts` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs`, `blame.test.cjs`, `git-compare.test.cjs`, `commit-type.test.cjs`, `git-scope.test.cjs`, `git-lines.test.cjs`, `git-local-ui.test.cjs` |
| `src/services/useHabits.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/usePanelActions.ts` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `src/services/usePanelSizes.ts` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `src/services/usePanelState.ts` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `src/services/useResizableWidth.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/userSnippets.ts` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `src/services/useSaveFile.ts` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `src/services/useSessionPersistence.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useShellListeners.ts` | [[performance]] | `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs` |
| `src/services/useTabGroups.ts` | [[editor-tools]] · [[ui-design]] | `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useTreeSync.ts` | [[collab-invite]] | `collab-invite.test.cjs`, `collab-peers.test.cjs` |
| `src/services/useUsageTracking.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useWindowLayout.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/services/useWorkspaceOpen.ts` | [[explorer]] | `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs` |
| `src/services/viewerKind.ts` | [[data-viewers]] | `viewers.test.cjs` |
| `src/services/whatsNew.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/style.css` | [[motion]] | `press-guard.test.cjs` |
| `src/types.ts` | [[ui-design]] | `sidebar-responsive.test.cjs`, `stored-number.test.cjs`, `layout-menu.test.cjs`, `location-picker.test.cjs`, `palettes.test.cjs`, `help-a11y.test.cjs` |
| `src/workers/prettier.worker.ts` | [[text-buffer]] | `snippets-io.test.cjs`, `textbuffer.test.cjs`, `history.test.cjs`, `snippets.test.cjs` |
| `vite.config.mts` | [[i18n]] | `i18n.test.cjs`, `i18n-chunks.test.cjs`, `i18n-split.test.cjs` |

## Test → aksiyon

Yeni test eklerken hangi aksiyonun `enforcedBy` listesine yazılacağını gösterir; hiçbir aksiyonda anılmayan test AUDIT'te "sahipsiz" çıkar.

| Test | Koruduğu aksiyon |
|---|---|
| `accept-review.test.cjs` | [[docs/brain/actions/audit|audit]] |
| `agent-board.test.cjs` | [[agent-board]] |
| `agent-steps.test.cjs` | [[agent-board]] |
| `agent-timeline.test.cjs` | [[agent-board]] |
| `agent-window-ipc.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `agent-window.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-button.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-commit.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-complete.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-context.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-insight.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-persona.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-search.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-security.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `ai-tools.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `analytics.test.cjs` | [[analytics]] |
| `app-helpers.test.cjs` | [[performance]] |
| `app-size.test.cjs` | [[performance]] |
| `audit.test.cjs` | [[docs/brain/actions/audit|audit]] |
| `autocommit-subject.test.cjs` | [[autopilot]] |
| `autocommit.test.cjs` | [[autopilot]] |
| `autofix.test.cjs` | [[autopilot]] |
| `autopilot.test.cjs` | [[autopilot]] · [[qa-agile]] |
| `blame.test.cjs` | [[git-github]] |
| `bookmarks.test.cjs` | [[editor-tools]] |
| `boot-check.test.cjs` | [[testing]] |
| `bulk-rename.test.cjs` | [[explorer]] |
| `canvas.test.cjs` | [[obsidian]] |
| `changelog-fragments.test.cjs` | [[versioning]] |
| `chat-find.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `check-links.test.cjs` | [[obsidian]] |
| `collab-invite.test.cjs` | [[collab-invite]] |
| `collab-peers.test.cjs` | [[collab-invite]] |
| `command-file.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `commit-type.test.cjs` | [[git-github]] · [[terminal]] |
| `completion-schedule.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `completion-shape.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `composer-picker.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `connectors.test.cjs` | [[mcp]] |
| `crashlog.test.cjs` | [[monitoring]] · [[qa-automation]] |
| `customizations.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `data-flow-summary.test.cjs` | [[security-kvkk]] |
| `db-history.test.cjs` | [[sqlite-viewer]] |
| `debug-ai.test.cjs` | [[debugging]] |
| `debug.test.cjs` | [[debugging]] |
| `deps.test.cjs` | [[ci-cd]] |
| `devcontainer.test.cjs` | [[devcontainer]] |
| `doc-secrets.test.cjs` | [[security-kvkk]] |
| `docsync.test.cjs` | [[doc-sync]] |
| `draft-notes.test.cjs` | [[obsidian]] |
| `e2e-live.test.cjs` | [[qa-automation]] |
| `editor-explorer.test.cjs` | [[editor-tools]] · [[explorer]] · [[search-palette]] |
| `editor-menus.test.cjs` | [[editor-tools]] |
| `egress.test.cjs` | [[security-kvkk]] |
| `electron-hardening.test.cjs` | [[security-kvkk]] |
| `electron-layout.test.cjs` | [[brain-maintenance]] |
| `electron-misc.test.cjs` | [[security-kvkk]] |
| `environments.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `error-loop.test.cjs` | [[doc-sync]] |
| `explorer-smart.test.cjs` | [[explorer]] |
| `ext-sandbox-host.test.cjs` | [[extensions]] · [[security-kvkk]] |
| `ext-sandbox.test.cjs` | [[extensions]] · [[security-kvkk]] |
| `extensions.test.cjs` | [[extensions]] |
| `external-url.test.cjs` | [[security-kvkk]] |
| `file-ops.test.cjs` | [[explorer]] |
| `file-tree-utils.test.cjs` | [[explorer]] |
| `file-undo.test.cjs` | [[explorer]] |
| `formatter.test.cjs` | [[settings]] |
| `fs-handlers.test.cjs` | [[explorer]] |
| `git-branchops.test.cjs` | [[git-github]] · [[source-control]] |
| `git-commitall.test.cjs` | [[git-github]] |
| `git-compare.test.cjs` | [[git-github]] |
| `git-hunks.test.cjs` | [[git-github]] · [[source-control]] |
| `git-lines.test.cjs` | [[git-github]] |
| `git-local-ui.test.cjs` | [[git-github]] |
| `git-numstat.test.cjs` | [[git-github]] |
| `git-primary.test.cjs` | [[git-github]] |
| `git-scope.test.cjs` | [[git-github]] |
| `git-ui-actions.test.cjs` | [[git-github]] · [[source-control]] |
| `git.test.cjs` | [[git-github]] · [[source-control]] |
| `github.test.cjs` | [[git-github]] |
| `habits.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `help-a11y.test.cjs` | [[docs/brain/actions/shortcuts|shortcuts]] · [[smart-welcome]] · [[ui-design]] |
| `history-filter.test.cjs` | [[agent-board]] |
| `history.test.cjs` | [[text-buffer]] |
| `http-client.test.cjs` | [[http-client]] |
| `i18n-chunks.test.cjs` | [[i18n]] |
| `i18n-split.test.cjs` | [[i18n]] · [[performance]] |
| `i18n.test.cjs` | [[i18n]] |
| `ipc-contract.test.cjs` | [[security-kvkk]] |
| `ipc-guard.test.cjs` | [[security-kvkk]] |
| `ipc-input-report.test.cjs` | [[security-kvkk]] |
| `kasa-bekci.test.cjs` | [[obsidian]] |
| `keybindings.test.cjs` | [[settings]] · [[docs/brain/actions/shortcuts|shortcuts]] |
| `layout-menu.test.cjs` | [[ui-design]] |
| `location-picker.test.cjs` | [[ui-design]] |
| `lsp.test.cjs` | [[lsp]] |
| `mcp-diagnose.test.cjs` | [[mcp]] |
| `mcp-host.test.cjs` | [[mcp]] |
| `mcp-linked.test.cjs` | [[mcp]] |
| `mcp-market.test.cjs` | [[mcp]] |
| `mcp-oauth.test.cjs` | [[mcp]] |
| `mcp-session-allow.test.cjs` | [[mcp]] |
| `mcp-sidebar.test.cjs` | [[mcp]] |
| `mcp-template.test.cjs` | [[mcp]] |
| `mcp-transport.test.cjs` | [[mcp]] |
| `mcp-undo.test.cjs` | [[mcp]] |
| `mcp.test.cjs` | [[mcp]] |
| `md-blocks.test.cjs` | [[preview]] |
| `md-export.test.cjs` | [[preview]] |
| `md-outline.test.cjs` | [[preview]] |
| `netguard.test.cjs` | [[security-kvkk]] |
| `not-dogrula.test.cjs` | [[obsidian]] |
| `notebook.test.cjs` | [[notebook]] |
| `obsidian.test.cjs` | [[docs/brain/actions/audit|audit]] · [[obsidian]] · [[wiki]] |
| `open-items.test.cjs` | [[doc-sync]] |
| `palettes.test.cjs` | [[ui-design]] |
| `panel-layout.test.cjs` | [[explorer]] |
| `panel-sizes.test.cjs` | [[performance]] |
| `paths.test.cjs` | [[security-kvkk]] |
| `perf.test.cjs` | [[performance]] |
| `pinned-tabs.test.cjs` | [[editor-tools]] |
| `ports.test.cjs` | [[terminal]] |
| `pr-summary.test.cjs` | [[autopilot]] |
| `pre-push.test.cjs` | [[obsidian]] |
| `preload.test.cjs` | [[security-kvkk]] |
| `press-guard.test.cjs` | [[motion]] |
| `preview-csp.test.cjs` | [[preview]] |
| `prompt-library.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `pty.test.cjs` | [[terminal]] |
| `quick-open-query.test.cjs` | [[search-palette]] |
| `recent-commands.test.cjs` | [[search-palette]] |
| `recent-files.test.cjs` | [[search-palette]] |
| `recent-forget.test.cjs` | [[explorer]] |
| `release-beta.test.cjs` | [[release]] · [[versioning]] |
| `release-verify.test.cjs` | [[docs/brain/actions/audit|audit]] |
| `release.test.cjs` | [[release]] · [[versioning]] |
| `render-bench.test.cjs` | [[performance]] |
| `replace.test.cjs` | [[search-palette]] |
| `repo-meta.test.cjs` | [[ci-cd]] · [[qa-agile]] |
| `run-history.test.cjs` | [[agent-board]] |
| `run-tests.test.cjs` | [[testing]] |
| `sbom.test.cjs` | [[docs/brain/actions/audit|audit]] |
| `search-panel.test.cjs` | [[search-palette]] |
| `search-redos.test.cjs` | [[search-palette]] |
| `search-scope.test.cjs` | [[search-palette]] |
| `search-smart.test.cjs` | [[search-palette]] |
| `secret-scan.test.cjs` | [[docs/brain/actions/ai-assistant|ai-assistant]] |
| `secrets.test.cjs` | [[security-kvkk]] |
| `services.test.cjs` | [[settings]] |
| `session-restore.test.cjs` | [[docs/brain/actions/audit|audit]] |
| `settings-diff.test.cjs` | [[settings]] |
| `settings-migrate.test.cjs` | [[settings]] |
| `settings-modified.test.cjs` | [[settings]] |
| `settings-search.test.cjs` | [[settings]] |
| `settings-selectors.test.cjs` | [[settings]] |
| `shell-integration.test.cjs` | [[terminal]] |
| `shortcut-handler.test.cjs` | [[performance]] |
| `sidebar-responsive.test.cjs` | [[ui-design]] |
| `smart-welcome.test.cjs` | [[smart-welcome]] |
| `snippets-io.test.cjs` | [[text-buffer]] |
| `snippets.test.cjs` | [[text-buffer]] |
| `source-control.test.cjs` | [[source-control]] |
| `sqlite-viewer.test.cjs` | [[sqlite-viewer]] |
| `ssh-reconnect.test.cjs` | [[remote-ssh]] |
| `ssh-search.test.cjs` | [[remote-ssh]] |
| `ssh-sftp.test.cjs` | [[remote-ssh]] |
| `ssh-transfer.test.cjs` | [[remote-ssh]] |
| `ssh-tunnel.test.cjs` | [[remote-ssh]] |
| `ssh.test.cjs` | [[remote-ssh]] |
| `stored-number.test.cjs` | [[ui-design]] |
| `sync-main.test.cjs` | [[merge-conflicts]] |
| `sync.test.cjs` | [[sync-deploy]] |
| `syncserver-github.test.cjs` | [[sync-deploy]] |
| `syncserver.test.cjs` | [[sync-deploy]] |
| `tasks.test.cjs` | [[search-palette]] |
| `template-fresh.test.cjs` | [[templates]] |
| `templates.test.cjs` | [[templates]] |
| `term.test.cjs` | [[terminal]] |
| `terminal-blocks.test.cjs` | [[terminal]] |
| `terminal-layout.test.cjs` | [[terminal]] |
| `terminal-menu.test.cjs` | [[terminal]] |
| `terminal-osc.test.cjs` | [[terminal]] |
| `terminal-wrap-split.test.cjs` | [[terminal]] |
| `testparse.test.cjs` | [[testing]] |
| `testrun.test.cjs` | [[testing]] |
| `textbuffer.test.cjs` | [[text-buffer]] |
| `theme-io.test.cjs` | [[settings]] |
| `todo-search.test.cjs` | [[search-palette]] |
| `token-guides.test.cjs` | [[mcp]] |
| `topdocs.test.cjs` | [[brain-maintenance]] |
| `tree-visibility.test.cjs` | [[explorer]] |
| `triage.test.cjs` | [[autopilot]] · [[qa-automation]] |
| `trust-dialog.test.cjs` | [[security-kvkk]] |
| `trust.test.cjs` | [[security-kvkk]] |
| `update.test.cjs` | [[updates]] |
| `vault-hook.test.cjs` | [[obsidian]] |
| `vault.test.cjs` | [[obsidian]] |
| `viewers.test.cjs` | [[data-viewers]] · [[notebook]] · [[sqlite-viewer]] |
| `virtual-tree.test.cjs` | [[performance]] |
| `watch-coverage.test.cjs` | [[obsidian]] |
| `whats-new.test.cjs` | [[updates]] |
| `wiki.test.cjs` | [[wiki]] |
| `workflow-tools.test.cjs` | [[editor-tools]] · [[explorer]] · [[terminal]] |
| `zip.test.cjs` | [[explorer]] |
