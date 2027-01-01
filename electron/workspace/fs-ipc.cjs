// Yerel dosya sistemi IPC'si (electron-main.cjs'den ayrıldı): dosya ağacı tarama ve izleme, son klasörler, çalışma klasörü açma,
// fs:* okuma/yazma, dosya/klasör diyalogları, önizleme deposu, app:reveal.
// Güvenlik: her yol electron/security/paths.cjs korumalarından geçer (çalışma klasörü içi ya da diyalogla onaylı dosya);
// uzak (ssh://) yollar electron/remote/ssh.cjs'e devredilir. Testler: scripts/tests/fs-handlers.test.cjs, tree-visibility.test.cjs.
// create() IPC koruması (ipc-guard) kurulduktan SONRA çağrılmalıdır: işleyiciler bu çağrıda kaydedilir.
const path = require('path');
const fs = require('fs');
const { app, ipcMain, dialog, shell } = require('electron');
const { isValidPath } = require('../security/paths.cjs');
const { createIgnoreMatcher } = require('../git/gitignore.cjs');
const trustModule = require('../security/trust.cjs');
const { SECRET_FILE } = require('../security/secret-files.cjs');
const zip = require('./zip.cjs');
const { readChunk } = require('./chunk-read.cjs');
const { readBytes } = require('./bytes-read.cjs');

/**
 * @param {object} ctx
 * @param {() => any} ctx.getMainWindow
 * @param {() => string} ctx.getRoot  açık çalışma klasörü
 * @param {(root: string) => void} ctx.setRoot
 * @param {ReturnType<import('../security/paths.cjs')['createGuards']>} ctx.guards
 * @param {{ snapshot: Function }} ctx.localHistory
 * @param {{ put: Function, drop: Function }} ctx.previewStore
 * @param {() => any} ctx.getSsh  uzak çalışma alanı modülü (sonradan oluşturulur)
 * @param {() => any} ctx.getMcp  MCP yöneticisi (ertelenmiş yüklenir; yoksa null)
 */
