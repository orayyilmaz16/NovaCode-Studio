'use strict';
// Yerel eklenti çalışma ortamının ANA SÜREÇ tarafı (tasarım: docs/brain/details/eklenti-api-tasarimi.md, kural: security-kvkk.md).
// Parçalar:
//  • `nova-ext:` özel protokolü: YALNIZ iki sabit dosya sunar (çerçeve sayfası + önyükleme betiği), başlıkla sıkı CSP (ağ yok, uzak betik yok).
//    Eklenti kodu protokolden değil, burada doğrulanıp IPC ile gelir; böylece onaylanan bayt ile çalışan bayt aynıdır (TOCTOU yok).
//  • Yükleyici: `.nova/extensions/<ad>/` yalnız çalışma klasörü içinden, sembolik bağ/junction reddi (gerçek yol eşitliği), boyut sınırı, SHA-256 özeti.
//  • Onay deposu (userData/ext-consent.json): klasör + eklenti adı → kod özeti. Yalnız kullanıcı penceresinden gelen onay yazılır; yönetici/otomatik onay yok.
//  • İmza (24.12.2026): `SIGNATURE.json` varsa paket doğrulanır (Ed25519 + dosya özetleri); yazar anahtarı yerel TOFU ile onay deposunda tutulur, imzasız klasör "geliştirici modu"dur.
//  • IPC: extsb:enable | scan | approve | revoke | load | canRead | watch (dar fs.watch; olay → extsb:changed {names}). Hepsi: ayar açık + klasör güvenilir + yerel (ssh değil) olmadıkça reddedilir.
// Eklenti verisi cihazdan çıkmaz: çerçeve ağ isteği yapamaz (connect-src 'none'). Kişisel veri: yalnız klasör yolu + eklenti adı + özet (yerel, 0600).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const sig = require('./ext-signature.cjs'); // imza doğrulama çekirdeği (tek kaynak; araç scripts/nova-ext.mjs aynı modülü kullanır)

const EXT_SCHEME = 'nova-ext';
const FRAME_HOST = 'frame';
// Her eklenti kendi konağında (`frame-<ad>`) yüklenir: Chromium konak başına ayrı işlem verir → eklentiler birbirinden işlem düzeyinde yalıtılır ve bellek/CPU eklenti başına ölçülebilir.
const FRAME_HOST_RE = /^frame(?:-[a-z0-9][a-z0-9-]{0,39})?$/;
const SCHEME_REGISTRATION = { scheme: EXT_SCHEME, privileges: { standard: true, secure: true } };

// Tek kaynak: src/services/extSandboxPolicy.ts (EXT_LIMITS / NAME_RE / MAIN_RE). Testi eşitliği denetler (scripts/tests/ext-sandbox-host.test.cjs).
const LIMITS = { manifestBytes: 16 * 1024, codeBytes: 128 * 1024, messageBytes: 64 * 1024, maxScan: 20, maxConsents: 200 };
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const WATCH_DEBOUNCE_MS = 150;
const MAIN_RE = /^[A-Za-z0-9_-][A-Za-z0-9_./-]{0,78}\.js$/;

// CSP BAŞLIKLA gelir (meta değil), ebeveynden devralınmaz. script-src yalnız nova-ext: (satır içi/eval/blob betik yok); worker-src yalnız blob:
// (çerçevenin kendi oluşturduğu Worker; kod Blob'tan çalışır, Blob betiği worker-src ile denetlenir); ağ, görsel, stil, iç çerçeve, form yok.
// `sandbox allow-scripts`: başlıkla da zorlanır (çerçeve başka yerden gömülse bile opak köken).
const EXT_CSP = [
  "default-src 'none'",
  'script-src nova-ext:',
  'worker-src blob:',
  "connect-src 'none'",
  "img-src 'none'",
  "style-src 'none'",
  "font-src 'none'",
  "media-src 'none'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  'sandbox allow-scripts'
].join('; ');

