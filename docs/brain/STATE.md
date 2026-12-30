# Proje durumu (otomatik üretilir)

> Bu dosya `scripts/brain.mjs` tarafından koddan üretilir; **elle düzenleme**. Yenilemek için `npm run brain`. Bkz. [[BRAIN]].

## Sürümler
- Uygulama: **1.44.17**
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
| `durum:add` | `node scripts/durum-add.mjs` |
| `durum:dogrula` | `node scripts/open-items.mjs` |
| `changelog:add` | `node scripts/changelog-add.mjs` |
| `release:draft` | `node scripts/release-draft.mjs` |
| `beta:release` | `node scripts/beta-release.mjs` |
| `brain` | `node scripts/brain.mjs` |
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

## Dosya haritası
### Ana süreç ve preload
| Dosya | Satır |
|---|---|
| `electron-main.cjs` | 590 |
| `electron-preload.cjs` | 584 |
| `electron/ai/agent-container.cjs` | 79 |
| `electron/ai/agent-flow.cjs` | 109 |
| `electron/ai/agent-guard.cjs` | 182 |
| `electron/ai/agent-worktree.cjs` | 159 |
| `electron/ai/ai-commit.cjs` | 287 |
| `electron/ai/ai-pr.cjs` | 147 |
| `electron/ai/ai-prompts.cjs` | 182 |
| `electron/ai/ai-provider.cjs` | 202 |
| `electron/ai/ai-search.cjs` | 103 |
| `electron/ai/ai-shell.cjs` | 88 |
| `electron/ai/ai-tools.cjs` | 314 |
| `electron/ai/ai.cjs` | 974 |
| `electron/ai/checkpoints.cjs` | 190 |
| `electron/ai/cmd-effects.cjs` | 96 |
| `electron/ai/command-file.cjs` | 127 |
| `electron/ai/completion.cjs` | 182 |
| `electron/ai/evals.cjs` | 85 |
| `electron/ai/ext-agent-tools.cjs` | 109 |
| `electron/ai/injection-scan.cjs` | 35 |
| `electron/ai/library.cjs` | 82 |
| `electron/ai/model-info.cjs` | 27 |
| `electron/ai/ollama-manager.cjs` | 114 |
| `electron/ai/partial-edit.cjs` | 111 |
| `electron/ai/project-memory.cjs` | 116 |
| `electron/ai/run-board.cjs` | 100 |
| `electron/ai/run-history.cjs` | 74 |
| `electron/ai/semindex.cjs` | 161 |
| `electron/ai/whisper.cjs` | 90 |
| `electron/app/agent-window.cjs` | 235 |
| `electron/app/analytics.cjs` | 154 |
| `electron/app/crashlog.cjs` | 111 |
| `electron/app/perf.cjs` | 137 |
| `electron/app/update-helper.cjs` | 143 |
| `electron/app/update.cjs` | 363 |
| `electron/dev/debug.cjs` | 310 |
| `electron/dev/http-client.cjs` | 93 |
| `electron/dev/lsp-edit.cjs` | 54 |
| `electron/dev/lsp.cjs` | 310 |
| `electron/dev/notebook-kernel.cjs` | 212 |
| `electron/dev/py-inspect.cjs` | 280 |
| `electron/dev/testrun.cjs` | 176 |
| `electron/git/diff-text.cjs` | 25 |
| `electron/git/git-conflicts.cjs` | 363 |
| `electron/git/git-extras.cjs` | 48 |
| `electron/git/git-history.cjs` | 137 |
| `electron/git/git-hunks.cjs` | 127 |
| `electron/git/git-lines.cjs` | 154 |
| `electron/git/git-parse.cjs` | 213 |
| `electron/git/git.cjs` | 1023 |
| `electron/git/github-pr.cjs` | 56 |
| `electron/git/github.cjs` | 595 |
| `electron/git/gitignore.cjs` | 65 |
| `electron/git/rebase.cjs` | 68 |
| `electron/git/worktree.cjs` | 54 |
| `electron/mcp/mcp-config.cjs` | 110 |
| `electron/mcp/mcp-host.cjs` | 203 |
| `electron/mcp/mcp-ide-server.cjs` | 141 |
| `electron/mcp/mcp-market.cjs` | 144 |
| `electron/mcp/mcp-oauth.cjs` | 244 |
| `electron/mcp/mcp-server.cjs` | 654 |
| `electron/mcp/mcp-stdio-bridge.cjs` | 38 |
| `electron/mcp/mcp-store.cjs` | 53 |
| `electron/mcp/mcp.cjs` | 445 |
| `electron/mcp/token-pages.cjs` | 18 |
| `electron/remote/ssh-core.cjs` | 165 |
| `electron/remote/ssh-folder.cjs` | 212 |
| `electron/remote/ssh-search.cjs` | 75 |
| `electron/remote/ssh-transfer.cjs` | 231 |
| `electron/remote/ssh-tunnel.cjs` | 65 |
| `electron/remote/ssh.cjs` | 709 |
| `electron/security/external-url.cjs` | 26 |
| `electron/security/ipc-guard.cjs` | 61 |
| `electron/security/netguard.cjs` | 122 |
| `electron/security/paths.cjs` | 161 |
| `electron/security/roots.cjs` | 76 |
| `electron/security/secret-files.cjs` | 5 |
| `electron/security/secrets.cjs` | 66 |
| `electron/security/trust.cjs` | 178 |
| `electron/terminal/ports.cjs` | 129 |
| `electron/terminal/pty.cjs` | 289 |
| `electron/terminal/shell-integration.cjs` | 154 |
| `electron/terminal/term.cjs` | 176 |
| `electron/workspace/chunk-read.cjs` | 78 |
| `electron/workspace/ext-sandbox.cjs` | 675 |
| `electron/workspace/ext-signature.cjs` | 276 |
| `electron/workspace/ext.cjs` | 341 |
| `electron/workspace/fs-ipc.cjs` | 747 |
| `electron/workspace/history.cjs` | 190 |
| `electron/workspace/json-index.cjs` | 277 |
| `electron/workspace/preview.cjs` | 83 |
| `electron/workspace/recipes.cjs` | 71 |
| `electron/workspace/roots-ipc.cjs` | 77 |
| `electron/workspace/search-glob.cjs` | 87 |
| `electron/workspace/search-rules.cjs` | 7 |
| `electron/workspace/search.cjs` | 443 |
| `electron/workspace/snippets.cjs` | 106 |
| `electron/workspace/sqlite.cjs` | 232 |
| `electron/workspace/struct-search.cjs` | 233 |
| `electron/workspace/template-pack.cjs` | 76 |
| `electron/workspace/templates.cjs` | 203 |
| `electron/workspace/textbuffer.cjs` | 312 |
| `electron/workspace/viewer-io.cjs` | 57 |
| `electron/workspace/workspace-settings.cjs` | 91 |
| `electron/workspace/wsl.cjs` | 26 |
| `electron/workspace/zip.cjs` | 115 |

### Arayüz kabuğu
| Dosya | Satır |
|---|---|
| `src/App.tsx` | 1198 |
| `src/main.tsx` | 50 |
| `src/types.ts` | 1146 |

### Bileşenler
| Dosya | Satır |
|---|---|
| `src/components/AIAssistant.tsx` | 1111 |
| `src/components/AIAssistantParts.tsx` | 164 |
| `src/components/AccordionMenu.tsx` | 187 |
| `src/components/ActionLog.tsx` | 42 |
| `src/components/ActivityBar.tsx` | 86 |
| `src/components/AgentBoardPane.tsx` | 179 |
| `src/components/AgentCommitBar.tsx` | 120 |
| `src/components/AgentContainerPanel.tsx` | 61 |
| `src/components/AgentFileView.tsx` | 341 |
| `src/components/AgentHeroDiagram.tsx` | 136 |
| `src/components/AgentRemote.tsx` | 78 |
| `src/components/AgentRepoPane.tsx` | 159 |
| `src/components/AgentSidePanes.tsx` | 421 |
| `src/components/AgentTerminal.tsx` | 306 |
| `src/components/AgentWindow.tsx` | 710 |
| `src/components/AgentWorktreePanel.tsx` | 64 |
| `src/components/AiCommitButton.tsx` | 54 |
| `src/components/AiExplain.tsx` | 75 |
| `src/components/AppDialogs.tsx` | 114 |
| `src/components/AppEditorColumn.tsx` | 203 |
| `src/components/AppFloatingPanels.tsx` | 152 |
| `src/components/AppHeader.tsx` | 175 |
| `src/components/AppOverlays.tsx` | 247 |
| `src/components/AppRightPanels.tsx` | 83 |
| `src/components/AppSidebar.tsx` | 194 |
| `src/components/AppStatusBar.tsx` | 139 |
| `src/components/ApprovalLines.tsx` | 50 |
| `src/components/BranchBar.tsx` | 21 |
| `src/components/BranchPicker.tsx` | 204 |
| `src/components/BreadcrumbBar.tsx` | 65 |
| `src/components/CastView.tsx` | 94 |
| `src/components/ChatAppearance.tsx` | 62 |
| `src/components/ChatBookmarks.tsx` | 31 |
| `src/components/ChatFind.tsx` | 110 |
| `src/components/ChatSessions.tsx` | 357 |
| `src/components/CheckpointBar.tsx` | 65 |
| `src/components/ChipSlider.tsx` | 58 |
| `src/components/CodeAskCard.tsx` | 60 |
| `src/components/CodeReviewPanel.tsx` | 41 |
| `src/components/CollabPeerList.tsx` | 97 |
| `src/components/CollabTalkPanel.tsx` | 78 |
| `src/components/CommandPalette.tsx` | 216 |
| `src/components/CommitHistoryMenu.tsx` | 334 |
| `src/components/CommitSplitPanel.tsx` | 41 |
| `src/components/CommitTemplateButton.tsx` | 55 |
| `src/components/CompletionIcon.tsx` | 14 |
| `src/components/CompletionMenu.tsx` | 203 |
| `src/components/ComposerPicker.tsx` | 115 |
| `src/components/ConfirmDialog.tsx` | 49 |
| `src/components/ConfirmHost.tsx` | 12 |
| `src/components/ConflictAiHint.tsx` | 35 |
| `src/components/ConflictResolver.tsx` | 293 |
| `src/components/ConnectorsHost.tsx` | 15 |
| `src/components/ConnectorsIcon.tsx` | 15 |
| `src/components/ConnectorsWindow.tsx` | 396 |
| `src/components/ContextChips.tsx` | 38 |
| `src/components/CoverageGaps.tsx` | 38 |
| `src/components/CpuProfileView.tsx` | 49 |
| `src/components/CsvView.tsx` | 146 |
| `src/components/CustomizationsWindow.tsx` | 294 |
| `src/components/DataViewer.tsx` | 19 |
| `src/components/DbView.tsx` | 240 |
| `src/components/DebugConsolePanel.tsx` | 89 |
| `src/components/DebugPanel.tsx` | 297 |
| `src/components/DepAuditPanel.tsx` | 49 |
| `src/components/DiffHunks.tsx` | 453 |
| `src/components/EditorArea.tsx` | 1062 |
| `src/components/EditorNavHost.tsx` | 69 |
| `src/components/ErrorBoundary.tsx` | 71 |
| `src/components/EvalPanel.tsx` | 52 |
| `src/components/ExtSandboxUi.tsx` | 141 |
| `src/components/ExtensionsPanel.tsx` | 303 |
| `src/components/FileTree.tsx` | 1153 |
| `src/components/FileTypeIcon.tsx` | 226 |
| `src/components/FolderCommands.tsx` | 62 |
| `src/components/GettingStarted.tsx` | 63 |
| `src/components/GitBisectPanel.tsx` | 127 |
| `src/components/GitCompare.tsx` | 128 |
| `src/components/GitFileHistory.tsx` | 55 |
| `src/components/GitHistory.tsx` | 366 |
| `src/components/GitHistoryFilter.tsx` | 76 |
| `src/components/GitPanel.tsx` | 1118 |
| `src/components/GitPanelParts.tsx` | 119 |
| `src/components/GitPrPanel.tsx` | 71 |
| `src/components/GitPrimaryButton.tsx` | 52 |
| `src/components/GitRebasePanel.tsx` | 80 |
| `src/components/GitStashPanel.tsx` | 125 |
| `src/components/GitWorktreePanel.tsx` | 77 |
| `src/components/GithubAccount.tsx` | 162 |
| `src/components/GithubProfile.tsx` | 23 |
| `src/components/GithubProfileWindow.tsx` | 94 |
| `src/components/HelpLayer.tsx` | 44 |
| `src/components/HoverTip.tsx` | 49 |
| `src/components/IdeMcpPanel.tsx` | 38 |
| `src/components/ImageCompare.tsx` | 130 |
| `src/components/ImageView.tsx` | 160 |
| `src/components/InlineEditCard.tsx` | 72 |
| `src/components/JsonStreamView.tsx` | 261 |
| `src/components/JsonTreeView.tsx` | 128 |
| `src/components/KeybindingsEditor.tsx` | 159 |
| `src/components/LandingPage.tsx` | 211 |
| `src/components/LargeFileView.tsx` | 74 |
| `src/components/LayoutMenu.tsx` | 168 |
| `src/components/LessonCard.tsx` | 40 |
| `src/components/LibraryPanel.tsx` | 31 |
| `src/components/LocationPicker.tsx` | 285 |
| `src/components/Logo.tsx` | 36 |
| `src/components/Markdown.tsx` | 138 |
| `src/components/McpActivity.tsx` | 29 |
| `src/components/McpApprovalDialog.tsx` | 60 |
| `src/components/McpAskDialog.tsx` | 160 |
| `src/components/McpBrandMark.tsx` | 30 |
| `src/components/McpDetail.tsx` | 306 |
| `src/components/McpPanel.tsx` | 254 |
| `src/components/McpSettings.tsx` | 279 |
| `src/components/McpUndoToast.tsx` | 29 |
| `src/components/McpWindow.tsx` | 38 |
| `src/components/MdCodeBlock.tsx` | 33 |
| `src/components/MdPreviewTools.tsx` | 98 |
| `src/components/MdTable.tsx` | 42 |
| `src/components/Menu.tsx` | 120 |
| `src/components/MenuBar.tsx` | 103 |
| `src/components/MermaidBlock.tsx` | 72 |
| `src/components/ModelComparePanel.tsx` | 46 |
| `src/components/ModelMenu.tsx` | 85 |
| `src/components/NewProjectDialog.tsx` | 116 |
| `src/components/NextEditPanel.tsx` | 20 |
| `src/components/NotebookView.tsx` | 198 |
| `src/components/OllamaManager.tsx` | 122 |
| `src/components/OpenApiView.tsx` | 87 |
| `src/components/OutputPanel.tsx` | 121 |
| `src/components/PaneSwitcher.tsx` | 60 |
| `src/components/ParquetView.tsx` | 58 |
| `src/components/PlanApproval.tsx` | 46 |
| `src/components/PortsPanel.tsx` | 153 |
| `src/components/PrDraft.tsx` | 61 |
| `src/components/PresenceBadge.tsx` | 24 |
| `src/components/Preview.tsx` | 383 |
| `src/components/ProblemsPanel.tsx` | 104 |
| `src/components/ProductHost.tsx` | 123 |
| `src/components/PromptLibrary.tsx` | 166 |
| `src/components/PromptParamForm.tsx` | 71 |
| `src/components/PtyView.tsx` | 333 |
| `src/components/RailSection.tsx` | 51 |
| `src/components/RecipePicker.tsx` | 38 |
| `src/components/RemoteDialog.tsx` | 323 |
| `src/components/RemoteMenu.tsx` | 164 |
| `src/components/RemoteReconnect.tsx` | 208 |
| `src/components/RenamePreview.tsx` | 133 |
| `src/components/ResizableBody.tsx` | 139 |
| `src/components/ResizeHandle.tsx` | 131 |
| `src/components/SaveAsTemplate.tsx` | 76 |
| `src/components/SearchPanel.tsx` | 749 |
| `src/components/SemIndexPanel.tsx` | 42 |
| `src/components/SettingsPage.tsx` | 1196 |
| `src/components/SftpTransfers.tsx` | 128 |
| `src/components/ShortcutSheet.tsx` | 62 |
| `src/components/SidebarSection.tsx` | 68 |
| `src/components/SmartWelcome.tsx` | 168 |
| `src/components/SnippetsEditor.tsx` | 111 |
| `src/components/SpeakMsg.tsx` | 28 |
| `src/components/SplashScreen.tsx` | 56 |
| `src/components/StatusCursor.tsx` | 203 |
| `src/components/StatusIndent.tsx` | 48 |
| `src/components/StructuralSearch.tsx` | 72 |
| `src/components/SummaryCard.tsx` | 25 |
| `src/components/TabContextMenu.tsx` | 57 |
| `src/components/TabSetsDialog.tsx` | 119 |
| `src/components/TaskPicker.tsx` | 96 |
| `src/components/Terminal.tsx` | 969 |
| `src/components/TerminalAskDialog.tsx` | 73 |
| `src/components/TerminalDividers.tsx` | 99 |
| `src/components/TerminalSearchBar.tsx` | 67 |
| `src/components/TestPanel.tsx` | 237 |
| `src/components/ThemeGallery.tsx` | 82 |
| `src/components/ThemeIo.tsx` | 143 |
| `src/components/ThinkingMenu.tsx` | 151 |
| `src/components/TimelinePanel.tsx` | 167 |
| `src/components/TokenGuideBody.tsx` | 41 |
| `src/components/TrustDialog.tsx` | 83 |
| `src/components/TunnelDialog.tsx` | 132 |
| `src/components/TunnelHost.tsx` | 37 |
| `src/components/UpdateDialog.tsx` | 193 |
| `src/components/UpdateScreen.tsx` | 82 |
| `src/components/UsageStatsPanel.tsx` | 26 |
| `src/components/WhatsNew.tsx` | 93 |
| `src/components/WindowControls.tsx` | 48 |
| `src/components/WorkspaceRootsPanel.tsx` | 59 |
| `src/components/WorkspaceSettingsIo.tsx` | 76 |
| `src/components/fileTreeParts.tsx` | 207 |

