'use strict';
// Eklenti pazaryeri (Claude uyumlu `.claude-plugin/marketplace.json`) — GERÇEK ZAMANLI, yalnız GitHub API'sinden okunur.
// Hiçbir şey çalıştırmaz ve yapılandırmaya yazmaz: yalnız eklentinin UZAK (https) MCP sunucularını önerir; yazma arayüzde kullanıcı onayıyla
// `mcp:saveConfig` üzerinden olur. Yerel komut (stdio) ve gizli değer taşıyan sunucular bilerek atlanır.
// Ağ: yalnız https://api.github.com, sabit istek, yönlendirme yok, 15 sn zaman aşımı, ≤ 2 MB. Depo adı/yol/ref doğrulanır (SSRF ve yol kaçışı yok).
// KVKK: yalnız herkese açık depo içeriği okunur; kullanıcı verisi/token gönderilmez (anonim). Önbellek bellekte 10 dk.
const NAME_RE = /^[A-Za-z0-9._-]{1,40}$/;
// Her parça harf/rakam/_/./- olabilir; yalnız noktalardan oluşan parça (".", "..") yol kaçışıdır, reddedilir.
const REPO_RE = /^(?!\.+\/)(?!.*\/\.+$)[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/;
const SEG_RE = /^[A-Za-z0-9_@][A-Za-z0-9_.@ -]{0,99}$/;
const REF_RE = /^[A-Za-z0-9_./-]{1,100}$/;
const API = 'https://api.github.com';
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_SERVERS = 20;
const MAX_PLUGINS = 1000;
const TTL_MS = 10 * 60 * 1000;

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

function serverTable(v) {
  if (!isObj(v)) return null;
  if (isObj(v.mcpServers)) return v.mcpServers;
  if (isObj(v.servers)) return v.servers;
  const vals = Object.values(v);
  return vals.length && vals.every(isObj) ? v : null;
}

/** Sunucu tablosunu güvenli listeye çevirir: yalnız https url (kullanıcı:parola yok, başlık/env yok). */
function scanTable(name, description, version, table) {
  if (!NAME_RE.test(String(name))) return { ok: false, error: 'bad-name' };
  const servers = [];
  const skipped = [];
  for (const [sname, def] of Object.entries(table || {}).slice(0, MAX_SERVERS)) {
    if (!NAME_RE.test(sname) || !isObj(def)) { skipped.push({ name: text(sname, 40), reason: 'shape' }); continue; }
    if (typeof def.command === 'string') { skipped.push({ name: sname, reason: 'command' }); continue; }
    if (typeof def.url !== 'string') { skipped.push({ name: sname, reason: 'shape' }); continue; }
    let u;
    try { u = new URL(def.url); } catch { skipped.push({ name: sname, reason: 'url' }); continue; }
    if (u.protocol !== 'https:' || u.username || u.password) { skipped.push({ name: sname, reason: 'url' }); continue; }
    if ((isObj(def.headers) && Object.keys(def.headers).length) || (isObj(def.env) && Object.keys(def.env).length)) { skipped.push({ name: sname, reason: 'secrets' }); continue; }
    servers.push({ name: `${name}-${sname}`.slice(0, 40), url: u.toString() });
  }
  return { ok: true, plugin: { name: String(name), description: text(description, 200), version: text(version, 20) }, servers, skipped };
}

/** `source` alanını güvenli bir GitHub konumuna çevirir: { repo, path, ref } ya da null (GitHub dışı / geçersiz). */
function parseSource(src, marketRepo) {
  const safePath = (p) => {
    const parts = String(p || '').replace(/^\.\//, '').split('/').filter(Boolean);
    return parts.every((s) => SEG_RE.test(s) && s !== '..') && parts.length <= 8 ? parts : null;
  };
  const fromUrl = (u) => {
    const m = /^https:\/\/github\.com\/([A-Za-z0-9_.-]{1,100})\/([A-Za-z0-9_.-]{1,100}?)(?:\.git)?\/?$/.exec(String(u || ''));
    return m ? `${m[1]}/${m[2]}` : null;
  };
  let repo = null; let p = []; let ref = '';
  if (typeof src === 'string') { repo = marketRepo; p = safePath(src); }
  else if (isObj(src)) {
    ref = String(src.sha || src.ref || '');
    if (src.source === 'github' && typeof src.repo === 'string' && REPO_RE.test(src.repo)) repo = src.repo;
    else if (src.source === 'url' || src.source === 'git-subdir') repo = fromUrl(src.url);
    p = src.path ? safePath(src.path) : [];
  }
  if (!repo || !REPO_RE.test(repo) || p === null || (ref && !REF_RE.test(ref))) return null;
  return { repo, path: p, ref };
}

function createMarket({ fetchFn = (typeof fetch === 'function' ? fetch : null), now = () => Date.now() } = {}) {
  const cache = new Map(); // repo -> { at, data }

  async function gh(pathname, query) {
    if (!fetchFn) return { error: 'unavailable' };
    const url = `${API}${pathname}${query ? `?${query}` : ''}`;
    let res;
    try {
      res = await fetchFn(url, { redirect: 'error', signal: AbortSignal.timeout(15000), headers: { Accept: 'application/vnd.github.raw', 'User-Agent': 'desktop-client', 'X-GitHub-Api-Version': '2022-11-28' } });
    } catch { return { error: 'network' }; }
    if (res.status === 404) return { missing: true };
    if (res.status === 403 || res.status === 429) return { error: 'rate-limit' };
    if (!res.ok) return { error: 'failed' };
    const len = Number(res.headers && res.headers.get ? res.headers.get('content-length') : 0);
    if (len > MAX_BYTES) return { error: 'too-big' };
    let body;
    try { body = await res.text(); } catch { return { error: 'network' }; }
    if (body.length > MAX_BYTES) return { error: 'too-big' };
    try { return { value: JSON.parse(body) }; } catch { return { error: 'json' }; }
  }

  const contentsPath = (repo, parts, file) => `/repos/${repo}/contents/${[...parts, ...file.split('/')].map(encodeURIComponent).join('/')}`;

  async function list(repo) {
    if (typeof repo !== 'string' || !REPO_RE.test(repo)) return { ok: false, error: 'bad-repo' };
    const hit = cache.get(repo);
    if (hit && now() - hit.at < TTL_MS) return hit.data;
    const r = await gh(contentsPath(repo, [], '.claude-plugin/marketplace.json'));
    if (r.missing) return { ok: false, error: 'no-market' };
    if (r.error) return { ok: false, error: r.error };
    const v = r.value;
    if (!isObj(v) || !Array.isArray(v.plugins)) return { ok: false, error: 'no-market' };
    const plugins = [];
    for (const e of v.plugins.slice(0, MAX_PLUGINS)) {
      if (!isObj(e) || !NAME_RE.test(String(e.name || ''))) continue;
      let homepage = '';
      try { const u = new URL(String(e.homepage || '')); if (u.protocol === 'https:') homepage = u.toString(); } catch { /* yok */ }
      plugins.push({ name: e.name, description: text(e.description, 400), category: text(e.category, 30).toLowerCase() || 'other', version: text(e.version, 20), author: text(isObj(e.author) ? e.author.name : e.author, 60), homepage, _src: e.source, _mcp: isObj(e.mcpServers) ? e.mcpServers : null });
    }
    const data = { ok: true, name: text(v.name, 60), plugins };
    cache.set(repo, { at: now(), data });
    return data;
  }

  /** Listeyi arayüze verir: ham kaynak/ayrıntılar (`_`ile başlayanlar) dışarı çıkmaz. */
  async function listPublic(repo) {
    const d = await list(repo);
    if (!d.ok) return d;
    return { ok: true, name: d.name, plugins: d.plugins.map(({ _src, _mcp, ...p }) => ({ ...p, hasInline: !!_mcp })) };
  }

  /** Eklentinin uzak MCP sunucularını çözer (yazmaz). Kaynak yalnız önbellekteki pazaryeri girdisinden gelir, arayüz adres veremez. */
  async function resolve(repo, pluginName) {
    const d = await list(repo);
    if (!d.ok) return d;
    const e = d.plugins.find((p) => p.name === pluginName);
    if (!e) return { ok: false, error: 'no-plugin' };
    if (e._mcp) return scanTable(e.name, e.description, e.version, e._mcp);
    const src = parseSource(e._src, repo);
    if (!src) return { ok: false, error: 'unsupported-source' };
    const q = src.ref ? `ref=${encodeURIComponent(src.ref)}` : '';
    const man = await gh(contentsPath(src.repo, src.path, '.claude-plugin/plugin.json'), q);
    if (man.error) return { ok: false, error: man.error };
    let table = man.value && isObj(man.value.mcpServers) ? man.value.mcpServers : null;
    if (!table) {
      const m = await gh(contentsPath(src.repo, src.path, '.mcp.json'), q);
      if (m.error) return { ok: false, error: m.error };
      table = m.missing ? null : serverTable(m.value);
    }
    return scanTable(e.name, e.description || (man.value && man.value.description), e.version || (man.value && man.value.version), table);
  }

  return { list: listPublic, resolve, _clear: () => cache.clear() };
}

module.exports = { createMarket, scanTable, parseSource, serverTable, REPO_RE, MAX_BYTES };