// ---------- Çerçevenin ana iş parçacığı (iframe içinde; yalnız aktarıcı) ----------
// Eklenti kodu BURADA çalışmaz: Worker'a verilir. Çerçeve ↔ ebeveyn arasında yalnız DİZE (JSON) geçer; yapılandırılmış kopya/nesne yok.
/* eslint-disable */
function frameBoot(WORKER_BOOT, MAX) {
  'use strict';
  var worker = null;
  var started = false;
  var up = function (s) { try { parent.postMessage(s, '*'); } catch (e) { /* ebeveyn yok */ } };
  window.addEventListener('message', function (ev) {
    if (ev.source !== parent || typeof ev.data !== 'string' || ev.data.length > MAX.inBytes) return;
    if (!started) {
      var m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (!m || m.t !== 'init' || typeof m.code !== 'string' || m.code.length > MAX.codeBytes) return;
      started = true;
      try {
        var code = m.code.charCodeAt(0) === 0xfeff ? m.code.slice(1) : m.code;
        var src = '(function(){var run=(' + WORKER_BOOT + ')();run(function(nova){"use strict";\n' + code + '\n});})();';
        var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
        worker = new Worker(url);
        worker.onmessage = function (e) { var d = e.data; if (typeof d === 'string' && d.length <= MAX.outBytes) up(d); };
        worker.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); up('{"t":"crash"}'); };
        worker.onmessageerror = function () { up('{"t":"crash"}'); };
      } catch (err) { up('{"t":"crash"}'); }
      return;
    }
    if (worker) { try { worker.postMessage(ev.data); } catch (e) { up('{"t":"crash"}'); } }
  });
}

// ---------- Worker önyüklemesi (Worker içinde, eklenti kodundan ÖNCE) ----------
// İkinci savunma katmanı: CSP ana engeldir. Burada izin listesi dışındaki her genel ad (fetch, XMLHttpRequest, WebSocket, importScripts,
// indexedDB, caches, Worker, navigator…) global zincirden silinir; eklentiye yalnız `nova` verilir.
function workerBoot() {
  'use strict';
  var g = self;
  var post = g.postMessage.bind(g);
  var listen = g.addEventListener.bind(g);
  var J = JSON;
  var KEEP = Object.create(null);
  ('Object Function Array Number parseFloat parseInt Infinity NaN undefined Boolean String Symbol Date Promise RegExp Error AggregateError EvalError RangeError ReferenceError SyntaxError TypeError URIError globalThis JSON Math Intl ArrayBuffer Uint8Array Int8Array Uint16Array Int16Array Uint32Array Int32Array Float32Array Float64Array Uint8ClampedArray BigUint64Array BigInt64Array DataView Map BigInt Set WeakMap WeakSet Proxy Reflect FinalizationRegistry WeakRef decodeURI decodeURIComponent encodeURI encodeURIComponent escape unescape isFinite isNaN console Iterator ' +
    'self constructor addEventListener removeEventListener dispatchEvent setTimeout clearTimeout setInterval clearInterval queueMicrotask structuredClone TextEncoder TextDecoder atob btoa URL URLSearchParams Event EventTarget').split(' ').forEach(function (n) { KEEP[n] = 1; });
  var o = g;
  for (var depth = 0; o && o !== Object.prototype && depth < 8; depth++) {
    var names = Object.getOwnPropertyNames(o);
    for (var i = 0; i < names.length; i++) {
      var n = names[i];
      if (KEEP[n]) continue;
      try { delete o[n]; } catch (e) { /* silinemeyen */ }
      if (Object.prototype.hasOwnProperty.call(o, n)) { try { Object.defineProperty(o, n, { value: undefined, configurable: false, writable: false }); } catch (e2) { /* yapılamaz */ } }
    }
    o = Object.getPrototypeOf(o);
  }
  var handlers = new Map();
  var calls = new Map();
  var nextId = 1;
  var send = function (m) { post(J.stringify(m)); };
  var rpc = function (method, args) {
    return new Promise(function (res, rej) {
      var id = nextId++;
      calls.set(id, { res: res, rej: rej });
      send({ t: 'call', id: id, method: method, args: args });
    });
  };
  var nova = Object.freeze({
    commands: Object.freeze({
      register: function (id, fn) {
        if (typeof id !== 'string' || typeof fn !== 'function') throw new TypeError('commands.register(id, handler)');
        handlers.set(id, fn);
      }
    }),
    window: Object.freeze({ showMessage: function (text) { return rpc('window.showMessage', [String(text)]); } }),
    workspace: Object.freeze({ readActiveFileText: function () { return rpc('workspace.readActiveFileText', []); } })
  });
  listen('message', function (ev) {
    var d = ev.data;
    if (typeof d !== 'string') return;
    var m;
    try { m = J.parse(d); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'result') {
      var c = calls.get(m.id);
      if (!c) return;
      calls.delete(m.id);
      if (m.ok === true) c.res(m.value); else c.rej(new Error(String(m.error || 'error')));
    } else if (m.t === 'ping') {
      if (typeof m.n !== 'number') return;
      send({ t: 'pong', n: m.n }); // yalnız yanıt: gecikme olay döngüsünün tıkalı olup olmadığını gösterir (bellek/CPU ana süreçten ölçülür)
    } else if (m.t === 'run') {
      var h = handlers.get(m.command);
      var id = m.id;
      if (!h) { send({ t: 'fail', id: id, reason: 'no-handler' }); return; }
      Promise.resolve().then(function () { return h(); }).then(
        function () { send({ t: 'done', id: id }); },
        function (e) { send({ t: 'fail', id: id, reason: String((e && e.message) || e).slice(0, 200) }); }
      );
    }
  });
  return function entry(fn) {
    try { fn(nova); send({ t: 'ready' }); } catch (e) { send({ t: 'crash' }); }
  };
}
/* eslint-enable */

