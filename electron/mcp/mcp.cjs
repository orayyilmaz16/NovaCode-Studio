'use strict';
// MCP (Model Context Protocol) istemcisi: yerel (stdio) ve uzak (Streamable HTTP) sunuculara bağlanır, araçları listeler ve çağırır.
// Saf Node: Electron'a bağımlı değildir (test: scripts/tests/mcp.test.cjs, sahte sunucu: scripts/tests/mcp-mock-server.cjs).
// Güvenlik: çalışma klasöründeki yapılandırma (.vscode/mcp.json, .mcp.json) KULLANICI GÜVENMEDEN çalıştırılmaz; tanım (komut/arg/env/url)
// değişirse güven sıfırlanır. Alt süreç ortamı süzülür (yalnız gerekli değişkenler + sunucuya açıkça verilenler). Günlükler gizli değerlerden
// temizlenir. Ayrıntı: docs/brain/actions/mcp.md
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const childProcess = require('child_process');
const { createGuard, explicitPrivate } = require('../security/netguard.cjs');
const DEFAULT_GUARD = createGuard();

const PROTOCOL = '2025-06-18';
const CLIENT_INFO = { name: 'novacode-studio', version: '1.0.0' };
const SAMPLING = { imageTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'], maxImages: 4, maxImageChars: 3 * 1024 * 1024, maxMessages: 20, maxChars: 20000, maxSystem: 4000, maxTokens: 2048, defTokens: 1024, perMinute: 5, approveMs: 120000 };
const ELICIT = { maxFields: 10, perMinute: 5, promptMs: 300000, sensitive: /pass(word|wd)?|secret|token|api[-_ ]?key|credential|private[-_ ]?key|\bssn\b|kimlik|şifre|parola/i };
const LIMITS = { servers: 16, toolsPerServer: 128, resources: 200, templates: 50, prompts: 100, args: 50, line: 4 * 1024 * 1024, log: 200, desc: 1000, result: 24000, initMs: 30000, reqMs: 60000 };
const NAME_RE = /^[A-Za-z0-9._-]{1,40}$/;
const BASE_ENV = ['PATH', 'Path', 'PATHEXT', 'HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'SystemRoot', 'SYSTEMROOT', 'ComSpec', 'TEMP', 'TMP', 'TMPDIR', 'LANG', 'LC_ALL', 'USER', 'USERNAME', 'SHELL', 'NODE_PATH', 'HTTP_PROXY', 'HTTPS_PROXY', 'NO_PROXY'];
const BACKOFF = [1000, 2000, 4000, 8000, 16000];

// Gizli olmayan kimlik özeti (yalnız sunucu kimliği + adres)
const sha = (o) => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 16);
// Tanım parmak izi: env/başlık değerleri gizli olabilir, bu yüzden hızlı özet yerine zahmetli türetme (scrypt) kullanılır; güven dosyasına
// yalnız bu geri döndürülemez parmak izi yazılır (değerlerin kendisi yazılmaz)
const fingerprint = (o) => crypto.scryptSync(JSON.stringify(o), 'novacode-mcp-trust-v1', 16, { N: 4096, r: 8, p: 1 }).toString('hex');
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Gizli görünen değerleri günlükten temizler (verilen env değerleri + yaygın anahtar kalıpları). */
function scrub(text, secrets) {
  let s = String(text);
  for (const v of secrets || []) if (v && v.length >= 6) s = s.split(v).join('<SECRET>');
  return s.replace(/(sk-|ghp_|github_pat_|xox[baprs]-|AKIA)[\w-]{8,}/g, '<API_KEY>').replace(/(bearer\s+)[\w.~+/=-]{12,}/gi, '$1<TOKEN>');
}

/** ${env:NAME}, ${input:ID} ve ${workspaceFolder} açılımı; yalnız açıkça yazılan env adları okunur, input değerleri bellekte tutulur. */
function expand(value, root, env = process.env, inputs = null) {
  return String(value).replace(/\$\{(env:([A-Za-z_][\w]*)|input:([A-Za-z0-9._-]{1,40})|workspaceFolder)\}/g, (_m, _a, name, input) => (input ? ((inputs && inputs.get(input)) || '') : name ? (env[name] ?? '') : (root || '')));
}
const INPUT_RE = /\$\{input:([A-Za-z0-9._-]{1,40})\}/g;

/** Yapılandırma nesnesini ({servers} ya da {mcpServers}) doğrulanmış tanım listesine çevirir. Geçersiz girdiler `errors` içinde. */
function parseConfig(raw, source) {
  const defs = [];
  const errors = [];
  const table = isObj(raw) ? (isObj(raw.servers) ? raw.servers : isObj(raw.mcpServers) ? raw.mcpServers : null) : null;
  if (!table) { errors.push({ name: '', error: 'servers' }); return { defs, errors }; }
  // VS Code uyumlu `inputs`: çalışma anında kullanıcıdan istenen değerler (${input:id})
  const inputSpecs = new Map();
  if (raw.inputs !== undefined) {
    if (!Array.isArray(raw.inputs) || raw.inputs.length > 20) errors.push({ name: '', error: 'inputs' });
    else {
      for (const i of raw.inputs) {
        const okOpts = i && i.type === 'pickString' ? Array.isArray(i.options) && i.options.length > 0 && i.options.every((o) => typeof o === 'string' && o.length <= 200) : true;
        if (isObj(i) && typeof i.id === 'string' && /^[A-Za-z0-9._-]{1,40}$/.test(i.id) && (i.type === 'promptString' || i.type === 'pickString') && okOpts) {
          inputSpecs.set(i.id, { id: i.id, type: i.type, description: typeof i.description === 'string' ? i.description.slice(0, 200) : '', password: i.password === true, ...(i.type === 'pickString' ? { options: i.options.slice(0, 50) } : {}) });
        } else errors.push({ name: '', error: 'inputs' });
      }
    }
  }
  for (const [name, v] of Object.entries(table)) {
    const bad = (error) => errors.push({ name, error });
    if (defs.length >= LIMITS.servers) { bad('limit'); continue; }
    if (!NAME_RE.test(name)) { bad('name'); continue; }
    if (!isObj(v)) { bad('shape'); continue; }
    const type = v.type === 'http' || v.type === 'sse' || (typeof v.url === 'string' && !v.command) ? 'http' : 'stdio';
    const def = { id: `${source}:${name}`, name, source, transport: type, disabled: v.disabled === true };
    if (v.sampling !== undefined && typeof v.sampling !== 'boolean') { bad('sampling'); continue; }
    def.sampling = v.sampling === true; // sunucu model yanıtı isteyebilir (HER istek kullanıcı onayıyla)
    if (v.elicitation !== undefined && typeof v.elicitation !== 'boolean') { bad('elicitation'); continue; }
    def.elicitation = v.elicitation === true; // sunucu sana form/soru sorabilir (HER istek penceresiyle, hassas alan yok)
    if (type === 'http' && v.type === 'sse') def.sse = true; // eski SSE aktarımı açıkça istendi
    if (type === 'stdio') {
      if (typeof v.command !== 'string' || !v.command.trim() || v.command.length > 500 || /[\r\n\0]/.test(v.command)) { bad('command'); continue; }
      const args = v.args === undefined ? [] : v.args;
      if (!Array.isArray(args) || args.length > LIMITS.args || args.some((a) => typeof a !== 'string' || a.length > 2000 || /\0/.test(a))) { bad('args'); continue; }
      def.command = v.command.trim();
      def.args = args;
      if (typeof v.cwd === 'string') def.cwd = v.cwd;
    } else {
      let u;
      try { u = new URL(String(v.url)); } catch { bad('url'); continue; }
      const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
      if (!(u.protocol === 'https:' || (u.protocol === 'http:' && loopback))) { bad('url'); continue; } // düz http yalnız yerel adreste
      def.url = u.toString();
      if (v.allowPrivateNetwork !== undefined && typeof v.allowPrivateNetwork !== 'boolean') { bad('allowPrivateNetwork'); continue; }
      def.allowPrivate = v.allowPrivateNetwork === true; // yalnız bu sunucu için özel ağa/yerel ağ alan adlarına çözülmeye izin (açık kullanıcı kararı)
    }
    const env = v.env === undefined ? {} : v.env;
    if (!isObj(env) || Object.entries(env).some(([k, x]) => !/^[A-Za-z_]\w*$/.test(k) || typeof x !== 'string' || x.length > 4000)) { bad('env'); continue; }
    def.env = env;
    const headers = v.headers === undefined ? {} : v.headers;
    if (!isObj(headers) || Object.entries(headers).some(([k, x]) => !/^[A-Za-z0-9-]+$/.test(k) || typeof x !== 'string' || /[\r\n]/.test(x))) { bad('headers'); continue; }
    def.headers = headers;
    if (type === 'http' && v.oauth !== false) {
      const o = isObj(v.oauth) ? v.oauth : {};
      if ((o.clientId !== undefined && (typeof o.clientId !== 'string' || o.clientId.length > 200)) || (o.scope !== undefined && (typeof o.scope !== 'string' || o.scope.length > 200))) { bad('oauth'); continue; }
      def.oauth = { clientId: o.clientId || '', scope: o.scope || '' };
    }
    const refs = new Set();
    for (const str of [def.command, def.cwd, ...(def.args || []), ...Object.values(def.env), ...Object.values(def.headers)]) if (typeof str === 'string') for (const m of str.matchAll(INPUT_RE)) refs.add(m[1]);
    if ([...refs].some((r) => !inputSpecs.has(r))) { bad('input'); continue; }
    def.inputs = [...refs].map((r) => inputSpecs.get(r));
    def.hash = fingerprint({ i: def.inputs, x: def.elicitation, t: def.transport, c: def.command, a: def.args, u: def.url, e: def.env, h: def.headers, w: def.cwd, o: def.oauth, p: def.allowPrivate, s: def.sse, m: def.sampling });
    defs.push(def);
  }
  return { defs, errors };
}

/** Bir aracın model tarafında görünen adı: mcp__sunucu__arac (yalnız [A-Za-z0-9_-], en çok 64 karakter). */
function fullToolName(server, tool) {
  const clean = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '_');
  return `mcp__${clean(server)}__${clean(tool)}`.slice(0, 64);
}