### Servisler
| Dosya | Satır |
|---|---|
| `src/services/SettingsContext.tsx` | 268 |
| `src/services/agentActiveRepo.ts` | 14 |
| `src/services/agentAutomations.ts` | 122 |
| `src/services/agentGithubOpen.ts` | 34 |
| `src/services/agentKanban.ts` | 22 |
| `src/services/agentPaneUtils.ts` | 59 |
| `src/services/agentPlan.ts` | 85 |
| `src/services/agentRuns.ts` | 35 |
| `src/services/agentTerminals.ts` | 134 |
| `src/services/agentTimeline.ts` | 44 |
| `src/services/agentTouched.ts` | 36 |
| `src/services/aiBridge.ts` | 13 |
| `src/services/aiClient.ts` | 284 |
| `src/services/aiCommitButton.ts` | 61 |
| `src/services/aiCompletion.ts` | 204 |
| `src/services/aiContext.ts` | 37 |
| `src/services/aiLive.ts` | 26 |
| `src/services/analytics.ts` | 78 |
| `src/services/announcer.ts` | 55 |
| `src/services/appHelpers.ts` | 39 |
| `src/services/appMenus.ts` | 257 |
| `src/services/blame.ts` | 9 |
| `src/services/bookmarkEditor.ts` | 42 |
| `src/services/bookmarks.ts` | 81 |
| `src/services/bootMark.tsx` | 14 |
| `src/services/brandIcons.ts` | 27 |
| `src/services/breadcrumbPath.ts` | 37 |
| `src/services/bulkRename.ts` | 46 |
| `src/services/castPlayer.ts` | 46 |
| `src/services/changedFilter.ts` | 30 |
| `src/services/changedNav.ts` | 88 |
| `src/services/chatBookmarks.ts` | 26 |
| `src/services/chatBranch.ts` | 42 |
| `src/services/chatPrefs.ts` | 59 |
| `src/services/chatSearch.ts` | 122 |
| `src/services/chatSummary.ts` | 54 |
| `src/services/chatTransfer.ts` | 43 |
| `src/services/chatUsage.ts` | 23 |
| `src/services/codeAsk.ts` | 38 |
| `src/services/codeReview.ts` | 71 |
| `src/services/collabPeers.ts` | 64 |
| `src/services/collabPresence.ts` | 45 |
| `src/services/collabRoom.ts` | 171 |
| `src/services/collabTalk.ts` | 150 |
| `src/services/commandFile.ts` | 58 |
| `src/services/commitSplit.ts` | 51 |
| `src/services/commitType.ts` | 45 |
| `src/services/compareDisk.ts` | 18 |
| `src/services/completionSchedule.ts` | 69 |
| `src/services/completionShape.ts` | 180 |
| `src/services/composerPicker.ts` | 148 |
| `src/services/confirmBridge.ts` | 17 |
| `src/services/conflictAi.ts` | 43 |
| `src/services/conflictModel.ts` | 45 |
| `src/services/connectorCatalog.ts` | 72 |
| `src/services/connectorConfig.ts` | 72 |
| `src/services/contextMentions.ts` | 74 |
| `src/services/contextMeter.ts` | 40 |
| `src/services/contextSets.ts` | 44 |
| `src/services/contextSuggest.ts` | 57 |
| `src/services/coverageGaps.ts` | 78 |
| `src/services/cpuProfile.ts` | 84 |
| `src/services/crashAsk.ts` | 36 |
| `src/services/csvExport.ts` | 29 |
| `src/services/csvGrid.ts` | 96 |
| `src/services/cursorStore.ts` | 15 |
| `src/services/customizations.ts` | 211 |
| `src/services/dbBrowse.ts` | 70 |
| `src/services/dbHistory.ts` | 24 |
| `src/services/debugAi.ts` | 118 |
| `src/services/debugEditor.ts` | 57 |
| `src/services/debugStore.ts` | 152 |
| `src/services/depAudit.ts` | 63 |
| `src/services/devContainer.ts` | 134 |
| `src/services/diagramExport.ts` | 50 |
| `src/services/diffGutter.ts` | 82 |
| `src/services/diffHunksActions.ts` | 38 |
| `src/services/diffLinePick.ts` | 88 |
| `src/services/dirtyState.ts` | 31 |
| `src/services/editorBridge.ts` | 370 |
| `src/services/editorDispose.ts` | 24 |
| `src/services/editorTheme.ts` | 130 |
| `src/services/editorToolCommands.ts` | 25 |
| `src/services/envMask.ts` | 54 |
| `src/services/environments.ts` | 63 |
| `src/services/exclusiveMenu.ts` | 14 |
| `src/services/explorerSmart.ts` | 257 |
| `src/services/extSandboxHost.ts` | 317 |
| `src/services/extSandboxPolicy.ts` | 417 |
| `src/services/extSandboxRuntime.ts` | 291 |
| `src/services/extSandboxStore.ts` | 27 |
| `src/services/extSignature.ts` | 38 |
| `src/services/extensionsService.ts` | 222 |
| `src/services/fileHistoryBridge.ts` | 35 |
| `src/services/fileOps.ts` | 84 |
| `src/services/fileTreeUtils.ts` | 55 |
| `src/services/fileUndo.ts` | 30 |
| `src/services/formatConfig.ts` | 89 |
| `src/services/formatStatus.ts` | 45 |
| `src/services/formatter.ts` | 89 |
| `src/services/gettingStarted.ts` | 47 |
| `src/services/gitBisect.ts` | 20 |
| `src/services/gitCompare.ts` | 31 |
| `src/services/gitExplain.ts` | 34 |
| `src/services/gitFileCompare.ts` | 14 |
| `src/services/gitFormatOnly.ts` | 92 |
| `src/services/gitGraph.ts` | 58 |
| `src/services/gitPrimaryAction.ts` | 72 |
| `src/services/gitRebase.ts` | 40 |
| `src/services/gitScope.ts` | 37 |
| `src/services/gitStash.ts` | 15 |
| `src/services/gitVirtual.ts` | 56 |
| `src/services/gitWorktree.ts` | 16 |
| `src/services/githubName.ts` | 4 |
| `src/services/habits.ts` | 304 |
| `src/services/historyFilter.ts` | 15 |
| `src/services/httpClient.ts` | 63 |
| `src/services/httpFile.ts` | 75 |
| `src/services/imageCompare.ts` | 34 |
| `src/services/imageInfo.ts` | 27 |
| `src/services/indentTools.ts` | 13 |
| `src/services/indentUndo.ts` | 33 |
| `src/services/inlineEdit.ts` | 87 |
| `src/services/jsonStream.ts` | 140 |
| `src/services/jsonTree.ts` | 79 |
| `src/services/keybindings.ts` | 316 |
| `src/services/lang.ts` | 26 |
| `src/services/largeFile.ts` | 45 |
| `src/services/lessons.ts` | 44 |
| `src/services/lineDiff.ts` | 71 |
| `src/services/lineWhy.ts` | 56 |
| `src/services/lspClient.ts` | 230 |
| `src/services/lspRename.ts` | 62 |
| `src/services/lspStore.ts` | 34 |
| `src/services/mcpDiagnose.ts` | 137 |
| `src/services/mcpRemove.ts` | 66 |
| `src/services/mcpSessionAllow.ts` | 18 |
| `src/services/mcpSignInError.ts` | 11 |
| `src/services/mcpStore.ts` | 32 |
| `src/services/mcpSummary.ts` | 51 |
| `src/services/mcpTemplate.ts` | 31 |
| `src/services/mdBlocks.ts` | 143 |
| `src/services/mdExport.ts` | 64 |
| `src/services/mdOutline.ts` | 109 |
| `src/services/modelCompare.ts` | 34 |
| `src/services/monacoShim.ts` | 28 |
| `src/services/namedLayouts.ts` | 78 |
| `src/services/newProject.ts` | 3 |
| `src/services/nextEdit.ts` | 78 |
| `src/services/nextEditMonaco.ts` | 84 |
| `src/services/notebook.ts` | 173 |
| `src/services/ollamaAdvice.ts` | 37 |
| `src/services/ollamaModels.ts` | 29 |
| `src/services/openapiSpec.ts` | 206 |
| `src/services/palettes.ts` | 262 |
| `src/services/panelLayout.ts` | 51 |
| `src/services/panelSections.ts` | 51 |
| `src/services/parquetInfo.ts` | 48 |
| `src/services/partialApproval.ts` | 45 |
| `src/services/personaLang.ts` | 30 |
| `src/services/pinnedTabs.ts` | 57 |
| `src/services/ports.ts` | 28 |
| `src/services/prettierCore.ts` | 84 |
| `src/services/previewAssets.ts` | 37 |
| `src/services/previewKind.ts` | 11 |
| `src/services/previewUrl.ts` | 29 |
| `src/services/problemAsk.ts` | 26 |
| `src/services/problems.ts` | 165 |
| `src/services/promptHistory.ts` | 49 |
| `src/services/promptLibrary.ts` | 188 |
| `src/services/ptyBus.ts` | 37 |
| `src/services/quickOpenQuery.ts` | 20 |
| `src/services/radioNav.ts` | 37 |
| `src/services/recentChanged.ts` | 46 |
| `src/services/recentCommands.ts` | 34 |
| `src/services/recentFiles.ts` | 34 |
| `src/services/recentFolders.ts` | 34 |
| `src/services/reportIssue.ts` | 94 |
| `src/services/scrollSync.ts` | 65 |
| `src/services/searchPresets.ts` | 61 |
| `src/services/searchSmart.ts` | 300 |
| `src/services/secretMask.ts` | 41 |
| `src/services/secretScan.ts` | 26 |
| `src/services/session.ts` | 103 |
| `src/services/settings.ts` | 461 |
| `src/services/settingsDiff.ts` | 59 |
| `src/services/settingsModified.ts` | 21 |
| `src/services/settingsNav.ts` | 28 |
| `src/services/settingsSearch.ts` | 116 |
| `src/services/sftpTransfer.ts` | 43 |
| `src/services/shortcutHandler.ts` | 101 |
| `src/services/shortcutSheet.ts` | 73 |
| `src/services/snippetFromSelection.ts` | 53 |
| `src/services/snippetsIo.ts` | 31 |
| `src/services/speak.ts` | 53 |
| `src/services/splitLayout.ts` | 135 |
| `src/services/sshReconnect.ts` | 35 |
| `src/services/symbolRefs.ts` | 55 |
| `src/services/symbolSearch.ts` | 54 |
| `src/services/tabMenu.ts` | 27 |
| `src/services/tabSets.ts` | 130 |
| `src/services/taskHistory.ts` | 44 |
| `src/services/taskTemplates.ts` | 26 |
| `src/services/tasks.ts` | 138 |
| `src/services/terminalAsk.ts` | 87 |
| `src/services/terminalBlockOps.ts` | 59 |
| `src/services/terminalBridge.ts` | 54 |
| `src/services/terminalBuffer.ts` | 113 |
| `src/services/terminalExport.ts` | 83 |
| `src/services/terminalHtml.ts` | 136 |
| `src/services/terminalHtmlClip.ts` | 20 |
| `src/services/terminalLayout.ts` | 183 |
| `src/services/terminalLinks.ts` | 47 |
| `src/services/terminalMenu.ts` | 128 |
| `src/services/terminalNl.ts` | 22 |
| `src/services/terminalOsc.ts` | 238 |
| `src/services/terminalRecord.ts` | 49 |
| `src/services/terminalSearch.ts` | 125 |
| `src/services/terminalText.ts` | 164 |
| `src/services/testAnnounce.ts` | 23 |
| `src/services/testFix.ts` | 52 |
| `src/services/testParse.ts` | 154 |
| `src/services/testRunStore.ts` | 115 |
| `src/services/textTransforms.ts` | 69 |
| `src/services/themeIo.ts` | 108 |
| `src/services/thinkTrace.ts` | 27 |
| `src/services/timeAgo.ts` | 23 |
| `src/services/todoSearch.ts` | 33 |
| `src/services/tokenGuides.ts` | 188 |
| `src/services/treeFilter.ts` | 50 |
| `src/services/trustService.ts` | 94 |
| `src/services/tryActions.ts` | 14 |
| `src/services/updateService.ts` | 47 |
| `src/services/usageStats.ts` | 37 |
| `src/services/useAppEffects.ts` | 96 |
| `src/services/useBackgroundUpdates.ts` | 28 |
| `src/services/useCollabToken.ts` | 67 |
| `src/services/useConsoleLogs.ts` | 43 |
| `src/services/useCustomizations.ts` | 59 |
| `src/services/useDevContainer.ts` | 79 |
| `src/services/useDictation.ts` | 68 |
| `src/services/useEvent.ts` | 13 |
| `src/services/useExtSandbox.ts` | 42 |
| `src/services/useFileMoves.ts` | 53 |
| `src/services/useFileOperations.ts` | 321 |
| `src/services/useFocusTrap.ts` | 76 |
| `src/services/useGitHistoryPages.ts` | 79 |
| `src/services/useGitRefresh.ts` | 44 |
| `src/services/useGithubAuth.ts` | 32 |
| `src/services/useHabits.ts` | 5 |
| `src/services/usePanelActions.ts` | 81 |
| `src/services/usePanelSizes.ts` | 25 |
| `src/services/usePanelState.ts` | 53 |
| `src/services/useResizableWidth.ts` | 94 |
| `src/services/useRowWindow.ts` | 67 |
| `src/services/useSaveFile.ts` | 132 |
| `src/services/useSessionPersistence.ts` | 143 |
| `src/services/useShellListeners.ts` | 63 |
| `src/services/useSnippetDraft.ts` | 19 |
| `src/services/useTabGroups.ts` | 75 |
| `src/services/useTreeSync.ts` | 107 |
| `src/services/useUsageTracking.ts` | 35 |
| `src/services/useWindowLayout.ts` | 39 |
| `src/services/useWorkspaceOpen.ts` | 154 |
| `src/services/userSnippets.ts` | 57 |
| `src/services/viewerClipboard.ts` | 10 |
| `src/services/viewerKind.ts` | 26 |
| `src/services/viewerTools.ts` | 242 |
| `src/services/whatsNew.ts` | 127 |
| `src/services/workspaceSettings.ts` | 33 |