const BOOT_JS = `(${frameBoot.toString()})(${JSON.stringify(workerBoot.toString())},${JSON.stringify({ inBytes: 4 * 1024 * 1024, codeBytes: LIMITS.codeBytes, outBytes: LIMITS.messageBytes })});\n`;
const FRAME_HTML = '<!doctype html><html><head><meta charset="utf-8"><title>nova-ext</title></head><body><script src="boot.js"></script></body></html>';

/** İstek → { status, headers, body }. Yalnız GET/HEAD, yalnız `nova-ext://frame[-<ad>]/frame.html` ve `/boot.js`; geri kalan her şey 404. */
function extResponse(rawUrl, method = 'GET') {
  const plain = (status) => ({ status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': EXT_CSP }, body: '' });
  let u;
  try { u = new URL(rawUrl); } catch { return plain(400); }
  if (u.protocol !== `${EXT_SCHEME}:` || u.username || u.password || u.port || u.search || u.hash) return plain(400);
  if (method !== 'GET' && method !== 'HEAD') return plain(405);
  if (!FRAME_HOST_RE.test(u.hostname)) return plain(404);
  let type, body;
  if (u.pathname === '/frame.html') { type = 'text/html; charset=utf-8'; body = FRAME_HTML; }
  else if (u.pathname === '/boot.js') { type = 'text/javascript; charset=utf-8'; body = BOOT_JS; }
  else return plain(404);
  return {
    status: 200,
    headers: {
      'content-type': type,
      'content-security-policy': EXT_CSP,
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer'
    },
    body: method === 'HEAD' ? '' : body
  };
}

// ---------- Yükleyici ----------
const lower = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
const isUrlLike = (p) => /^[a-z][a-z0-9+.-]*:\/\//i.test(p);

class ExtLoadError extends Error { constructor(code) { super(code); this.code = code; } }

/** Kök içindeki dosyayı güvenle okur: dosya olmalı, sembolik bağ/junction olmamalı (gerçek yol = beklenen yol), boyut sınırı. */
function readVerifiedFile(rootReal, parts, maxBytes) {
  const abs = path.join(rootReal, ...parts);
  let st;
  try { st = fs.lstatSync(abs); } catch { throw new ExtLoadError('missing'); }
  if (st.isSymbolicLink() || !st.isFile()) throw new ExtLoadError('not-file');
  let real;
  try { real = fs.realpathSync(abs); } catch { throw new ExtLoadError('missing'); }
  if (lower(real) !== lower(abs)) throw new ExtLoadError('link');
  if (st.size > maxBytes) throw new ExtLoadError('too-large');
  const fd = fs.openSync(abs, 'r');
  try {
    const buf = Buffer.alloc(Math.min(st.size, maxBytes) + 1);
    const n = fs.readSync(fd, buf, 0, buf.length, 0);
    if (n > maxBytes) throw new ExtLoadError('too-large');
    return buf.subarray(0, n);
  } finally { fs.closeSync(fd); }
}

const mainParts = (main) => (typeof main === 'string' && MAIN_RE.test(main) && !main.split('/').some((s) => s === '' || s === '.' || s === '..') ? main.split('/') : null);

/** Çalışma klasörü gerçek yolu; yerel olmayan/yok ise null. */
function realRoot(root) {
  if (typeof root !== 'string' || !root || isUrlLike(root)) return null;
  try { return fs.realpathSync(root); } catch { return null; }
}

/** Bir eklentinin manifest + kod baytlarını okur, özetini hesaplar. Hata: ExtLoadError. */
function readExtension(rootReal, dir) {
  if (typeof dir !== 'string' || !NAME_RE.test(dir)) throw new ExtLoadError('name');
  const base = ['.nova', 'extensions', dir];
  const mBuf = readVerifiedFile(rootReal, [...base, 'extension.json'], LIMITS.manifestBytes);
  let manifest;
  try { manifest = JSON.parse(mBuf.toString('utf8').replace(/^\uFEFF/, '')); } catch { throw new ExtLoadError('manifest-json'); }
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest) || manifest.name !== dir) throw new ExtLoadError('manifest-name');
  const parts = mainParts(manifest.main);
  if (!parts) throw new ExtLoadError('main');
  const cBuf = readVerifiedFile(rootReal, [...base, ...parts], LIMITS.codeBytes);
  const digest = crypto.createHash('sha256').update(mBuf).update('\0').update(cBuf).digest('hex');
  return { manifest, manifestBytes: mBuf.length, code: cBuf.toString('utf8'), digest };
}

