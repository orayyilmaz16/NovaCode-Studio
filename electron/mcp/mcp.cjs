'use strict';
// MCP (Model Context Protocol) istemcisi: yerel (stdio) ve uzak (Streamable HTTP) sunuculara bağlanır, araçları listeler ve çağırır.
// Saf Node: Electron'a bağımlı değildir (test: scripts/tests/mcp.test.cjs, sahte sunucu: scripts/tests/mcp-mock-server.cjs).
// Güvenlik: çalışma klasöründeki yapılandırma (.vscode/mcp.json, .mcp.json) KULLANICI GÜVENMEDEN çalıştırılmaz; tanım (komut/arg/env/url)
// değişirse güven sıfırlanır. Alt süreç ortamı süzülür (yalnız gerekli değişkenler + sunucuya açıkça verilenler). Günlükler gizli değerlerden
// temizlenir. Ayrıntı: docs/brain/actions/mcp.md
const fs = require('fs');
const { safeHttpsUrl } = require('../security/external-url.cjs');
const path = require('path');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const childProcess = require('child_process');
const { DEFAULT_GUARD, SAMPLING, ELICIT, PROTOCOL, LIMITS, isObj, scrub, expand, parseConfig, fullToolName } = require('./mcp-config.cjs');
const { McpServer } = require('./mcp-server.cjs');
const { createMarket } = require('./mcp-market.cjs');
const { isTokenPage } = require('./token-pages.cjs');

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
  policyFile() { return path.join(this.userDir, 'mcp-tool-policy.json'); }

  /** Araç izin matrisi (G59): kapatılan araçlar { sunucuAdı: [araç…] }. Yalnız kısıtlar (ajandan araç gizler); onayı gevşetmez. */
  blockedMap() {
    const r = this.readJson(this.policyFile()); const out = {};
    if (r.value && typeof r.value === 'object' && !Array.isArray(r.value)) {
      for (const [k, v] of Object.entries(r.value)) if (Array.isArray(v)) out[k] = v.filter((x) => typeof x === 'string').slice(0, 500);
    }
    return out;
  }

  isBlocked(serverName, tool) { const l = this.blockedMap()[serverName]; return !!l && l.includes(tool); }

  setToolBlocked(serverName, tool, blocked) {
    if (typeof serverName !== 'string' || typeof tool !== 'string' || typeof blocked !== 'boolean' || !serverName || !tool) return { ok: false, error: 'invalid' };
    const s = [...this.servers.values()].find((x) => x.def.name === serverName);
    if (!s || !s.tools.some((x) => x.name === tool)) return { ok: false, error: 'unknown' };
    const map = this.blockedMap(); const set = new Set(map[serverName] || []);
    if (blocked) set.add(tool); else set.delete(tool);
    if (set.size) map[serverName] = [...set]; else delete map[serverName];
    fs.mkdirSync(this.userDir, { recursive: true });
    const tmp = this.policyFile() + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(map, null, 2));
    fs.renameSync(tmp, this.policyFile());
    this.changed();
    return { ok: true };
  }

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
    const blockedAll = this.blockedMap();
    return [...this.servers.values()].map((s) => ({
      id: s.def.id, name: s.def.name, source: s.def.source, transport: s.def.transport,
      target: s.def.transport === 'stdio' ? [s.def.command, ...s.def.args].join(' ').slice(0, 300) : s.def.url,
      disabled: s.def.disabled, trusted: this.isTrusted(s.def), state: s.state, error: s.error, info: s.info,
      tools: s.tools.map((t) => ({ name: t.name, title: t.title, description: t.description, readOnly: t.readOnly, destructive: t.destructive, blocked: (blockedAll[s.def.name] || []).includes(t.name) })),
      resources: s.resources, templates: s.templates, prompts: s.prompts, oauth: !!s.def.oauth, signedIn: !!s.signedIn, authHeader: Object.keys(s.def.headers || {}).some((k) => k.toLowerCase() === 'authorization'), canSubscribe: !!(s.caps && s.caps.resources && s.caps.resources.subscribe), sampling: !!s.def.sampling, elicitation: !!s.def.elicitation, allowPrivate: !!s.def.allowPrivate, sse: !!s.def.sse,
      attempt: s.attempt, stage: s.stage || ''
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
      const blocked = new Set(this.blockedMap()[s.def.name] || []);
      for (const t of s.tools) if (!blocked.has(t.name)) out.push({ name: fullToolName(s.def.name, t.name), description: `[MCP ${s.def.name}] ${t.description || t.title || t.name}`.slice(0, 1100), input_schema: t.inputSchema, _mcp: { server: s.def.id, tool: t.name, readOnly: t.readOnly } });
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
    if (this.isBlocked(this.servers.get(server).def.name, tool)) return 'Bu araç kullanıcı tarafından kapatıldı.';
    if (!readOnly) {
      // server/mcpTool/destructive: arayüz "bu oturumda bu araca izin ver" seçeneğini yalnız yıkıcı olmayan araçlarda sunar (izin bellekte, sohbet oturumu başına)
      const def = this.servers.get(server).def; const tdef = this.servers.get(server).tools.find((x) => x.name === tool);
      const ok = approve ? await approve({ tool: 'mcp', server: def.name, mcpTool: tool, destructive: !!(tdef && (tdef.destructive || tdef.unannotated)), summary: `MCP aracı: ${def.name} › ${tool}`, preview: JSON.stringify(input || {}, null, 2).slice(0, 3000) }) : false;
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
  const askServer = new Map(); // aid → sunucu adı (bağlanma iptalinde o sunucunun bekleyen sorusunu kapatmak için)
  const promptUi = (info) => new Promise((resolve) => {
    const w = getWindow();
    if (!w || w.isDestroyed() || asks.size >= 5) return resolve(null);
    const aid = crypto.randomBytes(8).toString('hex');
    const timer = setTimeout(() => { asks.delete(aid); send('mcp:event', { type: 'prompt-end', id: aid }); resolve(null); }, ELICIT.promptMs);
    if (timer.unref) timer.unref();
    askServer.set(aid, String(info.server || ''));
    asks.set(aid, (ans) => { clearTimeout(timer); asks.delete(aid); askServer.delete(aid); resolve(ans); });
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
  // Belirteç rehberi: yalnız sabit listedeki sayfalar (token-pages.cjs, birebir eşleşme) varsayılan tarayıcıda açılır
  ipcMain.handle('mcp:openTokenPage', async (_e, url) => {
    if (!isTokenPage(url)) return { ok: false };
    try {
      const safe = safeHttpsUrl(url);
      if (!safe) return { ok: false };
      await require('electron').shell.openExternal(safe);
      return { ok: true };
    } catch { return { ok: false }; }
  });
  // Sağlık testi: bağlı sunucuya tools/list gönderir, yanıt süresini ölçer (veri değiştirmez)
  ipcMain.handle('mcp:test', async (_e, sid) => {
    const s = mgr.servers.get(id(sid));
    if (!s || s.state !== 'ready') return { ok: false, error: 'notready' };
    const t0 = Date.now();
    try { await s.request('tools/list', undefined, { timeoutMs: 15000 }); return { ok: true, ms: Date.now() - t0, tools: s.tools.length }; }
    catch (e) { return { ok: false, error: scrub(e && e.message || e, s.secrets()).slice(0, 200) }; }
  });
  // Bağlanmayı iptal: sunucunun bekleyen anahtar/form sorusu kapatılır (reddedilmiş sayılır) ve sunucu durdurulur
  ipcMain.handle('mcp:cancel', (_e, sid) => {
    const s = mgr.servers.get(id(sid));
    if (!s) return { ok: false };
    for (const [aid, name] of [...askServer]) if (name === s.def.name) { const f = asks.get(aid); if (f) f(null); send('mcp:event', { type: 'prompt-end', id: aid }); }
    mgr.stop(s.def.id);
    return { ok: true };
  });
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
  ipcMain.handle('mcp:setToolBlocked', (_e, name, tool, blocked) => (typeof name === 'string' && typeof tool === 'string' && typeof blocked === 'boolean' ? mgr.setToolBlocked(name.slice(0, 80), tool.slice(0, 200), blocked) : { ok: false, error: 'invalid' }));
  ipcMain.handle('mcp:setOption', (_e, name, key, value) => mgr.setUserOption(String(name || '').slice(0, 80), String(key || ''), value));
  // Eklenti pazaryeri (GitHub'da `.claude-plugin/marketplace.json`, gerçek zamanlı): yalnız okur; yazma kullanıcı onayıyla mcp:saveConfig'ten olur
  const market = createMarket();
  ipcMain.handle('mcp:marketList', (_e, repo) => market.list(String(repo || '').slice(0, 201)).catch(() => ({ ok: false, error: 'failed' })));
  ipcMain.handle('mcp:marketResolve', (_e, repo, name) => market.resolve(String(repo || '').slice(0, 201), String(name || '').slice(0, 41)).catch(() => ({ ok: false, error: 'failed' })));
  ipcMain.handle('mcp:login', (_e, sid) => mgr.login(id(sid)));
  ipcMain.handle('mcp:loginDevice', (_e, sid) => mgr.loginDevice(id(sid)));
  ipcMain.handle('mcp:cancelDevice', (_e, sid) => ({ ok: mgr.cancelDevice(id(sid)) }));
  ipcMain.handle('mcp:logout', (_e, sid) => mgr.logout(id(sid)));
  ipcMain.handle('mcp:readResource', async (_e, sid, uri) => { try { return { ok: true, text: await mgr.readResource(id(sid), String(uri || '').slice(0, 2000)) }; } catch (e) { return { ok: false, error: String(e.message).slice(0, 200) }; } });
  ipcMain.handle('mcp:getPrompt', async (_e, sid, name, args) => { try { return { ok: true, ...(await mgr.getPrompt(id(sid), String(name || '').slice(0, 128), args)) }; } catch (e) { return { ok: false, error: String(e.message).slice(0, 200) }; } });
  return mgr;
}

module.exports = { McpManager, McpServer, register, parseConfig, expand, scrub, fullToolName, PROTOCOL, LIMITS };