### i18n
| Dosya | Satır |
|---|---|
| `src/i18n/uiText.ts` | 1074 |
| `src/i18n/uiTextAgentBoard.ts` | 107 |
| `src/i18n/uiTextAgentWin.ts` | 902 |
| `src/i18n/uiTextAi.ts` | 1181 |
| `src/i18n/uiTextAiChat.ts` | 257 |
| `src/i18n/uiTextAiMore.ts` | 101 |
| `src/i18n/uiTextAiPreview.ts` | 830 |
| `src/i18n/uiTextAiTools.ts` | 106 |
| `src/i18n/uiTextCollabInvite.ts` | 35 |
| `src/i18n/uiTextComp.ts` | 395 |
| `src/i18n/uiTextConnectors.ts` | 248 |
| `src/i18n/uiTextCustom.ts` | 137 |
| `src/i18n/uiTextDataTools.ts` | 65 |
| `src/i18n/uiTextDb.ts` | 59 |
| `src/i18n/uiTextDev.ts` | 724 |
| `src/i18n/uiTextDevContainer.ts` | 62 |
| `src/i18n/uiTextEdExplorer.ts` | 150 |
| `src/i18n/uiTextEdNav.ts` | 104 |
| `src/i18n/uiTextEditor.ts` | 175 |
| `src/i18n/uiTextExplorerNav.ts` | 62 |
| `src/i18n/uiTextExtApi.ts` | 84 |
| `src/i18n/uiTextExtSandbox.ts` | 124 |
| `src/i18n/uiTextExtSig.ts` | 114 |
| `src/i18n/uiTextGitConflict.ts` | 258 |
| `src/i18n/uiTextGitExtras.ts` | 132 |
| `src/i18n/uiTextGitGutter.ts` | 78 |
| `src/i18n/uiTextGitHist.ts` | 192 |
| `src/i18n/uiTextGitLines.ts` | 27 |
| `src/i18n/uiTextGitLocal.ts` | 81 |
| `src/i18n/uiTextHabits.ts` | 234 |
| `src/i18n/uiTextHelp.ts` | 192 |
| `src/i18n/uiTextMcp.ts` | 408 |
| `src/i18n/uiTextMcpDetail.ts` | 112 |
| `src/i18n/uiTextMcpDx.ts` | 58 |
| `src/i18n/uiTextNotebook.ts` | 92 |
| `src/i18n/uiTextPrivacy.ts` | 65 |
| `src/i18n/uiTextProduct.ts` | 71 |
| `src/i18n/uiTextRemote.ts` | 183 |
| `src/i18n/uiTextRemoteIo.ts` | 167 |
| `src/i18n/uiTextRemoteXfer.ts` | 71 |
| `src/i18n/uiTextScm.ts` | 789 |
| `src/i18n/uiTextShellInt.ts` | 139 |
| `src/i18n/uiTextTemplates.ts` | 95 |
| `src/i18n/uiTextTerm.ts` | 123 |
| `src/i18n/uiTextTheme.ts` | 1150 |
| `src/i18n/uiTextThemeMore.ts` | 362 |
| `src/i18n/uiTextViewExtra.ts` | 255 |
| `src/i18n/uiTextViewTools.ts` | 158 |
| `src/i18n/uiTextViewers.ts` | 191 |
| `src/i18n/uiTextWorkflow.ts` | 42 |

### Betikler
| Dosya | Satır |
|---|---|
| `scripts/a11y-audit.cjs` | 302 |
| `scripts/a11y-scan.cjs` | 121 |
| `scripts/analytics-report.mjs` | 53 |
| `scripts/audit-scan.mjs` | 295 |
| `scripts/auto-commit-lib.mjs` | 105 |
| `scripts/auto-commit.mjs` | 267 |
| `scripts/auto-fix-brain.mjs` | 100 |
| `scripts/autopilot-lib.mjs` | 278 |
| `scripts/backfill-overlay.mjs` | 19 |
| `scripts/beta-release.mjs` | 88 |
| `scripts/boot-check.cjs` | 95 |
| `scripts/boot-profile.cjs` | 90 |
| `scripts/brain.mjs` | 368 |
| `scripts/changelog-add.mjs` | 24 |
| `scripts/changelog-gate.mjs` | 35 |
| `scripts/changelog-lib.mjs` | 75 |
| `scripts/check-bundle.mjs` | 39 |
| `scripts/check-hygiene.mjs` | 75 |
| `scripts/check-links.mjs` | 123 |
| `scripts/check-version.mjs` | 88 |
| `scripts/ci-lint.mjs` | 26 |
| `scripts/ci-report.mjs` | 39 |
| `scripts/ci-timing.mjs` | 75 |
| `scripts/ci-trend.mjs` | 72 |
| `scripts/dep-changelog.mjs` | 52 |
| `scripts/dep-review.mjs` | 56 |
| `scripts/dep-update.mjs` | 336 |
| `scripts/doc-secrets.mjs` | 101 |
| `scripts/doc-sync.mjs` | 285 |
| `scripts/docker-docs.mjs` | 93 |
| `scripts/draft-notes.mjs` | 165 |
| `scripts/durum-add.mjs` | 39 |
| `scripts/e2e-live.cjs` | 2615 |
| `scripts/egress-scan.mjs` | 83 |
| `scripts/error-loop.mjs` | 66 |
| `scripts/fake-ssh-server.cjs` | 158 |
| `scripts/gen-file-icons.mjs` | 28 |
| `scripts/health-monitor.mjs` | 679 |
| `scripts/heap-detached.cjs` | 68 |
| `scripts/ipc-input-report.mjs` | 81 |
| `scripts/kasa-bekci.mjs` | 113 |
| `scripts/kasa-split.mjs` | 49 |
| `scripts/live-check.cjs` | 159 |
| `scripts/make-icons.cjs` | 29 |
| `scripts/memory-soak-desktop.cjs` | 161 |
| `scripts/memory-soak.mjs` | 124 |
| `scripts/merge-weights.mjs` | 37 |
| `scripts/not-dogrula.mjs` | 30 |
| `scripts/nova-ext.mjs` | 90 |
| `scripts/obsidian-check.mjs` | 100 |
| `scripts/obsidian-lib.mjs` | 10 |
| `scripts/obsidian-live.mjs` | 145 |
| `scripts/open-items.mjs` | 123 |
| `scripts/perf-bench.cjs` | 129 |
| `scripts/perf-report.cjs` | 37 |
| `scripts/pr-summary.mjs` | 88 |
| `scripts/pre-push.mjs` | 34 |
| `scripts/project-sync.mjs` | 75 |
| `scripts/qa-sweep.mjs` | 104 |
| `scripts/release-draft.mjs` | 62 |
| `scripts/release-verify.mjs` | 64 |
| `scripts/release.mjs` | 391 |
| `scripts/render-bench.mjs` | 263 |
| `scripts/repo-meta-lib.mjs` | 28 |
| `scripts/repo-meta.mjs` | 55 |
| `scripts/rollout-yml.mjs` | 34 |
| `scripts/run-tests.mjs` | 300 |
| `scripts/runtime-watch.mjs` | 55 |
| `scripts/search-lag.cjs` | 43 |
| `scripts/setup-signing.mjs` | 51 |
| `scripts/size-report.mjs` | 39 |
| `scripts/smoke-ui.cjs` | 164 |
| `scripts/sprint-cadence.mjs` | 101 |
| `scripts/ssh-live.cjs` | 97 |
| `scripts/ssh-testserver.cjs` | 43 |
| `scripts/sync-load.mjs` | 101 |
| `scripts/sync-main.mjs` | 212 |
| `scripts/template-fresh.mjs` | 94 |
| `scripts/top-docs.mjs` | 159 |
| `scripts/triage.mjs` | 132 |
| `scripts/ui-smoke.cjs` | 96 |
| `scripts/vault-hook.mjs` | 114 |
| `scripts/vault-lib.mjs` | 296 |
| `scripts/vault.mjs` | 1368 |
| `scripts/vite-i18n-split.mjs` | 155 |
| `scripts/watch-owner-check.mjs` | 62 |