// ---------- Onay deposu ----------
function createConsentStore(dirFn, folderKeyFn) {
  let cache = null;
  const file = () => path.join(dirFn(), 'ext-consent.json');
  const load = () => {
    if (cache) return cache;
    let items = {};
    try {
      const j = JSON.parse(fs.readFileSync(file(), 'utf8'));
      if (j && j.items && typeof j.items === 'object') {
        for (const [k, v] of Object.entries(j.items).slice(0, LIMITS.maxConsents)) {
          if (v && typeof v.digest === 'string' && /^[0-9a-f]{64}$/.test(v.digest)) {
            const it = { digest: v.digest, name: String(v.name || '').slice(0, 40), version: String(v.version || '').slice(0, 20) };
            // İmzalı onay: yazar anahtarı parmak izi (TOFU) + paket özeti; üçü birlikte geçerli olmalı, aksi hâlde imzasız kayıt sayılır
            if (typeof v.keyId === 'string' && /^[0-9a-f]{64}$/.test(v.keyId) && typeof v.pkgDigest === 'string' && /^[0-9a-f]{64}$/.test(v.pkgDigest)) { it.keyId = v.keyId; it.pkgDigest = v.pkgDigest; it.publisher = String(v.publisher || '').slice(0, 60); }
            items[k] = it;
          }
        }
      }
    } catch { items = {}; }
    cache = { items };
    return cache;
  };
  const save = () => { try { fs.writeFileSync(file(), JSON.stringify({ v: 1, items: cache.items }), { mode: 0o600 }); } catch { /* yazılamadı: bu oturumda geçerli */ } };
  const key = (root, dir) => `${folderKeyFn(root)}|${dir}`;
  return {
    get: (root, dir) => (load().items[key(root, dir)] || null),
    set(root, dir, info) {
      const st = load();
      st.items[key(root, dir)] = info;
      const keys = Object.keys(st.items);
      for (const k of keys.slice(0, Math.max(0, keys.length - LIMITS.maxConsents))) delete st.items[k];
      save();
    },
    remove(root, dir) {
      const st = load();
      let n = 0;
      const prefix = `${folderKeyFn(root)}|`;
      for (const k of Object.keys(st.items)) if (dir ? k === key(root, dir) : k.startsWith(prefix)) { delete st.items[k]; n++; }
      if (n) save();
      return n;
    },
    _reset() { cache = null; }
  };
}

// ---------- IPC ----------
/**
 * Bağımlılıklar: ipcMain, protocol, appVersion (imza minAppVersion denetimi; yoksa atlanır), getRoot, isTrusted(root), isRemote(root), userDir(), folderKey(root), insideWorkspace(path), isValidPath(path), secretFile (RegExp).
 * Dönen nesne testte (sahte bağımlılıklarla) kullanılır.
 */
