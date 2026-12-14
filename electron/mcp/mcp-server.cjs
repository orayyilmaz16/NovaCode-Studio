'use strict';
// MCP tek sunucu bağlantısı (stdio / Streamable HTTP, JSON-RPC, güven ve örnekleme/elicitation denetimleri). mcp.cjs'ten ayrıldı, davranış aynı.
const os = require('os');
const path = require('path');
const { EventEmitter } = require('events');
const { explicitPrivate } = require('../security/netguard.cjs');
const { pickWhoamiTool, extractAccount } = require('./mcp-account.cjs');
const { PROTOCOL, CLIENT_INFO, SAMPLING, ELICIT, LIMITS, BASE_ENV, BACKOFF, sha, isObj, scrub, expand } = require('./mcp-config.cjs');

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
    this.stage = ''; // bağlanma aşaması: 'input' (anahtar bekleniyor) | 'connect' | 'tools'; hazır/hata/durdu = ''
    this.timer = null;
    this.startedAt = 0;
    this.wantRun = false;
    this.gen = 0; // stop() artırır: durdurulan ya da yenilenen başlatma denemesinin geç gelen sonucu yok sayılır
  }

  log(kind, text) {
    const line = { t: Date.now(), k: kind, m: scrub(text, this.secrets()).slice(0, 2000) };
    this.logs.push(line);
    if (this.logs.length > LIMITS.log) this.logs.shift();
  }

  secrets() { return [...Object.values(this.def.env || {}), ...Object.values(this.def.headers || {})].map((v) => expand(v, this.mgr.root(), this.mgr.env, this.mgr.inputVals)).concat([...this.mgr.inputVals.values()]); }

  setState(state, error = '') {
    this.state = state;
    if (state !== 'starting') this.stage = '';
    this.error = error;
    this.mgr.changed();
  }

  async start() {
    if (this.state === 'starting' || this.state === 'ready') return;
    this.wantRun = true;
    const gen = this.gen;
    clearTimeout(this.timer);
    this.setState('starting');
    this.startedAt = Date.now();
    try {
      this.stage = (this.def.inputs || []).length ? 'input' : 'connect'; this.mgr.changed();
      await this.mgr.resolveInputs(this.def); // ${input:…} değerleri (yalnız gerekiyorsa, kullanıcıya sorulur)
      if (gen !== this.gen) return; // giriş beklerken durduruldu: süreç açma
      this.legacy = this.def.sse === true;
      this.endpoint = '';
      if (this.def.transport === 'stdio') this.spawnProc(); else { this.session = ''; if (this.legacy) await this.openSse(); }
      this.stage = 'connect'; this.mgr.changed();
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
      this.stage = 'tools'; this.mgr.changed();
      await Promise.all([this.refreshTools(), this.refreshExtras()]); // araçlar + resources/prompts paralel (bağlanma süresi kısalır); extras hatası bağlantıyı düşürmez
      if (this.def.oauth && this.mgr.oauth) this.signedIn = await this.mgr.oauth.has(this.oauthKey());
      if (gen !== this.gen) return; // bağlanırken durduruldu: 'hazır' yazma
      this.setState('ready');
      this.loadAccount(gen);
      this.startListen();
      for (const uri of [...this.subs]) this.request('resources/subscribe', { uri }).catch(() => this.subs.delete(uri));
      this.log('info', `hazır: ${this.info.name} ${this.info.version} (${this.tools.length} araç, ${this.resources.length} kaynak, ${this.prompts.length} istem)`);
      this.armStable();
    } catch (err) {
      // Bağlanırken kullanıcı durdurdu (ya da durdurup yeniden başlattı): bekleyen isteğin reddedilmesi hata değildir
      if (gen !== this.gen) return;
      this.fail(err);
    }
  }

  /** Bağlanınca bir kez, arka planda: sunucunun salt-okunur 'ben kimim' aracı varsa kullanıcı adını al (hata bağlantıyı etkilemez, günlüğe yazılmaz). */
  loadAccount(gen) {
    const tool = pickWhoamiTool(this.tools);
    if (!tool || !this.info) return;
    const info = this.info;
    this.callTool(tool, {}, { timeoutMs: 8000 }).then((r) => {
      if (gen !== this.gen || this.info !== info || r.isError) return;
      const account = extractAccount(r.text);
      if (account) { info.account = account; this.mgr.changed(); }
    }).catch(() => { /* hesap bilgisi isteğe bağlıdır */ });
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
    if (err && err.code === 'auth' && Array.isArray(this.def.inputs) && this.def.inputs.length > 0) {
      // Belirteçle (${input:…}) giren sunucu 401/403 verdi: belirteç yanlış/süresi dolmuş. OAuth girişi önerilmez; önbellekteki değer silinir ki
      // yeniden denemede yenisi sorulsun (eskiden yanlış belirteç bellekte kalıp her denemede tekrar gönderiliyordu).
      for (const spec of this.def.inputs) this.mgr.inputVals.delete(spec.id);
      this.wantRun = false;
      this.log('error', 'belirteç reddedildi (401/403)');
      this.teardown();
      this.setState('error', 'belirteç reddedildi (süresi dolmuş ya da izni yetmiyor olabilir): yeni belirteç gir');
      return;
    }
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
      // Çöken sunucuda fail() iki yoldan (süreç 'exit' + start() catch) gelebilir: öncekini iptal et, yoksa sızan zamanlayıcı
      // kullanıcı durdurduktan sonra sunucuyu yeniden başlatır. Geri çağrı durdurulmuşsa hiçbir şey yapmaz.
      clearTimeout(this.timer);
      const gen = this.gen;
      this.timer = setTimeout(() => { if (gen !== this.gen || !this.wantRun) return; this.state = 'stopped'; this.start(); }, delay);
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
          destructive: !!(t.annotations && t.annotations.destructiveHint === true),
          // MCP şartnamesi: salt-okunur değilse ve destructiveHint=false demiyorsa araç yıkıcı sayılmalı; sunucu bildirmediyse "güvenli" varsayılmaz
          unannotated: !(t.annotations && (t.annotations.readOnlyHint === true || t.annotations.destructiveHint === false))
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
    this.gen++;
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

module.exports = { McpServer };