### Testler
| Dosya | Satır |
|---|---|
| `scripts/tests/_app-src.cjs` | 9 |
| `scripts/tests/a11y-audit.test.cjs` | 88 |
| `scripts/tests/a11y-smoke.test.cjs` | 20 |
| `scripts/tests/accept-review.test.cjs` | 30 |
| `scripts/tests/agent-board.test.cjs` | 81 |
| `scripts/tests/agent-container-kill.test.cjs` | 32 |
| `scripts/tests/agent-container.test.cjs` | 60 |
| `scripts/tests/agent-ctr-extras.test.cjs` | 42 |
| `scripts/tests/agent-debug.test.cjs` | 81 |
| `scripts/tests/agent-delegate.test.cjs` | 93 |
| `scripts/tests/agent-flow.test.cjs` | 143 |
| `scripts/tests/agent-guard.test.cjs` | 116 |
| `scripts/tests/agent-kanban.test.cjs` | 29 |
| `scripts/tests/agent-nonet.test.cjs` | 39 |
| `scripts/tests/agent-plan.test.cjs` | 37 |
| `scripts/tests/agent-steps.test.cjs` | 85 |
| `scripts/tests/agent-timeline.test.cjs` | 35 |
| `scripts/tests/agent-touched.test.cjs` | 33 |
| `scripts/tests/agent-window-ipc.test.cjs` | 115 |
| `scripts/tests/agent-window.test.cjs` | 178 |
| `scripts/tests/agent-worktree-sweep.test.cjs` | 34 |
| `scripts/tests/agent-worktree.test.cjs` | 61 |
| `scripts/tests/ai-button.test.cjs` | 130 |
| `scripts/tests/ai-commit.test.cjs` | 219 |
| `scripts/tests/ai-complete.test.cjs` | 205 |
| `scripts/tests/ai-context.test.cjs` | 40 |
| `scripts/tests/ai-insight.test.cjs` | 120 |
| `scripts/tests/ai-live.test.cjs` | 36 |
| `scripts/tests/ai-palette.test.cjs` | 22 |
| `scripts/tests/ai-persona.test.cjs` | 27 |
| `scripts/tests/ai-pr.test.cjs` | 68 |
| `scripts/tests/ai-search.test.cjs` | 125 |
| `scripts/tests/ai-security.test.cjs` | 84 |
| `scripts/tests/ai-tools.test.cjs` | 84 |
| `scripts/tests/analytics.test.cjs` | 147 |
| `scripts/tests/app-helpers.test.cjs` | 37 |
| `scripts/tests/app-size.test.cjs` | 21 |
| `scripts/tests/audit.test.cjs` | 71 |
| `scripts/tests/autocommit-subject.test.cjs` | 39 |
| `scripts/tests/autocommit.test.cjs` | 138 |
| `scripts/tests/autofix.test.cjs` | 41 |
| `scripts/tests/autopilot.test.cjs` | 94 |
| `scripts/tests/blame.test.cjs` | 41 |
| `scripts/tests/block-rerun.test.cjs` | 50 |
| `scripts/tests/bookmarks.test.cjs` | 49 |
| `scripts/tests/boot-check.test.cjs` | 43 |
| `scripts/tests/brain-budget.test.cjs` | 17 |
| `scripts/tests/breadcrumb-menu.test.cjs` | 37 |
| `scripts/tests/bulk-rename.test.cjs` | 42 |
| `scripts/tests/canvas.test.cjs` | 104 |
| `scripts/tests/cast-player.test.cjs` | 42 |
| `scripts/tests/changelog-fragments.test.cjs` | 83 |
| `scripts/tests/changelog-gate.test.cjs` | 15 |
| `scripts/tests/chat-bookmarks.test.cjs` | 35 |
| `scripts/tests/chat-branch.test.cjs` | 39 |
| `scripts/tests/chat-dal.test.cjs` | 34 |
| `scripts/tests/chat-find.test.cjs` | 55 |
| `scripts/tests/chat-session-search.test.cjs` | 52 |
| `scripts/tests/chat-summary.test.cjs` | 51 |
| `scripts/tests/chat-transfer.test.cjs` | 46 |
| `scripts/tests/chat-usage.test.cjs` | 25 |
| `scripts/tests/check-links.test.cjs` | 100 |
| `scripts/tests/checkpoints-persist.test.cjs` | 40 |
| `scripts/tests/checkpoints.test.cjs` | 62 |
| `scripts/tests/ci-report.test.cjs` | 17 |
| `scripts/tests/ci-timing.test.cjs` | 49 |
| `scripts/tests/ci-trend.test.cjs` | 29 |
| `scripts/tests/cmd-effects.test.cjs` | 49 |
| `scripts/tests/code-ask.test.cjs` | 48 |
| `scripts/tests/code-review.test.cjs` | 69 |
| `scripts/tests/collab-invite.test.cjs` | 65 |
| `scripts/tests/collab-peers.test.cjs` | 65 |
| `scripts/tests/collab-talk.test.cjs` | 85 |
| `scripts/tests/command-file.test.cjs` | 90 |
| `scripts/tests/command-manager.test.cjs` | 108 |
| `scripts/tests/commit-split.test.cjs` | 45 |
| `scripts/tests/commit-type.test.cjs` | 88 |
| `scripts/tests/completion-schedule.test.cjs` | 53 |
| `scripts/tests/completion-shape.test.cjs` | 70 |
| `scripts/tests/composer-picker.test.cjs` | 38 |
| `scripts/tests/confirm-dialog.test.cjs` | 70 |
| `scripts/tests/conflict-ai.test.cjs` | 42 |
| `scripts/tests/connectors.test.cjs` | 90 |
| `scripts/tests/context-mentions.test.cjs` | 67 |
| `scripts/tests/context-meter.test.cjs` | 51 |
| `scripts/tests/context-sets.test.cjs` | 44 |
| `scripts/tests/context-suggest.test.cjs` | 38 |
| `scripts/tests/coverage-gaps.test.cjs` | 44 |
| `scripts/tests/cpu-profile.test.cjs` | 56 |
| `scripts/tests/crash-ask.test.cjs` | 41 |
| `scripts/tests/crashlog.test.cjs` | 69 |
| `scripts/tests/customizations.test.cjs` | 139 |
| `scripts/tests/data-flow-summary.test.cjs` | 26 |
| `scripts/tests/db-history.test.cjs` | 38 |
| `scripts/tests/debug-ai.test.cjs` | 137 |
| `scripts/tests/debug.test.cjs` | 118 |
| `scripts/tests/dep-audit.test.cjs` | 48 |
| `scripts/tests/deps.test.cjs` | 69 |
| `scripts/tests/devcontainer.test.cjs` | 109 |
| `scripts/tests/diagram-export.test.cjs` | 31 |
| `scripts/tests/doc-gen.test.cjs` | 33 |
| `scripts/tests/doc-secrets.test.cjs` | 62 |
| `scripts/tests/docker-deps-sync.test.cjs` | 18 |
| `scripts/tests/docsync.test.cjs` | 112 |
| `scripts/tests/draft-notes.test.cjs` | 86 |
| `scripts/tests/e2e-live.test.cjs` | 28 |
| `scripts/tests/editor-dispose.test.cjs` | 17 |
| `scripts/tests/editor-explorer.test.cjs` | 180 |
| `scripts/tests/editor-menus.test.cjs` | 90 |
| `scripts/tests/editor-nav4.test.cjs` | 235 |
| `scripts/tests/egress.test.cjs` | 45 |
| `scripts/tests/electron-hardening.test.cjs` | 70 |
| `scripts/tests/electron-layout.test.cjs` | 68 |
| `scripts/tests/electron-misc.test.cjs` | 138 |
| `scripts/tests/env-mask.test.cjs` | 47 |
| `scripts/tests/environments.test.cjs` | 102 |
| `scripts/tests/error-loop.test.cjs` | 46 |
| `scripts/tests/evals.test.cjs` | 49 |
| `scripts/tests/explorer-smart.test.cjs` | 103 |
| `scripts/tests/ext-agent-tools.test.cjs` | 112 |
| `scripts/tests/ext-api-tuning.test.cjs` | 342 |
| `scripts/tests/ext-health-summary.test.cjs` | 31 |
| `scripts/tests/ext-sandbox-host.test.cjs` | 278 |
| `scripts/tests/ext-sandbox.test.cjs` | 148 |
| `scripts/tests/ext-search-modes.test.cjs` | 95 |
| `scripts/tests/ext-signature.test.cjs` | 288 |
| `scripts/tests/extensions.test.cjs` | 86 |
| `scripts/tests/external-url.test.cjs` | 15 |
| `scripts/tests/file-ops.test.cjs` | 71 |
| `scripts/tests/file-tree-utils.test.cjs` | 49 |
| `scripts/tests/file-undo.test.cjs` | 52 |
| `scripts/tests/formatter.test.cjs` | 158 |
| `scripts/tests/from-comment.test.cjs` | 29 |
| `scripts/tests/fs-handlers.test.cjs` | 316 |
| `scripts/tests/fuzz-parsers.test.cjs` | 64 |
| `scripts/tests/fuzz-security.test.cjs` | 81 |
| `scripts/tests/git-branchops.test.cjs` | 170 |
| `scripts/tests/git-commitall.test.cjs` | 117 |
| `scripts/tests/git-compare.test.cjs` | 135 |
| `scripts/tests/git-conflicts.test.cjs` | 233 |
| `scripts/tests/git-gutter.test.cjs` | 219 |
| `scripts/tests/git-history-ui.test.cjs` | 113 |
| `scripts/tests/git-history.test.cjs` | 189 |
| `scripts/tests/git-hunks.test.cjs` | 178 |
| `scripts/tests/git-lines.test.cjs` | 159 |
| `scripts/tests/git-local-ui.test.cjs` | 68 |
| `scripts/tests/git-numstat.test.cjs` | 68 |
| `scripts/tests/git-paging.test.cjs` | 118 |
| `scripts/tests/git-primary.test.cjs` | 151 |
| `scripts/tests/git-rebase-ui.test.cjs` | 44 |
| `scripts/tests/git-rebase.test.cjs` | 104 |
| `scripts/tests/git-scope.test.cjs` | 70 |
| `scripts/tests/git-ui-actions.test.cjs` | 77 |
| `scripts/tests/git-whole.test.cjs` | 106 |
| `scripts/tests/git-worktree-ui.test.cjs` | 27 |
| `scripts/tests/git-worktree.test.cjs` | 73 |
| `scripts/tests/git.test.cjs` | 192 |
| `scripts/tests/github-pr.test.cjs` | 33 |
| `scripts/tests/github.test.cjs` | 502 |
| `scripts/tests/habits.test.cjs` | 172 |
| `scripts/tests/help-a11y.test.cjs` | 153 |
| `scripts/tests/history-filter.test.cjs` | 27 |
| `scripts/tests/history-source.test.cjs` | 57 |
| `scripts/tests/history.test.cjs` | 66 |
| `scripts/tests/http-client.test.cjs` | 80 |
| `scripts/tests/i18n-chunks.test.cjs` | 25 |
| `scripts/tests/i18n-split.test.cjs` | 121 |
| `scripts/tests/i18n.test.cjs` | 107 |
| `scripts/tests/injection-scan.test.cjs` | 84 |
| `scripts/tests/inline-edit.test.cjs` | 49 |
| `scripts/tests/ipc-contract.test.cjs` | 114 |
| `scripts/tests/ipc-guard.test.cjs` | 68 |
| `scripts/tests/ipc-input-report.test.cjs` | 39 |
| `scripts/tests/json-index.test.cjs` | 271 |
| `scripts/tests/json-stream-goto.test.cjs` | 28 |
| `scripts/tests/json-stream-search.test.cjs` | 47 |
| `scripts/tests/kasa-bekci.test.cjs` | 78 |
| `scripts/tests/kasa-split.test.cjs` | 18 |
| `scripts/tests/keybinding-presets.test.cjs` | 34 |
| `scripts/tests/keybindings.test.cjs` | 154 |
| `scripts/tests/layout-menu.test.cjs` | 77 |
| `scripts/tests/lessons.test.cjs` | 62 |
| `scripts/tests/library.test.cjs` | 48 |
| `scripts/tests/line-why.test.cjs` | 49 |
| `scripts/tests/location-picker.test.cjs` | 64 |
| `scripts/tests/lsp-rename.test.cjs` | 53 |
| `scripts/tests/lsp.test.cjs` | 104 |
| `scripts/tests/mcp-diagnose.test.cjs` | 179 |
| `scripts/tests/mcp-host.test.cjs` | 177 |
| `scripts/tests/mcp-ide-server.test.cjs` | 106 |
| `scripts/tests/mcp-linked.test.cjs` | 61 |
| `scripts/tests/mcp-market.test.cjs` | 74 |
| `scripts/tests/mcp-mock-server.cjs` | 97 |
| `scripts/tests/mcp-oauth.test.cjs` | 291 |
| `scripts/tests/mcp-session-allow.test.cjs` | 58 |
| `scripts/tests/mcp-sidebar.test.cjs` | 134 |
| `scripts/tests/mcp-template.test.cjs` | 54 |
| `scripts/tests/mcp-tool-policy.test.cjs` | 44 |
| `scripts/tests/mcp-transport.test.cjs` | 166 |
| `scripts/tests/mcp-undo.test.cjs` | 40 |
| `scripts/tests/mcp.test.cjs` | 386 |
| `scripts/tests/md-blocks.test.cjs` | 132 |
| `scripts/tests/md-export.test.cjs` | 32 |
| `scripts/tests/md-outline.test.cjs` | 93 |
| `scripts/tests/memory-soak.test.cjs` | 18 |
| `scripts/tests/merge-weights.test.cjs` | 29 |
| `scripts/tests/model-compare.test.cjs` | 38 |
| `scripts/tests/model-route.test.cjs` | 38 |
| `scripts/tests/named-layouts.test.cjs` | 47 |
| `scripts/tests/netguard.test.cjs` | 91 |
| `scripts/tests/next-edit.test.cjs` | 71 |
| `scripts/tests/not-dogrula.test.cjs` | 50 |
| `scripts/tests/notebook.test.cjs` | 135 |
| `scripts/tests/obsidian.test.cjs` | 94 |
| `scripts/tests/ollama-advice.test.cjs` | 34 |
| `scripts/tests/ollama-manager.test.cjs` | 122 |
| `scripts/tests/open-items.test.cjs` | 87 |
| `scripts/tests/openapi-spec.test.cjs` | 107 |
| `scripts/tests/palettes.test.cjs` | 76 |
| `scripts/tests/panel-layout.test.cjs` | 59 |
| `scripts/tests/panel-sizes.test.cjs` | 23 |
| `scripts/tests/parquet-view.test.cjs` | 43 |
| `scripts/tests/partial-edit.test.cjs` | 150 |
| `scripts/tests/paths.test.cjs` | 88 |
| `scripts/tests/perf.test.cjs` | 93 |
| `scripts/tests/pinned-tabs.test.cjs` | 47 |
| `scripts/tests/plan-board.test.cjs` | 41 |
| `scripts/tests/port-preview.test.cjs` | 36 |
| `scripts/tests/ports.test.cjs` | 101 |
| `scripts/tests/pr-summary.test.cjs` | 35 |
| `scripts/tests/pre-push.test.cjs` | 25 |
| `scripts/tests/preload.test.cjs` | 131 |
| `scripts/tests/press-guard.test.cjs` | 25 |
| `scripts/tests/preview-assets.test.cjs` | 41 |
| `scripts/tests/preview-csp.test.cjs` | 67 |
| `scripts/tests/preview-url.test.cjs` | 32 |
| `scripts/tests/problem-ask.test.cjs` | 37 |
| `scripts/tests/product-support.test.cjs` | 101 |
| `scripts/tests/project-instructions.test.cjs` | 38 |
| `scripts/tests/project-memory.test.cjs` | 47 |
| `scripts/tests/prompt-history.test.cjs` | 40 |
| `scripts/tests/prompt-library.test.cjs` | 106 |
| `scripts/tests/pty-release.test.cjs` | 21 |
| `scripts/tests/pty.test.cjs` | 131 |
| `scripts/tests/py-inspect.test.cjs` | 76 |
| `scripts/tests/quick-open-query.test.cjs` | 51 |
| `scripts/tests/radio-nav.test.cjs` | 57 |
| `scripts/tests/recent-commands.test.cjs` | 31 |
| `scripts/tests/recent-files.test.cjs` | 38 |
| `scripts/tests/recent-forget.test.cjs` | 64 |
| `scripts/tests/recipes.test.cjs` | 62 |
| `scripts/tests/release-beta.test.cjs` | 157 |
| `scripts/tests/release-draft.test.cjs` | 36 |
| `scripts/tests/release-environment.test.cjs` | 14 |
| `scripts/tests/release-notes-tr-en.test.cjs` | 21 |
| `scripts/tests/release-verify.test.cjs` | 22 |
| `scripts/tests/release.test.cjs` | 161 |
| `scripts/tests/render-bench.test.cjs` | 34 |
| `scripts/tests/render-diff.test.cjs` | 14 |
| `scripts/tests/replace.test.cjs` | 71 |
| `scripts/tests/repo-meta.test.cjs` | 56 |
| `scripts/tests/rollback-hint.test.cjs` | 17 |
| `scripts/tests/rollout-yml.test.cjs` | 25 |
| `scripts/tests/run-history.test.cjs` | 79 |
| `scripts/tests/run-tests.test.cjs` | 102 |
| `scripts/tests/run-writer-lock.test.cjs` | 32 |
| `scripts/tests/sbom.test.cjs` | 24 |
| `scripts/tests/scroll-sync.test.cjs` | 70 |
| `scripts/tests/search-panel.test.cjs` | 52 |
| `scripts/tests/search-redos.test.cjs` | 47 |
| `scripts/tests/search-scope.test.cjs` | 80 |
| `scripts/tests/search-smart.test.cjs` | 103 |
| `scripts/tests/secret-mask.test.cjs` | 37 |
| `scripts/tests/secret-scan.test.cjs` | 25 |
| `scripts/tests/secrets.test.cjs` | 146 |
| `scripts/tests/semindex.test.cjs` | 84 |
| `scripts/tests/services.test.cjs` | 140 |
| `scripts/tests/session-restore.test.cjs` | 128 |
| `scripts/tests/settings-diff.test.cjs` | 60 |
| `scripts/tests/settings-migrate.test.cjs` | 80 |
| `scripts/tests/settings-modified.test.cjs` | 41 |
| `scripts/tests/settings-search.test.cjs` | 53 |
| `scripts/tests/settings-selectors.test.cjs` | 173 |
| `scripts/tests/setup-signing.test.cjs` | 16 |
| `scripts/tests/shard-budget.test.cjs` | 24 |
| `scripts/tests/shell-integration.test.cjs` | 163 |
| `scripts/tests/shortcut-handler.test.cjs` | 67 |
| `scripts/tests/sidebar-responsive.test.cjs` | 107 |
| `scripts/tests/size-report.test.cjs` | 20 |
| `scripts/tests/smart-welcome.test.cjs` | 90 |
| `scripts/tests/snippet-from-selection.test.cjs` | 44 |
| `scripts/tests/snippets-io.test.cjs` | 28 |
| `scripts/tests/snippets.test.cjs` | 22 |
| `scripts/tests/source-control.test.cjs` | 44 |
| `scripts/tests/speak.test.cjs` | 43 |
| `scripts/tests/sqlite-viewer.test.cjs` | 122 |
| `scripts/tests/ssh-flow.test.cjs` | 255 |
| `scripts/tests/ssh-reconnect.test.cjs` | 63 |
| `scripts/tests/ssh-search.test.cjs` | 86 |
| `scripts/tests/ssh-sftp.test.cjs` | 358 |
| `scripts/tests/ssh-transfer.test.cjs` | 95 |
| `scripts/tests/ssh-tunnel.test.cjs` | 78 |
| `scripts/tests/ssh-xfer-ui.test.cjs` | 53 |
| `scripts/tests/ssh.test.cjs` | 108 |
| `scripts/tests/stored-number.test.cjs` | 47 |
| `scripts/tests/struct-search.test.cjs` | 75 |
| `scripts/tests/symbol-refs.test.cjs` | 42 |
| `scripts/tests/symbol-search.test.cjs` | 53 |
| `scripts/tests/sync-load.test.cjs` | 13 |
| `scripts/tests/sync-main.test.cjs` | 135 |
| `scripts/tests/sync.test.cjs` | 58 |
| `scripts/tests/syncserver-docsize.test.cjs` | 42 |
| `scripts/tests/syncserver-github.test.cjs` | 165 |
| `scripts/tests/syncserver.test.cjs` | 90 |
| `scripts/tests/task-history.test.cjs` | 50 |
| `scripts/tests/task-templates.test.cjs` | 36 |
| `scripts/tests/tasks.test.cjs` | 50 |
| `scripts/tests/template-fresh.test.cjs` | 27 |
| `scripts/tests/template-pack.test.cjs` | 63 |
| `scripts/tests/templates.test.cjs` | 91 |
| `scripts/tests/term.test.cjs` | 74 |
| `scripts/tests/terminal-blocks.test.cjs` | 289 |
| `scripts/tests/terminal-errors.test.cjs` | 30 |
| `scripts/tests/terminal-layout.test.cjs` | 114 |
| `scripts/tests/terminal-menu.test.cjs` | 211 |
| `scripts/tests/terminal-nl.test.cjs` | 77 |
| `scripts/tests/terminal-osc.test.cjs` | 361 |
| `scripts/tests/terminal-record.test.cjs` | 47 |
| `scripts/tests/terminal-wrap-split.test.cjs` | 61 |
| `scripts/tests/test-announce.test.cjs` | 39 |
| `scripts/tests/test-fix.test.cjs` | 44 |
| `scripts/tests/testparse.test.cjs` | 73 |
| `scripts/tests/testrun.test.cjs` | 132 |
| `scripts/tests/textbuffer.test.cjs` | 154 |
| `scripts/tests/theme-edit.test.cjs` | 49 |
| `scripts/tests/theme-io.test.cjs` | 92 |
| `scripts/tests/theme-slots.test.cjs` | 73 |
| `scripts/tests/think-trace.test.cjs` | 40 |
| `scripts/tests/todo-board.test.cjs` | 32 |
| `scripts/tests/todo-search.test.cjs` | 23 |
| `scripts/tests/token-guides.test.cjs` | 53 |
| `scripts/tests/topdocs.test.cjs` | 157 |
| `scripts/tests/tree-visibility.test.cjs` | 147 |
| `scripts/tests/triage.test.cjs` | 63 |
| `scripts/tests/trust-dialog.test.cjs` | 135 |
| `scripts/tests/trust.test.cjs` | 95 |
| `scripts/tests/try-actions.test.cjs` | 32 |
| `scripts/tests/update-channel.test.cjs` | 36 |
| `scripts/tests/update-helper.test.cjs` | 178 |
| `scripts/tests/update.test.cjs` | 486 |
| `scripts/tests/usage-stats.test.cjs` | 51 |
| `scripts/tests/vault-hook.test.cjs` | 86 |
| `scripts/tests/vault.test.cjs` | 498 |
| `scripts/tests/viewer-tools.test.cjs` | 145 |
| `scripts/tests/viewers-extra.test.cjs` | 232 |
| `scripts/tests/viewers.test.cjs` | 175 |
| `scripts/tests/virtual-tree.test.cjs` | 19 |
| `scripts/tests/watch-coverage.test.cjs` | 30 |
| `scripts/tests/whats-new.test.cjs` | 80 |
| `scripts/tests/wiki.test.cjs` | 65 |
| `scripts/tests/workflow-hygiene.test.cjs` | 53 |
| `scripts/tests/workflow-tools.test.cjs` | 77 |
| `scripts/tests/workspace-roots.test.cjs` | 99 |
| `scripts/tests/workspace-settings.test.cjs` | 122 |
| `scripts/tests/zip.test.cjs` | 81 |

### Sunucu
| Dosya | Satır |
|---|---|
| `server/analytics-server.mjs` | 136 |
| `server/sync-server.mjs` | 451 |