function create(deps) {
  const consent = createConsentStore(deps.userDir, deps.folderKey);
  let enabled = false;
  let handled = false;

  // Her IPC çağrısı için ortak kapı: ayar açık, klasör var ve yerel, güvenilir.
  const gate = () => {
    if (!enabled) return { ok: false, reason: 'disabled' };
    const root = deps.getRoot();
    if (!root) return { ok: false, reason: 'no-folder' };
    if (isUrlLike(root) || deps.isRemote(root)) return { ok: false, reason: 'remote' };
    if (!deps.isTrusted(root)) return { ok: false, reason: 'untrusted' };
    const real = realRoot(root);
    if (!real) return { ok: false, reason: 'no-folder' };
    return { ok: true, root, real };
  };

  function setEnabled(on) {
    enabled = on === true;
    if (!enabled) stopWatch();
    if (!deps.protocol) return enabled;
    if (enabled && !handled) {
      deps.protocol.handle(EXT_SCHEME, (request) => {
        const r = extResponse(request.url, request.method);
        return new Response(r.body || null, { status: r.status, headers: r.headers });
      });
      handled = true;
    } else if (!enabled && handled) {
      try { deps.protocol.unhandle(EXT_SCHEME); } catch { /* zaten kapalı */ }
      handled = false;
    }
    return enabled;
  }

  // Paketin imza durumu (her tarama/onay/yüklemede YENİDEN hesaplanır: yerel değişiklik tespiti). state: dev (imzasız) | signed | invalid.
  // TOFU: onay kaydındaki keyId ile karşılaştırılır; anahtar değişirse keyChanged (sessiz geçiş yok, yeniden onay şart).
  function inspectSig(real, root, dir) {
    const pdir = path.join(real, '.nova', 'extensions', dir);
    const c = consent.get(root, dir);
    if (!sig.hasSignature(pdir)) return c && c.keyId ? { state: 'invalid', code: 'signature-removed' } : { state: 'dev' };
    const v = sig.verifyPackage(pdir, { appVersion: deps.appVersion });
    if (!v.ok) return { state: 'invalid', code: v.code };
    const i = v.info;
    if (c && c.keyId === i.keyId && sig.compareVersions(i.version, c.version) < 0) return { state: 'invalid', code: 'downgrade' }; // sürüm düşürme
    const keyChanged = !!(c && c.keyId && c.keyId !== i.keyId);
    return { state: 'signed', publisher: i.publisher, keyId: i.keyId, version: i.version, pkgDigest: i.pkgDigest, firstSeen: !(c && c.keyId), keyChanged };
  }
  const publicSig = (s) => (s.state === 'signed' ? { state: 'signed', publisher: s.publisher, keyId: s.keyId, version: s.version, firstSeen: s.firstSeen, keyChanged: s.keyChanged } : s);

  function scan() {
    const g = gate();
    if (!g.ok) return { ok: false, reason: g.reason, items: [] };
    let names = [];
    try {
      const dir = path.join(g.real, '.nova', 'extensions');
      const st = fs.lstatSync(dir);
      if (st.isSymbolicLink() || !st.isDirectory() || lower(fs.realpathSync(dir)) !== lower(dir)) return { ok: true, items: [] };
      names = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && NAME_RE.test(e.name)).map((e) => e.name).sort().slice(0, LIMITS.maxScan);
    } catch { return { ok: true, items: [] }; }
    const items = [];
    for (const dir of names) {
      try {
        const e = readExtension(g.real, dir);
        const c = consent.get(g.root, dir);
        const s = inspectSig(g.real, g.root, dir);
        const approved = !!c && c.digest === e.digest && (s.state === 'dev' ? !c.keyId : s.state === 'signed' && c.keyId === s.keyId && c.pkgDigest === s.pkgDigest);
        items.push({ dir, manifest: e.manifest, manifestBytes: e.manifestBytes, digest: e.digest, approved, sig: publicSig(s) });
      } catch (err) { items.push({ dir, error: err && err.code ? err.code : 'read' }); }
    }
    return { ok: true, items };
  }

  function approve(dir, digest, keyId) {
    const g = gate();
    if (!g.ok) return { ok: false, reason: g.reason };
    if (typeof digest !== 'string' || !/^[0-9a-f]{64}$/.test(digest)) return { ok: false, reason: 'digest' };
    try {
      const e = readExtension(g.real, dir);
      if (e.digest !== digest) return { ok: false, reason: 'changed' };
      const s = inspectSig(g.real, g.root, dir);
      if (s.state === 'invalid') return { ok: false, reason: `sig-${s.code}` };
      const info = { digest, name: String(e.manifest.name), version: String(e.manifest.version) };
      if (s.state === 'signed') {
        // Kullanıcının GÖRDÜĞÜ parmak izi onaylanır: tarama ile onay arasında imza/anahtar değiştiyse onay yazılmaz
        if (typeof keyId !== 'string' || !/^[0-9a-f]{64}$/.test(keyId)) return { ok: false, reason: 'key' };
        if (keyId !== s.keyId) return { ok: false, reason: 'changed' };
        info.keyId = s.keyId; info.pkgDigest = s.pkgDigest; info.publisher = s.publisher;
      } else if (keyId !== undefined && keyId !== null) return { ok: false, reason: 'changed' };
      consent.set(g.root, dir, info);
      return { ok: true };
    } catch (err) { return { ok: false, reason: err && err.code ? err.code : 'read' }; }
  }

  function revoke(dir) {
    const root = deps.getRoot();
    if (!root || (dir !== null && dir !== undefined && (typeof dir !== 'string' || !NAME_RE.test(dir)))) return { ok: false, removed: 0 };
    return { ok: true, removed: consent.remove(root, dir || null) };
  }

  // Kodu yalnız onaylı özetle eşleşiyorsa verir (onaydan sonra dosya değiştiyse ya da onay yoksa verilmez).
  function load(dir) {
    const g = gate();
    if (!g.ok) return { ok: false, reason: g.reason };
    try {
      const e = readExtension(g.real, dir);
      const c = consent.get(g.root, dir);
      const s = inspectSig(g.real, g.root, dir);
      if (s.state === 'invalid') return { ok: false, reason: `sig-${s.code}` }; // imzalı paket değişmiş/bozuk: ÇALIŞMAZ (neden, onay denetiminden önce bildirilir)
      if (!c || c.digest !== e.digest) return { ok: false, reason: 'not-approved' };
      if (s.state === 'signed' ? (c.keyId !== s.keyId || c.pkgDigest !== s.pkgDigest) : !!c.keyId) return { ok: false, reason: 'not-approved' };
      return { ok: true, code: e.code, digest: e.digest };
    } catch (err) { return { ok: false, reason: err && err.code ? err.code : 'read' }; }
  }

  // workspace.read çağrısı için etkin dosya yolu denetimi: çalışma klasörünün İÇİNDE (gerçek yol), gizli dosya değil.
  function canRead(filePath) {
    const g = gate();
    if (!g.ok) return false;
    if (typeof filePath !== 'string' || !deps.isValidPath(filePath) || deps.secretFile.test(filePath)) return false;
    return !!deps.insideWorkspace(filePath);
  }

  // ---- Dar dosya izleme: yalnız doğrulanmış çalışma klasörünün `.nova/extensions` ağacı (ayar açık + eklenti çalışırken renderer ister) ----
  // Olay → yalnız eklenti KLASÖR ADI (NAME_RE) ya da '*' penceremize gider; yol/içerik gitmez. Renderer eklentiyi hemen durdurur ve yeniden tarar.
  let watcher = null;
  let watchTimer = null;
  const pendingNames = new Set();
  function stopWatch() {
    if (watcher) { try { watcher.close(); } catch { /* kapalı */ } watcher = null; }
    if (watchTimer) { clearTimeout(watchTimer); watchTimer = null; }
    pendingNames.clear();
  }
  function flushWatch() {
    watchTimer = null;
    const names = [...pendingNames].slice(0, LIMITS.maxScan + 1);
    pendingNames.clear();
    if (!names.length) return;
    if (!gate().ok) { stopWatch(); return; } // ayar/güven/klasör değişti: izleme biter
    const win = typeof deps.getWindow === 'function' ? deps.getWindow() : null;
    try { if (win && !win.isDestroyed()) win.webContents.send('extsb:changed', { names }); } catch { /* pencere kapanıyor */ }
  }
  function startWatch() {
    stopWatch();
    const g = gate();
    if (!g.ok) return { ok: false, reason: g.reason };
    const dir = path.join(g.real, '.nova', 'extensions');
    try {
      const st = fs.lstatSync(dir);
      if (st.isSymbolicLink() || !st.isDirectory() || lower(fs.realpathSync(dir)) !== lower(dir)) return { ok: false, reason: 'no-dir' };
      watcher = fs.watch(dir, { recursive: true, persistent: false }, (_ev, fname) => {
        const top = typeof fname === 'string' ? fname.split(/[\\/]/)[0] : '';
        pendingNames.add(NAME_RE.test(top) ? top : '*');
        if (!watchTimer) watchTimer = setTimeout(flushWatch, WATCH_DEBOUNCE_MS);
      });
      watcher.on('error', stopWatch);
      return { ok: true };
    } catch (err) { stopWatch(); return { ok: false, reason: err && err.code === 'ENOENT' ? 'no-dir' : 'watch-failed' }; }
  }

  // Eklenti çerçevelerinin (iframe adı `nova-ext-<ad>`, adres nova-ext://frame/) kendi işlemindeki bellek (çalışma kümesi) ve CPU %.
  // İşlem başka çerçeveyle/arayüzle PAYLAŞILIYORSA ölçüm eklentiye atfedilemez: o eklenti listede olmaz (arayüz "ölçülemiyor" der, değer uydurulmaz).
  function metrics() {
    const g = gate();
    if (!g.ok) return { ok: false, items: {} };
    const win = typeof deps.getWindow === 'function' ? deps.getWindow() : null;
    if (!win || win.isDestroyed() || typeof deps.appMetrics !== 'function') return { ok: true, items: {} };
    const items = {};
    try {
      const wc = win.webContents;
      const mainPid = typeof wc.getOSProcessId === 'function' ? wc.getOSProcessId() : -1;
      const named = [];
      const perPid = new Map();
      for (const f of wc.mainFrame.framesInSubtree) {
        const m = typeof f.name === 'string' ? /^nova-ext-([a-z0-9][a-z0-9-]{0,39})$/.exec(f.name) : null;
        if (!m || typeof f.url !== 'string' || !/^nova-ext:\/\/frame(?:-[a-z0-9][a-z0-9-]{0,39})?\//.test(f.url)) continue;
        named.push([m[1], f.osProcessId]);
        perPid.set(f.osProcessId, (perPid.get(f.osProcessId) || 0) + 1);
      }
      const procs = new Map(deps.appMetrics().map((p) => [p.pid, p]));
      for (const [name, pid] of named) {
        const p = procs.get(pid);
        if (!p || pid === mainPid || perPid.get(pid) !== 1 || !p.memory || !p.cpu) continue;
        items[name] = { memBytes: Math.round(Number(p.memory.workingSetSize) * 1024), cpu: Math.round(Number(p.cpu.percentCPUUsage) * 10) / 10 }; // workingSetSize KB cinsindendir
      }
    } catch { return { ok: true, items: {} }; }
    return { ok: true, items };
  }

  function register() {
    const { ipcMain } = deps;
    // Her işleyici girdisini kendi gövdesinde doğrular (tür + isValidPath + ad deseni); asıl kapı (ayar/güven/yerel) iç işlevlerde.
    ipcMain.handle('extsb:enable', (_e, on) => (typeof on === 'boolean' ? setEnabled(on) : enabled));
    ipcMain.handle('extsb:scan', () => scan());
    ipcMain.handle('extsb:approve', (_e, dir, digest, keyId) => (typeof dir === 'string' && deps.isValidPath(dir) && NAME_RE.test(dir) ? (keyId === undefined || keyId === null || (typeof keyId === 'string' && /^[0-9a-f]{64}$/.test(keyId)) ? approve(dir, digest, keyId) : { ok: false, reason: 'key' }) : { ok: false, reason: 'name' }));
    ipcMain.handle('extsb:revoke', (_e, dir) => (dir === null || (typeof dir === 'string' && deps.isValidPath(dir) && NAME_RE.test(dir)) ? revoke(dir) : { ok: false, removed: 0 }));
    ipcMain.handle('extsb:load', (_e, dir) => (typeof dir === 'string' && deps.isValidPath(dir) && NAME_RE.test(dir) ? load(dir) : { ok: false, reason: 'name' }));
    ipcMain.handle('extsb:watch', (_e, on) => (typeof on === 'boolean' ? (on ? startWatch() : (stopWatch(), { ok: true })) : { ok: false, reason: 'arg' }));
    ipcMain.handle('extsb:metrics', () => metrics());
    ipcMain.handle('extsb:canRead', (_e, p) => (typeof p === 'string' && deps.isValidPath(p) ? canRead(p) : false));
  }

  return { register, setEnabled, scan, approve, revoke, load, canRead, startWatch, stopWatch, metrics, isEnabled: () => enabled, _consent: consent };
}

module.exports = {
  EXT_SCHEME, SCHEME_REGISTRATION, EXT_CSP, LIMITS, NAME_RE, MAIN_RE, FRAME_HTML, BOOT_JS,
  extResponse, readExtension, readVerifiedFile, realRoot, createConsentStore, create, ExtLoadError,
  _test: { frameBoot, workerBoot }
};