class McpServer extends EventEmitter {
  constructor(def, mgr) {
    super();
    this.def = def;
    this.mgr = mgr;
    this.state = 'stopped'; // stopped | starting | ready | error
    this.error = '';
    this.tools = [];
    this.resources = [];
    this.templates = [];
    this.prompts = [];
    this.caps = {};
    this.info = null;
    this.logs = [];
    this.nextId = 1;
    this.pending = new Map();
    this.subs = new Set(); // resources/subscribe abonelikleri
    this.proc = null;
    this.buf = '';
    this.session = '';
    this.attempt = 0;
    this.timer = null;
    this.startedAt = 0;
    this.wantRun = false;
  }

  log(kind, text) {
    const line = { t: Date.now(), k: kind, m: scrub(text, this.secrets()).slice(0, 2000) };
    this.logs.push(line);
    if (this.logs.length > LIMITS.log) this.logs.shift();
  }

  secrets() { return [...Object.values(this.def.env || {}), ...Object.values(this.def.headers || {})].map((v) => expand(v, this.mgr.root(), this.mgr.env, this.mgr.inputVals)).concat([...this.mgr.inputVals.values()]); }

  setState(state, error = '') {
    this.state = state;
    this.error = error;
    this.mgr.changed();
  }

  async start() {
    if (this.state === 'starting' || this.state === 'ready') return;
    this.wantRun = true;
    clearTimeout(this.timer);
    this.setState('starting');
    this.startedAt = Date.now();
    try {
      await this.mgr.resolveInputs(this.def); // ${input:…} değerleri (yalnız gerekiyorsa, kullanıcıya sorulur)
      this.legacy = this.def.sse === true;
      this.endpoint = '';
      if (this.def.transport === 'stdio') this.spawnProc(); else { this.session = ''; if (this.legacy) await this.openSse(); }
      const initParams = { protocolVersion: PROTOCOL, capabilities: { roots: { listChanged: false }, ...(this.def.sampling ? { sampling: {} } : {}), ...(this.def.elicitation && this.mgr.prompt ? { elicitation: {} } : {}) }, clientInfo: CLIENT_INFO };
      let res;
      try {
        res = await this.request('initialize', initParams, { timeoutMs: LIMITS.initMs });
      } catch (e) {
        // Streamable HTTP'ye 400/404/405 yanıtı: eski SSE sunucusu olabilir (belirtimin önerdiği geri dönüş)
        if (this.def.transport !== 'http' || this.legacy || ![400, 404, 405].includes(e.status)) throw e;
        this.log('info', 'Streamable HTTP yanıt vermedi, eski SSE aktarımı deneniyor');
        await this.openSse();
        res = await this.request('initialize', initParams, { timeoutMs: LIMITS.initMs });
      }
      this.info = { name: String(res?.serverInfo?.name || this.def.name).slice(0, 80), version: String(res?.serverInfo?.version || '').slice(0, 40), protocol: String(res?.protocolVersion || ''), instructions: String(res?.instructions || '').slice(0, 2000) };
      this.caps = isObj(res?.capabilities) ? res.capabilities : {};
      await this.notify('notifications/initialized');
      await this.refreshTools();
      await this.refreshExtras(); // resources/prompts: yalnız sunucu destekliyorsa; hata bağlantıyı düşürmez
      if (this.def.oauth && this.mgr.oauth) this.signedIn = await this.mgr.oauth.has(this.oauthKey());
      this.setState('ready');
      this.startListen();
      for (const uri of [...this.subs]) this.request('resources/subscribe', { uri }).catch(() => this.subs.delete(uri));
      this.log('info', `hazır: ${this.info.name} ${this.info.version} (${this.tools.length} araç, ${this.resources.length} kaynak, ${this.prompts.length} istem)`);
      this.armStable();
    } catch (err) {
      this.fail(err);
    }
  }

  armStable() {
    // 60 sn kararlı çalıştıysa yeniden deneme sayacı sıfırlanır
    this.stable = setTimeout(() => { this.attempt = 0; }, 60000);
    if (this.stable.unref) this.stable.unref();
  }

  oauthKey() { return sha({ i: this.def.id, u: this.def.url }); }

  /** Ağ koruması: IP değişmezi/localhost ya da açık allowPrivateNetwork ise özel ağa izin. */
  allowPrivate() { return this.def.allowPrivate === true || explicitPrivate(this.def.url); }

  fail(err) {
    if (err && err.code === 'auth') {
      this.challenge = err.challenge || '';
      this.wantRun = false;
      this.log('info', 'oturum açma gerekli');
      this.teardown();
      this.setState('auth', 'giriş gerekli');
      return;
    }
    const msg = scrub(err && err.message || err, this.secrets()).slice(0, 300);
    this.log('error', msg);
    this.teardown();
    this.setState('error', msg);
    if (err && err.noRetry) this.wantRun = false; // kullanıcı girişi iptal etti: yeniden deneme yok
    if (this.wantRun && this.attempt < BACKOFF.length) {
      const delay = BACKOFF[this.attempt++];
      this.log('info', `${delay / 1000} sn sonra yeniden denenecek (${this.attempt}/${BACKOFF.length})`);
      this.timer = setTimeout(() => { this.state = 'stopped'; this.start(); }, delay);
      if (this.timer.unref) this.timer.unref();
    } else if (this.wantRun) {
      this.wantRun = false;
      this.log('error', 'yeniden deneme hakkı bitti');
      this.mgr.emit('give-up', { id: this.def.id, error: msg });
    }
  }