## IPC kanalları
| Grup | Kanallar |
|---|---|
| agent | `agent:always-on-top`, `agent:context`, `agent:github-clone`, `agent:is-open`, `agent:open`, `agent:open-recent`, `agent:pick-folder`, `agent:prewarm`, `agent:to-main` |
| ai | `ai:actionLog`, `ai:appendLesson`, `ai:approve`, `ai:auditRun`, `ai:cancel`, `ai:commandDelete`, `ai:commandList`, `ai:commandWrite`, `ai:commands`, `ai:commitMessage`, `ai:commitMessageCancel`, `ai:complete`, `ai:completeCancel`, `ai:completeWarm`, `ai:cpApply`, `ai:cpList`, `ai:cpPlan`, `ai:ctrStart`, `ai:ctrStatus`, `ai:ctrStop`, `ai:evalCheck`, `ai:evalList`, `ai:explain`, `ai:explainCancel`, `ai:extToolResult`, `ai:extToolsSet`, `ai:history`, `ai:historyClear`, `ai:historyEnable`, `ai:ideMcpSet`, `ai:ideMcpStatus`, `ai:insight`, `ai:libraryChoose`, `ai:libraryClear`, `ai:librarySearch`, `ai:libraryStatus`, `ai:modelContext`, `ai:ollamaDelete`, `ai:ollamaList`, `ai:ollamaModels`, `ai:ollamaPull`, `ai:ollamaPullCancel`, `ai:prDraft`, `ai:prDraftCancel`, `ai:projectInstructions`, `ai:run`, `ai:runs`, `ai:runsClear`, `ai:searchExpand`, `ai:searchExpandCancel`, `ai:semBuild`, `ai:semCancel`, `ai:semClear`, `ai:semSearch`, `ai:semStatus`, `ai:shellSuggest`, `ai:systemMemory`, `ai:transcribe`, `ai:whisperModels`, `ai:wsSettingsRead`, `ai:wsSettingsWrite`, `ai:wtAct`, `ai:wtList`, `ai:wtPreview` |
| analytics | `analytics:mark-asked`, `analytics:payload`, `analytics:set-consent`, `analytics:status` |
| app | `app:openLink`, `app:quit`, `app:reveal` |
| crashlog | `crashlog:clear`, `crashlog:count`, `crashlog:text` |
| dbg | `dbg:evaluate`, `dbg:pause`, `dbg:properties`, `dbg:resume`, `dbg:scopes`, `dbg:setBreakpoints`, `dbg:start`, `dbg:stepInto`, `dbg:stepOut`, `dbg:stepOver`, `dbg:stop` |
| dialog | `dialog:openFiles`, `dialog:openFolder` |
| ext | `ext:checkUpdates`, `ext:details`, `ext:install`, `ext:list`, `ext:search`, `ext:uninstall` |
| extsb | `extsb:approve`, `extsb:canRead`, `extsb:enable`, `extsb:init`, `extsb:load`, `extsb:metrics`, `extsb:revoke`, `extsb:scan`, `extsb:search`, `extsb:setLimits`, `extsb:watch` |
| fs | `fs:copyItem`, `fs:createFile`, `fs:createFolder`, `fs:deleteItem`, `fs:importFiles`, `fs:readChunk`, `fs:readDataUrl`, `fs:readDir`, `fs:readFile`, `fs:renameItem`, `fs:statItem`, `fs:statMany`, `fs:unzip`, `fs:writeFile`, `fs:zipItems` |
| git | `git:amend`, `git:applyHunks`, `git:applyLines`, `git:bisectMark`, `git:bisectReset`, `git:bisectStart`, `git:bisectState`, `git:blameLine`, `git:branches`, `git:checkout`, `git:checkoutRef`, `git:cherryPick`, `git:commit`, `git:commitAll`, `git:commitFiles`, `git:commitTemplate`, `git:compare`, `git:conflictAbort`, `git:conflictContinue`, `git:conflictList`, `git:conflictRead`, `git:conflictResolve`, `git:conflictUndo`, `git:copyHash`, `git:createBranch`, `git:createBranchFrom`, `git:createTag`, `git:deleteBranch`, `git:deleteTag`, `git:diffFile`, `git:diffText`, `git:discard`, `git:fetch`, `git:fileLog`, `git:hunkLines`, `git:hunks`, `git:init`, `git:log`, `git:merge`, `git:mergeAbort`, `git:mergeContinue`, `git:numstat`, `git:publishBranch`, `git:pull`, `git:push`, `git:pushTag`, `git:rebaseList`, `git:rebaseRun`, `git:refs`, `git:resolve`, `git:revert`, `git:stage`, `git:stageAll`, `git:stashApply`, `git:stashDrop`, `git:stashFiles`, `git:stashList`, `git:stashPop`, `git:stashPush`, `git:stashRename`, `git:status`, `git:sync`, `git:undoCommit`, `git:unstage`, `git:worktreeAdd`, `git:worktreeList`, `git:worktreeRemove` |
| github | `github:cancel`, `github:collabProof`, `github:commitAuthor`, `github:copyCode`, `github:createPr`, `github:listRepos`, `github:login`, `github:logout`, `github:openExternal`, `github:prDetail`, `github:prList`, `github:publishRepo`, `github:repoBrowse`, `github:repoCommit`, `github:repoFile`, `github:repoInfo`, `github:status` |
| history | `history:clear`, `history:config`, `history:deleted`, `history:list`, `history:read` |
| http | `http:send` |
| json | `json:children`, `json:open`, `json:value` |
| lsp | `lsp:notify`, `lsp:request`, `lsp:start`, `lsp:status` |
| mcp | `mcp:answer`, `mcp:approve`, `mcp:cancel`, `mcp:cancelDevice`, `mcp:getConfig`, `mcp:getPrompt`, `mcp:list`, `mcp:login`, `mcp:loginDevice`, `mcp:logout`, `mcp:logs`, `mcp:marketList`, `mcp:marketResolve`, `mcp:openTokenPage`, `mcp:readResource`, `mcp:report`, `mcp:restart`, `mcp:saveConfig`, `mcp:setOption`, `mcp:setToolBlocked`, `mcp:start`, `mcp:stop`, `mcp:subscribe`, `mcp:test`, `mcp:trust` |
| mcphost | `mcphost:enable`, `mcphost:rotate`, `mcphost:status`, `mcphost:writes` |
| nb | `nb:exportDoc`, `nb:exportPy`, `nb:restart`, `nb:run`, `nb:status`, `nb:stop` |
| ports | `ports:kill`, `ports:list` |
| preview | `preview:drop`, `preview:put` |
| pty | `pty:available`, `pty:profiles`, `pty:resize`, `pty:saveText`, `pty:start`, `pty:stop`, `pty:write` |
| search | `search:cancel`, `search:files`, `search:recipes`, `search:replace`, `search:smart`, `search:structural`, `search:text` |
| secrets | `secrets:get`, `secrets:has`, `secrets:set` |
| snippets | `snippets:load`, `snippets:read`, `snippets:save` |
| sql | `sql:exportCsv`, `sql:query`, `sql:tables` |
| ssh | `ssh:browse`, `ssh:close`, `ssh:connect`, `ssh:disconnect`, `ssh:forgetHostKey`, `ssh:hostKeyAnswer`, `ssh:hostRemove`, `ssh:hostSave`, `ssh:open`, `ssh:pickKey`, `ssh:status`, `ssh:statusAgent`, `ssh:transferCancel`, `ssh:transferDownload`, `ssh:transferDownloadFolder`, `ssh:transferDrop`, `ssh:transferList`, `ssh:transferResume`, `ssh:transferUpload`, `ssh:transferUploadFolder`, `ssh:tunnelClose`, `ssh:tunnelList`, `ssh:tunnelOpen` |
| term | `term:input`, `term:start`, `term:stop` |
| testrun | `testrun:cancel`, `testrun:start` |
| tpl | `tpl:create`, `tpl:list`, `tpl:packCreate`, `tpl:packPick` |
| trust | `trust:grant`, `trust:list`, `trust:restrict`, `trust:revoke`, `trust:status` |
| ui | `ui:setTheme` |
| update | `update:check`, `update:download`, `update:install`, `update:releases`, `update:runtime-latest`, `update:state`, `update:switch`, `update:versions` |
| viewer | `viewer:copyPath`, `viewer:copyText`, `viewer:exportCsv` |
| win | `win:close`, `win:is-maximized`, `win:minimize`, `win:toggle-maximize` |
| workspace | `workspace:open`, `workspace:pick-wsl`, `workspace:recent`, `workspace:recent-forget`, `workspace:wsl-distros` |
| ws | `ws:rootAdd`, `ws:rootPick`, `ws:rootRemove`, `ws:roots`, `ws:rootsExport`, `ws:rootsImport`, `ws:rootsImportApply` |

**Olaylar (ana süreç → arayüz):** `agent:request`, `agent:state`, `ai:event`, `ai:extToolCall`, `ai:ollamaPull`, `ai:runs`, `analytics:set-lang`, `analytics:track`, `app:close-pending`, `app:close-request`, `app:close-response`, `crashlog:report`, `dbg:event`, `extsb:changed`, `fs:watch-change`, `git:changed`, `github:auth`, `lsp:event`, `mcp:event`, `pty:data`, `pty:exit`, `ssh:event`, `term:cwd`, `term:exit`, `term:output`, `term:ready`, `testrun:event`, `trust:changed`, `update:state`, `win:maximized`

## i18n
- 1985 anahtar; her biri 8 dilde (tr, en, de, ru, ar, es, fr, az) dolu olmalı. Denetim: `npm run brain:check`.

## Ayarlar
158 ayar, 13 kategori. Tek kaynak: `src/services/settingsSchema.json`. Ekleme kuralı: [[settings]].

