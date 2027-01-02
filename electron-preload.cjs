const { contextBridge, ipcRenderer, webFrame, webUtils } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  versions: { electron: process.versions.electron, chrome: process.versions.chrome, node: process.versions.node },
  ui: {
    // Arayüz yakınlaştırma (0.8–1.5): tüm uygulamayı eşit ölçekler
    setZoom: (factor) => {
      const z = Math.round(Math.min(1.5, Math.max(0.8, Number(factor) || 1)) * 100) / 100;
      if (Math.abs(webFrame.getZoomFactor() - z) > 0.001) webFrame.setZoomFactor(z); // aynı değeri tekrar uygulama: gereksiz yeniden yerleşim olmasın
    },
    setTheme: (mode) => ipcRenderer.invoke('ui:setTheme', mode)
  },
  // MCP istemcisi: sunucu yaşam döngüsü, güven, yapılandırma, günlük, rapor (docs/brain/actions/mcp.md)
  mcp: {
    list: () => ipcRenderer.invoke('mcp:list'),
    start: (id) => ipcRenderer.invoke('mcp:start', id),
    stop: (id) => ipcRenderer.invoke('mcp:stop', id),
    restart: (id) => ipcRenderer.invoke('mcp:restart', id),
    trust: (id, allow) => ipcRenderer.invoke('mcp:trust', id, allow),
    logs: (id) => ipcRenderer.invoke('mcp:logs', id),
    getConfig: () => ipcRenderer.invoke('mcp:getConfig'),
    saveConfig: (text) => ipcRenderer.invoke('mcp:saveConfig', text),
    report: () => ipcRenderer.invoke('mcp:report'),
    approve: (id, allow) => ipcRenderer.invoke('mcp:approve', id, allow),
    setToolBlocked: (name, tool, blocked) => ipcRenderer.invoke('mcp:setToolBlocked', name, tool, blocked),
    setOption: (name, key, value) => ipcRenderer.invoke('mcp:setOption', name, key, value),
    answer: (id, ans) => ipcRenderer.invoke('mcp:answer', id, ans),
    test: (id) => ipcRenderer.invoke('mcp:test', id),
    cancel: (id) => ipcRenderer.invoke('mcp:cancel', id),
    openTokenPage: (url) => ipcRenderer.invoke('mcp:openTokenPage', url),
    subscribe: (id, uri, on) => ipcRenderer.invoke('mcp:subscribe', id, uri, on),
    marketList: (repo) => ipcRenderer.invoke('mcp:marketList', repo),
    marketResolve: (repo, name) => ipcRenderer.invoke('mcp:marketResolve', repo, name),
    login: (id) => ipcRenderer.invoke('mcp:login', id),
    loginDevice: (id) => ipcRenderer.invoke('mcp:loginDevice', id),
    cancelDevice: (id) => ipcRenderer.invoke('mcp:cancelDevice', id),
    logout: (id) => ipcRenderer.invoke('mcp:logout', id),
    readResource: (id, uri) => ipcRenderer.invoke('mcp:readResource', id, uri),
    getPrompt: (id, name, args) => ipcRenderer.invoke('mcp:getPrompt', id, name, args),
    onEvent: (cb) => {
      const h = (_e, ev) => cb(ev);
      ipcRenderer.on('mcp:event', h);
      return () => ipcRenderer.removeListener('mcp:event', h);
    }
  },
  // NovaCode'u MCP sunucusu olarak dışa açma (kapalı varsayılan, yalnız 127.0.0.1 + token)
  mcpHost: {
    status: () => ipcRenderer.invoke('mcphost:status'),
    enable: (on) => ipcRenderer.invoke('mcphost:enable', on),
    rotate: () => ipcRenderer.invoke('mcphost:rotate'),
    writes: (on) => ipcRenderer.invoke('mcphost:writes', on)
  },
  // Dil sunucuları (LSP): Python, Rust, Go, C/C++ vb. (yalnız kullanıcının PATH'indeki sunucular)
  lsp: {
    status: (lang) => ipcRenderer.invoke('lsp:status', { lang }),
    start: (lang) => ipcRenderer.invoke('lsp:start', { lang }),
    notify: (lang, method, path, params) => ipcRenderer.invoke('lsp:notify', { lang, method, path, params }),
    request: (lang, method, path, params) => ipcRenderer.invoke('lsp:request', { lang, method, path, params }),
    onEvent: (cb) => {
      const h = (_e, ev) => cb(ev);
      ipcRenderer.on('lsp:event', h);
      return () => ipcRenderer.removeListener('lsp:event', h);
    }
  },
  // Uzak çalışma alanı (SSH/SFTP): bağlantı, sunucu parmak izi onayı, klasör seçici. Dosya işlemleri mevcut readDirectory/readFile/... çağrılarıyla `ssh://<ana>/<yol>` yolları üzerinden yürür.
  ssh: {
    status: () => ipcRenderer.invoke('ssh:status'),
    hostSave: (host) => ipcRenderer.invoke('ssh:hostSave', host),
    hostRemove: (id) => ipcRenderer.invoke('ssh:hostRemove', id),
    pickKey: () => ipcRenderer.invoke('ssh:pickKey'),
    connect: (id, secret) => ipcRenderer.invoke('ssh:connect', id, secret),
    hostKeyAnswer: (reqId, allow) => ipcRenderer.invoke('ssh:hostKeyAnswer', reqId, allow === true),
    forgetHostKey: (id) => ipcRenderer.invoke('ssh:forgetHostKey', id),
    disconnect: (id) => ipcRenderer.invoke('ssh:disconnect', id),
    browse: (id, dir) => ipcRenderer.invoke('ssh:browse', id, dir),
    open: (id, dir) => ipcRenderer.invoke('ssh:open', id, dir),
    close: () => ipcRenderer.invoke('ssh:close'),
    tunnelList: () => ipcRenderer.invoke('ssh:tunnelList'),
    tunnelOpen: (id, spec) => ipcRenderer.invoke('ssh:tunnelOpen', id, spec),
    tunnelClose: (id) => ipcRenderer.invoke('ssh:tunnelClose', id),
    // SFTP aktarımı: yerel yol yalnız ana sürecin diyaloğundan gelir; renderer yalnız uzak sanal yol verir
    transferUpload: (destDir) => ipcRenderer.invoke('ssh:transferUpload', destDir),
    transferDownload: (remote) => ipcRenderer.invoke('ssh:transferDownload', remote),
    transferUploadFolder: (destDir) => ipcRenderer.invoke('ssh:transferUploadFolder', destDir),
    transferDownloadFolder: (remote) => ipcRenderer.invoke('ssh:transferDownloadFolder', remote),
    transferResume: (id) => ipcRenderer.invoke('ssh:transferResume', id),
    // Sürükle-bırak: dosya yolları YALNIZ burada (preload) çıkarılır, sayfa betiği yolu göremez; ana süreç yerel onay penceresi açar ve doğrular
    transferDrop: (destDir, files) => {
      const paths = [];
      for (const f of Array.from(files || []).slice(0, 20)) { try { const p = webUtils.getPathForFile(f); if (typeof p === 'string' && p) paths.push(p); } catch { /* dosya değil */ } }
      return ipcRenderer.invoke('ssh:transferDrop', destDir, paths);
    },
    transferCancel: (id) => ipcRenderer.invoke('ssh:transferCancel', id),
    transferList: () => ipcRenderer.invoke('ssh:transferList'),
    onEvent: (cb) => {
      const h = (_e, ev) => cb(ev);
      ipcRenderer.on('ssh:event', h);
      return () => ipcRenderer.removeListener('ssh:event', h);
    }
  },
  // Gerçek terminal (PTY): xterm.js ile çalışır
  pty: {
    available: () => ipcRenderer.invoke('pty:available'),
    profiles: (force) => ipcRenderer.invoke('pty:profiles', force === true),
    start: (req) => ipcRenderer.invoke('pty:start', req),
    write: (id, data) => ipcRenderer.invoke('pty:write', id, data),
    resize: (id, cols, rows) => ipcRenderer.invoke('pty:resize', id, cols, rows),
    stop: (id) => ipcRenderer.invoke('pty:stop', id),
    saveText: (text, name) => ipcRenderer.invoke('pty:saveText', String(text), String(name)),
    onData: (cb) => {
      const h = (_e, m) => cb(m);
      ipcRenderer.on('pty:data', h);
      return () => ipcRenderer.removeListener('pty:data', h);
    },
    onExit: (cb) => {
      const h = (_e, m) => cb(m);
      ipcRenderer.on('pty:exit', h);
      return () => ipcRenderer.removeListener('pty:exit', h);
    }
  },
  // Hata ayıklayıcı (Node.js / V8 Inspector): kesme noktaları, adım adım, değişkenler
  testrun: {
    start: (label, filter) => ipcRenderer.invoke('testrun:start', String(label), filter && typeof filter === 'object' ? { runner: String(filter.runner), names: Array.isArray(filter.names) ? filter.names.slice(0, 20).map(String) : [] } : undefined),
    cancel: () => ipcRenderer.invoke('testrun:cancel'),
    onEvent: (cb) => {
      const h = (_e, ev) => cb(ev);
      ipcRenderer.on('testrun:event', h);
      return () => ipcRenderer.removeListener('testrun:event', h);
    }
  },
  sqlite: {
    tables: (file) => ipcRenderer.invoke('sql:tables', String(file)),
    query: (file, sql, params) => ipcRenderer.invoke('sql:query', String(file), String(sql), Array.isArray(params) ? params : undefined),
    exportCsv: (file, sql, mode, delim, fmt, params) => ipcRenderer.invoke('sql:exportCsv', String(file), String(sql), mode === 'clipboard' ? 'clipboard' : 'file', typeof delim === 'string' ? delim : undefined, fmt === 'json' ? 'json' : undefined, Array.isArray(params) ? params : undefined)
  },
  viewer: {
    // JSON ağaç görüntüleyici: $.a.b[0] yolunu ana süreçten panoya yazar (yalnız sıkı biçimli yol kabul edilir)
    copyPath: (p) => ipcRenderer.invoke('viewer:copyPath', String(p)),
    copyText: (text) => ipcRenderer.invoke('viewer:copyText', String(text)),
    // Büyük JSON akışlı dizin (en çok 64 MB): ana süreç dosyayı parça parça tarar, renderer yalnız açılan düğümlerin çocuklarını ister
    jsonOpen: (file) => ipcRenderer.invoke('json:open', String(file)),
    jsonChildren: (file, node) => ipcRenderer.invoke('json:children', String(file), node),
    jsonValue: (file, node) => ipcRenderer.invoke('json:value', String(file), node),
    // CSV görüntüleyiciden dosyaya aktarma: kayıt yolu ana sürecin diyaloğundan gelir, formül enjeksiyonu önlemi ana süreçte
    exportCsv: (name, columns, rows, delim) => ipcRenderer.invoke('viewer:exportCsv', String(name), columns, rows, typeof delim === 'string' ? delim : undefined)
  },
  notebook: {
    run: (code) => ipcRenderer.invoke('nb:run', String(code)),
    restart: () => ipcRenderer.invoke('nb:restart'),
    stop: () => ipcRenderer.invoke('nb:stop'),
    status: () => ipcRenderer.invoke('nb:status'),
    // Python betiği olarak dışa aktar: kayıt yolu ana sürecin kayıt diyaloğundan gelir
    exportPy: (name, text) => ipcRenderer.invoke('nb:exportPy', String(name), String(text)),
    exportDoc: (name, text, ext) => ipcRenderer.invoke('nb:exportDoc', String(name), String(text), String(ext))
  },
  templates: {
    list: () => ipcRenderer.invoke('tpl:list'),
    create: (id, name) => ipcRenderer.invoke('tpl:create', String(id), String(name)),
    packPick: () => ipcRenderer.invoke('tpl:packPick'),
    packCreate: (name) => ipcRenderer.invoke('tpl:packCreate', String(name))
  },
  httpClient: {
    send: (req) => ipcRenderer.invoke('http:send', req)
  },
  ports: {
    list: () => ipcRenderer.invoke('ports:list'),
    kill: (pid, port) => ipcRenderer.invoke('ports:kill', { pid: Number(pid), port: Number(port) })
  },
  debug: {
    start: (req) => ipcRenderer.invoke('dbg:start', req),
    stop: () => ipcRenderer.invoke('dbg:stop'),
    setBreakpoints: (file, lines, conds) => ipcRenderer.invoke('dbg:setBreakpoints', { file, lines, conds: conds && typeof conds === 'object' ? conds : undefined }),
    resume: () => ipcRenderer.invoke('dbg:resume'),
    stepOver: () => ipcRenderer.invoke('dbg:stepOver'),
    stepInto: () => ipcRenderer.invoke('dbg:stepInto'),
    stepOut: () => ipcRenderer.invoke('dbg:stepOut'),
    pause: () => ipcRenderer.invoke('dbg:pause'),
    scopes: (frameId) => ipcRenderer.invoke('dbg:scopes', { frameId }),
    properties: (ref, offset) => ipcRenderer.invoke('dbg:properties', { ref, offset }),
    evaluate: (expr, frameId, watch) => ipcRenderer.invoke('dbg:evaluate', { expr, frameId, watch: watch === true }),
    onEvent: (cb) => {
      const h = (_e, ev) => cb(ev);
      ipcRenderer.on('dbg:event', h);
      return () => ipcRenderer.removeListener('dbg:event', h);
    }
  },
  collabCreateInvite: (input) => ipcRenderer.invoke('collab:createInvite', input),
  secrets: {
    get: (key) => ipcRenderer.invoke('secrets:get', key),
    has: (key) => ipcRenderer.invoke('secrets:has', key),
    set: (key, value) => ipcRenderer.invoke('secrets:set', key, value)
  },
  search: {
    files: () => ipcRenderer.invoke('search:files'),
    text: (opts) => ipcRenderer.invoke('search:text', opts),
    smart: (opts) => ipcRenderer.invoke('search:smart', opts),
    replace: (opts) => ipcRenderer.invoke('search:replace', opts),
    recipes: () => ipcRenderer.invoke('search:recipes'),
    structural: (opts) => ipcRenderer.invoke('search:structural', opts),
    cancel: (id) => ipcRenderer.invoke('search:cancel', id)
  },
  analytics: {
    status: () => ipcRenderer.invoke('analytics:status'),
    setConsent: (on) => ipcRenderer.invoke('analytics:set-consent', on === true),
    markAsked: () => ipcRenderer.invoke('analytics:mark-asked'),
    payload: () => ipcRenderer.invoke('analytics:payload'),
    setLang: (lang) => ipcRenderer.send('analytics:set-lang', String(lang)),
    track: (name) => ipcRenderer.send('analytics:track', String(name))
  },
  update: {
    state: () => ipcRenderer.invoke('update:state'),
    check: (opts) => ipcRenderer.invoke('update:check', opts),
    download: (opts) => ipcRenderer.invoke('update:download', opts),
    install: (opts) => ipcRenderer.invoke('update:install', opts),
    releases: () => ipcRenderer.invoke('update:releases'),
    versions: (opts) => ipcRenderer.invoke('update:versions', opts),
    switchTo: (opts) => ipcRenderer.invoke('update:switch', opts),
    runtimeLatest: () => ipcRenderer.invoke('update:runtime-latest'),
    onState: (callback) => {
      const listener = (_event, data) => callback(data);
      ipcRenderer.on('update:state', listener);
      return () => ipcRenderer.removeListener('update:state', listener);
    }
  },
  openLink: (url) => ipcRenderer.invoke('app:openLink', url),
  revealInFolder: (target) => ipcRenderer.invoke('app:reveal', target),
  memoryUsage: () => ipcRenderer.invoke('app:memory'),
  diskUsage: () => ipcRenderer.invoke('app:diskUsage'),
  envCheck: () => ipcRenderer.invoke('app:envCheck'),
  formatExternal: (tool, ext, text) => ipcRenderer.invoke('format:external', { tool, ext, text }),
  securityInfo: () => ipcRenderer.invoke('app:securityInfo'),
  netActivity: () => ipcRenderer.invoke('privacy:net'),
  netActivityClear: () => ipcRenderer.invoke('privacy:netClear'),
  // Yerel çökme günlüğü (yalnız bu cihazda): arayüz hatasını bildirir; sayı/metin/silme Ayarlar → Hakkında içindir
  crashlog: {
    report: (kind, info) => ipcRenderer.send('crashlog:report', String(kind), info && typeof info === 'object' ? { name: String(info.name || ''), message: String(info.message || ''), stack: String(info.stack || '') } : String(info || '')),
    count: () => ipcRenderer.invoke('crashlog:count'),
    text: () => ipcRenderer.invoke('crashlog:text'),
    clear: () => ipcRenderer.invoke('crashlog:clear')
  },
  ext: {
    search: (opts) => ipcRenderer.invoke('ext:search', opts),
    list: () => ipcRenderer.invoke('ext:list'),
    details: (namespace, name) => ipcRenderer.invoke('ext:details', namespace, name),
    install: (namespace, name) => ipcRenderer.invoke('ext:install', namespace, name),
    uninstall: (id) => ipcRenderer.invoke('ext:uninstall', id),
    checkUpdates: () => ipcRenderer.invoke('ext:checkUpdates')
  },
  ai: {
    run: (req) => ipcRenderer.invoke('ai:run', req),
    cancel: (runId) => ipcRenderer.invoke('ai:cancel', runId),
    approve: (runId, id, allow, reason) => ipcRenderer.invoke('ai:approve', runId, id, allow, typeof reason === 'string' ? reason.slice(0, 300) : undefined), // allow: boolean ya da satır sıra numaraları dizisi
    actionLog: (runId) => ipcRenderer.invoke('ai:actionLog', String(runId)),
    transcribe: (req) => ipcRenderer.invoke('ai:transcribe', req),
    whisperModels: () => ipcRenderer.invoke('ai:whisperModels'),
    commands: () => ipcRenderer.invoke('ai:commands'),
    commandWrite: (req) => ipcRenderer.invoke('ai:commandWrite', req),
    commandList: () => ipcRenderer.invoke('ai:commandList'),
    commandDelete: (req) => ipcRenderer.invoke('ai:commandDelete', req),
    wsSettingsWrite: (req) => ipcRenderer.invoke('ai:wsSettingsWrite', req),
    wsSettingsRead: () => ipcRenderer.invoke('ai:wsSettingsRead'),
    ollamaList: () => ipcRenderer.invoke('ai:ollamaList'),
    systemMemory: () => ipcRenderer.invoke('ai:systemMemory'),
    evalList: () => ipcRenderer.invoke('ai:evalList'),
    evalCheck: (req) => ipcRenderer.invoke('ai:evalCheck', req),
    ctrStatus: () => ipcRenderer.invoke('ai:ctrStatus'),
    ctrStart: (req) => ipcRenderer.invoke('ai:ctrStart', req),
    ctrStop: () => ipcRenderer.invoke('ai:ctrStop'),
    wtList: () => ipcRenderer.invoke('ai:wtList'),
    wtPreview: (id) => ipcRenderer.invoke('ai:wtPreview', id),
    wtAct: (req) => ipcRenderer.invoke('ai:wtAct', req),
    semStatus: () => ipcRenderer.invoke('ai:semStatus'),
    semBuild: (req) => ipcRenderer.invoke('ai:semBuild', req),
    semCancel: () => ipcRenderer.invoke('ai:semCancel'),
    semClear: () => ipcRenderer.invoke('ai:semClear'),
    semSearch: (q, opts) => ipcRenderer.invoke('ai:semSearch', q, opts),
    cpList: (runId) => ipcRenderer.invoke('ai:cpList', runId),
    cpPlan: (runId, turn) => ipcRenderer.invoke('ai:cpPlan', runId, turn),
    cpApply: (req) => ipcRenderer.invoke('ai:cpApply', req),
    extToolsSet: (list) => ipcRenderer.invoke('ai:extToolsSet', list),
    extToolResult: (id, ok, text) => ipcRenderer.invoke('ai:extToolResult', id, ok, text),
    onExtToolCall: (cb) => {
      const h = (_e, req) => cb(req);
      ipcRenderer.on('ai:extToolCall', h);
      return () => ipcRenderer.removeListener('ai:extToolCall', h);
    },
    ideMcpStatus: () => ipcRenderer.invoke('ai:ideMcpStatus'),
    ideMcpSet: (req) => ipcRenderer.invoke('ai:ideMcpSet', req),
    auditRun: (req) => ipcRenderer.invoke('ai:auditRun', req),
    libraryStatus: () => ipcRenderer.invoke('ai:libraryStatus'),
    libraryChoose: () => ipcRenderer.invoke('ai:libraryChoose'),
    libraryClear: () => ipcRenderer.invoke('ai:libraryClear'),
    librarySearch: (q) => ipcRenderer.invoke('ai:librarySearch', q),
    appendLesson: (req) => ipcRenderer.invoke('ai:appendLesson', req),
    ollamaPull: (req) => ipcRenderer.invoke('ai:ollamaPull', req),
    ollamaPullCancel: () => ipcRenderer.invoke('ai:ollamaPullCancel'),
    ollamaDelete: (req) => ipcRenderer.invoke('ai:ollamaDelete', req),
    onOllamaPull: (callback) => {
      const listener = (_e, ev) => callback(ev);
      ipcRenderer.on('ai:ollamaPull', listener);
      return () => ipcRenderer.removeListener('ai:ollamaPull', listener);
    },
    complete: (req) => ipcRenderer.invoke('ai:complete', req),
    completeCancel: (id) => ipcRenderer.invoke('ai:completeCancel', id),
    completeWarm: (model) => ipcRenderer.invoke('ai:completeWarm', model),
    ollamaModels: (baseUrl) => ipcRenderer.invoke('ai:ollamaModels', baseUrl),
    insight: (req) => ipcRenderer.invoke('ai:insight', req),
    explain: (req) => ipcRenderer.invoke('ai:explain', req),
    explainCancel: () => ipcRenderer.invoke('ai:explainCancel'),
    commitMessage: (repoPath, opts) => ipcRenderer.invoke('ai:commitMessage', repoPath, opts),
    commitMessageCancel: () => ipcRenderer.invoke('ai:commitMessageCancel'),
    prDraft: (repoPath) => ipcRenderer.invoke('ai:prDraft', repoPath),
    prDraftCancel: () => ipcRenderer.invoke('ai:prDraftCancel'),
    searchExpand: (query) => ipcRenderer.invoke('ai:searchExpand', query),
    searchExpandCancel: () => ipcRenderer.invoke('ai:searchExpandCancel'),
    shellSuggest: (request, shell) => ipcRenderer.invoke('ai:shellSuggest', String(request).slice(0, 400), String(shell).slice(0, 40)),
    modelContext: (model) => ipcRenderer.invoke('ai:modelContext', String(model)),
    projectInstructions: () => ipcRenderer.invoke('ai:projectInstructions'),
    runs: () => ipcRenderer.invoke('ai:runs'),
    runsClear: () => ipcRenderer.invoke('ai:runsClear'),
    history: () => ipcRenderer.invoke('ai:history'),
    historyEnable: (on) => ipcRenderer.invoke('ai:historyEnable', on === true),
    historyClear: () => ipcRenderer.invoke('ai:historyClear'),
    onRuns: (callback) => {
      const listener = (_event, data) => callback(data);
      ipcRenderer.on('ai:runs', listener);
      return () => ipcRenderer.removeListener('ai:runs', listener);
    },
    onEvent: (callback) => {
      const listener = (_event, data) => callback(data);
      ipcRenderer.on('ai:event', listener);
      return () => ipcRenderer.removeListener('ai:event', listener);
    }
  },
  // Çalışma klasörü güveni ve kalıcı rızalar (electron/security/trust.cjs). Ekleme yok: yalnız açık klasöre güven verme ve kaldırma.
  // Çoklu klasör çalışma alanı (G69): yol göndermek yok; klasörü ana süreç seçtirir, ekleme onaylıdır
  workspaceRoots: {
    list: () => ipcRenderer.invoke('ws:roots'),
    pick: () => ipcRenderer.invoke('ws:rootPick'),
    add: (req) => ipcRenderer.invoke('ws:rootAdd', req),
    remove: (req) => ipcRenderer.invoke('ws:rootRemove', req),
    exportFile: () => ipcRenderer.invoke('ws:rootsExport'),
    importFile: () => ipcRenderer.invoke('ws:rootsImport'),
    importApply: (req) => ipcRenderer.invoke('ws:rootsImportApply', req)
  },
  trust: {
    status: () => ipcRenderer.invoke('trust:status'),
    grant: () => ipcRenderer.invoke('trust:grant'),
    restrict: () => ipcRenderer.invoke('trust:restrict'),
    list: () => ipcRenderer.invoke('trust:list'),
    revoke: (kind, value) => ipcRenderer.invoke('trust:revoke', kind, value),
    onChange: (callback) => {
      const listener = (_event, data) => callback(data);
      ipcRenderer.on('trust:changed', listener);
      return () => ipcRenderer.removeListener('trust:changed', listener);
    }
  },
  // Yerel eklenti çalışma ortamı (electron/workspace/ext-sandbox.cjs). Varsayılan KAPALI ayar; ana süreç güven/yerel/ayar kapısını kendisi uygular.
  extSandbox: {
    enable: (on) => ipcRenderer.invoke('extsb:enable', on),
    scan: () => ipcRenderer.invoke('extsb:scan'),
    approve: (dir, digest, keyId) => ipcRenderer.invoke('extsb:approve', dir, digest, keyId),
    revoke: (dir) => ipcRenderer.invoke('extsb:revoke', dir),
    load: (dir) => ipcRenderer.invoke('extsb:load', dir),
    canRead: (p) => ipcRenderer.invoke('extsb:canRead', p),
    // Dar dosya izleme (yalnız çalışma klasörü/.nova/extensions): olay yalnız eklenti klasör adlarını taşır
    watch: (on) => ipcRenderer.invoke('extsb:watch', on),
    metrics: () => ipcRenderer.invoke('extsb:metrics'),
    setLimits: (warnMb, killMb) => ipcRenderer.invoke('extsb:setLimits', warnMb, killMb),
    search: (dir, query, opts) => ipcRenderer.invoke('extsb:search', dir, query, opts),
    init: (name, kind) => ipcRenderer.invoke('extsb:init', name, kind),
    onChanged: (callback) => {
      const listener = (_e, p) => { if (p && Array.isArray(p.names)) callback(p.names.filter((n) => typeof n === 'string').slice(0, 21)); };
      ipcRenderer.on('extsb:changed', listener);
      return () => ipcRenderer.removeListener('extsb:changed', listener);
    }
  },
  quitApp: () => ipcRenderer.invoke('app:quit'),
  // Pencere kapanırken ana süreç kaydedilmemiş değişiklik sorar; renderer respondClose(true=kapat, false=vazgeç) ile yanıtlar (5 sn içinde)
  onCloseRequest: (cb) => {
    const h = () => cb();
    ipcRenderer.on('app:close-request', h);
    return () => ipcRenderer.removeListener('app:close-request', h);
  },
  closePending: () => ipcRenderer.send('app:close-pending'),
  respondClose: (allow) => ipcRenderer.send('app:close-response', allow === true),
  // Özel pencere düğmeleri (macOS'ta sistemin trafik ışıkları kullanılır)
  platform: process.platform,
  windowControls: {
    minimize: () => ipcRenderer.invoke('win:minimize'),
    toggleMaximize: () => ipcRenderer.invoke('win:toggle-maximize'),
    close: () => ipcRenderer.invoke('win:close'),
    isMaximized: () => ipcRenderer.invoke('win:is-maximized'),
    onMaximized: (cb) => {
      const h = (_e, v) => cb(!!v);
      ipcRenderer.on('win:maximized', h);
      return () => ipcRenderer.removeListener('win:maximized', h);
    }
  },
  // Ayrı Ajanlar penceresi (görev çubuğunda kendi öğesi). open/isOpen/onState ana pencere içindir; toMain/context/onRequest ajan penceresi içindir.
  agentWin: {
    open: () => ipcRenderer.invoke('agent:open'),
    isOpen: () => ipcRenderer.invoke('agent:is-open'),
    prewarm: (on) => ipcRenderer.invoke('agent:prewarm', !!on),
    setAlwaysOnTop: (on) => ipcRenderer.invoke('agent:always-on-top', !!on),
    onState: (cb) => {
      const h = (_e, v) => cb(!!v);
      ipcRenderer.on('agent:state', h);
      return () => ipcRenderer.removeListener('agent:state', h);
    },
    toMain: (kind, payload) => ipcRenderer.invoke('agent:to-main', kind, payload),
    context: () => ipcRenderer.invoke('agent:context'),
    pickFolder: () => ipcRenderer.invoke('agent:pick-folder'),
    openRecent: (folderPath) => ipcRenderer.invoke('agent:open-recent', folderPath),
    githubClone: (fullName) => ipcRenderer.invoke('agent:github-clone', typeof fullName === 'string' ? fullName : ''),
    remoteStatus: () => ipcRenderer.invoke('ssh:statusAgent'),
    onRequest: (cb) => {
      const h = (_e, kind, data) => cb(kind, data);
      ipcRenderer.on('agent:request', h);
      return () => ipcRenderer.removeListener('agent:request', h);
    }
  },
  // WSL (yalnız Windows): kurulu dağıtımlar ve dağıtımdan klasör seç (ana pencere + ajan penceresi)
  wsl: {
    distros: () => ipcRenderer.invoke('workspace:wsl-distros'),
    pickFolder: (distro) => ipcRenderer.invoke('workspace:pick-wsl', distro),
  },
  openFolderDialog: () => ipcRenderer.invoke('dialog:openFolder'),
  recentFolders: () => ipcRenderer.invoke('workspace:recent'),
  openRecentFolder: (folderPath) => ipcRenderer.invoke('workspace:open', folderPath),
  forgetRecentFolder: (folderPath) => ipcRenderer.invoke('workspace:recent-forget', folderPath),
  openFileDialog: () => ipcRenderer.invoke('dialog:openFiles'),
  readDirectory: (dirPath, opts) => ipcRenderer.invoke('fs:readDir', dirPath, opts && opts.shallow === true ? { shallow: true } : undefined),
  // Başarı: içerik (dize). Başarısız: { success:false, error:'file-too-large'|'binary-file', size }. opts.maxBytes eşiği artırır.
  readFile: (filePath, opts) => ipcRenderer.invoke('fs:readFile', filePath, opts),
  readDataUrl: (filePath, opts) => ipcRenderer.invoke('fs:readDataUrl', filePath, opts),
  // Önizleme içeriği (HTML) → kısa ömürlü kimlik; iframe nova-preview://<kimlik>/ adresinden yüklenir (S-01)
  previewPut: (html) => ipcRenderer.invoke('preview:put', html),
  previewDrop: (id) => ipcRenderer.invoke('preview:drop', id),
  writeFile: (filePath, content) => ipcRenderer.invoke('fs:writeFile', filePath, content),
  createFile: (filePath) => ipcRenderer.invoke('fs:createFile', filePath),
  createFolder: (folderPath) => ipcRenderer.invoke('fs:createFolder', folderPath),
  // Çöp kutusuna taşır; başarısızsa { trashFailed:true }. opts.permanent=true yalnız kullanıcı onayından sonra.
  deleteItem: (targetPath, opts) => ipcRenderer.invoke('fs:deleteItem', targetPath, opts),
  // Yerel geçmiş (F-07) ve kullanıcı snippet'leri (F-06)
  history: {
    list: (filePath) => ipcRenderer.invoke('history:list', filePath),
    read: (filePath, id) => ipcRenderer.invoke('history:read', filePath, id),
    deleted: () => ipcRenderer.invoke('history:deleted'),
    clear: (scope, filePath) => ipcRenderer.invoke('history:clear', scope, filePath),
    config: (cfg) => ipcRenderer.invoke('history:config', cfg)
  },
  snippets: {
    load: () => ipcRenderer.invoke('snippets:load'),
    read: (scope) => ipcRenderer.invoke('snippets:read', scope),
    save: (scope, text) => ipcRenderer.invoke('snippets:save', scope, text)
  },
  renameItem: (oldPath, newPath) => ipcRenderer.invoke('fs:renameItem', oldPath, newPath),
  copyItem: (srcPath, destPath) => ipcRenderer.invoke('fs:copyItem', srcPath, destPath),
  statItem: (target) => ipcRenderer.invoke('fs:statItem', target),
  importFiles: (targetDir) => ipcRenderer.invoke('fs:importFiles', targetDir),
  statMany: (paths) => ipcRenderer.invoke('fs:statMany', paths),
  readBytes: (filePath, offset, length) => ipcRenderer.invoke('fs:readBytes', filePath, offset, length),
  readChunk: (filePath, offset, length, opts) => ipcRenderer.invoke('fs:readChunk', filePath, offset, length, opts),
  zipItems: (paths) => ipcRenderer.invoke('fs:zipItems', paths),
  unzip: (zipPath) => ipcRenderer.invoke('fs:unzip', zipPath),
  getGitStatus: (repoPath) => ipcRenderer.invoke('git:status', repoPath),
  gitCommit: (repoPath, message) => ipcRenderer.invoke('git:commit', repoPath, message),
  gitPush: (repoPath) => ipcRenderer.invoke('git:push', repoPath),
  gitPull: (repoPath) => ipcRenderer.invoke('git:pull', repoPath),
  onFileChanged: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('fs:watch-change', listener);
    return () => ipcRenderer.removeListener('fs:watch-change', listener);
  },
  gitFetch: (repoPath) => ipcRenderer.invoke('git:fetch', repoPath),
  gitStage: (repoPath, paths) => ipcRenderer.invoke('git:stage', repoPath, paths),
  gitStageAll: (repoPath) => ipcRenderer.invoke('git:stageAll', repoPath),
  gitUnstage: (repoPath, paths) => ipcRenderer.invoke('git:unstage', repoPath, paths),
  gitDiscard: (repoPath, files) => ipcRenderer.invoke('git:discard', repoPath, files),
  gitSync: (repoPath) => ipcRenderer.invoke('git:sync', repoPath),
  gitBranches: (repoPath) => ipcRenderer.invoke('git:branches', repoPath),
  gitCheckout: (repoPath, name) => ipcRenderer.invoke('git:checkout', repoPath, name),
  gitCreateBranch: (repoPath, name) => ipcRenderer.invoke('git:createBranch', repoPath, name),
  gitNumstat: (repoPath) => ipcRenderer.invoke('git:numstat', repoPath),
  gitLog: (repoPath, limit, all, skip, opts) => ipcRenderer.invoke('git:log', repoPath, limit, all, skip, opts),
  gitBlameLine: (repoPath, relPath, line) => ipcRenderer.invoke('git:blameLine', repoPath, relPath, line),
  gitInit: (repoPath) => ipcRenderer.invoke('git:init', repoPath),
  gitDiffFile: (repoPath, opts) => ipcRenderer.invoke('git:diffFile', repoPath, opts),
  gitDiffText: (repoPath) => ipcRenderer.invoke('git:diffText', String(repoPath)),
  gitSecretScan: (repoPath, opts) => ipcRenderer.invoke('git:secretScan', String(repoPath), opts && opts.all === true ? { all: true } : undefined),
  gitCommitAll: (repoPath, message) => ipcRenderer.invoke('git:commitAll', repoPath, message),
  gitPublishBranch: (repoPath) => ipcRenderer.invoke('git:publishBranch', repoPath),
  gitRevert: (repoPath, hash, opts) => ipcRenderer.invoke('git:revert', repoPath, hash, opts),
  gitCherryPick: (repoPath, hash, opts) => ipcRenderer.invoke('git:cherryPick', repoPath, hash, opts),
  gitHunks: (repoPath, opts) => ipcRenderer.invoke('git:hunks', repoPath, opts),
  gitApplyHunks: (repoPath, opts) => ipcRenderer.invoke('git:applyHunks', repoPath, opts),
  gitApplyLines: (repoPath, opts) => ipcRenderer.invoke('git:applyLines', repoPath, opts),
  gitHunkLines: (repoPath, opts) => ipcRenderer.invoke('git:hunkLines', repoPath, opts),
  gitConflictList: (repoPath) => ipcRenderer.invoke('git:conflictList', repoPath),
  gitConflictRead: (repoPath, opts) => ipcRenderer.invoke('git:conflictRead', repoPath, opts),
  gitConflictResolve: (repoPath, opts) => ipcRenderer.invoke('git:conflictResolve', repoPath, opts),
  gitConflictUndo: (repoPath, opts) => ipcRenderer.invoke('git:conflictUndo', repoPath, opts),
  gitConflictContinue: (repoPath) => ipcRenderer.invoke('git:conflictContinue', repoPath),
  gitConflictAbort: (repoPath) => ipcRenderer.invoke('git:conflictAbort', repoPath),
  gitCommitFiles: (repoPath, hash) => ipcRenderer.invoke('git:commitFiles', repoPath, hash),
  gitRefs: (repoPath) => ipcRenderer.invoke('git:refs', repoPath),
  gitCheckoutRef: (repoPath, ref) => ipcRenderer.invoke('git:checkoutRef', repoPath, ref),
  gitCreateBranchFrom: (repoPath, name, from) => ipcRenderer.invoke('git:createBranchFrom', repoPath, name, from),
  gitDeleteBranch: (repoPath, name, force) => ipcRenderer.invoke('git:deleteBranch', repoPath, name, force),
  gitMerge: (repoPath, ref) => ipcRenderer.invoke('git:merge', repoPath, ref),
  gitMergeAbort: (repoPath) => ipcRenderer.invoke('git:mergeAbort', repoPath),
  gitMergeContinue: (repoPath) => ipcRenderer.invoke('git:mergeContinue', repoPath),
  gitResolve: (repoPath, file, side) => ipcRenderer.invoke('git:resolve', repoPath, file, side),
  gitAmend: (repoPath, message) => ipcRenderer.invoke('git:amend', repoPath, message),
  gitUndoCommit: (repoPath) => ipcRenderer.invoke('git:undoCommit', repoPath),
  gitCreateTag: (repoPath, name, message, ref) => ipcRenderer.invoke('git:createTag', repoPath, name, message, ref),
  gitDeleteTag: (repoPath, name) => ipcRenderer.invoke('git:deleteTag', repoPath, name),
  gitPushTag: (repoPath, name) => ipcRenderer.invoke('git:pushTag', repoPath, name),
  gitStashList: (repoPath) => ipcRenderer.invoke('git:stashList', repoPath),
  gitRebaseList: (repoPath, count) => ipcRenderer.invoke('git:rebaseList', repoPath, count),
  gitRebaseRun: (repoPath, plan) => ipcRenderer.invoke('git:rebaseRun', repoPath, plan),
  gitReleaseDraft: (repoPath) => ipcRenderer.invoke('git:releaseDraft', repoPath),
  gitSubmodules: (repoPath) => ipcRenderer.invoke('git:submodules', repoPath),
  gitHooks: (repoPath) => ipcRenderer.invoke('git:hooks', repoPath),
  gitWorktreeList: (repoPath) => ipcRenderer.invoke('git:worktreeList', repoPath),
  gitWorktreeAdd: (repoPath, dir, branch, create) => ipcRenderer.invoke('git:worktreeAdd', repoPath, dir, branch, create),
  gitWorktreeRemove: (repoPath, dir) => ipcRenderer.invoke('git:worktreeRemove', repoPath, dir),
  gitStashFiles: (repoPath, index) => ipcRenderer.invoke('git:stashFiles', repoPath, index),
  gitCompare: (repoPath, base, head) => ipcRenderer.invoke('git:compare', repoPath, base, head),
  gitCommitTemplate: (repoPath) => ipcRenderer.invoke('git:commitTemplate', repoPath),
  gitFileLog: (repoPath, relPath, limit) => ipcRenderer.invoke('git:fileLog', repoPath, relPath, limit),
  gitStashPush: (repoPath, message, includeUntracked, paths) => ipcRenderer.invoke('git:stashPush', repoPath, message, includeUntracked, paths),
  gitStashApply: (repoPath, index) => ipcRenderer.invoke('git:stashApply', repoPath, index),
  gitStashPop: (repoPath, index) => ipcRenderer.invoke('git:stashPop', repoPath, index),
  gitStashDrop: (repoPath, index) => ipcRenderer.invoke('git:stashDrop', repoPath, index),
  gitStashRename: (repoPath, index, name) => ipcRenderer.invoke('git:stashRename', repoPath, index, name),
  gitBisectState: (repoPath) => ipcRenderer.invoke('git:bisectState', repoPath),
  gitBisectStart: (repoPath, badRef, goodRef) => ipcRenderer.invoke('git:bisectStart', repoPath, badRef, goodRef),
  gitBisectMark: (repoPath, kind) => ipcRenderer.invoke('git:bisectMark', repoPath, kind),
  gitBisectReset: (repoPath) => ipcRenderer.invoke('git:bisectReset', repoPath),
  onGitChanged: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('git:changed', listener);
    return () => ipcRenderer.removeListener('git:changed', listener);
  },
  github: {
    status: (opts) => ipcRenderer.invoke('github:status', opts && opts.refresh === true ? { refresh: true } : undefined),
    login: () => ipcRenderer.invoke('github:login'),
    copyCode: () => ipcRenderer.invoke('github:copyCode'),
    copyHash: (hash) => ipcRenderer.invoke('git:copyHash', hash),
    cancel: () => ipcRenderer.invoke('github:cancel'),
    logout: () => ipcRenderer.invoke('github:logout'),
    listRepos: (opts) => ipcRenderer.invoke('github:listRepos', opts && opts.refresh === true ? { refresh: true } : undefined),
    repoBrowse: (fullName) => ipcRenderer.invoke('github:repoBrowse', typeof fullName === 'string' ? fullName : ''),
    repoFile: (fullName, filePath) => ipcRenderer.invoke('github:repoFile', typeof fullName === 'string' ? fullName : '', typeof filePath === 'string' ? filePath : ''),
    repoCommit: (fullName, sha) => ipcRenderer.invoke('github:repoCommit', typeof fullName === 'string' ? fullName : '', typeof sha === 'string' ? sha : ''),
    repoInfo: (repoPath) => ipcRenderer.invoke('github:repoInfo', repoPath),
    prList: (repoPath) => ipcRenderer.invoke('github:prList', repoPath),
    issueList: (repoPath) => ipcRenderer.invoke('github:issueList', repoPath),
    prDetail: (repoPath, number) => ipcRenderer.invoke('github:prDetail', repoPath, number),
    createPr: (repoPath, input) => ipcRenderer.invoke('github:createPr', repoPath, input),
    publishRepo: (repoPath, input) => ipcRenderer.invoke('github:publishRepo', repoPath, input),
    openExternal: (url) => ipcRenderer.invoke('github:openExternal', url),
    commitAuthor: (repoPath, hash) => ipcRenderer.invoke('github:commitAuthor', repoPath, hash),
    collabProof: (url) => ipcRenderer.invoke('github:collabProof', typeof url === 'string' ? url : ''),
    onAuth: (callback) => {
      const listener = (_event, data) => callback(data);
      ipcRenderer.on('github:auth', listener);
      return () => ipcRenderer.removeListener('github:auth', listener);
    }
  },
  onTermCwd: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('term:cwd', listener);
    return () => ipcRenderer.removeListener('term:cwd', listener);
  },
  // Kabuk oturumu hazır olunca (ilk çalışma klasörü işareti geldiğinde) bir kez gelir; `cd` için zamanlayıcı yerine bunu bekle
  isOnBattery: () => ipcRenderer.invoke('app:onBattery'),
  onBatteryChange: (callback) => {
    const listener = (_event, on) => callback(on === true);
    ipcRenderer.on('power:battery', listener);
    return () => ipcRenderer.removeListener('power:battery', listener);
  },
  onTermReady: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('term:ready', listener);
    return () => ipcRenderer.removeListener('term:ready', listener);
  },
  termStart: (shell, cwd, id) => ipcRenderer.invoke('term:start', shell, cwd, id),
  termInput: (id, line) => ipcRenderer.invoke('term:input', id, line),
  termStop: (id) => ipcRenderer.invoke('term:stop', id),
  onTermOutput: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('term:output', listener);
    return () => ipcRenderer.removeListener('term:output', listener);
  },
  onTermExit: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('term:exit', listener);
    return () => ipcRenderer.removeListener('term:exit', listener);
  }
});
