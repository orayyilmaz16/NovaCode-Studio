---
type: katalog
purpose: Ana süreçte kayıtlı IPC kanalları, konuya göre gruplu
---
# IPC kanalları (tam liste)

> Üretilir (`npm run brain`), **elle düzenleme**. Özet: [[STATE]]. Giriş: [[MAP]].

| Grup | Kanallar |
|---|---|
| agent | `agent:always-on-top`, `agent:context`, `agent:github-clone`, `agent:is-open`, `agent:open`, `agent:open-recent`, `agent:pick-folder`, `agent:prewarm`, `agent:to-main` |
| ai | `ai:actionLog`, `ai:appendLesson`, `ai:approve`, `ai:auditRun`, `ai:cancel`, `ai:commandDelete`, `ai:commandList`, `ai:commandWrite`, `ai:commands`, `ai:commitMessage`, `ai:commitMessageCancel`, `ai:complete`, `ai:completeCancel`, `ai:completeWarm`, `ai:cpApply`, `ai:cpList`, `ai:cpPlan`, `ai:ctrStart`, `ai:ctrStatus`, `ai:ctrStop`, `ai:evalCheck`, `ai:evalList`, `ai:explain`, `ai:explainCancel`, `ai:extToolResult`, `ai:extToolsSet`, `ai:history`, `ai:historyClear`, `ai:historyEnable`, `ai:ideMcpSet`, `ai:ideMcpStatus`, `ai:insight`, `ai:libraryChoose`, `ai:libraryClear`, `ai:librarySearch`, `ai:libraryStatus`, `ai:modelContext`, `ai:ollamaDelete`, `ai:ollamaList`, `ai:ollamaModels`, `ai:ollamaPull`, `ai:ollamaPullCancel`, `ai:prDraft`, `ai:prDraftCancel`, `ai:projectInstructions`, `ai:run`, `ai:runs`, `ai:runsClear`, `ai:searchExpand`, `ai:searchExpandCancel`, `ai:semBuild`, `ai:semCancel`, `ai:semClear`, `ai:semSearch`, `ai:semStatus`, `ai:shellSuggest`, `ai:systemMemory`, `ai:transcribe`, `ai:whisperModels`, `ai:wsSettingsRead`, `ai:wsSettingsWrite`, `ai:wtAct`, `ai:wtList`, `ai:wtPreview` |
| analytics | `analytics:mark-asked`, `analytics:payload`, `analytics:set-consent`, `analytics:status` |
| app | `app:diskUsage`, `app:envCheck`, `app:memory`, `app:onBattery`, `app:openLink`, `app:quit`, `app:reveal`, `app:securityInfo` |
| collab | `collab:createInvite` |
| crashlog | `crashlog:clear`, `crashlog:count`, `crashlog:text` |
| dbg | `dbg:evaluate`, `dbg:pause`, `dbg:properties`, `dbg:resume`, `dbg:scopes`, `dbg:setBreakpoints`, `dbg:start`, `dbg:stepInto`, `dbg:stepOut`, `dbg:stepOver`, `dbg:stop` |
| dialog | `dialog:openFiles`, `dialog:openFolder` |
| ext | `ext:checkUpdates`, `ext:details`, `ext:install`, `ext:list`, `ext:search`, `ext:uninstall` |
| extsb | `extsb:approve`, `extsb:canRead`, `extsb:enable`, `extsb:init`, `extsb:load`, `extsb:metrics`, `extsb:revoke`, `extsb:scan`, `extsb:search`, `extsb:setLimits`, `extsb:watch` |
| format | `format:external` |
| fs | `fs:copyItem`, `fs:createFile`, `fs:createFolder`, `fs:deleteItem`, `fs:importFiles`, `fs:readBytes`, `fs:readChunk`, `fs:readDataUrl`, `fs:readDir`, `fs:readFile`, `fs:renameItem`, `fs:statItem`, `fs:statMany`, `fs:unzip`, `fs:writeFile`, `fs:zipItems` |
| git | `git:amend`, `git:applyHunks`, `git:applyLines`, `git:bisectMark`, `git:bisectReset`, `git:bisectStart`, `git:bisectState`, `git:blameLine`, `git:branches`, `git:checkout`, `git:checkoutRef`, `git:cherryPick`, `git:commit`, `git:commitAll`, `git:commitFiles`, `git:commitTemplate`, `git:compare`, `git:conflictAbort`, `git:conflictContinue`, `git:conflictList`, `git:conflictRead`, `git:conflictResolve`, `git:conflictUndo`, `git:copyHash`, `git:createBranch`, `git:createBranchFrom`, `git:createTag`, `git:deleteBranch`, `git:deleteTag`, `git:diffFile`, `git:diffText`, `git:discard`, `git:fetch`, `git:fileLog`, `git:hooks`, `git:hunkLines`, `git:hunks`, `git:init`, `git:log`, `git:merge`, `git:mergeAbort`, `git:mergeContinue`, `git:numstat`, `git:publishBranch`, `git:pull`, `git:push`, `git:pushTag`, `git:rebaseList`, `git:rebaseRun`, `git:refs`, `git:releaseDraft`, `git:resolve`, `git:revert`, `git:secretScan`, `git:stage`, `git:stageAll`, `git:stashApply`, `git:stashDrop`, `git:stashFiles`, `git:stashList`, `git:stashPop`, `git:stashPush`, `git:stashRename`, `git:status`, `git:submodules`, `git:sync`, `git:undoCommit`, `git:unstage`, `git:worktreeAdd`, `git:worktreeList`, `git:worktreeRemove` |
| github | `github:cancel`, `github:collabProof`, `github:commitAuthor`, `github:copyCode`, `github:createPr`, `github:issueList`, `github:listRepos`, `github:login`, `github:logout`, `github:openExternal`, `github:prDetail`, `github:prList`, `github:publishRepo`, `github:repoBrowse`, `github:repoCommit`, `github:repoFile`, `github:repoInfo`, `github:status` |
| history | `history:clear`, `history:config`, `history:deleted`, `history:list`, `history:read` |
| http | `http:send` |
| json | `json:children`, `json:open`, `json:value` |
| lsp | `lsp:notify`, `lsp:request`, `lsp:start`, `lsp:status` |
| mcp | `mcp:answer`, `mcp:approve`, `mcp:cancel`, `mcp:cancelDevice`, `mcp:getConfig`, `mcp:getPrompt`, `mcp:list`, `mcp:login`, `mcp:loginDevice`, `mcp:logout`, `mcp:logs`, `mcp:marketList`, `mcp:marketResolve`, `mcp:openTokenPage`, `mcp:readResource`, `mcp:report`, `mcp:restart`, `mcp:saveConfig`, `mcp:setOption`, `mcp:setToolBlocked`, `mcp:start`, `mcp:stop`, `mcp:subscribe`, `mcp:test`, `mcp:trust` |
| mcphost | `mcphost:enable`, `mcphost:rotate`, `mcphost:status`, `mcphost:writes` |
| nb | `nb:exportDoc`, `nb:exportPy`, `nb:restart`, `nb:run`, `nb:status`, `nb:stop` |
| ports | `ports:kill`, `ports:list` |
| preview | `preview:drop`, `preview:put` |
| privacy | `privacy:net`, `privacy:netClear` |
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

**Olaylar (ana süreç → arayüz):** `agent:request`, `agent:state`, `ai:event`, `ai:extToolCall`, `ai:ollamaPull`, `ai:runs`, `analytics:set-lang`, `analytics:track`, `app:close-pending`, `app:close-request`, `app:close-response`, `crashlog:report`, `dbg:event`, `extsb:changed`, `fs:watch-change`, `git:changed`, `github:auth`, `lsp:event`, `mcp:event`, `power:battery`, `pty:data`, `pty:exit`, `ssh:event`, `term:cwd`, `term:exit`, `term:output`, `term:ready`, `testrun:event`, `trust:changed`, `update:state`, `win:maximized`