  spawnProc() {
    const d = this.def;
    const root = this.mgr.root();
    const env = {};
    for (const k of BASE_ENV) if (this.mgr.env[k] !== undefined) env[k] = this.mgr.env[k];
    for (const [k, v] of Object.entries(d.env)) env[k] = expand(v, root, this.mgr.env, this.mgr.inputVals);
    const cmd = expand(d.command, root, this.mgr.env, this.mgr.inputVals);
    const args = d.args.map((a) => expand(a, root, this.mgr.env, this.mgr.inputVals));
    const win = process.platform === 'win32';
    // Windows'ta npx/npm/.cmd çalıştırılabilirleri kabuk ister; argümanlar tırnaklanır
    const useShell = win && (!path.extname(cmd) || /\.(cmd|bat)$/i.test(cmd));
    // Windows komut satırı kuralı: tırnaktan önceki ters eğik çizgiler ikiye katlanır, sondaki ters eğik çizgiler de
    const q = (s) => (/[\s"&|<>^%]/.test(s) ? `"${s.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, '$1$1')}"` : s);
    const cwd = d.cwd ? expand(d.cwd, root, this.mgr.env, this.mgr.inputVals) : (root || os.homedir());
    const p = this.mgr.spawn(useShell ? q(cmd) : cmd, useShell ? args.map(q) : args, { cwd, env, shell: useShell, windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
    this.proc = p;
    this.buf = '';
    p.stdout.setEncoding('utf8');
    p.stdout.on('data', (chunk) => this.onData(chunk));
    p.stderr.setEncoding('utf8');
    p.stderr.on('data', (c) => { for (const l of String(c).split(/\r?\n/)) if (l.trim()) this.log('stderr', l); });
    p.on('error', (e) => { if (this.proc === p) this.fail(e); });
    p.on('exit', (code, sig) => {
      if (this.proc !== p) return;
      this.proc = null;
      const was = this.state;
      this.rejectAll(new Error(`süreç kapandı (${code ?? sig})`));
      if (was === 'ready' || was === 'starting') this.fail(new Error(`sunucu beklenmedik kapandı (${code ?? sig})`));
    });
  }

  onData(chunk) {
    this.buf += chunk;
    if (this.buf.length > LIMITS.line) { this.log('error', 'satır çok uzun, bağlantı kesildi'); this.fail(new Error('oversize')); return; }
    let i;
    while ((i = this.buf.indexOf('\n')) !== -1) {
      const line = this.buf.slice(0, i).trim();
      this.buf = this.buf.slice(i + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { this.log('stdout', line); continue; } // JSON olmayan satır: günlüğe
      this.onMessage(msg);
    }
  }

  onMessage(msg) {
    if (!isObj(msg)) return;
    if (msg.id !== undefined && (msg.result !== undefined || msg.error !== undefined) && this.pending.has(msg.id)) {
      const p = this.pending.get(msg.id);
      this.pending.delete(msg.id);
      clearTimeout(p.timer);
      if (msg.error) p.reject(Object.assign(new Error(String(msg.error.message || 'hata').slice(0, 300)), { code: msg.error.code }));
      else p.resolve(msg.result);
      return;
    }
    if (typeof msg.method !== 'string') return;
    if (msg.id !== undefined) { // sunucu → istemci isteği
      const reply = (result, error) => this.write({ jsonrpc: '2.0', id: msg.id, ...(error ? { error } : { result }) });
      if (msg.method === 'ping') reply({});
      else if (msg.method === 'roots/list') { const r = this.mgr.root(); reply({ roots: r ? [{ uri: 'file:///' + r.replace(/\\/g, '/').replace(/^\//, ''), name: path.basename(r) }] : [] }); }
      else if (msg.method === 'sampling/createMessage') this.handleSampling(msg.params, reply).catch((e) => reply(null, { code: -32603, message: String(e.message || e).slice(0, 200) }));
      else if (msg.method === 'elicitation/create') this.handleElicitation(msg.params, reply).catch((e) => reply(null, { code: -32603, message: String(e.message || e).slice(0, 200) }));
      else reply(null, { code: -32601, message: 'desteklenmiyor' });
      return;
    }
    if (msg.method === 'notifications/tools/list_changed') this.refreshTools().then(() => this.mgr.changed()).catch((e) => this.log('error', 'araç listesi: ' + e.message));
    else if (msg.method === 'notifications/resources/list_changed' || msg.method === 'notifications/prompts/list_changed') this.refreshExtras().then(() => this.mgr.changed()).catch((e) => this.log('error', 'liste: ' + e.message));
    else if (msg.method === 'notifications/resources/updated' && msg.params && typeof msg.params.uri === 'string' && this.subs.has(msg.params.uri)) this.mgr.emit('resource-updated', { id: this.def.id, uri: msg.params.uri });
    else if (msg.method === 'notifications/message' && msg.params) this.log('server', typeof msg.params.data === 'string' ? msg.params.data : JSON.stringify(msg.params.data));
  }

  /** Sunucunun model yanıtı isteği (sampling/createMessage): yalnız etkinleştirilmişse, doğrulanır, sınırlanır ve HER seferinde kullanıcıya sorulur. */
  async handleSampling(params, reply) {
    const deny = (code, message) => reply(null, { code, message });
    if (!this.def.sampling || !this.mgr.sample || !this.mgr.approve) return deny(-32601, 'sampling kapalı');
    const p = isObj(params) ? params : {};
    const msgs = Array.isArray(p.messages) ? p.messages : [];
    if (!msgs.length || msgs.length > SAMPLING.maxMessages) return deny(-32602, 'geçersiz mesaj sayısı');
    const clean = [];
    let chars = 0;
    let imgCount = 0;
    for (const m of msgs) {
      const c = m && m.content;
      if (!m || (m.role !== 'user' && m.role !== 'assistant') || !isObj(c)) return deny(-32602, 'geçersiz mesaj');
      if (c.type === 'text' && typeof c.text === 'string') { chars += c.text.length; clean.push({ role: m.role, content: c.text }); continue; }
      if (c.type === 'image') {
        // Görsel: yalnız yaygın türler, geçerli base64, sınırlı boyut/sayı; yerel modelde görsel desteği yoksa baştan reddedilir
        if (!SAMPLING.imageTypes.includes(c.mimeType) || typeof c.data !== 'string' || !c.data || c.data.length > SAMPLING.maxImageChars || !/^[A-Za-z0-9+/]+={0,2}$/.test(c.data)) return deny(-32602, 'geçersiz görsel');
        if (++imgCount > SAMPLING.maxImages) return deny(-32602, 'çok fazla görsel');
        clean.push({ role: m.role, content: '', images: [{ mimeType: c.mimeType, data: c.data }] });
        continue;
      }
      return deny(-32602, c.type === 'audio' ? 'ses içeriği desteklenmiyor' : 'yalnız metin ve görsel desteklenir');
    }
    if (imgCount && !(this.mgr.sampleVision && (await this.mgr.sampleVision()))) return deny(-32602, 'yerel modelde görsel desteği yok');
    const system = typeof p.systemPrompt === 'string' ? p.systemPrompt.slice(0, SAMPLING.maxSystem) : '';
    if (chars > SAMPLING.maxChars) return deny(-32602, 'mesajlar çok uzun');
    const maxTokens = Math.min(Math.max(Math.round(Number(p.maxTokens)) || SAMPLING.defTokens, 16), SAMPLING.maxTokens);
    // Dakikada en çok 5 istek: onay penceresi sel baskınına uğramaz
    const now = Date.now();
    this.sampleHits = (this.sampleHits || []).filter((t) => now - t < 60000);
    if (this.sampleHits.length >= SAMPLING.perMinute) { this.log('info', 'sampling hız sınırı'); return deny(-32000, 'çok sık istek'); }
    this.sampleHits.push(now);
    const preview = (system ? `[sistem] ${system}\n\n` : '') + clean.map((m) => `[${m.role}] ${m.images ? m.images.map((i) => `[görsel: ${i.mimeType}, ~${Math.round(i.data.length * 0.75 / 1024)} KB]`).join(' ') : m.content}`).join('\n\n');
    this.log('info', `sampling isteği (${clean.length} mesaj, ${chars} karakter) kullanıcıya soruldu`);
    const allow = await this.mgr.approve({ kind: 'sampling', server: this.def.name, summary: `${this.def.name}: model yanıtı isteği`, preview: preview.slice(0, 4000), maxTokens });
    if (!allow) { this.log('info', 'sampling isteği reddedildi'); return deny(-1, 'Kullanıcı isteği reddetti'); }
    const out = await this.mgr.sample({ system, messages: clean, maxTokens });
    this.log('info', 'sampling yanıtı gönderildi');
    return reply({ role: 'assistant', content: { type: 'text', text: String(out.text || '').slice(0, 20000) }, model: String(out.model || 'local').slice(0, 120), stopReason: 'endTurn' });
  }

  write(obj) {
    if (this.def.transport === 'stdio') {
      if (!this.proc || !this.proc.stdin.writable) throw new Error('bağlantı yok');
      this.proc.stdin.write(JSON.stringify(obj) + '\n');
    } else {
      // Streamable HTTP / eski SSE: sunucu isteklerine (ping, roots, sampling, elicitation) yanıt ayrı bir POST ile gider
      this.httpSend(obj, null).catch((e) => this.log('error', 'yanıt gönderilemedi: ' + e.message));
    }
  }

  /** Hız sınırı: dakikada en çok `n` onay/soru penceresi (sel baskınına karşı). */
  rateOk(key, n) {
    const now = Date.now();
    this[key] = (this[key] || []).filter((t) => now - t < 60000);
    if (this[key].length >= n) return false;
    this[key].push(now);
    return true;
  }

  /** Sunucunun sana soru/form isteği (elicitation/create): yalnız etkinse, düz alanlar, hassas alan yok, HER seferinde pencere. */
  async handleElicitation(params, reply) {
    const deny = (code, message) => reply(null, { code, message });
    if (!this.def.elicitation || !this.mgr.prompt) return deny(-32601, 'elicitation kapalı');
    const p = isObj(params) ? params : {};
    const schema = isObj(p.requestedSchema) ? p.requestedSchema : null;
    if (!schema || !isObj(schema.properties)) return deny(-32602, 'geçersiz şema');
    const entries = Object.entries(schema.properties);
    if (!entries.length || entries.length > ELICIT.maxFields) return deny(-32602, 'geçersiz alan sayısı');
    const required = Array.isArray(schema.required) ? schema.required : [];
    const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    const fields = [];
    for (const [key, spec] of entries) {
      if (!/^[A-Za-z0-9_.-]{1,40}$/.test(key) || !isObj(spec) || !['string', 'number', 'integer', 'boolean'].includes(spec.type)) return deny(-32602, 'desteklenmeyen alan');
      // Belirtim: sunucu hassas bilgi isteyemez. Parola/anahtar/kimlik gibi alanlar reddedilir.
      if (ELICIT.sensitive.test(`${key} ${str(spec.title, 80)} ${str(spec.description, 200)}`)) return deny(-32602, 'hassas bilgi istenemez');
      const en = Array.isArray(spec.enum) && spec.enum.length && spec.enum.length <= 50 && spec.enum.every((o) => typeof o === 'string' && o.length <= 200) ? spec.enum : undefined;
      fields.push({ key, type: spec.type, title: str(spec.title, 80) || key, description: str(spec.description, 200), ...(en ? { enum: en } : {}), required: required.includes(key) });
    }
    if (!this.rateOk('elicitHits', ELICIT.perMinute)) { this.log('info', 'elicitation hız sınırı'); return deny(-32000, 'çok sık istek'); }
    this.log('info', `elicitation isteği (${fields.length} alan) kullanıcıya soruldu`);
    const ans = await this.mgr.prompt({ kind: 'elicit', server: this.def.name, message: str(p.message, 1000), fields });
    if (!ans) return reply({ action: 'cancel' });
    if (ans.action !== 'accept') { this.log('info', 'elicitation reddedildi'); return reply({ action: 'decline' }); }
    const content = {};
    const vals = isObj(ans.values) ? ans.values : {};
    for (const f of fields) {
      const v = vals[f.key];
      if (v === undefined || v === '') { if (f.required) return deny(-32602, 'zorunlu alan boş: ' + f.key); continue; }
      if (f.type === 'boolean') { if (typeof v !== 'boolean') return deny(-32602, 'geçersiz değer: ' + f.key); content[f.key] = v; }
      else if (f.type === 'string') { if (typeof v !== 'string' || v.length > 2000 || (f.enum && !f.enum.includes(v))) return deny(-32602, 'geçersiz değer: ' + f.key); content[f.key] = v; }
      else { const n = typeof v === 'number' ? v : Number(v); if (!Number.isFinite(n) || (f.type === 'integer' && !Number.isInteger(n))) return deny(-32602, 'geçersiz değer: ' + f.key); content[f.key] = n; }
    }
    this.log('info', 'elicitation yanıtı gönderildi');
    return reply({ action: 'accept', content });
  }

  /** resources/subscribe: sunucu destekliyorsa kaynak değişince 'resource-updated' olayı gelir (en çok 20 abonelik). */
  async subscribe(uri, on = true) {
    if (this.state !== 'ready') throw new Error('sunucu hazır değil');
    const u = String(uri || '').slice(0, 2000);
    if (!u) throw new Error('geçersiz adres');
    if (on) {
      if (!(this.caps.resources && this.caps.resources.subscribe)) throw new Error('sunucu abonelik desteklemiyor');
      if (!this.subs.has(u) && this.subs.size >= 20) throw new Error('en çok 20 abonelik');
      const had = this.subs.has(u);
      this.subs.add(u); // güncelleme bildirimi yanıttan önce gelebilir
      try { await this.request('resources/subscribe', { uri: u }); } catch (e) { if (!had) this.subs.delete(u); throw e; }
    } else {
      this.subs.delete(u);
      await this.request('resources/unsubscribe', { uri: u }).catch(() => {});
    }
    return true;
  }

  /** Streamable HTTP: sunucudan istemciye uzun ömürlü GET akışı (bildirimler, sunucu istekleri). Desteklenmiyorsa (405 vb.) sessizce bırakılır. */
  startListen() {
    if (this.def.transport !== 'http' || this.legacy) return;
    this.listenLoop().catch(() => {});
  }

  async listenLoop() {
    let lastId = '';
    let tries = 0;
    const gen = (this.listenGen = (this.listenGen || 0) + 1);
    while (this.state === 'ready' && this.listenGen === gen) {
      try {
        const res = await this.httpCall(this.def.url, { method: 'GET' }, () => this.headersFor({ accept: 'text/event-stream', 'mcp-protocol-version': PROTOCOL, ...(lastId ? { 'last-event-id': lastId } : {}) }));
        if (!res.ok || !res.body || !String(res.headers.get('content-type') || '').includes('text/event-stream')) return; // sunucu bu akışı sunmuyor
        tries = 0;
        await this.pumpSse(res.body, ({ data, id }) => { if (id) lastId = id; try { this.onMessage(JSON.parse(data)); } catch { /* bozuk olay */ } });
      } catch (e) {
        if (this.state !== 'ready' || e.code === 'auth') return;
      }
      if (++tries > 5) return;
      await new Promise((r) => { const t = setTimeout(r, Math.min(500 * 2 ** tries, 8000)); if (t.unref) t.unref(); });
    }
  }

  notify(method, params) {
    if (this.def.transport === 'stdio') { this.write({ jsonrpc: '2.0', method, ...(params ? { params } : {}) }); return Promise.resolve(); }
    return this.httpSend({ jsonrpc: '2.0', method, ...(params ? { params } : {}) }, null);
  }

  request(method, params, { timeoutMs = LIMITS.reqMs, signal } = {}) {
    const id = this.nextId++;
    const body = { jsonrpc: '2.0', id, method, ...(params ? { params } : {}) };
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        try { this.notify('notifications/cancelled', { requestId: id, reason: 'timeout' }).catch(() => {}); } catch { /* bağlantı yok */ }
        reject(new Error(`zaman aşımı: ${method}`));
      }, timeoutMs);
      if (timer.unref) timer.unref();
      const entry = { resolve, reject, timer };
      this.pending.set(id, entry);
      if (signal) {
        const onAbort = () => {
          if (!this.pending.delete(id)) return;
          clearTimeout(timer);
          try { this.notify('notifications/cancelled', { requestId: id, reason: 'cancelled' }).catch(() => {}); } catch { /* bağlantı yok */ }
          reject(new Error('iptal edildi'));
        };
        if (signal.aborted) return onAbort();
        signal.addEventListener('abort', onAbort, { once: true });
      }
      if (this.def.transport === 'stdio') {
        try { this.write(body); } catch (e) { this.pending.delete(id); clearTimeout(timer); reject(e); }
      } else {
        this.httpSend(body, id).catch((e) => {
          if (this.pending.delete(id)) { clearTimeout(timer); reject(e); }
          // Sunucuya ulaşılamıyor / oturum düştü: bağlantı geri çekilmeyle yeniden kurulur (kullanıcı elle başlatmak zorunda kalmaz)
          if (e && e.transport && this.state === 'ready') setImmediate(() => { if (this.state === 'ready') this.fail(e); });
        });
      }
    });
  }

  rejectAll(err) {
    for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(err); }
    this.pending.clear();
  }

  // ---- HTTP aktarımları: Streamable HTTP (POST; yanıt JSON ya da SSE) ve eski SSE (GET akış + endpoint'e POST) ----
  oauthFor() {
    return this.def.oauth && this.mgr.oauth && !Object.keys(this.def.headers).some((k) => k.toLowerCase() === 'authorization') ? this.mgr.oauth : null;
  }

  /** İstek başlıkları: yapılandırma başlıkları (${env:…} açılır), oturum kimliği, OAuth token'ı. */
  async headersFor(extra) {
    const root = this.mgr.root();
    const headers = { ...extra };
    for (const [k, v] of Object.entries(this.def.headers)) headers[k.toLowerCase()] = expand(v, root, this.mgr.env, this.mgr.inputVals);
    if (this.session) headers['mcp-session-id'] = this.session;
    const oauth = this.oauthFor();
    if (oauth) {
      oauth.allowPrivateFor(this.def.url, this.def.allowPrivate === true);
      const tok = await oauth.getAccessToken(this.oauthKey(), this.def.url);
      if (tok) headers.authorization = 'Bearer ' + tok;
    }
    return headers;
  }

  /** İstek gönderir; 401'de (OAuth varsa) bir kez yenileyip yeniden dener, olmazsa 'auth' hatası. Ağ hataları `transport` işaretlenir. */
  async httpCall(url, init, build) {
    const oauth = this.oauthFor();
    const go = async () => {
      const ctl = new AbortController();
      if (init.method === 'GET') this.sseCtl = ctl; else this.httpCtl = ctl; // akış (GET) ve istek (POST) denetleyicileri ayrı
      try {
        return await this.mgr.fetch(url, { ...init, headers: await build(), signal: ctl.signal, redirect: 'error' }, { allowPrivate: this.allowPrivate() });
      } catch (e) {
        if (!e.code && e.name !== 'AbortError' || /^(ECONN|ENOTFOUND|EAI_|ETIMEDOUT|EPIPE|UND_ERR)/.test(String(e.code))) e.transport = true; // sunucuya ulaşılamıyor
        throw e;
      }
    };
    let res = await go();
    if (res.status === 401 && oauth) {
      const challenge = res.headers.get('www-authenticate') || '';
      // Süresi dolmuş token: bir kez yenilemeyi dene; olmazsa kullanıcıdan giriş istenir (tarayıcı kendiliğinden açılmaz)
      if (!(await oauth.has(this.oauthKey())) || !(await oauth.refresh(this.oauthKey(), this.def.url)) || (res = await go()).status === 401) {
        throw Object.assign(new Error('giriş gerekli'), { code: 'auth', challenge });
      }
    }
    return res;
  }

  /** SSE gövdesini olay olay okur: onEvent({ event, data }). Boyut sınırı aşılırsa 'oversize'. */
  async pumpSse(body, onEvent) {
    let data = '';
    let event = '';
    let id = '';
    const dec = new TextDecoder();
    let carry = '';
    const flush = () => { if (data) { onEvent({ event: event || 'message', data, id }); } data = ''; event = ''; };
    for await (const chunk of body) {
      // Sınır olay başınadır (uzun ömürlü akışta toplam bayt sayılmaz)
      if (carry.length + data.length + chunk.length > LIMITS.line * 8) throw new Error('oversize');
      carry += dec.decode(chunk, { stream: true });
      let i;
      while ((i = carry.indexOf('\n')) !== -1) {
        const line = carry.slice(0, i).replace(/\r$/, '');
        carry = carry.slice(i + 1);
        if (line.startsWith('data:')) data += (data ? '\n' : '') + line.slice(5).replace(/^ /, '');
        else if (line.startsWith('event:')) event = line.slice(6).trim();
        else if (line.startsWith('id:')) id = line.slice(3).trim().slice(0, 200);
        else if (line === '') flush();
      }
    }
    flush();
  }

  async httpSend(body, id) {
    const target = this.legacy ? this.endpoint : this.def.url;
    if (!target) throw new Error('bağlantı yok');
    const res = await this.httpCall(target, { method: 'POST', body: JSON.stringify(body) }, () => this.headersFor({ 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': PROTOCOL }));
    const sid = res.headers.get('mcp-session-id');
    if (sid) this.session = sid;
    if (res.status === 202 || res.status === 204) return;
    if (res.status === 404 && this.session && !this.legacy) { this.session = ''; throw Object.assign(new Error('oturum süresi doldu'), { transport: true, status: 404 }); }
    if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    if (this.legacy) { try { await res.text(); } catch { /* yanıt SSE akışından gelir */ } return; }
    const ct = String(res.headers.get('content-type') || '');
    if (ct.includes('text/event-stream')) {
      await this.pumpSse(res.body, ({ data }) => { try { this.onMessage(JSON.parse(data)); } catch { /* bozuk olay */ } });
    } else {
      const text = await res.text();
      if (text.length > LIMITS.line) throw new Error('oversize');
      if (text.trim()) { const j = JSON.parse(text); for (const m of Array.isArray(j) ? j : [j]) this.onMessage(m); }
    }
  }

  /** Eski SSE aktarımı: GET akışı açar, `endpoint` olayını bekler (yalnız aynı kaynak), yanıtlar akıştan gelir. */
  async openSse() {
    this.legacy = true;
    this.endpoint = '';
    const res = await this.httpCall(this.def.url, { method: 'GET' }, () => this.headersFor({ accept: 'text/event-stream' }));
    if (!res.ok || !res.body) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
    this.sseRes = res;
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('SSE endpoint olayı gelmedi')), 10000);
      if (timer.unref) timer.unref();
      this.pumpSse(res.body, ({ event, data }) => {
        if (event === 'endpoint') {
          let u;
          try { u = new URL(data.trim(), this.def.url); } catch { return reject(new Error('geçersiz endpoint')); }
          // Sunucunun yönlendirdiği POST adresi aynı kaynakta olmalı (SSRF/veri sızdırma koruması)
          if (u.origin !== new URL(this.def.url).origin) return reject(new Error('endpoint farklı kaynakta reddedildi'));
          this.endpoint = u.toString();
          clearTimeout(timer);
          resolve();
        } else { try { this.onMessage(JSON.parse(data)); } catch { /* bozuk olay */ } }
      }).then(() => { if (this.state === 'ready') this.fail(Object.assign(new Error('SSE akışı kapandı'), { transport: true })); else reject(new Error('SSE akışı kapandı')); })
        .catch((e) => { clearTimeout(timer); if (this.state === 'ready') this.fail(Object.assign(e, { transport: true })); else reject(e); });
    });
  }

  async refreshTools() {
    const out = [];
    let cursor;
    for (let page = 0; page < 10; page++) {
      const res = await this.request('tools/list', cursor ? { cursor } : undefined);
      for (const t of Array.isArray(res?.tools) ? res.tools : []) {
        if (!t || typeof t.name !== 'string' || !t.name || out.length >= LIMITS.toolsPerServer) continue;
        out.push({
          name: t.name.slice(0, 128),
          title: typeof t.title === 'string' ? t.title.slice(0, 120) : '',
          description: String(t.description || '').slice(0, LIMITS.desc),
          inputSchema: isObj(t.inputSchema) ? t.inputSchema : { type: 'object', properties: {} },
          readOnly: !!(t.annotations && t.annotations.readOnlyHint === true),
          destructive: !!(t.annotations && t.annotations.destructiveHint === true)
        });
      }
      cursor = res && res.nextCursor;
      if (!cursor) break;
    }
    this.tools = out;
  }

  /** Sayfalı liste okuyucu: `key` alanındaki öğeleri toplar (en çok `max`). */
  async listAll(method, key, max) {
    const out = [];
    let cursor;
    for (let page = 0; page < 10 && out.length < max; page++) {
      const res = await this.request(method, cursor ? { cursor } : undefined);
      for (const x of Array.isArray(res?.[key]) ? res[key] : []) if (isObj(x) && out.length < max) out.push(x);
      cursor = res && res.nextCursor;
      if (!cursor) break;
    }
    return out;
  }

  async refreshExtras() {
    const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
    if (this.caps.resources) {
      try {
        this.resources = (await this.listAll('resources/list', 'resources', LIMITS.resources)).filter((r) => typeof r.uri === 'string').map((r) => ({ uri: r.uri.slice(0, 500), name: str(r.name, 120) || r.uri.slice(0, 120), description: str(r.description, 300), mimeType: str(r.mimeType, 80) }));
        this.templates = (await this.listAll('resources/templates/list', 'resourceTemplates', LIMITS.templates).catch(() => [])).filter((r) => typeof r.uriTemplate === 'string').map((r) => ({ uriTemplate: r.uriTemplate.slice(0, 500), name: str(r.name, 120), description: str(r.description, 300) }));
      } catch (e) { this.resources = []; this.templates = []; this.log('error', 'kaynak listesi: ' + e.message); }
    } else { this.resources = []; this.templates = []; }
    if (this.caps.prompts) {
      try {
        this.prompts = (await this.listAll('prompts/list', 'prompts', LIMITS.prompts)).filter((p) => typeof p.name === 'string').map((p) => ({
          name: p.name.slice(0, 128), title: str(p.title, 120), description: str(p.description, 300),
          arguments: (Array.isArray(p.arguments) ? p.arguments : []).filter((a) => isObj(a) && typeof a.name === 'string').slice(0, 20).map((a) => ({ name: a.name.slice(0, 64), description: str(a.description, 200), required: a.required === true }))
        }));
      } catch (e) { this.prompts = []; this.log('error', 'istem listesi: ' + e.message); }
    } else this.prompts = [];
  }

  async readResource(uri, opts = {}) {
    if (this.state !== 'ready') throw new Error('sunucu hazır değil');
    if (!this.caps.resources) throw new Error('sunucu kaynak desteklemiyor');
    const res = await this.request('resources/read', { uri: String(uri).slice(0, 2000) }, { timeoutMs: opts.timeoutMs || LIMITS.reqMs, signal: opts.signal });
    const parts = [];
    for (const c of Array.isArray(res?.contents) ? res.contents : []) {
      if (!isObj(c)) continue;
      if (typeof c.text === 'string') parts.push(c.text);
      else if (typeof c.blob === 'string') parts.push(`[ikili içerik: ${c.mimeType || 'bilinmiyor'}, ${Math.round(c.blob.length * 0.75)} bayt]`);
    }
    let text = parts.join('\n') || '(boş)';
    if (text.length > LIMITS.result) text = text.slice(0, LIMITS.result) + `\n…(${text.length - LIMITS.result} karakter kesildi)`;
    return text;
  }

  async getPrompt(name, args, opts = {}) {
    if (this.state !== 'ready') throw new Error('sunucu hazır değil');
    if (!this.caps.prompts) throw new Error('sunucu istem desteklemiyor');
    const clean = {};
    for (const [k, v] of Object.entries(isObj(args) ? args : {})) clean[String(k).slice(0, 64)] = String(v).slice(0, 4000);
    const res = await this.request('prompts/get', { name: String(name).slice(0, 128), arguments: clean }, { timeoutMs: opts.timeoutMs || LIMITS.reqMs, signal: opts.signal });
    const msgs = [];
    for (const m of Array.isArray(res?.messages) ? res.messages : []) {
      const c = m && m.content;
      const body = isObj(c) ? (c.type === 'text' ? String(c.text) : c.type === 'resource' && c.resource && typeof c.resource.text === 'string' ? c.resource.text : `[${c.type || 'içerik'}]`) : '';
      msgs.push({ role: m && m.role === 'assistant' ? 'assistant' : 'user', text: body.slice(0, LIMITS.result) });
    }
    return { description: String(res?.description || '').slice(0, 300), messages: msgs };
  }

  async callTool(tool, args, opts = {}) {
    if (this.state !== 'ready') throw new Error('sunucu hazır değil');
    const res = await this.request('tools/call', { name: tool, arguments: isObj(args) ? args : {} }, { timeoutMs: opts.timeoutMs || LIMITS.reqMs, signal: opts.signal });
    const parts = [];
    for (const c of Array.isArray(res?.content) ? res.content : []) {
      if (c && c.type === 'text') parts.push(String(c.text));
      else if (c && c.type === 'image') parts.push(`[görsel: ${c.mimeType || 'image'}]`);
      else if (c && c.type === 'resource' && c.resource) parts.push(typeof c.resource.text === 'string' ? c.resource.text : `[kaynak: ${c.resource.uri || ''}]`);
      else if (c && c.type === 'resource_link') parts.push(`[bağlantı: ${c.uri || ''}]`);
    }
    if (!parts.length && res && res.structuredContent !== undefined) parts.push(JSON.stringify(res.structuredContent));
    let text = parts.join('\n') || '(çıktı yok)';
    if (text.length > LIMITS.result) text = text.slice(0, LIMITS.result) + `\n…(${text.length - LIMITS.result} karakter kesildi)`;
    return { text, isError: !!(res && res.isError) };
  }

  teardown() {
    clearTimeout(this.stable);
    if (this.httpCtl) { try { this.httpCtl.abort(); } catch { /* yok */ } this.httpCtl = null; }
    if (this.sseCtl) { try { this.sseCtl.abort(); } catch { /* yok */ } this.sseCtl = null; }
    this.sseRes = null;
    this.legacy = this.def.sse === true;
    this.endpoint = '';
    this.rejectAll(new Error('bağlantı kapandı'));
    const p = this.proc;
    this.proc = null;
    if (p) {
      try { p.stdin.end(); } catch { /* kapalı */ }
      const kill = setTimeout(() => { try { p.kill(); } catch { /* bitti */ } }, 1500);
      if (kill.unref) kill.unref();
      p.once('exit', () => clearTimeout(kill));
      try { p.kill('SIGTERM'); } catch { /* bitti */ }
    }
    if (this.def.transport === 'http' && this.session) {
      const sid = this.session;
      this.session = '';
      Promise.resolve().then(() => this.mgr.fetch(this.def.url, { method: 'DELETE', headers: { 'mcp-session-id': sid } }, { allowPrivate: this.allowPrivate() })).catch(() => {});
    }
  }

  stop() {
    this.wantRun = false;
    clearTimeout(this.timer);
    this.teardown();
    this.tools = [];
    this.resources = [];
    this.templates = [];
    this.prompts = [];
    this.setState('stopped');
  }
}

class McpManager extends EventEmitter {
  constructor({ userDir, getRoot = () => null, spawn = childProcess.spawn, fetchImpl, env = process.env, oauth = null, guard = DEFAULT_GUARD, approve = null, sample = null, prompt = null, sampleVision = null } = {}) {
    super();
    this.sampleVision = sampleVision; // async () → boolean: yerel modelde görsel desteği var mı
    this.prompt = prompt; // async ({kind, server, message, fields}) → {action, values} | null (kullanıcı penceresi)
    this.inputVals = new Map(); // ${input:id} değerleri: yalnız bellekte, diske yazılmaz
    this.approve = approve; // async ({kind, server, summary, preview}) → boolean (kullanıcı onayı)
    this.sample = sample; // async ({system, messages, maxTokens}) → {text, model} (yerel model)
    this.oauth = oauth; // McpOAuth (electron/mcp/mcp-oauth.cjs); yoksa 401 düz hata sayılır
    this.userDir = userDir;
    this.getRoot = getRoot;
    this.spawn = spawn;
    // Varsayılan: ağ korumalı istek (alan adı çözümü + adres sabitleme + özel ağ yasağı); fetchImpl yalnız test içindir
    this.fetch = fetchImpl || ((u, i, o) => guard.fetch(u, i, o));
    this.env = env;
    this.servers = new Map();
    this.errors = [];
    this.trustCache = null;
    this.emitTimer = null;
  }

  root() { return this.getRoot() || null; }

  /** Tanımın ${input:…} değerlerini ister (bellekte tutulur; parola alanları da diske yazılmaz). İptal = yeniden denemesiz hata. */
  async resolveInputs(def) {
    for (const spec of def.inputs || []) {
      if (this.inputVals.has(spec.id)) continue;
      if (!this.prompt) throw Object.assign(new Error('giriş penceresi yok'), { noRetry: true });
      const ans = await this.prompt({ kind: 'input', server: def.name, message: spec.description || spec.id, fields: [{ key: spec.id, type: 'string', title: spec.description || spec.id, secret: spec.password === true, ...(spec.options ? { enum: spec.options } : {}), required: true }] });
      const v = ans && ans.action === 'accept' && ans.values ? ans.values[spec.id] : '';
      if (typeof v !== 'string' || !v || v.length > 4000 || /[\r\n\0]/.test(v) || (spec.options && !spec.options.includes(v))) throw Object.assign(new Error('giriş iptal edildi: ' + spec.id), { noRetry: true });
      this.inputVals.set(spec.id, v);
    }
  }
  userFile() { return path.join(this.userDir, 'mcp.json'); }
  trustFile() { return path.join(this.userDir, 'mcp-trust.json'); }

  changed() {
    if (this.emitTimer) return;
    this.emitTimer = setTimeout(() => { this.emitTimer = null; this.emit('changed', this.list()); }, 30); // art arda değişimler tek olayda
    if (this.emitTimer.unref) this.emitTimer.unref();
  }

  readJson(file) {
    try { return { value: JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch (e) { return e.code === 'ENOENT' ? { value: null } : { error: 'json' }; }
  }

  /** Kullanıcı + çalışma klasörü yapılandırmalarını okur, çalışan sunucuları yeni tanımlarla uzlaştırır. */
  reload() {
    const defs = [];
    this.errors = [];
    const user = this.readJson(this.userFile());
    if (user.error) this.errors.push({ source: 'user', name: '', error: 'json' });
    else if (user.value) { const r = parseConfig(user.value, 'user'); defs.push(...r.defs); this.errors.push(...r.errors.map((e) => ({ source: 'user', ...e }))); }
    const root = this.root();
    if (root) {
      for (const rel of ['.vscode/mcp.json', '.mcp.json']) {
        const w = this.readJson(path.join(root, rel));
        if (w.error) { this.errors.push({ source: 'workspace', name: '', error: 'json', file: rel }); continue; }
        if (!w.value) continue;
        const r = parseConfig(w.value, 'workspace');
        for (const d of r.defs) if (!defs.some((x) => x.id === d.id)) defs.push(d);
        this.errors.push(...r.errors.map((e) => ({ source: 'workspace', file: rel, ...e })));
      }
    }
    const keep = new Set(defs.map((d) => d.id));
    for (const [id, s] of [...this.servers]) if (!keep.has(id)) { s.stop(); this.servers.delete(id); }
    for (const d of defs) {
      const cur = this.servers.get(d.id);
      if (!cur) this.servers.set(d.id, new McpServer(d, this));
      else if (cur.def.hash !== d.hash || cur.def.disabled !== d.disabled) { cur.stop(); cur.def = d; }
    }
    this.changed();
    return this.list();
  }

  trustStore() {
    if (!this.trustCache) { const r = this.readJson(this.trustFile()); this.trustCache = isObj(r.value) ? r.value : {}; }
    return this.trustCache;
  }

  isTrusted(def) {
    if (def.source === 'user') return true;
    const root = this.root();
    return !!root && this.trustStore()[root]?.[def.name] === def.hash;
  }

  /** Çalışma klasörü sunucusuna güven ver/geri al (yalnız kullanıcı eylemiyle; tanım değişirse otomatik düşer). */
  setTrust(id, allow) {
    const s = this.servers.get(id);
    const root = this.root();
    if (!s || s.def.source !== 'workspace' || !root) return false;
    const st = this.trustStore();
    st[root] = st[root] || {};
    if (allow) st[root][s.def.name] = s.def.hash; else { delete st[root][s.def.name]; s.stop(); }
    fs.mkdirSync(this.userDir, { recursive: true });
    fs.writeFileSync(this.trustFile(), JSON.stringify(st, null, 2));
    this.changed();
    return true;
  }

  async start(id) {
    const s = this.servers.get(id);
    if (!s) return { ok: false, error: 'unknown' };
    if (s.def.disabled) return { ok: false, error: 'disabled' };
    if (!this.isTrusted(s.def)) return { ok: false, error: 'untrusted' };
    s.attempt = 0;
    await s.start();
    return { ok: s.state === 'ready', error: s.error };
  }

  stop(id) { const s = this.servers.get(id); if (s) s.stop(); return !!s; }

  async restart(id) { this.stop(id); return this.start(id); }

  /** Güvenilir ve etkin tüm sunucuları başlatır (hata biri diğerini durdurmaz). */
  async startAll() {
    await Promise.all([...this.servers.values()].filter((s) => !s.def.disabled && this.isTrusted(s.def)).map((s) => this.start(s.def.id).catch(() => {})));
  }

  stopAll() { for (const s of this.servers.values()) s.stop(); }

  list() {
    return [...this.servers.values()].map((s) => ({
      id: s.def.id, name: s.def.name, source: s.def.source, transport: s.def.transport,
      target: s.def.transport === 'stdio' ? [s.def.command, ...s.def.args].join(' ').slice(0, 300) : s.def.url,
      disabled: s.def.disabled, trusted: this.isTrusted(s.def), state: s.state, error: s.error, info: s.info,
      tools: s.tools.map((t) => ({ name: t.name, title: t.title, description: t.description, readOnly: t.readOnly, destructive: t.destructive })),
      resources: s.resources, templates: s.templates, prompts: s.prompts, oauth: !!s.def.oauth, signedIn: !!s.signedIn, canSubscribe: !!(s.caps && s.caps.resources && s.caps.resources.subscribe), sampling: !!s.def.sampling, elicitation: !!s.def.elicitation, allowPrivate: !!s.def.allowPrivate, sse: !!s.def.sse,
      attempt: s.attempt
    }));
  }

  logs(id) { const s = this.servers.get(id); return s ? s.logs.slice() : []; }

  /** Tarayıcıyla OAuth girişi (kullanıcı eylemi); başarılıysa sunucu yeniden başlatılır. */
  async login(id) {
    const s = this.servers.get(id);
    if (!s || !s.def.oauth || !this.oauth) return { ok: false, error: 'unsupported' };
    if (!this.isTrusted(s.def)) return { ok: false, error: 'untrusted' };
    try {
      s.log('info', 'tarayıcıyla giriş başlatıldı');
      this.oauth.allowPrivateFor(s.def.url, s.def.allowPrivate === true);
      await this.oauth.authorize(s.oauthKey(), s.def.url, { challenge: s.challenge, clientId: s.def.oauth.clientId, scope: s.def.oauth.scope });
      s.signedIn = true;
      s.log('info', 'giriş tamam');
    } catch (e) {
      s.log('error', 'giriş: ' + scrub(e.message, []));
      this.changed();
      return { ok: false, error: String(e.code || 'login') };
    }
    s.state = 'stopped';
    return this.start(id);
  }

  /** Cihaz kodu ile giriş (tarayıcı açılmaz): kod `device-code` olayıyla arayüze gider; kullanıcı başka cihazda onaylar. */
  async loginDevice(id) {
    const s = this.servers.get(id);
    if (!s || !s.def.oauth || !this.oauth) return { ok: false, error: 'unsupported' };
    if (!this.isTrusted(s.def)) return { ok: false, error: 'untrusted' };
    this.deviceCtl = this.deviceCtl || new Map();
    if (this.deviceCtl.has(id)) return { ok: false, error: 'busy' };
    const ctl = new AbortController();
    this.deviceCtl.set(id, ctl);
    try {
      s.log('info', 'cihaz koduyla giriş başlatıldı');
      this.oauth.allowPrivateFor(s.def.url, s.def.allowPrivate === true);
      await this.oauth.deviceAuthorize(s.oauthKey(), s.def.url, { challenge: s.challenge, clientId: s.def.oauth.clientId, scope: s.def.oauth.scope, signal: ctl.signal, onCode: (c) => this.emit('device-code', { id, ...c }) });
      s.signedIn = true;
      s.log('info', 'giriş tamam');
    } catch (e) {
      s.log('error', 'giriş: ' + scrub(e.message, []));
      this.emit('device-code', { id, ended: true });
      this.changed();
      return { ok: false, error: String(e.code || 'login') };
    } finally {
      this.deviceCtl.delete(id);
    }
    this.emit('device-code', { id, ended: true });
    s.state = 'stopped';
    return this.start(id);
  }

  cancelDevice(id) { const c = this.deviceCtl && this.deviceCtl.get(id); if (c) c.abort(); return !!c; }

  async logout(id) {
    const s = this.servers.get(id);
    if (!s || !this.oauth) return { ok: false };
    s.stop();
    await this.oauth.logout(s.oauthKey());
    s.signedIn = false;
    this.changed();
    return { ok: true };
  }

  /** Ajan için araç tanımları (Anthropic biçimi: name/description/input_schema). */
  toolDefs() {
    const out = [];
    for (const s of this.servers.values()) {
      if (s.state !== 'ready') continue;
      for (const t of s.tools) out.push({ name: fullToolName(s.def.name, t.name), description: `[MCP ${s.def.name}] ${t.description || t.title || t.name}`.slice(0, 1100), input_schema: t.inputSchema, _mcp: { server: s.def.id, tool: t.name, readOnly: t.readOnly } });
    }
    const withRes = [...this.servers.values()].filter((s) => s.state === 'ready' && s.resources.length);
    const withPrompts = [...this.servers.values()].filter((s) => s.state === 'ready' && s.prompts.length);
    if (withRes.length) {
      out.push({ name: 'mcp_read_resource', description: 'MCP sunucusundan bir kaynağı (dosya, belge, veri) okur. Kullanılabilir kaynaklar: ' + withRes.map((s) => `${s.def.name}: ` + s.resources.slice(0, 8).map((r) => r.uri).join(', ')).join(' | ').slice(0, 900), input_schema: { type: 'object', properties: { server: { type: 'string' }, uri: { type: 'string' } }, required: ['server', 'uri'] }, _mcp: { special: 'read_resource', readOnly: true } });
    }
    if (withPrompts.length) {
      out.push({ name: 'mcp_get_prompt', description: 'MCP sunucusundan hazır bir istem şablonunu açar (metin döner). Kullanılabilir istemler: ' + withPrompts.map((s) => `${s.def.name}: ` + s.prompts.slice(0, 8).map((p) => p.name).join(', ')).join(' | ').slice(0, 900), input_schema: { type: 'object', properties: { server: { type: 'string' }, name: { type: 'string' }, arguments: { type: 'object' } }, required: ['server', 'name'] }, _mcp: { special: 'get_prompt', readOnly: true } });
    }
    return out;
  }

  resolve(full) { return this.toolDefs().find((d) => d.name === full) || null; }

  readyServer(idOrName) {
    for (const s of this.servers.values()) if (s.state === 'ready' && (s.def.id === idOrName || s.def.name === idOrName)) return s;
    return null;
  }

  async readResource(idOrName, uri, opts) {
    const s = this.readyServer(idOrName);
    if (!s) throw new Error('sunucu hazır değil: ' + idOrName);
    return s.readResource(uri, opts);
  }

  async getPrompt(idOrName, name, args, opts) {
    const s = this.readyServer(idOrName);
    if (!s) throw new Error('sunucu hazır değil: ' + idOrName);
    return s.getPrompt(name, args, opts);
  }

  /** Ajan çağrısı: salt-okunur araç onaysız, diğerleri kullanıcı onayıyla. */
  async callFromAgent(full, input, { approve, signal } = {}) {
    const d = this.resolve(full);
    if (!d) throw new Error('MCP aracı bulunamadı: ' + full);
    if (d._mcp.special === 'read_resource') return this.readResource(String(input?.server || ''), String(input?.uri || ''), { signal });
    if (d._mcp.special === 'get_prompt') {
      const r = await this.getPrompt(String(input?.server || ''), String(input?.name || ''), input?.arguments, { signal });
      return (r.description ? r.description + '\n\n' : '') + r.messages.map((m) => `[${m.role}] ${m.text}`).join('\n');
    }
    const { server, tool, readOnly } = d._mcp;
    if (!readOnly) {
      const ok = approve ? await approve({ tool: 'mcp', summary: `MCP aracı: ${this.servers.get(server).def.name} › ${tool}`, preview: JSON.stringify(input || {}, null, 2).slice(0, 3000) }) : false;
      if (!ok) return 'Kullanıcı reddetti.';
    }
    const r = await this.servers.get(server).callTool(tool, input, { signal });
    return r.isError ? 'Hata: ' + r.text : r.text;
  }

  /** Kullanıcı yapılandırmasını doğrulayıp yazar (arayüzdeki JSON düzenleyici). */
  saveUserConfig(text) {
    let raw;
    try { raw = JSON.parse(text); } catch { return { ok: false, errors: [{ name: '', error: 'json' }] }; }
    const r = parseConfig(raw, 'user');
    if (r.errors.length) return { ok: false, errors: r.errors };
    fs.mkdirSync(this.userDir, { recursive: true });
    const tmp = this.userFile() + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify({ ...(Array.isArray(raw.inputs) ? { inputs: raw.inputs } : {}), servers: raw.servers || raw.mcpServers }, null, 2));
    fs.renameSync(tmp, this.userFile());
    this.reload();
    return { ok: true, errors: [] };
  }

  /** Arayüzden tek seçenek değiştirir (yalnız kullanıcı yapılandırması; beyaz liste). Diğer alanlara dokunmaz. */
  setUserOption(name, key, value) {
    if (!['sampling', 'elicitation', 'disabled', 'allowPrivateNetwork'].includes(key) || typeof value !== 'boolean') return { ok: false, error: 'invalid' };
    let raw;
    try { raw = JSON.parse(fs.readFileSync(this.userFile(), 'utf8')); } catch { return { ok: false, error: 'no-config' }; }
    const table = isObj(raw) ? (isObj(raw.servers) ? raw.servers : isObj(raw.mcpServers) ? raw.mcpServers : null) : null;
    if (!table || !isObj(table[name])) return { ok: false, error: 'unknown' };
    if (key === 'allowPrivateNetwork' && table[name].command) return { ok: false, error: 'invalid' }; // yalnız uzak sunucu
    if (value) table[name][key] = true; else delete table[name][key];
    const r = parseConfig({ servers: table, inputs: raw.inputs }, 'user');
    if (r.errors.length) return { ok: false, error: 'invalid' };
    fs.mkdirSync(this.userDir, { recursive: true });
    const tmp = this.userFile() + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify({ ...(Array.isArray(raw.inputs) ? { inputs: raw.inputs } : {}), servers: table }, null, 2));
    fs.renameSync(tmp, this.userFile());
    this.reload();
    return { ok: true };
  }

  readUserConfig() {
    try { return fs.readFileSync(this.userFile(), 'utf8'); } catch { return JSON.stringify({ servers: {} }, null, 2); }
  }

  /** Tanı raporu: gizli değerler temizlenmiş, paylaşılabilir metin (otomatik gönderilmez; kullanıcı kopyalar/issue açar). */
  report() {
    const lines = [`NovaCode MCP raporu — ${new Date().toISOString()}`, `platform: ${process.platform} node ${process.version}`];
    for (const s of this.list()) {
      lines.push(`\n[${s.id}] ${s.transport} durum=${s.state}${s.error ? ' hata=' + s.error : ''} güvenli=${s.trusted} araç=${s.tools.length}`);
      for (const l of this.logs(s.id).slice(-15)) lines.push(`  ${new Date(l.t).toISOString()} ${l.k}: ${l.m}`);
    }
    for (const e of this.errors) lines.push(`yapılandırma hatası: ${e.source}/${e.name || '-'} ${e.error}`);
    return lines.join('\n');
  }
}

// ---------- IPC ----------
function register({ ipcMain, getWindow, getRoot, userDir, oauth, sample, sampleVision }) {
  const send = (channel, payload) => { const w = getWindow(); if (w && !w.isDestroyed()) w.webContents.send(channel, payload); };
  // Kullanıcı onayı: arayüze 'approval' olayı gider, yanıt mcp:approve ile gelir; 2 dk içinde yanıt yoksa RED. En çok 5 bekleyen istek.
  const pending = new Map();
  const approveUi = (info) => new Promise((resolve) => {
    const w = getWindow();
    if (!w || w.isDestroyed() || pending.size >= 5) return resolve(false);
    const id = crypto.randomBytes(8).toString('hex');
    const timer = setTimeout(() => { pending.delete(id); send('mcp:event', { type: 'approval-end', id }); resolve(false); }, SAMPLING.approveMs);
    if (timer.unref) timer.unref();
    pending.set(id, (allow) => { clearTimeout(timer); pending.delete(id); resolve(allow === true); });
    send('mcp:event', { type: 'approval', id, kind: String(info.kind), server: String(info.server || ''), summary: String(info.summary || '').slice(0, 300), preview: String(info.preview || '').slice(0, 4000), maxTokens: info.maxTokens });
  });
  // Soru/form penceresi (elicitation ve ${input:…}): yanıt mcp:answer ile gelir; 5 dk içinde yanıt yoksa iptal sayılır. En çok 5 bekleyen.
  const asks = new Map();
  const promptUi = (info) => new Promise((resolve) => {
    const w = getWindow();
    if (!w || w.isDestroyed() || asks.size >= 5) return resolve(null);
    const aid = crypto.randomBytes(8).toString('hex');
    const timer = setTimeout(() => { asks.delete(aid); send('mcp:event', { type: 'prompt-end', id: aid }); resolve(null); }, ELICIT.promptMs);
    if (timer.unref) timer.unref();
    asks.set(aid, (ans) => { clearTimeout(timer); asks.delete(aid); resolve(ans); });
    send('mcp:event', { type: 'prompt', id: aid, kind: String(info.kind), server: String(info.server || '').slice(0, 80), message: String(info.message || '').slice(0, 1000), fields: (Array.isArray(info.fields) ? info.fields : []).slice(0, ELICIT.maxFields) });
  });
  const mgr = new McpManager({ userDir, getRoot, oauth, approve: approveUi, sample, prompt: promptUi, sampleVision });
  mgr.on('device-code', (c) => send('mcp:event', { type: 'device-code', ...c }));
  mgr.on('resource-updated', (u) => send('mcp:event', { type: 'resource-updated', id: u.id, uri: u.uri }));
  mgr.approveUi = approveUi;
  mgr.on('changed', (list) => send('mcp:event', { type: 'state', servers: list }));
  mgr.on('give-up', (info) => send('mcp:event', { type: 'give-up', ...info }));
  const id = (v) => String(v || '').slice(0, 80);
  ipcMain.handle('mcp:list', () => ({ servers: mgr.reload(), errors: mgr.errors }));
  ipcMain.handle('mcp:start', (_e, sid) => mgr.start(id(sid)));
  ipcMain.handle('mcp:stop', (_e, sid) => ({ ok: mgr.stop(id(sid)) }));
  ipcMain.handle('mcp:restart', (_e, sid) => mgr.restart(id(sid)));
  ipcMain.handle('mcp:trust', (_e, sid, allow) => ({ ok: mgr.setTrust(id(sid), allow === true) }));
  ipcMain.handle('mcp:logs', (_e, sid) => mgr.logs(id(sid)));
  ipcMain.handle('mcp:getConfig', () => ({ text: mgr.readUserConfig(), path: mgr.userFile() }));
  ipcMain.handle('mcp:saveConfig', (_e, text) => mgr.saveUserConfig(String(text || '').slice(0, 200000)));
  ipcMain.handle('mcp:report', () => mgr.report());
  ipcMain.handle('mcp:approve', (_e, aid, allow) => { const f = pending.get(String(aid)); if (f) f(allow === true); return { ok: !!f }; });
  ipcMain.handle('mcp:answer', (_e, aid, ans) => {
    const f = asks.get(String(aid));
    if (!f) return { ok: false };
    const values = {};
    if (ans && ans.action === 'accept' && ans.values && typeof ans.values === 'object') {
      for (const [k, v] of Object.entries(ans.values).slice(0, ELICIT.maxFields)) if (['string', 'number', 'boolean'].includes(typeof v)) values[String(k).slice(0, 40)] = typeof v === 'string' ? v.slice(0, 4000) : v;
    }
    f(ans && ans.action === 'accept' ? { action: 'accept', values } : ans && ans.action === 'decline' ? { action: 'decline' } : null);
    return { ok: true };
  });
  ipcMain.handle('mcp:subscribe', async (_e, sid, uri, on) => { try { const s = mgr.servers.get(id(sid)); if (!s) return { ok: false, error: 'unknown' }; await s.subscribe(String(uri || '').slice(0, 2000), on !== false); return { ok: true }; } catch (e) { return { ok: false, error: String(e.message).slice(0, 200) }; } });
  ipcMain.handle('mcp:setOption', (_e, name, key, value) => mgr.setUserOption(String(name || '').slice(0, 80), String(key || ''), value));
  ipcMain.handle('mcp:login', (_e, sid) => mgr.login(id(sid)));
  ipcMain.handle('mcp:loginDevice', (_e, sid) => mgr.loginDevice(id(sid)));
  ipcMain.handle('mcp:cancelDevice', (_e, sid) => ({ ok: mgr.cancelDevice(id(sid)) }));
  ipcMain.handle('mcp:logout', (_e, sid) => mgr.logout(id(sid)));
  ipcMain.handle('mcp:readResource', async (_e, sid, uri) => { try { return { ok: true, text: await mgr.readResource(id(sid), String(uri || '').slice(0, 2000)) }; } catch (e) { return { ok: false, error: String(e.message).slice(0, 200) }; } });
  ipcMain.handle('mcp:getPrompt', async (_e, sid, name, args) => { try { return { ok: true, ...(await mgr.getPrompt(id(sid), String(name || '').slice(0, 128), args)) }; } catch (e) { return { ok: false, error: String(e.message).slice(0, 200) }; } });
  return mgr;
}

module.exports = { McpManager, McpServer, register, parseConfig, expand, scrub, fullToolName, PROTOCOL, LIMITS };