function create(ctx) {
  const { guards, localHistory, previewStore } = ctx;
  const { withinWorkspace } = guards;
  const insideWorkspace = (p) => guards.insideWorkspace(p, true);
  const insideWorkspaceLink = (p) => guards.insideWorkspace(p, false); // silme/yeniden adlandırma: son bileşen symlink ise kendisi işlenir
  const mainWin = () => ctx.getMainWindow();

  let activeWatcher = null;
  let activeGitWatcher = null;
  const approvedFiles = new Set(); // diyalogla açılan dosyalar (çalışma klasörü dışında olabilir); yalnız bunlara yazılabilir
  const approvalKey = (p) => path.resolve(p).toLowerCase();

  function stopFileWatcher() {
    if (activeGitWatcher) {
      try { activeGitWatcher.close(); } catch (e) { /* zaten kapalı */ }
      activeGitWatcher = null;
    }
    if (activeWatcher) {
      try { activeWatcher.close(); } catch (e) { /* zaten kapalı */ }
      activeWatcher = null;
    }
  }

  // ----------------------------------------------------
  // File System Helpers
  // ----------------------------------------------------
  const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'release', '.vscode', '.idea', '.venv', '__pycache__', '.next', 'coverage']);
  // İzleyici (watcher) için ek derleme/önbellek klasörleri: ağaçta görünür ama değişimleri olay seli yaratmaz
  const WATCH_IGNORED = new Set([...IGNORED_DIRS, 'out', 'build', 'target', '.cache', '.turbo']);
  const TMP_PREFIX = '.nova-tmp-'; // atomik yazma geçici dosyaları
  const MAX_TREE_NODES = 5000; // büyük klasörlerde arayüzün ve sürecin takılmasını önler

  // Kendi yazdığımız dosyalar: izleyici bunları kısa süre bildirmez (renderer zaten biliyor; gereksiz ağaç/git yenilemesi olmasın)
  const SELF_WRITE_MS = 800;
  const selfWrites = new Map(); // anahtar -> bitiş zamanı
  function markSelfWrite(p) {
    const now = Date.now();
    if (selfWrites.size > 200) for (const [k, until] of selfWrites) if (until <= now) selfWrites.delete(k);
    selfWrites.set(approvalKey(p), now + SELF_WRITE_MS);
  }
  const isSelfWrite = (p) => {
    const until = selfWrites.get(approvalKey(p));
    return !!until && until > Date.now();
  };

  // Asenkron tarama: ana süreç bloklanmaz, toplam düğüm sayısı sınırlıdır.
  // Kök .gitignore (P-16): eşleşen klasörler ağaçta görünür ama yalnız ilk düzeyi taranır (out/, build/ gibi büyük çıktılar bütçeyi yemez).
  async function loadIgnoreCtx(dirPath) {
    const root = ctx.getRoot() && path.resolve(dirPath).toLowerCase().startsWith(path.resolve(ctx.getRoot()).toLowerCase()) ? path.resolve(ctx.getRoot()) : path.resolve(dirPath);
    try {
      const st = await fs.promises.stat(path.join(root, '.gitignore'));
      if (!st.isFile() || st.size > 64 * 1024) return { root, isIgnored: () => false };
      return { root, isIgnored: createIgnoreMatcher(await fs.promises.readFile(path.join(root, '.gitignore'), 'utf8')) };
    } catch {
      return { root, isIgnored: () => false };
    }
  }

  // Görünürlük: IGNORED_DIRS (.git, node_modules, .venv, dist…) ve .gitignore ile eşleşen yollar ağaçta GÖRÜNÜR ama `ignored: true` ile
  // işaretlenir (arayüz soluk çizer: "Git izlemiyor/gizli"); içleri yüklenmez (`lazy: true`), kullanıcı açınca tek düzey okunur
  // (fs:readDir, { shallow: true }). Derinlik/bütçe sınırında kesilen klasörler de `lazy` olur: eskiden boş görünürdü.
  function hiddenPath(ctx, rel, isDir) {
    const parts = rel.split(/[\\/]/).filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      if (IGNORED_DIRS.has(parts[i])) return true;
      const dir = i < parts.length - 1 || isDir;
      if (ctx.isIgnored(parts.slice(0, i + 1).join('/'), dir)) return true; // üst klasör ignore'luysa içindekiler de
    }
    return false;
  }

  async function scanDirectory(dirPath, budget = { left: MAX_TREE_NODES }, maxDepth = 4, currentDepth = 0, ctx = null) {
    if (budget.left <= 0) return [];
    let entries;
    try {
      entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
    } catch (err) {
      return [];
    }
    if (!ctx) ctx = await loadIgnoreCtx(dirPath);
    const items = [];
    for (const entry of entries) {
      if (budget.left <= 0) break;
      if (entry.name.startsWith(TMP_PREFIX)) continue;
      budget.left--;
      const fullPath = path.join(dirPath, entry.name);
      const rel = path.relative(ctx.root, fullPath);
      if (entry.isDirectory()) {
        const hidden = hiddenPath(ctx, rel, true);
        const deepEnough = currentDepth >= maxDepth;
        const children = hidden || deepEnough ? [] : await scanDirectory(fullPath, budget, maxDepth, currentDepth + 1, ctx);
        const item = {
          id: fullPath,
          name: entry.name,
          path: fullPath,
          type: 'folder',
          isOpen: currentDepth < 1 && !hidden,
          children
        };
        if (hidden) item.ignored = true;
        // İçi okunmadı (gizli/ignore'lu, derinlik sınırı) ya da bütçe tükenip yarım kaldı: açılınca yüklenir
        if (hidden || deepEnough || budget.left <= 0) item.lazy = true;
        items.push(item);
      } else {
        const ext = path.extname(entry.name).toLowerCase().replace('.', '');
        const item = { id: fullPath, name: entry.name, path: fullPath, type: 'file', language: languageFromExt(ext) };
        if (hiddenPath(ctx, rel, false)) item.ignored = true;
        items.push(item);
      }
    }
    return items.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'folder' ? -1 : 1;
    });
  }

  function languageFromExt(ext) {
    const map = {
      js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript',
      ts: 'typescript', tsx: 'typescript', html: 'html', htm: 'html',
      css: 'css', scss: 'css', sass: 'css', less: 'css', json: 'json',
      cs: 'csharp', php: 'php', rb: 'ruby', lua: 'lua',
      md: 'markdown', markdown: 'markdown', py: 'python', rs: 'rust', go: 'go',
      c: 'cpp', cpp: 'cpp', h: 'cpp', hpp: 'cpp', java: 'java', sql: 'sql',
      sh: 'shell', bash: 'shell', zsh: 'shell', ps1: 'shell', yaml: 'yaml', yml: 'yaml', http: 'http', rest: 'http', log: 'log', toml: 'toml', zig: 'zig', kdl: 'kdl'
    };
    return map[ext] || 'plaintext';
  }

  const isAgentWorktree = (parts) => { const i = parts.indexOf('.claude'); return i >= 0 && parts[i + 1] === 'worktrees'; };
  const WATCH_DEBOUNCE_MS = 150;
  const WATCH_MAX_WAIT_MS = 1000; // sürekli değişiklik olsa bile en geç bu sürede bir bildirim gider

  function startFileWatcher(rootPath) {
    stopFileWatcher();
    try {
      let debounceTimer;
      let firstPendingAt = 0;
      const pending = new Set();
      let lastName = '';
      const flush = () => {
        debounceTimer = undefined;
        firstPendingAt = 0;
        const changed = Array.from(pending).slice(0, 200);
        pending.clear();
        if (changed.length && mainWin() && !mainWin().isDestroyed()) {
          mainWin().webContents.send('fs:watch-change', { filename: lastName, rootPath, changed });
        }
      };
      const watcher = fs.watch(rootPath, { recursive: true }, (_eventType, filename) => {
        // node_modules gibi büyük klasörler olay selini tetiklemesin; atomik yazma geçici dosyaları ve kendi yazımlarımız da atlanır
        const name = filename ? String(filename) : '';
        if (name) {
          const parts = name.split(/[\\/]/);
          if (parts.some((part) => WATCH_IGNORED.has(part) || part.startsWith(TMP_PREFIX))) return;
          if (isAgentWorktree(parts)) return; // .claude/worktrees: ajan çalışma ağaçları (tam depo kopyaları) olay seli yaratır
          const full = path.join(rootPath, name);
          if (isSelfWrite(full)) return;
          pending.add(full);
          lastName = name;
        } else {
          lastName = '';
        }
        if (!firstPendingAt) firstPendingAt = Date.now();
        clearTimeout(debounceTimer);
        // Sondan debounce + azami bekleme: aralıksız olay selinde de en geç ~1 sn'de bildirim
        const wait = Math.max(0, Math.min(WATCH_DEBOUNCE_MS, WATCH_MAX_WAIT_MS - (Date.now() - firstPendingAt)));
        debounceTimer = setTimeout(flush, wait);
      });
      // Olay dinleyicisi olmayan 'error' olayı süreci çökertir (ör. izlenen klasör silinirse).
      watcher.on('error', (err) => {
        console.warn('File watcher error:', err);
        if (activeWatcher === watcher) {
          stopFileWatcher();
        }
      });
      activeWatcher = watcher;

      // .git içindeki HEAD/index/refs değişimleri: terminalde veya başka araçta yapılan commit, checkout,
      // fetch anında arayüze yansır (nesne dosyaları yok sayılır).
      const gitDir = path.join(rootPath, '.git');
      let hasGitDir = false;
      try { hasGitDir = fs.statSync(gitDir).isDirectory(); } catch { /* .git yok */ }
      if (hasGitDir) {
        let gitTimer;
        activeGitWatcher = fs.watch(gitDir, { recursive: true }, (_t, filename) => {
          const f = filename ? String(filename).split('\\').join('/') : '';
          if (!/^(HEAD|index|MERGE_HEAD|ORIG_HEAD|FETCH_HEAD|packed-refs|refs\/.*)$/.test(f) || f.endsWith('.lock')) return;
          clearTimeout(gitTimer);
          gitTimer = setTimeout(() => {
            if (mainWin() && !mainWin().isDestroyed()) mainWin().webContents.send('git:changed', { rootPath });
          }, 150);
        });
        activeGitWatcher.on('error', () => {
          try { activeGitWatcher && activeGitWatcher.close(); } catch (e) { /* kapalı */ }
          activeGitWatcher = null;
        });
      }
    } catch (e) {
      console.warn('File watcher could not be attached:', e);
    }
  }

  const pathExists = (p) => fs.promises.access(p).then(() => true, () => false);

  // Son açılan klasörler: yalnız kullanıcının seçtiği klasör yolları, yerelde (userData) saklanır; hiçbir yere gönderilmez.
  // Okuma tek seferde yapılır ve kısa süre paylaşılır (iki bileşenin aynı anda istemesi tek disk turu olur).
  const RECENT_MAX = 8;
  const RECENT_TTL_MS = 1000;
  const recentFile = () => path.join(app.getPath('userData'), 'recent-folders.json');
  let recentRaw = null; // { at, list }
  let recentRawInflight = null;
  let recentView = null; // { at, list } (var olanlar)
  let recentViewInflight = null;

  function readRecent() {
    if (recentRaw && Date.now() - recentRaw.at < RECENT_TTL_MS) return Promise.resolve(recentRaw.list);
    if (!recentRawInflight) {
      recentRawInflight = (async () => {
        let list = [];
        try {
          const parsed = JSON.parse(await fs.promises.readFile(recentFile(), 'utf8'));
          list = Array.isArray(parsed) ? parsed.filter((p) => typeof p === 'string') : [];
        } catch { /* dosya yok/bozuk: boş liste */ }
        recentRaw = { at: Date.now(), list };
        return list;
      })().finally(() => { recentRawInflight = null; });
    }
    return recentRawInflight;
  }

  async function pushRecent(folderPath) {
    await saveRecent([folderPath, ...(await readRecent()).filter((p) => p !== folderPath)].slice(0, RECENT_MAX));
  }

  async function saveRecent(list) {
    recentRaw = { at: Date.now(), list };
    recentView = null;
    try {
      await fs.promises.writeFile(recentFile(), JSON.stringify(list), { mode: 0o600 });
    } catch (e) {
      console.warn('Son klasörler kaydedilemedi:', e);
    }
  }

  async function openWorkspace(folderPath) {
    ctx.getSsh().leaveWorkspace(); // uzak oturum yerel klasöre geçişte kapanır
    let isDir = false;
    if (isValidPath(folderPath)) {
      try { isDir = (await fs.promises.stat(folderPath)).isDirectory(); } catch { /* yok */ }
    }
    if (!isDir) throw new Error('Seçilen klasör bulunamadı veya erişilemiyor.');
    startFileWatcher(folderPath);
    ctx.setRoot(folderPath);
    // Klasör değişince çalışma klasörü MCP sunucuları yeniden uzlaştırılır (yönetici henüz yüklenmediyse atlanır)
    const mcpManager = ctx.getMcp();
    if (mcpManager) { mcpManager.stopAll(); mcpManager.reload(); mcpManager.startAll().catch(() => {}); }
    await pushRecent(folderPath);
    return {
      rootPath: folderPath,
      rootName: path.basename(folderPath),
      trusted: trustModule.isTrusted(folderPath),
      tree: await scanDirectory(folderPath)
    };
  }

  ipcMain.handle('dialog:openFolder', async () => {
    try {
      const result = await dialog.showOpenDialog(mainWin() || undefined, {
        properties: ['openDirectory'],
        title: 'Çalışma Alanı Klasörü Seçin',
        buttonLabel: 'Klasörü Seç'
      });
      if (result.canceled || !result.filePaths.length) return null;
      return await openWorkspace(result.filePaths[0]);
    } catch (err) {
      console.error('Klasör açılamadı:', err);
      return { error: err.message || 'Klasör açılamadı.' };
    }
  });

  ipcMain.handle('workspace:recent', () => {
    if (recentView && Date.now() - recentView.at < RECENT_TTL_MS) return recentView.list;
    if (!recentViewInflight) {
      recentViewInflight = (async () => {
        const list = await readRecent();
        const exists = await Promise.all(list.map(pathExists));
        const view = list.filter((_p, i) => exists[i]).map((p) => ({ path: p, name: path.basename(p) }));
        recentView = { at: Date.now(), list: view };
        return view;
      })().finally(() => { recentViewInflight = null; });
    }
    return recentViewInflight;
  });

  // Son klasörler listesini yönetme: yalnız listeden çıkarır (diskteki klasöre dokunmaz). `null` = tümünü temizle.
  ipcMain.handle('workspace:recent-forget', async (_event, folderPath) => {
    if (folderPath === null) { await saveRecent([]); return { success: true }; }
    if (typeof folderPath !== 'string' || folderPath.length > 4096) return { success: false };
    await saveRecent((await readRecent()).filter((p) => p !== folderPath));
    return { success: true };
  });

  // Yalnız daha önce diyalogla seçilmiş (son klasörler listesindeki) yollar açılır: rastgele yol açılamaz.
  ipcMain.handle('workspace:open', async (_event, folderPath) => {
    if (!isValidPath(folderPath) || !(await readRecent()).includes(folderPath)) return { error: 'not-recent' };
    try {
      return await openWorkspace(folderPath);
    } catch (err) {
      return { error: err.message || 'Klasör açılamadı.' };
    }
  });

  // ---- Metin dosyası okuma: boyut sınırı, ikili tespiti, UTF-8 BOM ----
  const MAX_OPEN_BYTES = 5 * 1024 * 1024;       // varsayılan eşik: üstü 'file-too-large'
  const MAX_OPEN_BYTES_HARD = 64 * 1024 * 1024; // renderer eşiği artırsa bile üst sınır
  const bomFiles = new Set(); // UTF-8 BOM'lu okunan dosyalar: yazarken BOM geri eklenir
  const bomRemember = (p, has) => {
    const k = approvalKey(p);
    if (has) { if (bomFiles.size > 2000) bomFiles.clear(); bomFiles.add(k); } else bomFiles.delete(k);
  };
  const looksBinary = (buf) => {
    const n = Math.min(buf.length, 8000);
    for (let i = 0; i < n; i++) if (buf[i] === 0) return true;
    return false;
  };

  // -> { content } | { error: 'file-too-large' | 'binary-file', size }
  async function readTextFile(filePath, maxBytes = MAX_OPEN_BYTES) {
    const st = await fs.promises.stat(filePath);
    if (!st.isFile()) throw new Error('Bu bir dosya değil.');
    if (st.size > maxBytes) return { error: 'file-too-large', size: st.size };
    const buf = await fs.promises.readFile(filePath);
    if (looksBinary(buf)) return { error: 'binary-file', size: buf.length };
    const hasBom = buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
    bomRemember(filePath, hasBom);
    return { content: buf.toString('utf8', hasBom ? 3 : 0) };
  }

  ipcMain.handle('dialog:openFiles', async () => {
    const result = await dialog.showOpenDialog(mainWin(), {
      properties: ['openFile', 'multiSelections'],
      title: 'Açmak İçin Dosya Seçin'
    });
    if (result.canceled || !result.filePaths.length) return [];

    const files = [];
    for (const filePath of result.filePaths) {
      try {
        const r = await readTextFile(filePath);
        if (r.error) { console.warn('Dosya açılmadı (' + r.error + '):', path.basename(filePath)); continue; }
        approvedFiles.add(approvalKey(filePath));
        const name = path.basename(filePath);
        const ext = path.extname(name).toLowerCase().replace('.', '');
        files.push({
          id: filePath,
          name,
          path: filePath,
          type: 'file',
          content: r.content,
          language: ext === 'ts' ? 'typescript' : ext === 'js' ? 'javascript' : ext
        });
      } catch (e) {
        console.warn('Dosya okunamadı:', path.basename(filePath), e && e.message);
      }
    }
    return files;
  });

  // Önizleme içeriği (HTML) kısa ömürlü kimlikle bellekte tutulur; iframe `nova-preview://<kimlik>/` adresinden yükler. Yalnız ana pencerenin ana çerçevesi yazabilir.
  ipcMain.handle('preview:put', (event, html) => {
    if (!mainWin() || mainWin().isDestroyed() || event.sender !== mainWin().webContents || !event.senderFrame || event.senderFrame.parent) return null;
    return previewStore.put(html);
  });
  ipcMain.handle('preview:drop', (event, id) => {
    if (!mainWin() || mainWin().isDestroyed() || event.sender !== mainWin().webContents) return false;
    previewStore.drop(id);
    return true;
  });

  // Önizleme için yerel varlık (görsel/yazı tipi) → data URL. Yalnız çalışma klasörü (veya diyalogla açılmış dosya), izinli uzantılar, en çok 4 MB.
  const DATA_MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', parquet: 'application/octet-stream', ico: 'image/x-icon', bmp: 'image/bmp', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf' };
  ipcMain.handle('fs:readDataUrl', async (_event, filePath, opts) => {
    try {
      if (typeof filePath === 'string' && ctx.getSsh().isRemote(filePath)) return await ctx.getSsh().fs.readDataUrl(filePath); // uzak görsel: SFTP'den bellekte okunur (16 MB, yalnız görsel uzantıları)
      if (!isValidPath(filePath) || !(insideWorkspace(filePath) || approvedFiles.has(approvalKey(filePath)))) return { success: false, error: 'outside' };
      const mime = DATA_MIME[path.extname(filePath).slice(1).toLowerCase()];
      if (!mime) return { success: false, error: 'type' };
      const st = await fs.promises.stat(filePath);
      // Görsel görüntüleyici (opts.viewer === true) 16 MB'a kadar açar; önizleme varsayılanı 4 MB kalır. Yol/uzantı/kapsam denetimi aynı.
      if (!st.isFile() || st.size > (opts && opts.viewer === true ? 16 : 4) * 1024 * 1024) return { success: false, error: 'size' };
      return { success: true, dataUrl: `data:${mime};base64,${(await fs.promises.readFile(filePath)).toString('base64')}` };
    } catch {
      return { success: false, error: 'read' };
    }
  });

  ipcMain.handle('fs:readDir', async (_event, dirPath, opts) => {
    if (ctx.getSsh().isRemote(dirPath)) return ctx.getSsh().fs.readDir(dirPath);
    if (!withinWorkspace(dirPath)) return [];
    // { shallow: true }: yalnız bu klasörün bir düzeyi (gizli/büyük klasörü açarken; alt klasörler lazy gelir)
    if (opts && opts.shallow === true) return scanDirectory(dirPath, { left: MAX_TREE_NODES }, 0, 0);
    return scanDirectory(dirPath); // yoksa/okunamazsa boş liste döner
  });

  // Okuma: çalışma klasörü içi veya kullanıcının "Dosya Aç" diyaloğuyla seçtiği dosyalar (rastgele yol okunamaz).
  // Başarı: dize (içerik). Başarısız: { success:false, error:'file-too-large', size } | { success:false, error:'binary-file' }.
  // İkinci bağımsız değişken { maxBytes }: eşiği artırır ("yine de aç"); en çok 64 MB.
  ipcMain.handle('fs:readFile', async (_event, filePath, opts) => {
    try {
      if (ctx.getSsh().isRemote(filePath)) return await ctx.getSsh().fs.readFile(filePath, opts);
      if (!(withinWorkspace(filePath) || (isValidPath(filePath) && approvedFiles.has(approvalKey(filePath))))) throw new Error('Yol çalışma klasörü dışında.');
      const req = opts && Number.isFinite(opts.maxBytes) ? opts.maxBytes : MAX_OPEN_BYTES;
      if (opts && opts.optional === true && !fs.existsSync(filePath)) return { success: false, error: 'not-found' }; // isteğe bağlı dosya (ör. .nova/tasks.json) yoksa hata günlüğü yok
      const r = await readTextFile(filePath, Math.min(MAX_OPEN_BYTES_HARD, Math.max(1024, req)));
      if (r.error) return { success: false, error: r.error, size: r.size };
      return r.content;
    } catch (err) {
      throw new Error('Dosya okunamadı: ' + err.message);
    }
  });

  // Büyük dosya (≥5 MB) salt okunur parça okuma: yalnız yerel, çalışma klasörü içi ya da diyalogla onaylı dosya; en çok 256 KB, satır sınırına hizalı (chunk-read.cjs).
  // Yazma yolu yoktur; tüm dosya belleğe alınmaz. Uzak (ssh://) yollar desteklenmez.
  ipcMain.handle('fs:readChunk', async (_event, filePath, offset, length, opts) => {
    try {
      if (typeof filePath !== 'string' || !filePath || filePath.includes('\0')) return { success: false, error: 'invalid' };
      if (ctx.getSsh().isRemote(filePath)) return { success: false, error: 'remote' };
      if (!(withinWorkspace(filePath) || (isValidPath(filePath) && approvedFiles.has(approvalKey(filePath))))) return { success: false, error: 'outside' };
      return await readChunk(filePath, Number(offset), Number(length), { skipPartial: !!(opts && opts.skipPartial === true) });
    } catch (err) {
      return { success: false, error: 'read-failed' };
    }
  });

  // Hex görünümü (GR7): salt okunur ham bayt penceresi; yol kuralları readChunk ile aynı (çalışma alanı ya da onaylı dosya), uzak dosya yok
  ipcMain.handle('fs:readBytes', async (_event, filePath, offset, length) => {
    try {
      if (typeof filePath !== 'string' || !filePath || filePath.includes('\0')) return { success: false, error: 'invalid' };
      if (ctx.getSsh().isRemote(filePath)) return { success: false, error: 'remote' };
      if (!(withinWorkspace(filePath) || (isValidPath(filePath) && approvedFiles.has(approvalKey(filePath))))) return { success: false, error: 'outside' };
      return await readBytes(filePath, offset, length);
    } catch { return { success: false, error: 'read-failed' }; }
  });

  // Atomik yazma: aynı klasörde geçici dosyaya yaz, sonra rename (çökmede dosya kesilmez, ana süreç bloklanmaz).
  // Hedef symlink ise gerçek hedefe yazılır. Windows'ta rename kilit yüzünden başarısız olursa doğrudan yazmaya düşer.
  async function atomicWrite(filePath, data) {
    const target = guards.resolveReal(filePath) || path.resolve(filePath);
    const tmp = path.join(path.dirname(target), `${TMP_PREFIX}${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
    let mode;
    try { mode = (await fs.promises.stat(target)).mode & 0o777; } catch { /* yeni dosya */ }
    try {
      await fs.promises.writeFile(tmp, data, mode === undefined ? { encoding: 'utf8' } : { encoding: 'utf8', mode });
      await fs.promises.rename(tmp, target);
    } catch (err) {
      await fs.promises.rm(tmp, { force: true }).catch(() => {});
      if (err && ['EPERM', 'EBUSY', 'EACCES', 'EXDEV'].includes(err.code)) {
        await fs.promises.writeFile(target, data, 'utf8');
        return;
      }
      throw err;
    }
  }

  // Yazma/silme/oluşturma: yol açık çalışma klasörünün içinde olmalı (yazma için ayrıca diyalogla açılmış dosyalar da olabilir).
  const OUTSIDE = { success: false, error: 'Yol çalışma klasörü dışında.' };
  const writable = (p) => insideWorkspace(p) || (isValidPath(p) && approvedFiles.has(approvalKey(p)));
  ipcMain.handle('fs:writeFile', async (_event, filePath, content) => {
    try {
      if (ctx.getSsh().isRemote(filePath)) return await ctx.getSsh().fs.writeFile(filePath, content);
      if (!writable(filePath) || typeof content !== 'string') return OUTSIDE;
      // Okurken BOM atıldıysa geri eklenir (dosyanın özgün kodlaması korunur)
      const data = bomFiles.has(approvalKey(filePath)) && content.charCodeAt(0) !== 0xFEFF ? '\uFEFF' + content : content;
      markSelfWrite(filePath);
      await localHistory.snapshot(filePath, data); // F-07: eski içerik yerel geçmişe (hata fırlatmaz, kaydı engellemez)
      await atomicWrite(filePath, data);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fs:createFile', async (_event, filePath) => {
    try {
      if (ctx.getSsh().isRemote(filePath)) return await ctx.getSsh().fs.createFile(filePath);
      if (!insideWorkspace(filePath)) return OUTSIDE;
      try {
        await fs.promises.writeFile(filePath, '', { encoding: 'utf8', flag: 'wx' }); // varsa dokunma
      } catch (e) {
        if (!e || e.code !== 'EEXIST') throw e;
      }
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fs:createFolder', async (_event, folderPath) => {
    try {
      if (ctx.getSsh().isRemote(folderPath)) return await ctx.getSsh().fs.createFolder(folderPath);
      if (!insideWorkspace(folderPath)) return OUTSIDE;
      await fs.promises.mkdir(folderPath, { recursive: true });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Silme (B-04): varsayılan olarak çöp kutusuna taşınır (geri alınabilir). Çöp kutusu başarısızsa { trashFailed: true } döner;
  // arayüz kullanıcıdan onay alırsa `{ permanent: true }` ile kalıcı silme istenir. Tek dosya silinirse yerel geçmişe de anlık görüntü alınır (F-07).
  ipcMain.handle('fs:deleteItem', async (_event, targetPath, opts) => {
    try {
      if (ctx.getSsh().isRemote(targetPath)) return await ctx.getSsh().fs.deleteItem(targetPath, opts);
      if (!insideWorkspaceLink(targetPath)) return OUTSIDE; // kök klasörün kendisi de silinemez; symlink ise bağın kendisi silinir
      try { if ((await fs.promises.lstat(targetPath)).isFile()) await localHistory.snapshot(targetPath, undefined, 'delete'); } catch { /* yok/okunamaz */ }
      if (opts && opts.permanent === true) {
        await fs.promises.rm(targetPath, { recursive: true, force: true });
        return { success: true, trashed: false };
      }
      try {
        await shell.trashItem(path.resolve(targetPath));
        return { success: true, trashed: true };
      } catch (e) {
        return { success: false, trashFailed: true, error: e && e.message ? e.message : 'trash-failed' };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('fs:renameItem', async (_event, oldPath, newPath) => {
    try {
      if (ctx.getSsh().isRemote(oldPath) || ctx.getSsh().isRemote(newPath)) return await ctx.getSsh().fs.renameItem(oldPath, newPath); // karışık yerel/uzak reddedilir
      if (!insideWorkspaceLink(oldPath) || !insideWorkspaceLink(newPath)) return { success: false, error: 'Yol çalışma klasörü dışında.' };
      if (path.resolve(newPath).toLowerCase().startsWith(path.resolve(oldPath).toLowerCase() + path.sep)) return { success: false, error: 'Klasör kendi içine taşınamaz.' };
      const samePathDifferentCase = path.resolve(oldPath).toLowerCase() === path.resolve(newPath).toLowerCase();
      if (!samePathDifferentCase && await pathExists(newPath)) return { success: false, error: 'Aynı adlı bir öğe zaten var.' };
      await fs.promises.rename(oldPath, newPath);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Çoğalt (gezgin bağlam menüsü): yalnız yerel, çalışma klasörü içinde; var olanı ezmez, klasörü kendi içine kopyalamaz.
  // Üst düzey sembolik bağ kopyalanmaz; klasör içindeki bağlar olduğu gibi (içeriği değil bağın kendisi) kopyalanır, böylece çalışma klasörü dışı veri sızmaz.
  ipcMain.handle('fs:copyItem', async (_event, srcPath, destPath) => {
    try {
      if (typeof srcPath !== 'string' || typeof destPath !== 'string') return { success: false, error: 'Geçersiz yol.' };
      if (ctx.getSsh().isRemote(srcPath) || ctx.getSsh().isRemote(destPath)) return await ctx.getSsh().fs.copyItem(srcPath, destPath); // karışık yerel/uzak ssh tarafında reddedilir
      if (!insideWorkspace(srcPath) || !insideWorkspace(destPath)) return OUTSIDE;
      const src = path.resolve(srcPath);
      const dest = path.resolve(destPath);
      const lo = (p) => p.toLowerCase();
      if (lo(dest) === lo(src) || lo(dest).startsWith(lo(src) + path.sep)) return { success: false, error: 'Klasör kendi içine kopyalanamaz.' };
      if (await pathExists(dest)) return { success: false, error: 'Aynı adlı bir öğe zaten var.' };
      if ((await fs.promises.lstat(src)).isSymbolicLink()) return { success: false, error: 'Sembolik bağ kopyalanamaz.' };
      await fs.promises.cp(src, dest, { recursive: true, errorOnExist: true, force: false, verbatimSymlinks: true });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // İçeri aktar (gezgin bağlam menüsü): dosyaları ANA SÜREÇİN açtığı yerel seçiciyle seçtirir ve çalışma klasöründeki hedefe kopyalar.
  // Neden seçici: sürükle-bırakla gelen yolu ana süreç doğrulayamaz (arayüz sahte yol gönderip makinedeki herhangi bir dosyayı çalışma klasörüne
  // kopyalatabilirdi); seçiciyi yalnız ana süreç açabildiği için kaynak kullanıcının bilinçli seçimidir. Var olanı ezmez, sembolik bağ ve
  // gizli dosya (anahtar, .env...) kopyalanmaz, toplam boyut ve öğe sayısı sınırlıdır.
  const lowerPath = (p) => p.toLowerCase();
  const IMPORT_MAX_BYTES = 500 * 1024 * 1024;
  const IMPORT_MAX_ITEMS = 2000;
  async function treeStats(p, acc) {
    const st = await fs.promises.lstat(p);
    if (st.isSymbolicLink()) { acc.links++; return; }
    if (SECRET_FILE.test(p)) { acc.secret++; return; }
    acc.items++;
    if (st.isDirectory()) { for (const e of await fs.promises.readdir(p)) { if (acc.items > IMPORT_MAX_ITEMS) return; await treeStats(path.join(p, e), acc); } }
    else acc.bytes += st.size;
  }
  ipcMain.handle('fs:importFiles', async (_event, targetDir) => {
    try {
      if (typeof targetDir !== 'string' || ctx.getSsh().isRemote(targetDir)) return { success: false, error: 'Desteklenmiyor.' };
      if (!withinWorkspace(targetDir)) return OUTSIDE; // kökün kendisi de geçerli hedef (içeri aktarmanın ana kullanımı)
      const dest = path.resolve(targetDir);
      if (!(await fs.promises.stat(dest)).isDirectory()) return { success: false, error: 'Hedef klasör değil.' };
      const picked = await dialog.showOpenDialog(mainWin(), { properties: ['openFile', 'openDirectory', 'multiSelections'], title: 'İçeri Aktarılacak Dosya veya Klasörler' });
      if (picked.canceled || !picked.filePaths.length) return { success: true, copied: [], skipped: 0 };
      const copied = [];
      let skipped = 0;
      const total = { items: 0, bytes: 0, links: 0, secret: 0 };
      for (const src of picked.filePaths) await treeStats(src, total);
      if (total.items > IMPORT_MAX_ITEMS || total.bytes > IMPORT_MAX_BYTES) return { success: false, error: 'Seçim çok büyük (en çok ' + IMPORT_MAX_ITEMS + ' öğe, 500 MB).' };
      for (const src of picked.filePaths) {
        const name = path.basename(src);
        const to = path.join(dest, name);
        const st = await fs.promises.lstat(src);
        if (st.isSymbolicLink() || SECRET_FILE.test(src) || lowerPath(dest + path.sep).startsWith(lowerPath(src + path.sep)) || await pathExists(to)) { skipped++; continue; }
        await fs.promises.cp(src, to, { recursive: true, errorOnExist: true, force: false, verbatimSymlinks: true, filter: async (s) => !SECRET_FILE.test(s) && !(await fs.promises.lstat(s)).isSymbolicLink() });
        copied.push(to);
      }
      return { success: true, copied, skipped: skipped + total.links + total.secret };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Gezgin sıralaması (son değiştirilen / boyut): yalnız istenen yolların mtime ve boyutu; ağaç taramasına stat eklenmez (büyük depolarda yavaşlamasın).
  ipcMain.handle('fs:statMany', async (_event, paths) => {
    try {
      if (!Array.isArray(paths) || paths.length > 5000 || paths.some((p) => typeof p !== 'string')) return { success: false, error: 'Geçersiz istek.' };
      const out = {};
      for (const p of paths) {
        if (ctx.getSsh().isRemote(p)) {
          if (Object.keys(out).length >= 1000) continue; // uzakta her yol bir ağ turu: üst sınır
          const r = await ctx.getSsh().fs.statItem(p);
          if (r.success) out[p] = [Math.round(r.mtimeMs), r.isDir ? 0 : r.size];
          continue;
        }
        if (!withinWorkspace(p)) continue;
        try { const st = await fs.promises.lstat(p); out[p] = [Math.round(st.mtimeMs), st.isDirectory() ? 0 : st.size]; } catch { /* kayıp dosya atlanır */ }
      }
      return { success: true, stats: out };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Zip'le / Zip'i çıkar (gezgin bağlam menüsü): yalnız yerel ve çalışma klasörü içi; var olanı ezmez (benzersiz ad üretir).
  // Zip'lerken sembolik bağ ve gizli dosya (SECRET_FILE) atlanır; çıkarırken zip-slip, bomba, şifreli, zip64 ve sembolik bağ denetimi zip.cjs'te.
  async function uniquePath(p) {
    if (!(await pathExists(p))) return p;
    const ext = path.extname(p); const stem = p.slice(0, p.length - ext.length);
    for (let i = 2; i < 1000; i++) { const c = `${stem} (${i})${ext}`; if (!(await pathExists(c))) return c; }
    throw new Error('Benzersiz ad üretilemedi.');
  }
  async function collectForZip(abs, rel, out, acc) {
    const st = await fs.promises.lstat(abs);
    if (st.isSymbolicLink() || SECRET_FILE.test(abs)) { acc.skipped++; return; }
    if (acc.count++ > zip.LIMITS.entries) throw new Error('Çok fazla öğe (en çok ' + zip.LIMITS.entries + ').');
    if (st.isDirectory()) {
      out.push({ name: rel + '/', data: Buffer.alloc(0) });
      for (const e of await fs.promises.readdir(abs)) await collectForZip(path.join(abs, e), rel + '/' + e, out, acc);
    } else {
      if (st.size > zip.LIMITS.single) throw new Error('Dosya çok büyük: ' + path.basename(abs));
      acc.bytes += st.size;
      if (acc.bytes > zip.LIMITS.total) throw new Error('Toplam boyut çok büyük (en çok 500 MB).');
      out.push({ name: rel, data: await fs.promises.readFile(abs) });
    }
  }
  ipcMain.handle('fs:zipItems', async (_event, paths) => {
    try {
      if (!Array.isArray(paths) || !paths.length || paths.length > 200 || paths.some((p) => typeof p !== 'string')) return { success: false, error: 'Geçersiz seçim.' };
      if (paths.some((p) => ctx.getSsh().isRemote(p))) return { success: false, error: 'Uzak sunucuda zip desteklenmiyor.' };
      if (!paths.every((p) => insideWorkspace(p))) return OUTSIDE;
      const abs = paths.map((p) => path.resolve(p));
      const dir = path.dirname(abs[0]);
      if (!abs.every((p) => path.dirname(p) === dir)) return { success: false, error: 'Öğeler aynı klasörde olmalı.' };
      const out = []; const acc = { count: 0, bytes: 0, skipped: 0 };
      for (const p of abs) await collectForZip(p, path.basename(p), out, acc);
      if (!out.length) return { success: false, error: 'Zip\'lenecek öğe yok.' };
      const base = abs.length === 1 ? path.basename(abs[0]).replace(/\.[^.]+$/, (m) => (fs.statSync(abs[0]).isDirectory() ? m : '')) : path.basename(dir) || 'arsiv';
      const target = await uniquePath(path.join(dir, base + '.zip'));
      await fs.promises.writeFile(target, zip.createZip(out), { flag: 'wx' });
      return { success: true, path: target, count: out.filter((e) => !e.name.endsWith('/')).length, skipped: acc.skipped };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
  ipcMain.handle('fs:unzip', async (_event, zipPath) => {
    try {
      if (typeof zipPath !== 'string' || ctx.getSsh().isRemote(zipPath)) return { success: false, error: 'Desteklenmiyor.' };
      if (!insideWorkspace(zipPath) || !/\.zip$/i.test(zipPath)) return OUTSIDE;
      const src = path.resolve(zipPath);
      const st = await fs.promises.lstat(src);
      if (!st.isFile() || st.isSymbolicLink() || st.size > zip.LIMITS.total) return { success: false, error: 'Geçersiz ya da çok büyük zip.' };
      let parsed;
      try { parsed = zip.readZip(await fs.promises.readFile(src)); } catch (e) { return { success: false, error: String(e.message).startsWith('zip-') ? e.message : 'Zip okunamadı.' }; }
      const destDir = await uniquePath(path.join(path.dirname(src), path.basename(src).replace(/\.zip$/i, '')));
      await fs.promises.mkdir(destDir);
      let files = 0;
      for (const e of parsed.entries) {
        const target = path.resolve(destDir, e.name);
        const rel = path.relative(destDir, target);
        if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('zip-unsafe-path'); // ikinci savunma hattı
        if (e.isDir) { await fs.promises.mkdir(target, { recursive: true }); continue; }
        if (SECRET_FILE.test(target)) continue;
        await fs.promises.mkdir(path.dirname(target), { recursive: true });
        await fs.promises.writeFile(target, e.data, { flag: 'wx' });
        files++;
      }
      return { success: true, path: destDir, files, skipped: parsed.skipped };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Özellikler (gezgin bağlam menüsü): salt okunur; boyut, değiştirilme tarihi, klasörde doğrudan öğe sayısı. Yalnız yerel ve çalışma klasörü içi; içerik okunmaz.
  ipcMain.handle('fs:statItem', async (_event, target) => {
    try {
      if (typeof target !== 'string') return { success: false, error: 'Geçersiz yol.' };
      if (ctx.getSsh().isRemote(target)) return await ctx.getSsh().fs.statItem(target);
      if (!insideWorkspaceLink(target)) return OUTSIDE;
      const st = await fs.promises.lstat(path.resolve(target));
      const out = { success: true, isDir: st.isDirectory(), isLink: st.isSymbolicLink(), size: st.size, mtimeMs: st.mtimeMs };
      if (st.isDirectory()) out.entries = (await fs.promises.readdir(path.resolve(target))).length;
      return out;
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  // Dosya gezgininde göster (Windows Gezgini / Finder): yalnız çalışma klasörü içindeki var olan yollar
  ipcMain.handle('app:reveal', async (_event, target) => {
    try {
      if (!isValidPath(target) || !(await pathExists(target))) return { success: false };
      if (!withinWorkspace(target)) return { success: false };
      shell.showItemInFolder(path.resolve(target));
      return { success: true };
    } catch {
      return { success: false };
    }
  });

  // Çalışma klasörü içi ya da diyalogla onaylı dosya mı (salt okunur görüntüleyiciler için)
  const isAllowedFile = (p) => isValidPath(p) && (insideWorkspace(p) || approvedFiles.has(approvalKey(p)));

  return { isAllowedFile, IGNORED_DIRS, TMP_PREFIX, MAX_TREE_NODES, languageFromExt, scanDirectory, startFileWatcher, stopFileWatcher, openWorkspace, readRecent, pathExists };
}

module.exports = { create };