| Kategori | Kimlik | Ad (tr) | Tür | Varsayılan | Aralık / seçenekler |
|---|---|---|---|---|---|
| Görünüm | `colorTheme` | Renk teması | palette | `"auto"` | auto, midnight, forest, orchid, ember, atlas, ink, paper, mist, mint, rose, custom, custom2, custom3, custom4, custom5 |
| Görünüm | `themeMode` | Tema modu | select | `"dark"` | dark, light, system |
| Görünüm | `accent` | Vurgu rengi | accent | `"indigo"` | indigo, blue, teal, green, orange, pink, violet, cyan, red, amber, lime |
| Görünüm | `uiFont` | Arayüz yazı tipi | select | `"system"` | system, segoe, bahnschrift, calibri, corbel, trebuchet, verdana, tahoma, arial, inter, roboto, ibmplex, georgia, mono |
| Görünüm | `uiZoom` | Arayüz yakınlaştırma | slider | `100` | 80–150 % |
| Görünüm | `sidebarPosition` | Kenar çubuğu konumu | select | `"left"` | left, right |
| Görünüm | `activityBarVisible` | Etkinlik çubuğunu göster | toggle | `true` |  |
| Görünüm | `statusBarVisible` | Durum çubuğunu göster | toggle | `true` |  |
| Görünüm | `aiButtonVisible` | Yapay zekâ düğmesini başlıkta göster | toggle | `true` |  |
| Görünüm | `menuBarVisible` | Menü çubuğunu göster | toggle | `true` |  |
| Görünüm | `centeredLayout` | Ortalanmış düzen (editör) | toggle | `false` |  |
| Görünüm | `quickInputPosition` | Hızlı giriş (komut paleti) konumu | select | `"top"` | top, center |
| Görünüm | `layoutDensity` | Düzen yoğunluğu | select | `"default"` | default, compact |
| Görünüm | `animations` | Animasyonlar | toggle | `true` |  |
| Görünüm | `language` | Dil | select | `"auto"` | auto, tr, en, de, ru, ar, es, fr, az |
| Editör | `editorTheme` | Editör teması | select | `"auto"` | auto, nova-dark, nova-light, vs-dark, vs, hc-black |
| Editör | `extTheme` | Eklenti teması | text | `""` | ≤200 karakter |
| Editör | `fontFamily` | Kod yazı tipi | select | `"cascadia"` | cascadia, fira, jetbrains, sourcecode, ibmplex, hack, iosevka, dejavu, consolas, lucida, courier, monospace, custom |
| Editör | `fontFamilyCustom` | Özel yazı tipi | text | `""` | ≤120 karakter |
| Editör | `fontSize` | Yazı boyutu | slider | `14` | 10–32 px |
| Editör | `lineHeight` | Satır yüksekliği | slider | `0` | 0–2.4 |
| Editör | `fontWeight` | Yazı kalınlığı | select | `"normal"` | normal, 300, 400, 500, 600, bold |
| Editör | `letterSpacing` | Harf aralığı | slider | `0` | -1–4 px |
| Editör | `fontLigatures` | Yazı tipi ligatürleri | toggle | `true` |  |
| Editör | `tabSize` | Sekme boşluğu | select | `2` | 2, 3, 4, 8 |
| Editör | `insertSpaces` | Sekme yerine boşluk kullan | toggle | `true` |  |
| Editör | `wordWrap` | Satır kaydırma | select | `"off"` | off, on, bounded |
| Editör | `rulers` | Cetvel sütunları | text | `""` | ≤40 karakter |
| Editör | `lineNumbers` | Satır numaraları | select | `"on"` | on, off, relative |
| Editör | `minimap` | Mini harita | toggle | `true` |  |
| Editör | `renderWhitespace` | Boşlukları göster | select | `"selection"` | none, boundary, selection, trailing, all |
| Editör | `bracketColorization` | Parantez çiftlerini renklendir | toggle | `true` |  |
| Editör | `indentGuides` | Girinti kılavuzları | toggle | `true` |  |
| Editör | `renderLineHighlight` | Etkin satırı vurgula | select | `"all"` | none, gutter, line, all |
| Editör | `folding` | Kod katlama | toggle | `true` |  |
| Editör | `stickyScroll` | Yapışkan kaydırma (üstte bağlam) | toggle | `false` |  |
| Editör | `scrollBeyondLastLine` | Son satırın ötesine kaydır | toggle | `false` |  |
| Editör | `showBreadcrumbs` | Dosya yolu göstergesi (breadcrumb) | toggle | `true` |  |
| Editör | `cursorStyle` | İmleç stili | select | `"line"` | line, block, underline, line-thin, block-outline, underline-thin |
| Editör | `cursorBlinking` | İmleç yanıp sönmesi | select | `"smooth"` | blink, smooth, phase, expand, solid |
| Editör | `smoothCaret` | Yumuşak imleç animasyonu | toggle | `true` |  |
| Editör | `multiCursorModifier` | Çoklu imleç için tuş | select | `"alt"` | alt, ctrlCmd |
| Editör | `linkedEditing` | Bağlı düzenleme (eşleşen etiketi birlikte yeniden adlandır) | toggle | `false` |  |
| Editör | `smoothScrolling` | Yumuşak kaydırma | toggle | `true` |  |
| Editör | `autoClosingBrackets` | Parantezleri otomatik kapat | select | `"languageDefined"` | languageDefined, always, beforeWhitespace, never |
| Editör | `quickSuggestions` | Yazarken öneri göster | toggle | `true` |  |
| Editör | `suggestOnTriggerCharacters` | Tetikleyici karakterlerde öner | toggle | `true` |  |
| Editör | `parameterHints` | Parametre ipuçları | toggle | `true` |  |
| Editör | `hover` | Üzerine gelince bilgi | toggle | `true` |  |
| Editör | `lspEnabled` | Dil sunucuları (LSP) | toggle | `true` |  |
| Editör | `formatOnPaste` | Yapıştırırken biçimlendir | toggle | `true` |  |
| Editör | `formatOnType` | Yazarken biçimlendir | toggle | `false` |  |
| Dosyalar ve kayıt | `autoSave` | Otomatik kaydet | select | `"off"` | off, afterDelay, onFocusChange |
| Dosyalar ve kayıt | `autoSaveDelay` | Otomatik kayıt gecikmesi | slider | `1000` | 500–5000 ms |
| Dosyalar ve kayıt | `trimTrailingWhitespace` | Kayıtta satır sonu boşluklarını sil | toggle | `false` |  |
| Dosyalar ve kayıt | `insertFinalNewline` | Kayıtta sona boş satır ekle | toggle | `false` |  |
| Dosyalar ve kayıt | `formatOnSave` | Kayıtta kodu biçimlendir | toggle | `true` |  |
| Dosyalar ve kayıt | `formatProjectConfig` | Proje Prettier ayarını kullan | toggle | `true` |  |
| Dosyalar ve kayıt | `formatPrintWidth` | Biçimlendirme satır genişliği | slider | `100` | 60–140 |
| Dosyalar ve kayıt | `formatSemi` | Biçimlendirmede noktalı virgül | toggle | `true` |  |
| Dosyalar ve kayıt | `formatSingleQuote` | Biçimlendirmede tek tırnak | toggle | `false` |  |
| Dosyalar ve kayıt | `formatTrailingComma` | Biçimlendirmede sondaki virgül | select | `"all"` | all, es5, none |
| Dosyalar ve kayıt | `localHistory` | Yerel geçmiş | toggle | `true` |  |
| Dosyalar ve kayıt | `localHistoryMax` | Dosya başına sürüm sayısı | slider | `30` | 5–30 |
| Dosyalar ve kayıt | `welcomeOnStartup` | Açılışta karşılama sayfasını göster | toggle | `true` |  |
| Dosyalar ve kayıt | `showOpenEditors` | Gezginde "Açık düzenleyiciler" | toggle | `true` |  |
| Dosyalar ve kayıt | `showGitDecorations` | Dosya ağacında Git durumunu göster | toggle | `true` |  |
| Dosyalar ve kayıt | `treeDensity` | Ağaç satır yüksekliği | select | `"compact"` | compact, comfortable, spacious |
| Dosyalar ve kayıt | `treeIndentGuides` | Girinti kılavuz çizgileri (ağaç) | toggle | `true` |  |
| Dosyalar ve kayıt | `treeSort` | Gezgin sıralaması | select | `"foldersFirst"` | foldersFirst, filesFirst, mixed, type, modified, size |
| Dosyalar ve kayıt | `treeShowHidden` | Gizli dosyaları göster | toggle | `true` |  |
| Dosyalar ve kayıt | `treeCompactFolders` | Klasörleri sıkıştır | toggle | `false` |  |
| Dosyalar ve kayıt | `treeIconStyle` | Dosya simgesi stili | select | `"color"` | color, minimal |
| Dosyalar ve kayıt | `treeAutoReveal` | Etkin dosyayı Gezgin'de göster | toggle | `true` |  |
| Dosyalar ve kayıt | `treeChangedOnly` | Gezginde yalnız değişen dosyalar | toggle | `false` |  |
| Çalıştır ve önizleme | `previewAutoOpen` | HTML açılınca önizlemeyi otomatik aç | toggle | `true` |  |
| Çalıştır ve önizleme | `runSaveBefore` | Çalıştırmadan önce kaydet | toggle | `true` |  |
| Çalıştır ve önizleme | `runClearTerminal` | Çalıştırmadan önce terminali temizle | toggle | `false` |  |
| Çalıştır ve önizleme | `runCommandNode` | JavaScript çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandTs` | TypeScript çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandPython` | Python çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandGo` | Go çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandPhp` | PHP çalıştırma komutu | text | `""` | ≤200 karakter |
| Terminal | `terminalFontSize` | Terminal yazı boyutu | slider | `12` | 10–20 px |
| Terminal | `terminalLineHeight` | Terminal satır yüksekliği | slider | `1.4` | 1–2 |
| Terminal | `terminalCursor` | Terminal imleç şekli | select | `"block"` | block, bar, underline |
| Terminal | `terminalColorInput` | Komutları renklendir | toggle | `true` |  |
| Terminal | `terminalShowBranch` | İstemde Git dalını göster | toggle | `true` |  |
| Terminal | `terminalMode` | Terminal türü | select | `"pty"` | pty, classic |
| Terminal | `defaultShell` | Varsayılan kabuk | select | `"powershell"` | powershell, cmd, gitbash |
| Terminal | `termNlCommand` | Terminalde '# istek' ile komut öner | toggle | `false` |  |
| Terminal | `terminalScrollback` | Terminal geçmiş sınırı (karakter) | select | `200000` | 50000, 100000, 200000, 500000 |
| Terminal | `terminalShellIntegration` | Kabuk entegrasyonu (komut blokları) | toggle | `false` |  |
| Git ve GitHub | `gitAutoFetch` | Uzak değişiklikleri otomatik getir (fetch) | toggle | `true` |  |
| Git ve GitHub | `gitFetchInterval` | Otomatik fetch aralığı | select | `60` | 30, 60, 120, 300 |
| Git ve GitHub | `gitStatusInterval` | Git durumu yenileme aralığı | select | `8` | 5, 8, 15, 30, 60 |
| Git ve GitHub | `gitIgnoreFormatOnly` | Yalnız biçim farkını değişiklik sayma | toggle | `true` |  |
| Eklentiler | `extAutoUpdate` | Eklentileri otomatik güncelle | toggle | `true` |  |
| Eklentiler | `extSandbox` | Yerel eklentileri çalıştır (deneysel) | toggle | `false` |  |
| Eklentiler | `extMemWarnMb` | Eklenti bellek uyarı eşiği | slider | `256` | 128–512 MB |
| Eklentiler | `extMemKillMb` | Eklenti bellek sonlandırma eşiği | slider | `768` | 384–1536 MB |
| Eklentiler | `extSlowIgnore` | “Yavaş” uyarısı kapatılan eklentiler | text | `""` | ≤900 karakter |
| Yapay Zekâ | `aiCompletion` | AI kod tamamlama (hayalet metin) | toggle | `true` |  |
| Yapay Zekâ | `aiCompletionTrigger` | Öneri tetikleme | select | `"auto"` | auto, manual |
| Yapay Zekâ | `aiCompletionEffort` | Düşünme seviyesi / çaba | select | `"fast"` | instant, fast, balanced, deep |
| Yapay Zekâ | `aiCompletionModel` | Tamamlama modeli | text | `"qwen2.5-coder:0.5b"` | ≤60 karakter |
| Yapay Zekâ | `aiExplainModel` | Açıklama ve özet modeli | text | `""` | ≤60 karakter |
| Yapay Zekâ | `aiCompletionLength` | Öneri biçimi | select | `"block"` | line, block, long |
| Yapay Zekâ | `aiCompletionDelay` | Tamamlama süresi | slider | `100` | 0–3000 ms |
| Yapay Zekâ | `aiCompletionCooldown` | Tamamlama soğuma süresi (ms) | slider | `100` | 0–5000 |
| Yapay Zekâ | `aiCompletionMaxTokens` | Öneri uzunluğu üst sınırı (token) | slider | `32` | 16–256 |
| Yapay Zekâ | `aiCompletionPrefix` | İmleçten önceki bağlam (karakter) | slider | `2000` | 500–12000 |
| Yapay Zekâ | `aiCompletionSuffix` | İmleçten sonraki bağlam (karakter) | slider | `600` | 0–4000 |
| Yapay Zekâ | `aiCompletionTemperature` | Yaratıcılık (sıcaklık) | slider | `0.05` | 0–1 |
| Yapay Zekâ | `aiCompletionCount` | Alternatif öneri sayısı | slider | `1` | 1–3 |
| Yapay Zekâ | `aiCompletionToolbar` | Öneri araç çubuğunu göster | toggle | `true` |  |
| Yapay Zekâ | `aiAskModel` | Sohbet modeli (panelden seçilir) | text | `"qwen2.5-coder:7b"` | ≤60 karakter |
| Yapay Zekâ | `aiAgentModel` | Ajan modeli (panelden seçilir) | text | `"qwen2.5-coder:7b"` | ≤60 karakter |
| Yapay Zekâ | `aiDictationModel` | Dikte modeli (panelden seçilir) | text | `"ggml-small.bin"` | ≤60 karakter |
| Yapay Zekâ | `aiDefaultMode` | Varsayılan mod | select | `"ask"` | ask, agent |
| Yapay Zekâ | `aiPersonaStyle` | Yanıt tarzı | select | `"balanced"` | concise, balanced, detailed |
| Yapay Zekâ | `aiPersonaTone` | Ton | select | `"friendly"` | friendly, neutral, formal |
| Yapay Zekâ | `aiPersonaLevel` | Deneyim seviyen | select | `"intermediate"` | beginner, intermediate, expert |
| Yapay Zekâ | `aiPersonaProfile` | Hakkında / tercihlerin | text | `""` | ≤300 karakter |
| Yapay Zekâ | `aiPersonaLangNotes` | Dile özel notlar | text | `""` | ≤600 karakter |
| Yapay Zekâ | `aiSmartInsight` | Akıllı başlık ve devam önerileri | toggle | `true` |  |
| Yapay Zekâ | `aiContextPreview` | Gönderilecek bağlamı göster | toggle | `true` |  |
| Yapay Zekâ | `aiAskThinking` | Sohbet: düşünme seviyesi | select | `"balanced"` | fast, balanced, deep |
| Yapay Zekâ | `aiCtxBudget` | Uzun sohbeti otomatik kısalt (bağlam bütçesi) | select | `0` | 0, 4096, 8192, 16384, 32768 |
| Yapay Zekâ | `aiCtxSummary` | Atılan eski iletileri özetle (yerel model) | toggle | `false` |  |
| Yapay Zekâ | `aiMaxTokens` | En çok yanıt uzunluğu (token) | slider | `4096` | 1024–16000 |
| Yapay Zekâ | `aiIncludeContext` | Açık dosyayı bağlam olarak gönder | toggle | `true` |  |
| Yapay Zekâ | `aiAskInstructions` | Sohbet: özel yönerge | text | `""` | ≤600 karakter |
| Yapay Zekâ | `aiAgentThinking` | Ajan: düşünme seviyesi | select | `"deep"` | fast, balanced, deep |
| Yapay Zekâ | `aiAgentMaxTokens` | Ajan: en çok yanıt uzunluğu (token) | slider | `8192` | 1024–16000 |
| Yapay Zekâ | `aiAgentIncludeContext` | Ajan: açık dosyayı bağlam olarak gönder | toggle | `true` |  |
| Yapay Zekâ | `aiAgentMaxSteps` | Ajan: en çok adım | slider | `20` | 6–40 |
| Yapay Zekâ | `aiAgentAutonomy` | Ajan: otonomi | select | `"ask"` | ask, edits, auto |
| Yapay Zekâ | `aiAllowCommands` | Ajan komut çalıştırabilsin | toggle | `true` |  |
| Yapay Zekâ | `aiAgentProfile` | Ajan kısıtlama profili | select | `"full"` | full, readonly, folder, tests |
| Yapay Zekâ | `aiAgentProfileDir` | Profil klasörü (klasör profili için) | text | `""` | ≤200 karakter |
| Yapay Zekâ | `aiAgentMaxRepeat` | Aynı hata tekrar sınırı | slider | `3` | 2–6 |
| Yapay Zekâ | `aiAgentStepMode` | Tek adım kipi | toggle | `false` |  |
| Yapay Zekâ | `aiAgentVerify` | Bitirmeden önce otomatik doğrula | toggle | `false` |  |
| Yapay Zekâ | `aiAgentInstructions` | Ajan: özel yönerge | text | `""` | ≤600 karakter |
| Yapay Zekâ | `aiDictationLang` | Dikte dili | select | `"ui"` | ui, auto |
| Yapay Zekâ | `aiDictationAutoSend` | Dikteden sonra otomatik gönder | toggle | `false` |  |
| Yapay Zekâ | `agentWinPrewarm` | Ajan Penceresi'ni arka planda hazır tut | toggle | `true` |  |
| Yapay Zekâ | `agentWinAlwaysOnTop` | Ajan Penceresi her zaman üstte | toggle | `false` |  |
| Yapay Zekâ | `agentWinButton` | Ajan Penceresi düğmesini başlıkta göster | toggle | `true` |  |
| Ortak düzenleme | `collabEnabled` | Ortak düzenlemeyi aç | toggle | `false` |  |
| Ortak düzenleme | `collabShowName` | Adımı ortak düzenlemede göster | toggle | `true` |  |
| Ortak düzenleme | `collabUrl` | Sunucu adresi | text | `""` | ≤200 karakter |
| Hakkında ve yedek | `updateAutoCheck` | Açılışta güncellemeleri denetle | toggle | `true` |  |
| Hakkında ve yedek | `updateChannel` | Güncelleme kanalı | select | `"stable"` | stable, beta |
| Hakkında ve yedek | `updateAutoDownload` | Güncellemeyi otomatik indir | toggle | `true` |  |
| Hakkında ve yedek | `whatsNewOnUpdate` | Güncellemeden sonra yenilikleri göster | toggle | `true` |  |
| Hakkında ve yedek | `analyticsEnabled` | Anonim kullanım istatistiklerini paylaş | toggle | `false` |  |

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
| Ad | Yol | Amaç |
|---|---|---|
| [[AGENT]] | `AGENT.md` | AGENT.md — NovaCode Studio ajan sözleşmesi |
| [[CHANGELOG]] | `CHANGELOG.md` | Changelog |
| [[CLAUDE]] | `CLAUDE.md` | NovaCode Studio |
| [[CONTRIBUTING]] | `CONTRIBUTING.md` | Katkı rehberi / Contributing |
| [[agent-board]] | `docs/brain/actions/agent-board.md` | Çoklu ajan panosu: eşzamanlı ajan çalıştırmalarının durumu ve dosya çakışması uyarısı |
| [[brain/actions/ai-assistant|ai-assistant]] | `docs/brain/actions/ai-assistant.md` | Yapay zekâ asistanı: çoklu sağlayıcı, Ask/Agent modları, araçlar, oturumlar, görsel girdi, sesli dikte, özel komutlar |
| [[analytics]] | `docs/brain/actions/analytics.md` | Anonim, rızaya bağlı kullanım sayacı: ne sayılır, ne gönderilir, nerede toplanır, KVKK ve geri alma |
| [[brain/actions/audit|audit]] | `docs/brain/actions/audit.md` | Sürekli denetim: güvenlik açıkları, performans kayıpları, hatalar, arayüz ve özellik eksikleri |
| [[autopilot]] | `docs/brain/actions/autopilot.md` | Sprint, proje ve kalite otomasyonu: zamanlanmış tarama, issue açma ve kapatma, proje durumu, sprint devri, mekanik düzeltme PR'ı; hepsi CI ile birlikte izlenir |
| [[brain-maintenance]] | `docs/brain/actions/brain-maintenance.md` | Proje beynini (docs/brain) güncel ve tutarlı tutmak |
| [[ci-cd]] | `docs/brain/actions/ci-cd.md` | GitHub Actions, audit, bundle bütçesi ve yayın hattı (sıradaki işler: details/ci-cd-yol-haritasi) |
| [[collab-invite]] | `docs/brain/actions/collab-invite.md` | Ortak çalışma daveti: oda kimliği + sunucu adresi tek satırda paylaşılır, belirteç davete girmez |
| [[data-viewers]] | `docs/brain/actions/data-viewers.md` | CSV/TSV ızgara, JSON ağaç ve görsel görüntüleyici (salt okunur); metin dosyasında araç çubuğundan geçiş, ikili görselde doğrudan açılış |
| [[debugging]] | `docs/brain/actions/debugging.md` | Hata ayıklayıcı (Node/JavaScript): kesme noktası, adım adım, değişkenler, çağrı yığını |
| [[devcontainer]] | `docs/brain/actions/devcontainer.md` | Dev Container desteği: yapılandırma üretme ve terminali güvenli kapsayıcıda açma (Docker) |
| [[doc-sync]] | `docs/brain/actions/doc-sync.md` | Her istem ve değişiklikte proje beyninin otomatik güncel tutulması (hatırlatma, denetim, değişiklik günlüğü) |
| [[editor-tools]] | `docs/brain/actions/editor-tools.md` | Editör yardımcıları: yer imleri (Ctrl+Alt+K/L/J), satır sonu (LF/CRLF), sekme bağlam menüsü, girinti menüsü, satır/metin dönüştürme komutları |
| [[explorer]] | `docs/brain/actions/explorer.md` | Gezgin (dosya ağacı): görünüm seçenekleri, filtre, sürükle-bırak taşıma, bağlam menüsü, simge stilleri, güvenlik kuralları |
| [[extensions]] | `docs/brain/actions/extensions.md` | Eklenti mağazası (Open VSX): arama, yükleme, güncelleme, kaldırma; tema katkısı |
| [[git-github]] | `docs/brain/actions/git-github.md` | Git paneli, GitHub hesabı bağlama, PR, eşzamanlama ve canlı takip |
| [[http-client]] | `docs/brain/actions/http-client.md` | .http / .rest istemcisi (editörde "İsteği gönder"), Markdown içinde Mermaid diyagramı |
| [[i18n]] | `docs/brain/actions/i18n.md` | Arayüze metin eklemek (8 dil zorunlu) |
| [[lsp]] | `docs/brain/actions/lsp.md` | Dil sunucuları (LSP): Monaco'nun yerleşik desteği olmayan diller için tamamlama, üzerine gelme, tanıma git, tanılama |
| [[mcp]] | `docs/brain/actions/mcp.md` | MCP (Model Context Protocol) istemcisi: yerel/uzak sunuculara bağlanır, araçları AI ajanına verir |
| [[merge-conflicts]] | `docs/brain/actions/merge-conflicts.md` | Dal ile main birleşirken sık çıkan çakışmaları dosya başına bilinen kurala göre otomatik çözmek (npm run sync:main) |
| [[monitoring]] | `docs/brain/actions/monitoring.md` | Sürekli sağlık, güvenlik ve performans izleme: açık, eğilim ve servis sağlığı otomatik ölçülür, loglanır, tek issue ile bildirilir |
| [[motion]] | `docs/brain/actions/motion.md` | Geçiş, animasyon, hover, after ve gecikme efektleri; tek hareket dili |
| [[notebook]] | `docs/brain/actions/notebook.md` | Jupyter defteri (.ipynb) görünümü ve Jupyter gerektirmeyen yerel Python çekirdeği |
| [[obsidian]] | `docs/brain/actions/obsidian.md` | Projeyi Obsidian kasası olarak açmak: kurulum adımları, hazır ayarlar, bağlantı kuralları, denetim ve güvenlik sınırları |
| [[performance]] | `docs/brain/actions/performance.md` | Performans ölçümü ve sertleştirme: açılış/kapanış süresi, dosya işleme bütçesi, IPC gönderen koruması, Electron fuses, ek zaafiyet taraması |
| [[preview]] | `docs/brain/actions/preview.md` | HTML/SVG/Markdown önizleme, yerel sunucu önizleme, Çalıştır (F5) ve çalıştırma ayarları |
| [[qa-agile]] | `docs/brain/actions/qa-agile.md` | QA ve çevik süreç: iş akışı, Hazır/Bitti tanımları, test seviyeleri, sprint takvimi, GitHub Project ve etiketler |
| [[qa-automation]] | `docs/brain/actions/qa-automation.md` | Otomatik arayüz/çökme kalite sistemi: duman testi ve dil/boyut matrisi (smoke:ui/matrix), yerel çökme günlüğü, bulgu önceliklendirme skoru (triage), günlük QA kapısı ve sınırlar |
| [[release]] | `docs/brain/actions/release.md` | Değişiklikleri commitle, sürümü belirle, push et, CI'yı izle |
| [[remote-ssh]] | `docs/brain/actions/remote-ssh.md` | Uzak çalışma alanı (VS Code Remote-SSH benzeri): SSH ile sunucuya bağlan, uzak klasörü Gezgin'de aç/düzenle/kaydet (SFTP), uzak terminal |
| [[search-palette]] | `docs/brain/actions/search-palette.md` | Komut paleti (Ctrl+P / >), proje araması, satıra git |
| [[security-kvkk]] | `docs/brain/actions/security-kvkk.md` | IPC, dosya sistemi, token ve kişisel veriye dokunan her değişikliğin güvenlik ve KVKK kapısı |
| [[settings]] | `docs/brain/actions/settings.md` | Ayarlar sistemi: yeni ayar eklemek, tema/yazı tipi/editör davranışları, kalıcılık ve gizli değerler |
| [[brain/actions/shortcuts|shortcuts]] | `docs/brain/actions/shortcuts.md` | Klavye kısayolları hızlı başvurusu (Ctrl+F1), "Başlarken" listesi, ekran okuyucu duyuruları ve yüksek kontrast |
| [[smart-welcome]] | `docs/brain/actions/smart-welcome.md` | Karşılama sayfasında cihaz içi alışkanlık modeline dayalı öneri ve bilgi kartları (frecency, Markov, gün saati); KVKK uyumlu, kapatılabilir |
| [[source-control]] | `docs/brain/actions/source-control.md` | Kaynak denetimi: fark sekmesi, dal/etiket seçici, birleştirme, stash, geçmiş; Sorunlar (hata/uyarı) sayacı ve renkleri |
| [[sqlite-viewer]] | `docs/brain/actions/sqlite-viewer.md` | SQLite dosyası görüntüleyici (.db/.sqlite/.sqlite3/.db3): tablolar ve salt okunur sorgu |
| [[sync-deploy]] | `docs/brain/actions/sync-deploy.md` | Senkron sunucusunu (Yjs) TLS/wss ile kendi sunucuna kurma paketi: Docker + Caddy, alan adsız sslip.io, token, sağlık izleme |
| [[templates]] | `docs/brain/actions/templates.md` | Başlangıç şablonları: seçilen üst klasörün altında yeni proje klasörü oluşturup açar |
| [[terminal]] | `docs/brain/actions/terminal.md` | Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı |
| [[testing]] | `docs/brain/actions/testing.md` | Değişikliği doğrulamak: tip, derleme, birim ve entegrasyon testleri, uygulamayı çalıştırma |
| [[text-buffer]] | `docs/brain/actions/text-buffer.md` | Özel metin tamponu (piece table) ve ajanın edit_lines aracı |
| [[ui-design]] | `docs/brain/actions/ui-design.md` | Arayüz, tema, logo ve animasyon değişiklikleri |
| [[updates]] | `docs/brain/actions/updates.md` | Uygulama güncelleme sistemi: denetle, indir (yüzde), yeniden başlat ve kur; sürüm notları; yayın hattı |
| [[versioning]] | `docs/brain/actions/versioning.md` | SemVer sürümleme otomasyonu: patch/minor/major kararı, sürüm notları, sürüm geçmişi, etiket ve GitHub Release |
| [[wiki]] | `docs/brain/actions/wiki.md` | GitHub Wiki içeriği: kaynak docs/wiki/ klasöründe (TR + EN), wiki deposuna yayınlama ve güncel tutma |
| [[brain/AUDIT|AUDIT]] | `docs/brain/AUDIT.md` | Denetim raporu (otomatik) |
| [[BACKLOG]] | `docs/brain/BACKLOG.md` | Denetim yapılacaklar listesi (doğrulanmış bulgular) |
| [[BRAIN]] | `docs/brain/BRAIN.md` | NovaCode Studio — Proje Beyni |
| [[DECISIONS]] | `docs/brain/DECISIONS.md` | Karar günlüğü |
| [[karar-2026-11]] | `docs/brain/decisions/karar-2026-11.md` | Karar arşivi: Kasım 2026 |
| [[karar-2026-12]] | `docs/brain/decisions/karar-2026-12.md` | Karar arşivi: Aralık 2026 |
| [[ai-agent-modu]] | `docs/brain/details/ai-agent-modu.md` | Ajan modu: klasör kilidi, otonomi, derleme döngüsü ayrıntıları |
| [[ai-agent-ozellestirme]] | `docs/brain/details/ai-agent-ozellestirme.md` | Özelleştirmeler penceresi, konum sekmesi, ortam menüsü ve sadeleştirme ayrıntıları |
| [[ai-agent-window]] | `docs/brain/details/ai-agent-window.md` | Ayrı Ajanlar penceresi (Agent Window): düzen, sağ panel sekmeleri, konum, ortam menüsü, özelleştirmeler ve canlı eklenti bağlantıları |
| [[ai-ajan-akis]] | `docs/brain/details/ai-ajan-akis.md` | Ajan akışı (7. iş yükü, 2. dilim): araç sonucu önbelleği, tek adım kipi, doğrulama kapısı, oturum izinleri |
| [[ai-ajan-guvenligi]] | `docs/brain/details/ai-ajan-guvenligi.md` | Ajan güvenlik katmanı (7. iş yükü, 1. dilim): komut risk etiketi, kısıtlama profilleri / danış kipi, gizli bilgi bekçisi, tekrar eden hata sınırı, eylem günlüğü |
| [[ai-assistant-mimari]] | `docs/brain/details/ai-assistant-mimari.md` | Mimari (ana nottan taşındı, 30.12.2026) |
| [[ai-ayar-onizleme-uc]] | `docs/brain/details/ai-ayar-onizleme-uc.md` | AI/ayar/önizleme üçüncü tur: oturumlar arası arama, komut yöneticisi, çalışma alanı ayarı, Ollama yöneticisi, satır satır kabul, tema yuvaları, onay penceresi, dipnot ve tablo sıralama |
| [[ai-bagimlilik-taramasi]] | `docs/brain/details/ai-bagimlilik-taramasi.md` | Bağımlılık güvenlik taraması yorumu (G52): onaylı npm audit, yerel model planı, ajana tıklayınca devir, KVKK etkisi |
| [[ai-baglam-anmalari]] | `docs/brain/details/ai-baglam-anmalari.md` | Sohbette @ ile bağlam anmaları (7. iş yükü G20): @diff, @errors, @selection, @klasör/ |
| [[ai-baglam-kisaltma]] | `docs/brain/details/ai-baglam-kisaltma.md` | İsteğe bağlı otomatik bağlam kısaltma (aiCtxBudget) ayrıntıları |
| [[ai-chat]] | `docs/brain/details/ai-chat.md` | Sohbet listesi, adlandırma, kategoriler, kişiselleştirme, akıllı başlık, geçmiş, takılma bekçisi ve AI arama ayrıntıları |
| [[ai-completion]] | `docs/brain/details/ai-completion.md` | AI satır içi kod tamamlamanın (hayalet metin) davranışı, ayarları ve ayrıntıları |
| [[ai-dikte-komutlar-baglam]] | `docs/brain/details/ai-dikte-komutlar-baglam.md` | Yapay zekâ yan özellikleri: dikte, özel komutlar, sohbet bağlamı şeffaflığı ve gizli dosya koruması |
| [[ai-karar-tek-saglayici]] | `docs/brain/details/ai-karar-tek-saglayici.md` | AI asistanı: tek sağlayıcı, tek model kararının gerekçesi ve sonuçları |
| [[ai-kontrol-noktalari]] | `docs/brain/details/ai-kontrol-noktalari.md` | Ajan kontrol noktaları (G2): yazmadan önce eski içerik, "bu adımdan öncesine dön", kullanıcı değişikliği koruması, sınırlar |
| [[ai-panel-duzeni-edit-lines]] | `docs/brain/details/ai-panel-duzeni-edit-lines.md` | edit_lines aracı ve yapay zekâ paneli düzeni ayrıntıları (ai-assistant notundan taşındı) |
| [[ai-sablonlar-ve-plan]] | `docs/brain/details/ai-sablonlar-ve-plan.md` | Şablonlar, sohbette arama, komut yöneticisi, proje hafızası ve plan onayı ayrıntıları (ai-assistant'tan taşındı) |
| [[ai-saglayici-ve-secici]] | `docs/brain/details/ai-saglayici-ve-secici.md` | AI sağlayıcıları ve modeller, Ollama kurulumu, / ve @ seçici, commit mesajı üretimi ve denetim düzeltmeleri ayrıntıları |
| [[ai-satir-ici-duzenleme]] | `docs/brain/details/ai-satir-ici-duzenleme.md` | Editörde seçili kodu doğal dille değiştirme, fark önizleme, kabul/ret (7. iş yükü G31) |
| [[ai-sohbet-arama-sablon]] | `docs/brain/details/ai-sohbet-arama-sablon.md` | Sohbette arama (Ctrl+F), parametreli şablon, iletiden şablon ve şablonu .nova/commands'a yazma ayrıntıları |
| [[ai-sohbet-ozellikleri]] | `docs/brain/details/ai-sohbet-ozellikleri.md` | Sohbet özellikleri ayrıntıları: dışa/içe aktarma, düşünme izi, sesli okuma, yer imleri, dallar, özet, bağlam seçici, proje hafızası (ai-ajan-akis notundan taşındı) |
| [[ajan-eval-kosucusu]] | `docs/brain/details/ajan-eval-kosucusu.md` | Ajan değerlendirme (eval) koşucusu: .nova/evals tanımları, doğrulama kontrolleri, güvenlik sınırları (G76) |
| [[anlamsal-kod-dizini]] | `docs/brain/details/anlamsal-kod-dizini.md` | Yerel anlamsal kod dizini (G18): Ollama gömme, .nova-cache, @code anması, artımlı güncelleme, KVKK ve sınırlar |
| [[arama-tarifleri]] | `docs/brain/details/arama-tarifleri.md` | Toplu yeniden düzenleme tarifleri (G35): .nova/recipes, yerleşik tarifler, arama paneli önizleme akışı, ajana devir, güvenlik |
| [[ci-cd-gecmis]] | `docs/brain/details/ci-cd-gecmis.md` | CI/CD aksiyonunun tarihli geçmişi: denetim düzeltmeleri, PR #66 incelemesi, masaüstü derleme güvenilirliği |
| [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] | `docs/brain/details/ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a.md` | Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-kurucu-adimlari]] | `docs/brain/details/ci-cd-kurucu-adimlari.md` | CI/CD yol haritasında yalnız kurucunun hesabıyla yapılabilen işler: tam adımlar, neden, etkisi (30.12.2026) |
| [[ci-cd-otonom-akis-ozeti-25-11-2026]] | `docs/brain/details/ci-cd-otonom-akis-ozeti-25-11-2026.md` | Otonom akış özeti (25.11.2026) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] | `docs/brain/details/ci-cd-pr-ozeti-16-12-2026-anahtarsiz.md` | PR özeti (16.12.2026, anahtarsız) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-yol-haritasi-kayit]] | `docs/brain/details/ci-cd-yol-haritasi-kayit.md` | CI/CD yol haritası madde madde ilerleme kaydı (29-30.12.2026): ne yapıldı, ölçüm, gerekçe |
| [[ci-cd-yol-haritasi]] | `docs/brain/details/ci-cd-yol-haritasi.md` | CI/CD, hızlı dağıtım, performans, ölçeklenebilirlik ve güvenlik için sıradaki iş listesi (öncelik, boyut, doğrulama ve risk ile; 29.12.2026) |
| [[ci-hizlandirma-29-12]] | `docs/brain/details/ci-hizlandirma-29-12.md` | 29.12.2026 CI hızlandırma planı ve 18 maddelik CI/CD iş listesinin uygulama kayıtları (ölçümler, denenip geri alınanlar, açık işler) |
| [[coklu-klasor]] | `docs/brain/details/coklu-klasor.md` | Çoklu klasör çalışma alanı (G69): ek kök kuralları, yol doğrulamasının kök kümesine genişlemesi, güven, .nova-workspace.json, sınırlar |
| [[cpu-profil]] | `docs/brain/details/cpu-profil.md` | CPU profil yorumlayıcı: .cpuprofile dosyasından en pahalı işlevler ve kural tabanlı öneriler (7. iş yükü G53) |
| [[data-viewers-besinci-tur-24-12-2026-akisli-json-gorse]] | `docs/brain/details/data-viewers-besinci-tur-24-12-2026-akisli-json-gorse.md` | Beşinci tur (24.12.2026): akışlı JSON, görsel karşılaştırma, CSV dosyaya aktarma, "kim nerede" (ana nottan taşındı, 30.12.2026) |
| [[editor-nav-4-tur]] | `docs/brain/details/editor-nav-4-tur.md` | Editör + gezgin dördüncü tur (24.12.2026): değişen dosya gezintisi, sekme grubu kapsamı, süzgeç dışlama, son değişenler, kısayollar, snippet uyarısı, büyük dosya görünümü |
| [[editor-tools-dorduncu-tur-24-12-2026]] | `docs/brain/details/editor-tools-dorduncu-tur-24-12-2026.md` | Dördüncü tur (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[editor-tools-gezinti-izi-menusu-24-12-2026]] | `docs/brain/details/editor-tools-gezinti-izi-menusu-24-12-2026.md` | Gezinti izi menüsü (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] | `docs/brain/details/editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g.md` | Sekme grupları, "Kaydedilmedi" ve girinti geri alma (23.12.2026, üçüncü tur) (ana nottan taşındı, 30.12.2026) |
| [[eklenti-ajan-araclari]] | `docs/brain/details/eklenti-ajan-araclari.md` | Eklenti ajan aracı kaydı (G61): agent.tool izni, contributes.tools, işçi API'si, onay/çıktı/profil kuralları, KVKK |
| [[eklenti-api-tasarimi]] | `docs/brain/details/eklenti-api-tasarimi.md` | Kod çalıştıran yerel eklenti API'sinin güvenli tasarımı ve uygulaması (23.12.2026): tehdit modeli, KVKK, izin modeli, yalıtım ortamı (nova-ext: + sandbox iframe + Worker), sınırlar, kapatma anahtarı (varsayılan kapalı); gerçek Electron doğrulaması e2e-live extsandbox |
| [[eklenti-imza-magaza-tasarimi]] | `docs/brain/details/eklenti-imza-magaza-tasarimi.md` | Eklenti imzası ve mağaza doğrulaması güvenlik tasarım notu (24.12.2026): tehdit modeli, imza biçimi, anahtar yönetimi, kurucu kararları; adım 1-3 uygulandı, mağaza (adım 4) ertelendi |
| [[eklenti-imza-uygulama]] | `docs/brain/details/eklenti-imza-uygulama.md` | Eklenti imzası uygulaması (24.12.2026): doğrulama çekirdeği, yerel TOFU, yerel değişiklik tespiti, nova-ext aracı, KVKK ve test kapsamı |
| [[elle-test-rehberi]] | `docs/brain/details/elle-test-rehberi.md` | Otomatik testin göremediği şeyler için adım adım elle deneme rehberi (gerçek pencere, gerçek SSH, Release); her madde "ne görmeliyim" ile biter |
| [[env-maske]] | `docs/brain/details/env-maske.md` | .env dosyalarında değerleri editörde maskeleme (7. iş yükü G73): kapsam, güvenlik sınırı, açık işler |
| [[explorer-gecmis]] | `docs/brain/details/explorer-gecmis.md` | Gezgin geçmiş bölümleri (17.11–22.12.2026): denetim düzeltmeleri, Akıllı Gezgin, dosya işlemleri kancaları, Kopyala/Kes/Yapıştır, Geri al |
| [[explorer-ozellikler]] | `docs/brain/details/explorer-ozellikler.md` | Gezgin özellik listesi ve davranış ayrıntıları |
| [[extensions-dosya-izleme-saglik-olcumu-ve-islem-yali]] | `docs/brain/details/extensions-dosya-izleme-saglik-olcumu-ve-islem-yali.md` | Dosya izleme, sağlık ölçümü ve işlem yalıtımı (23.12.2026, ikinci tur) (ana nottan taşındı, 30.12.2026) |
| [[extensions-eklenti-sablon-turleri-24-12-2026]] | `docs/brain/details/extensions-eklenti-sablon-turleri-24-12-2026.md` | Eklenti şablon türleri (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[git-cakisma-cozucu]] | `docs/brain/details/git-cakisma-cozucu.md` | Çakışma çözücü, fark editörü kenar çubuğu satır seçimi, büyük blok sayfalama, yürütme biti ve ortak onay penceresi (GIT-2 turu, 24.12.2026) |
| [[git-calisma-agaci-pr-rebase]] | `docs/brain/details/git-calisma-agaci-pr-rebase.md` | Git çalışma ağaçları (worktree), salt okunur pull request paneli ve etkileşimli rebase ayrıntıları (git-github notundan taşındı) |
| [[git-commit-akisi]] | `docs/brain/details/git-commit-akisi.md` | Blok sahneleme, akıllı commit, yapay zekâ commit mesajı ve ana düğme ayrıntıları |
| [[git-commit-dugmeleri]] | `docs/brain/details/git-commit-dugmeleri.md` | Commit kutusundaki yapay zekâ düğmesi, akıllı ana düğme ve biçim farkı sayımı ayrıntıları |
| [[git-gecmis-arama-stash-bisect]] | `docs/brain/details/git-gecmis-arama-stash-bisect.md` | Geçmiş süzgeci/araması, 300+ satır sanallaştırma, iki sürüm farkı, stash yönetimi ve bisect rehberi ayrıntıları |
| [[git-gecmis-dallar]] | `docs/brain/details/git-gecmis-dallar.md` | Durum çubuğu commit geçmişi, commit ağacı, yayınlama/merge/revert/cherry-pick ve GitHub giriş kodu ayrıntıları |
| [[git-yerel-sahneleme-gecmis]] | `docs/brain/details/git-yerel-sahneleme-gecmis.md` | Dal karşılaştırma, commit türü, yerel Git oturumsuz, satır sahneleme, geçmiş süzgeci/stash/bisect ayrıntıları (git-github notundan taşındı) |
| [[gorev-gecmisi]] | `docs/brain/details/gorev-gecmisi.md` | Görev çalıştırıcı geçmişi: son çalıştırılan görevler, tek tıkla yeniden çalıştır (7. iş yükü G74) |
| [[is-yuku-6-tur]] | `docs/brain/details/is-yuku-6-tur.md` | 6. toplu iş yükü (24.12.2026): yeni özellik adayları; öncelik, efor, risk ve KVKK etkisiyle; bakım/performans işleri sonda ayrı |
| [[is-yuku-7-tur-sohbet-git-olcum]] | `docs/brain/details/is-yuku-7-tur-sohbet-git-olcum.md` | 7. iş yükü listesi: 6. (sohbet), 8. (Git/işbirliği) ve 12. (ölçüm/kalite) bölümler (is-yuku-7-tur notundan taşındı) |
| [[is-yuku-7-tur]] | `docs/brain/details/is-yuku-7-tur.md` | 7. toplu iş yükü (25.12.2026): yapay zekâ ve ajan odaklı kapsamlı özellik adayları + tüm IDE için ek özellikler; öncelik, efor, risk ve KVKK etkisiyle |
| [[kod-imzalama-arastirma]] | `docs/brain/details/kod-imzalama-arastirma.md` | Windows kod imzalama: bugünkü durum, ücretsiz açık kaynak imza programı (SignPath Foundation) uygunluğu, kurucunun yapacakları, riskler (29.12.2026 araştırma) |
| [[kod-inceleme]] | `docs/brain/details/kod-inceleme.md` | Yapay zekâ kod inceleme modu (Git paneli, 7. iş yükü G37): veri akışı, uydurma yorum süzgeci, sınırlar |
| [[mcp-baglayicilar]] | `docs/brain/details/mcp-baglayicilar.md` | Bağlayıcılar (eklentiler) sayfası, katalog, plugin içe aktarma ayrıntıları |
| [[mcp-gecmis]] | `docs/brain/details/mcp-gecmis.md` | Hızlı kenar çubuğu ile 04.12.2026 boşluk kapatma turları ve dayanıklılık eklemeleri |
| [[mcp-protokol]] | `docs/brain/details/mcp-protokol.md` | Kaynaklar/istemler, OAuth 2.1, sampling, NovaCode'u MCP sunucusu olarak açma, yazma araçları ve ağ koruması ayrıntıları |
| [[motion-gecmis]] | `docs/brain/details/motion-gecmis.md` | Hareket aksiyonunun tarihli düzeltmeleri: etkinlik çubuğu, kenar çubuğu, sekme, alt panel, ayarlar geçişleri |
| [[obsidian-baglanti-sistemi]] | `docs/brain/details/obsidian-baglanti-sistemi.md` | Bağlantı sistemi ayrıntısı: üretilen bloklar, eşleşme kuralları, bağlam bağlantıları, dış bağlantı denetimi, kod ve sürüm haritaları |
| [[obsidian-bekci]] | `docs/brain/details/obsidian-bekci.md` | Haftalık kasa bekçisi: bayat belge, boyut bütçesi + bölme taslağı, karar yaşlanması, belge gizli bilgi taraması, dış istek envanteri |
| [[obsidian-gecmis]] | `docs/brain/details/obsidian-gecmis.md` | Obsidian kasası tarihli bölümleri: kod tuvali, kapsam kapısı, tuval ve Bases doğrulaması, gerçek Obsidian doğrulaması, tema tuvalleri, src kapsamı |
| [[obsidian-gorunum-ve-dogrulama]] | `docs/brain/details/obsidian-gorunum-ve-dogrulama.md` | Kasa görünümü ve doğrulama ayrıntıları: tuvaller, Bases, pano, rapor merkezi, sağlık skoru, canlı Obsidian denetimi |
| [[performance-29-12]] | `docs/brain/details/performance-29-12.md` | Performans: 29.12.2026 ölçümleri ve bulguları (çizim gerilemesi, yazma senaryosu, çizim ve bellek kapıları, elenen denemeler) |
| [[performance-30-12]] | `docs/brain/details/performance-30-12.md` | Performans turu 30.12.2026: paketli açılış taban ölçümü, renderer açılış profili, Monaco komut sızıntısı, kapanış, arama gecikmesi, çok sekme, IPC yükü, kurulum boyutu |
| [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] | `docs/brain/details/performance-acilis-gecmisi-require-kaynak-izleme-ve-.md` | Açılış geçmişi, require/kaynak izleme ve dev açılışı (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[performance-gecmis]] | `docs/brain/details/performance-gecmis.md` | Performans geçmiş bölümleri (eski tarihli kararlar ve ölçümler) |
| [[performance-guvenlik-acik]] | `docs/brain/details/performance-guvenlik-acik.md` | Performans güvenlik sertleştirme ve açık/sonraki işler |
| [[performance-ilk-render]] | `docs/brain/details/performance-ilk-render.md` | Açılış paketi (ilk render) ölçümü: hangi modüller ilk yüklemeye giriyor, tembelleştirilenler ve ölçülen kazanç (24.12.2026) |
| [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] | `docs/brain/details/performance-masaustu-terminal-bellek-denemesi-ve-pty.md` | Masaüstü terminal bellek denemesi ve PTY sızıntısı (30.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[performance-olcumler]] | `docs/brain/details/performance-olcumler.md` | Performans aksiyonunun tarihli ölçüm kayıtları: komut paleti memo denemesi, Monaco ayıklama kararı, ölçüm tekrarı |
| [[performance-performans-turu-30-12-2026]] | `docs/brain/details/performance-performans-turu-30-12-2026.md` | Performans turu (30.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] | `docs/brain/details/qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen.md` | e2e `E2E_ONLY=support`: Sorun bildir ve Yenilikler rozeti (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] | `docs/brain/details/qa-automation-e2e-e2e-only-viewers-24-12-2026.md` | e2e `E2E_ONLY=viewers` (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[qa-automation-e2e-live-notu-27-12-2026]] | `docs/brain/details/qa-automation-e2e-live-notu-27-12-2026.md` | e2e-live notu (27.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] | `docs/brain/details/qa-automation-erisilebilirlik-denetimi-axe-core-30-12-.md` | Erişilebilirlik denetimi (axe-core, 30.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]] | `docs/brain/details/qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au.md` | Erişilebilirlik denetimi `npm run a11y:audit` ve e2e `features` (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[qa-e2e-senaryolari]] | `docs/brain/details/qa-e2e-senaryolari.md` | e2e:live gerçek Electron senaryolarının tur tur ayrıntıları |
| [[remote-ssh-ozellikler]] | `docs/brain/details/remote-ssh-ozellikler.md` | Uzak çalışma alanı özellik ayrıntıları: uzak klasörde arama (21.12.2026), uzakta kopyala ve özellikler (23.12.2026), klasör aktarımı/sürdürme/ağ dönüşü/uzak görsel/CI akış testi (24.12.2026) |
| [[remote-ssh-turlar]] | `docs/brain/details/remote-ssh-turlar.md` | Uzak pencere, ajan penceresi, port tüneli, profil ve SFTP tur ayrıntıları |
| [[search-akilli-ai-gecmis]] | `docs/brain/details/search-akilli-ai-gecmis.md` | Arama sekmesi yeniden tasarım, Akıllı/AI arama ve denetim düzeltmeleri ayrıntıları |
| [[security-denetim-gecmisi]] | `docs/brain/details/security-denetim-gecmisi.md` | 17.11 denetim düzeltmeleri (iki dalga), bağımlılık override'ları ve Graphify GitHub App süreci |
| [[security-dis-istekler]] | `docs/brain/details/security-dis-istekler.md` | Kodda geçen dış konakların (hostname) makine okunur izin listesi; yeni dış adres bu listeye yazılmadan CI geçmez |
| [[security-eklenti-mcp-turlar]] | `docs/brain/details/security-eklenti-mcp-turlar.md` | Kod çalıştıran yerel eklenti, MCP, çökme günlüğü ve dış bağlantı doğrulaması ayrıntıları |
| [[security-ipc-kanallari]] | `docs/brain/details/security-ipc-kanallari.md` | Yeni IPC kanallarının güvenlik gerekçeleri (22–23.12.2026): fs:copyItem, fs:statItem, git:blameLine/fileLog/stashFiles, fs:importFiles, fs:zipItems/unzip, sohbet bağlamı gizli dosya koruması |
| [[sembol-arama]] | `docs/brain/details/sembol-arama.md` | Çalışma alanı geneli sembol arama (Ctrl+T / palette #): sınıf, işlev, tür tanımlarını ada göre bulur (7. iş yükü G63) |
| [[settings-bicimlendirme]] | `docs/brain/details/settings-bicimlendirme.md` | Prettier biçimlendirme, gelişmiş ayar araması, kategori içi bölmeler ve seçici erişim ayrıntıları |
| [[settings-tema]] | `docs/brain/details/settings-tema.md` | Renk temaları (palet ekleme), yazı tipleri, tema/görünüm ayarı ayrıntıları |
| [[sonraki-duzenleme]] | `docs/brain/details/sonraki-duzenleme.md` | Sonraki düzenleme tahmini (G32): satır içi net değişiklikten örüntü, aday bulma, Tab/Esc akışı, kalite eşikleri, gizlilik |
| [[surum-geri-alma]] | `docs/brain/details/surum-geri-alma.md` | Kötü çıkan sürümde geri alma kılavuzu: neyi güvenle yapabilirsin, neyi onay istiyor, ileriye düzeltme (29.12.2026) |
| [[terminal-bolme-cikti-konum]] | `docs/brain/details/terminal-bolme-cikti-konum.md` | Terminalde yan yana bölme, satır araması, çıktıyı dosyaya kaydetme, komut çıktısı ve hücre bazlı konumlar (terminal notundan taşındı) |
| [[terminal-kabuk-entegrasyonu]] | `docs/brain/details/terminal-kabuk-entegrasyonu.md` | Kabuk entegrasyonu (OSC 133), hatayı yapay zekâya sor, renkli HTML kopyası, bölme düzeni saklama, Alt+Ok, Enter sezgisi düzeltmeleri (24.12.2026) |
| [[terminal-sekmeler-ve-gecmis]] | `docs/brain/details/terminal-sekmeler-ve-gecmis.md` | Alt panel sekmeleri, Test sekmesi, başlatma hatası, bağlantı noktaları, sekme çubuğu düzeni, Agent Window menüsü |
| [[terminal-turlar]] | `docs/brain/details/terminal-turlar.md` | Panel davranışı, çıktıda arama, bölme ve dışa aktarma tur ayrıntıları |
| [[testing-gecmis]] | `docs/brain/details/testing-gecmis.md` | Test geçmiş bölümleri (eski tarihli kararlar ve ölçümler) |
| [[ui-agent-window]] | `docs/brain/details/ui-agent-window.md` | Ajanlar penceresinin (Agent Window) görsel düzeni ve sol şerit tasarımı |
| [[ui-bars]] | `docs/brain/details/ui-bars.md` | Menü çubuğu, başlık çubuğu, üst çubuk bölgeleri, sekme çubuğu ve etkinlik çubuğu tasarım ayrıntıları |
| [[ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa]] | `docs/brain/details/ui-design-cerceve-ust-cubuk-etkinlik-seridi-yan-pa.md` | Çerçeve (üst çubuk, etkinlik şeridi, yan panel, editör, sağ paneller, alt çubuk) (ana nottan taşındı, 30.12.2026) |
| [[ui-design-gecmis]] | `docs/brain/details/ui-design-gecmis.md` | Arayüz tasarımı geçmiş bölümleri (eski tarihli kararlar) |
| [[ui-design-katman-sirasi-z-index-ve-ayarlar-pencere]] | `docs/brain/details/ui-design-katman-sirasi-z-index-ve-ayarlar-pencere.md` | Katman sırası (z-index) ve Ayarlar penceresi (ana nottan taşındı, 30.12.2026) |
| [[ui-git-panel]] | `docs/brain/details/ui-git-panel.md` | Git paneli, commit satırı, git grafı, fark renkleri ve durum çubuğu menülerinin tasarım ayrıntıları |
| [[ui-onay-roving-kontrast]] | `docs/brain/details/ui-onay-roving-kontrast.md` | Ortak onay köprüsü (window.confirm kalmadı), role=radio roving tabindex, kontrast turu ve açık tema AA düzeltmesi |
| [[ui-responsive]] | `docs/brain/details/ui-responsive.md` | Telefon, tablet ve masaüstü kırılımları, duyarlı kenar çubuğu ve duyarlılık kuralları |
| [[updates-bulgular]] | `docs/brain/details/updates-bulgular.md` | Güncelleme sistemi: gerçek makine bulguları, düzeltmeler ve süre ölçümleri (28–29.12.2026) |
| [[updates-gecmis]] | `docs/brain/details/updates-gecmis.md` | Güncelleme: denetim düzeltmeleri ve bağımlılık otopilotu ayrıntıları |
| [[updates-kurulum-araligi-penceresi-28-12-2026]] | `docs/brain/details/updates-kurulum-araligi-penceresi-28-12-2026.md` | Kurulum aralığı penceresi (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] | `docs/brain/details/updates-sorun-bildir-ve-sessiz-yenilikler-rozeti.md` | Sorun bildir ve sessiz Yenilikler rozeti (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[versioning-beta-kanali-23-12-2026]] | `docs/brain/details/versioning-beta-kanali-23-12-2026.md` | Beta kanalı (23.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] | `docs/brain/details/versioning-beta-kanali-gercek-istemcide-ayar-okunmu.md` | Beta kanalı gerçek istemcide: ayar okunmuyordu (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[versioning-bulut-etiket]] | `docs/brain/details/versioning-bulut-etiket.md` | Bulutta sürüm hazırlığı, etiket tamamlama, token ve PR şablonu ayrıntıları |
| [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]] | `docs/brain/details/versioning-otomatik-yayin-onay-sorulmaz-28-12-2026.md` | Otomatik yayın: onay sorulmaz (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[yapisal-arama]] | `docs/brain/details/yapisal-arama.md` | Yapısal arama/değiştirme (G64): örnekle desen (AST), üst-değişkenler, prettier ayrıştırıcıları, önizleme/uygulama güvenliği, sınırlar |
| [[DOCKER]] | `docs/brain/DOCKER.md` | Docker (otomatik üretilir) |
| [[KOD-HARITASI]] | `docs/brain/KOD-HARITASI.md` | Kod → aksiyon haritası |
| [[LOG]] | `docs/brain/LOG.md` | Değişiklik günlüğü (otomatik) |
| [[MAP]] | `docs/brain/MAP.md` | Kasa haritası |
| [[MIMARI]] | `docs/brain/MIMARI.md` | Mimari genel bakış |
| [[Gelen-kutusu]] | `docs/brain/notlar/Gelen-kutusu.md` | Gelen kutusu |
| [[ONBOARDING]] | `docs/brain/ONBOARDING.md` | Yeni katkıcı rehberi |
| [[PANO]] | `docs/brain/PANO.md` | Kasa panosu |
| [[PROJECT]] | `docs/brain/PROJECT.md` | Proje: NovaCode Studio |
| [[CHARTERS]] | `docs/brain/qa/CHARTERS.md` | Keşif test oturumları (charter) |
| [[QA]] | `docs/brain/qa/QA.md` | QA altyapısı |
| [[SMOKE]] | `docs/brain/qa/SMOKE.md` | Duman ve regresyon listesi |
| [[SPRINTS]] | `docs/brain/qa/SPRINTS.md` | Sprint günlüğü |
| [[RAPORLAR]] | `docs/brain/RAPORLAR.md` | Raporlar |
| [[README-sablonlar]] | `docs/brain/sablonlar/README-sablonlar.md` | Şablonlar |
| [[sablon-aksiyon]] | `docs/brain/sablonlar/sablon-aksiyon.md` | Bu aksiyon neyi yapar, bir cümle |
| [[sablon-ayrinti]] | `docs/brain/sablonlar/sablon-ayrinti.md` | Bu ayrıntı notu neyi anlatır, bir cümle |
| [[sablon-devir-notu]] | `docs/brain/sablonlar/sablon-devir-notu.md` | sablon-devir-notu |
| [[sablon-karar]] | `docs/brain/sablonlar/sablon-karar.md` | sablon-karar |
| [[sablon-surum-parcasi]] | `docs/brain/sablonlar/sablon-surum-parcasi.md` | sablon-surum-parcasi |
| [[SOZLUK]] | `docs/brain/SOZLUK.md` | Sözlük |
| [[STATE]] | `docs/brain/STATE.md` | Proje durumu (otomatik üretilir) |
| [[SURUM-HARITASI]] | `docs/brain/SURUM-HARITASI.md` | Sürüm → aksiyon haritası |
| [[VERSIONS]] | `docs/brain/VERSIONS.md` | Sürüm geçmişi (otomatik) |
| [[PRIVACY]] | `PRIVACY.md` | Gizlilik Politikası / Privacy Policy |
| [README](README.md) | `README.md` | NovaCode Studio |
| [[SECURITY]] | `SECURITY.md` | Güvenlik Politikası / Security Policy |

