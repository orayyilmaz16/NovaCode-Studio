# Proje durumu (otomatik üretilir)

> Bu dosya `scripts/brain.mjs` tarafından koddan üretilir; **elle düzenleme**. Yenilemek için `npm run brain`. Bkz. [[BRAIN]].

## Sürümler
- Uygulama: **1.44.21**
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
| `karar` | `node scripts/karar.mjs` |
| `kasa:sema` | `node scripts/kasa-sema.mjs` |
| `kasa:sema-ekle` | `node scripts/kasa-sema-ekle.mjs` |
| `beyin` | `node scripts/beyin.mjs` |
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
| Ana süreç ve preload | 107 | 20958 | `git.cjs` 1023, `ai.cjs` 974, `fs-ipc.cjs` 747 |
| Arayüz kabuğu | 3 | 2395 | `App.tsx` 1199, `types.ts` 1146, `main.tsx` 50 |
| Bileşenler | 191 | 30162 | `SettingsPage.tsx` 1196, `FileTree.tsx` 1153, `GitPanel.tsx` 1118 |
| Servisler | 271 | 21239 | `settings.ts` 461, `extSandboxPolicy.ts` 417, `editorBridge.ts` 370 |
| i18n | 51 | 12897 | `uiTextAi.ts` 1181, `uiTextTheme.ts` 1150, `uiText.ts` 1075 |
| Betikler | 92 | 14714 | `e2e-live.cjs` 2615, `vault.mjs` 1590, `health-monitor.mjs` 679 |
| Testler | 380 | 31638 | `github.test.cjs` 502, `vault.test.cjs` 499, `update.test.cjs` 486 |
| Sunucu | 2 | 587 | `sync-server.mjs` 451, `analytics-server.mjs` 136 |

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
| [[agent-board-alt-gorev-devri-g27]] | `docs/brain/details/agent-board-alt-gorev-devri-g27.md` | Alt görev devri (G27) (ana nottan taşındı, 30.12.2026) |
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
| [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] | `docs/brain/details/ci-cd-electron-chromium-ve-node-js-hep-guncel-.md` | Electron, Chromium ve Node.js hep güncel (25.11.2026) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-gecmis]] | `docs/brain/details/ci-cd-gecmis.md` | CI/CD aksiyonunun tarihli geçmişi: denetim düzeltmeleri, PR #66 incelemesi, masaüstü derleme güvenilirliği |
| [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] | `docs/brain/details/ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a.md` | Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-kurucu-adimlari]] | `docs/brain/details/ci-cd-kurucu-adimlari.md` | CI/CD yol haritasında yalnız kurucunun hesabıyla yapılabilen işler: tam adımlar, neden, etkisi (30.12.2026) |
| [[ci-cd-otomasyon-2026-11]] | `docs/brain/details/ci-cd-otomasyon-2026-11.md` | Otomasyon (2026-11) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-otonom-akis-ozeti-25-11-2026]] | `docs/brain/details/ci-cd-otonom-akis-ozeti-25-11-2026.md` | Otonom akış özeti (25.11.2026) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] | `docs/brain/details/ci-cd-pr-ozeti-16-12-2026-anahtarsiz.md` | PR özeti (16.12.2026, anahtarsız) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-surum-hizlandirma-04-12-2026]] | `docs/brain/details/ci-cd-surum-hizlandirma-04-12-2026.md` | Sürüm hızlandırma (04.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[ci-cd-yol-haritasi-kayit]] | `docs/brain/details/ci-cd-yol-haritasi-kayit.md` | CI/CD yol haritası madde madde ilerleme kaydı (29-30.12.2026): ne yapıldı, ölçüm, gerekçe |
| [[ci-cd-yol-haritasi]] | `docs/brain/details/ci-cd-yol-haritasi.md` | CI/CD, hızlı dağıtım, performans, ölçeklenebilirlik ve güvenlik için sıradaki iş listesi (öncelik, boyut, doğrulama ve risk ile; 29.12.2026) |
| [[ci-hizlandirma-29-12]] | `docs/brain/details/ci-hizlandirma-29-12.md` | 29.12.2026 CI hızlandırma planı ve 18 maddelik CI/CD iş listesinin uygulama kayıtları (ölçümler, denenip geri alınanlar, açık işler) |
| [[coklu-klasor]] | `docs/brain/details/coklu-klasor.md` | Çoklu klasör çalışma alanı (G69): ek kök kuralları, yol doğrulamasının kök kümesine genişlemesi, güven, .nova-workspace.json, sınırlar |
| [[cpu-profil]] | `docs/brain/details/cpu-profil.md` | CPU profil yorumlayıcı: .cpuprofile dosyasından en pahalı işlevler ve kural tabanlı öneriler (7. iş yükü G53) |
| [[data-viewers-besinci-tur-24-12-2026-akisli-json-gorse]] | `docs/brain/details/data-viewers-besinci-tur-24-12-2026-akisli-json-gorse.md` | Beşinci tur (24.12.2026): akışlı JSON, görsel karşılaştırma, CSV dosyaya aktarma, "kim nerede" (ana nottan taşındı, 30.12.2026) |
| [[editor-nav-4-tur]] | `docs/brain/details/editor-nav-4-tur.md` | Editör + gezgin dördüncü tur (24.12.2026): değişen dosya gezintisi, sekme grubu kapsamı, süzgeç dışlama, son değişenler, kısayollar, snippet uyarısı, büyük dosya görünümü |
| [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] | `docs/brain/details/editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur.md` | Diskle karşılaştır (23.12.2026, ikinci tur) (ana nottan taşındı, 30.12.2026) |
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
| [[obsidian-guncel-akis-degisiklikten-kasaya-27-12-2]] | `docs/brain/details/obsidian-guncel-akis-degisiklikten-kasaya-27-12-2.md` | Güncel akış: değişiklikten kasaya (27.12.2026, v1.43 hazırlığı) (ana nottan taşındı, 30.12.2026) |
| [[obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20]] | `docs/brain/details/obsidian-kasa-ve-beyin-iyilestirme-akisi-30-12-20.md` | Kasa ve beyin iyileştirme akışı (30.12.2026, 1. dilim) (ana nottan taşındı, 30.12.2026) |
| [[performance-29-12]] | `docs/brain/details/performance-29-12.md` | Performans: 29.12.2026 ölçümleri ve bulguları (çizim gerilemesi, yazma senaryosu, çizim ve bellek kapıları, elenen denemeler) |
| [[performance-30-12]] | `docs/brain/details/performance-30-12.md` | Performans turu 30.12.2026: paketli açılış taban ölçümü, renderer açılış profili, Monaco komut sızıntısı, kapanış, arama gecikmesi, çok sekme, IPC yükü, kurulum boyutu |
| [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] | `docs/brain/details/performance-acilis-gecmisi-require-kaynak-izleme-ve-.md` | Açılış geçmişi, require/kaynak izleme ve dev açılışı (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[performance-gecmis]] | `docs/brain/details/performance-gecmis.md` | Performans geçmiş bölümleri (eski tarihli kararlar ve ölçümler) |
| [[performance-guvenlik-acik]] | `docs/brain/details/performance-guvenlik-acik.md` | Performans güvenlik sertleştirme ve açık/sonraki işler |
| [[performance-i18n-dil-parcalama-23-12-2026-olcum]] | `docs/brain/details/performance-i18n-dil-parcalama-23-12-2026-olcum.md` | i18n dil parçalama (23.12.2026, ölçüm) (ana nottan taşındı, 30.12.2026) |
| [[performance-ilk-render]] | `docs/brain/details/performance-ilk-render.md` | Açılış paketi (ilk render) ölçümü: hangi modüller ilk yüklemeye giriyor, tembelleştirilenler ve ölçülen kazanç (24.12.2026) |
| [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] | `docs/brain/details/performance-masaustu-terminal-bellek-denemesi-ve-pty.md` | Masaüstü terminal bellek denemesi ve PTY sızıntısı (30.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[performance-olcum]] | `docs/brain/details/performance-olcum.md` | Ölçüm (ana nottan taşındı, 30.12.2026) |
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
| [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] | `docs/brain/details/updates-cokme-gunlugunden-sorun-bildirme-30-12-2.md` | Çökme günlüğünden sorun bildirme (30.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[updates-gecmis]] | `docs/brain/details/updates-gecmis.md` | Güncelleme: denetim düzeltmeleri ve bağımlılık otopilotu ayrıntıları |
| [[updates-kurulum-araligi-penceresi-28-12-2026]] | `docs/brain/details/updates-kurulum-araligi-penceresi-28-12-2026.md` | Kurulum aralığı penceresi (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] | `docs/brain/details/updates-sorun-bildir-ve-sessiz-yenilikler-rozeti.md` | Sorun bildir ve sessiz Yenilikler rozeti (24.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[updates-surum-secici-belirli-surume-gec-eski-sur]] | `docs/brain/details/updates-surum-secici-belirli-surume-gec-eski-sur.md` | Sürüm seçici: belirli sürüme geç, eski sürüme dön (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] | `docs/brain/details/updates-tam-pencere-guncelleme-ekrani-28-12-2026.md` | Tam pencere güncelleme ekranı (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[updates-yenilikler-karsilamasi-06-12-2026]] | `docs/brain/details/updates-yenilikler-karsilamasi-06-12-2026.md` | Yenilikler karşılaması (06.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[versioning-beta-kanali-23-12-2026]] | `docs/brain/details/versioning-beta-kanali-23-12-2026.md` | Beta kanalı (23.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] | `docs/brain/details/versioning-beta-kanali-gercek-istemcide-ayar-okunmu.md` | Beta kanalı gerçek istemcide: ayar okunmuyordu (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[versioning-bulut-etiket]] | `docs/brain/details/versioning-bulut-etiket.md` | Bulutta sürüm hazırlığı, etiket tamamlama, token ve PR şablonu ayrıntıları |
| [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]] | `docs/brain/details/versioning-otomatik-yayin-onay-sorulmaz-28-12-2026.md` | Otomatik yayın: onay sorulmaz (28.12.2026) (ana nottan taşındı, 30.12.2026) |
| [[yapisal-arama]] | `docs/brain/details/yapisal-arama.md` | Yapısal arama/değiştirme (G64): örnekle desen (AST), üst-değişkenler, prettier ayrıştırıcıları, önizleme/uygulama güvenliği, sınırlar |
| [[DOCKER]] | `docs/brain/DOCKER.md` | Docker (otomatik üretilir) |
| [[KASA-YOL-HARITASI]] | `docs/brain/KASA-YOL-HARITASI.md` | Kasa, grafik ve proje beyni yol haritası |
| [[AKSIYON-KARTLARI]] | `docs/brain/katalog/AKSIYON-KARTLARI.md` | Her aksiyon için amaç ve izlenen kod, test, ayrıntı sayıları |
| [[ANALITIK]] | `docs/brain/katalog/ANALITIK.md` | Gönderilebilecek anonim olay adları ve rıza kapısı |
| [[BETIKLER]] | `docs/brain/katalog/BETIKLER.md` | npm betikleri ve scripts/ dosyalarının amacı ve sahibi aksiyon |
| [[GUVENLIK-ESLEME]] | `docs/brain/katalog/GUVENLIK-ESLEME.md` | SECURITY.md korumaları, anılan kod yolları ve onları anan testler |
| [[I18N-KAPSAMA]] | `docs/brain/katalog/I18N-KAPSAMA.md` | Sözlük dosyası başına dil kapsamı |
| [[LISANS]] | `docs/brain/katalog/LISANS.md` | Doğrudan bağımlılıklar ve lisansları, copyleft uyarısı |
| [[ORTAM]] | `docs/brain/katalog/ORTAM.md` | Koddaki process.env adları ve iş akışı değişkenleri (değer yok) |
| [[TESTLER]] | `docs/brain/katalog/TESTLER.md` | Test dosyaları: amaç, koruduğu aksiyon |
| [[WORKFLOWS]] | `docs/brain/katalog/WORKFLOWS.md` | GitHub Actions iş akışları: tetikleyici, zamanlama, zaman aşımı, gizli anahtar adları |
| [[KOD-HARITASI]] | `docs/brain/KOD-HARITASI.md` | Kod → aksiyon haritası |
| [[LOG]] | `docs/brain/LOG.md` | Değişiklik günlüğü (otomatik) |
| [[MAP]] | `docs/brain/MAP.md` | Kasa haritası |
| [[MIMARI]] | `docs/brain/MIMARI.md` | Mimari genel bakış |
| [[NEREDE]] | `docs/brain/NEREDE.md` | Sık sorulan "X nerede, nasıl yapılır?" sorularının kısa cevap dizini: komut, dosya ve ilgili aksiyon |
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

