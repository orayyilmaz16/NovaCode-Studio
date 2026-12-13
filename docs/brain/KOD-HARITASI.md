---
tags: [harita]
type: harita
---
# Kod → aksiyon haritası

> `scripts/vault.mjs` üretir (aksiyon ön yazısındaki `watches` ve `enforcedBy`'dan); **elle düzenleme**. Bir kod dosyasını ya da klasörü değiştirince hangi aksiyon notunu (ve hangi testi) gözden geçireceğini söyler. Bağlam: [[MAP]].

55 izlenen yol, 31 aksiyon. Klasör yolu (`/` ile biten) altındaki her dosyayı kapsar.

| Kod yolu | Aksiyon | Denetleyen test |
|---|---|---|
| `.github/pull_request_template.md` | [[qa-agile]] | `autopilot.test.cjs`, `repo-meta.test.cjs` |
| `.github/workflows/` | [[ci-cd]] | `repo-meta.test.cjs`, `deps.test.cjs` |
| `.github/workflows/wiki-sync.yml` | [[wiki]] | `wiki.test.cjs`, `obsidian.test.cjs` |
| `.obsidian/` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs` |
| `docs/wiki/` | [[wiki]] | `wiki.test.cjs`, `obsidian.test.cjs` |
| `electron-main.cjs` | [[security-kvkk]] | `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs` |
| `electron-preload.cjs` | [[security-kvkk]] | `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs` |
| `electron/ai/` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs` |
| `electron/dev/` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `electron/git/` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs` |
| `electron/mcp/` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `electron/remote/` | [[remote-ssh]] | `ssh.test.cjs`, `ssh-sftp.test.cjs`, `ssh-tunnel.test.cjs` |
| `electron/security/` | [[security-kvkk]] | `electron-hardening.test.cjs`, `ipc-guard.test.cjs`, `ipc-contract.test.cjs`, `netguard.test.cjs`, `paths.test.cjs`, `secrets.test.cjs`, `trust.test.cjs`, `trust-dialog.test.cjs`, `preload.test.cjs`, `electron-misc.test.cjs` |
| `electron/terminal/` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs` |
| `electron/workspace/ext.cjs` | [[extensions]] | `extensions.test.cjs` |
| `scripts/audit-scan.mjs` | [[docs/brain/actions/audit|audit]] | `audit.test.cjs`, `obsidian.test.cjs` |
| `scripts/auto-commit-lib.mjs` | [[autopilot]] | `autopilot.test.cjs`, `autocommit.test.cjs`, `autocommit-subject.test.cjs`, `autofix.test.cjs`, `triage.test.cjs` |
| `scripts/auto-commit.mjs` | [[autopilot]] | `autopilot.test.cjs`, `autocommit.test.cjs`, `autocommit-subject.test.cjs`, `autofix.test.cjs`, `triage.test.cjs` |
| `scripts/autopilot-lib.mjs` | [[qa-agile]] | `autopilot.test.cjs`, `repo-meta.test.cjs` |
| `scripts/brain.mjs` | [[brain-maintenance]] | `topdocs.test.cjs`, `electron-layout.test.cjs` |
| `scripts/doc-sync.mjs` | [[doc-sync]] | `docsync.test.cjs` |
| `scripts/draft-notes.mjs` | [[doc-sync]] | `docsync.test.cjs` |
| `scripts/project-sync.mjs` | [[qa-agile]] | `autopilot.test.cjs`, `repo-meta.test.cjs` |
| `scripts/release.mjs` | [[release]] · [[versioning]] | `release.test.cjs`, `changelog-fragments.test.cjs` |
| `scripts/run-tests.mjs` | [[testing]] | `run-tests.test.cjs`, `testrun.test.cjs`, `testparse.test.cjs`, `boot-check.test.cjs` |
| `scripts/sync-main.mjs` | [[merge-conflicts]] | `sync-main.test.cjs` |
| `scripts/triage.mjs` | [[qa-automation]] | `triage.test.cjs`, `crashlog.test.cjs` |
| `scripts/vault-hook.mjs` | [[obsidian]] | `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs` |
| `scripts/vault-lib.mjs` | [[brain-maintenance]] · [[obsidian]] | `topdocs.test.cjs`, `electron-layout.test.cjs`, `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs` |
| `scripts/vault.mjs` | [[brain-maintenance]] · [[obsidian]] | `topdocs.test.cjs`, `electron-layout.test.cjs`, `obsidian.test.cjs`, `vault.test.cjs`, `draft-notes.test.cjs`, `vault-hook.test.cjs` |
| `server/analytics-deploy/` | [[analytics]] | `analytics.test.cjs` |
| `server/sync-server.mjs` | [[sync-deploy]] | `sync.test.cjs`, `syncserver.test.cjs`, `syncserver-github.test.cjs` |
| `src/components/AIAssistant.tsx` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs` |
| `src/components/CommandPalette.tsx` | [[search-palette]] | `search-panel.test.cjs`, `search-redos.test.cjs`, `search-smart.test.cjs`, `replace.test.cjs` |
| `src/components/FileTree.tsx` | [[explorer]] | `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs` |
| `src/components/GitPanel.tsx` | [[git-github]] | `git.test.cjs`, `git-branchops.test.cjs`, `git-commitall.test.cjs`, `git-hunks.test.cjs`, `git-numstat.test.cjs`, `git-primary.test.cjs`, `git-ui-actions.test.cjs`, `github.test.cjs` |
| `src/components/McpPanel.tsx` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/components/Preview.tsx` | [[preview]] | `preview-csp.test.cjs` |
| `src/components/SettingsPage.tsx` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs` |
| `src/components/Terminal.tsx` | [[terminal]] | `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs` |
| `src/i18n/` | [[i18n]] | `i18n.test.cjs` |
| `src/services/aiClient.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs` |
| `src/services/aiCompletion.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs` |
| `src/services/analytics.ts` | [[analytics]] | `analytics.test.cjs` |
| `src/services/composerPicker.ts` | [[docs/brain/actions/ai-assistant|ai-assistant]] | `ai-button.test.cjs`, `ai-complete.test.cjs`, `ai-insight.test.cjs`, `ai-persona.test.cjs`, `ai-search.test.cjs`, `ai-tools.test.cjs`, `ai-commit.test.cjs`, `composer-picker.test.cjs`, `completion-schedule.test.cjs`, `completion-shape.test.cjs`, `agent-window.test.cjs`, `agent-window-ipc.test.cjs`, `customizations.test.cjs`, `environments.test.cjs`, `habits.test.cjs`, `ai-security.test.cjs` |
| `src/services/debugStore.ts` | [[debugging]] | `debug.test.cjs`, `debug-ai.test.cjs` |
| `src/services/explorerSmart.ts` | [[explorer]] | `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs` |
| `src/services/extensionsService.ts` | [[extensions]] | `extensions.test.cjs` |
| `src/services/lineDiff.ts` | [[source-control]] | `source-control.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-hunks.test.cjs`, `git-ui-actions.test.cjs` |
| `src/services/lspClient.ts` | [[lsp]] | `lsp.test.cjs` |
| `src/services/lspStore.ts` | [[lsp]] | `lsp.test.cjs` |
| `src/services/mcpStore.ts` | [[mcp]] | `mcp.test.cjs`, `mcp-diagnose.test.cjs`, `mcp-host.test.cjs`, `mcp-linked.test.cjs`, `mcp-market.test.cjs`, `mcp-oauth.test.cjs`, `mcp-session-allow.test.cjs`, `mcp-sidebar.test.cjs`, `mcp-template.test.cjs`, `mcp-transport.test.cjs`, `mcp-undo.test.cjs`, `token-guides.test.cjs`, `connectors.test.cjs` |
| `src/services/problems.ts` | [[source-control]] | `source-control.test.cjs`, `git.test.cjs`, `git-branchops.test.cjs`, `git-hunks.test.cjs`, `git-ui-actions.test.cjs` |
| `src/services/settings.ts` | [[settings]] | `settings-migrate.test.cjs`, `settings-search.test.cjs`, `settings-selectors.test.cjs`, `formatter.test.cjs`, `keybindings.test.cjs`, `services.test.cjs` |
| `src/style.css` | [[motion]] | `press-guard.test.cjs` |
