'use strict';
// MCP yapılandırma yardımcıları: sabitler, değer genişletme, gizli temizleme, yapılandırma ayrıştırma (mcp.cjs'ten ayrıldı, davranış aynı).
const crypto = require('crypto');
const { createGuard } = require('../security/netguard.cjs');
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

module.exports = { DEFAULT_GUARD, PROTOCOL, CLIENT_INFO, SAMPLING, ELICIT, LIMITS, BASE_ENV, BACKOFF, sha, isObj, scrub, expand, parseConfig, fullToolName };
