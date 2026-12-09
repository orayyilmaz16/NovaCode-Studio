'use strict';
// Claude uyumlu plugin klasörü tarayıcısı: `.claude-plugin/plugin.json` + `.mcp.json` okur, yalnız UZAK (https url) MCP sunucularını önerir.
// Hiçbir şey çalıştırmaz ve yapılandırmaya yazmaz; yazma arayüzde kullanıcı onayıyla `mcp:saveConfig` üzerinden olur.
// Yerel komut (stdio) sunucuları ve başlık/gizli değer taşıyanlar bilerek atlanır (rastgele kod çalıştırma / gizli bilgi yüzeyi).
const fs = require('fs');
const path = require('path');

const MAX_BYTES = 256 * 1024;
const MAX_SERVERS = 20;
const NAME_RE = /^[A-Za-z0-9._-]{1,40}$/;
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

/** Seçilen kökün içinde kalan (symlink ile kaçamayan) JSON dosyasını okur. */
function readJson(root, rel) {
  let real;
  try { real = fs.realpathSync(path.join(root, rel)); } catch { return { missing: true }; }
  if (real !== root && !real.startsWith(root + path.sep)) return { error: 'outside' };
  let st;
  try { st = fs.statSync(real); } catch { return { missing: true }; }
  if (!st.isFile() || st.size > MAX_BYTES) return { error: 'too-big' };
  try { return { value: JSON.parse(fs.readFileSync(real, 'utf8')) }; } catch { return { error: 'json' }; }
}

function serverTable(v) {
  if (!isObj(v)) return null;
  if (isObj(v.mcpServers)) return v.mcpServers;
  if (isObj(v.servers)) return v.servers;
  const vals = Object.values(v);
  return vals.length && vals.every(isObj) ? v : null;
}

function scanPlugin(dir) {
  let root;
  try { root = fs.realpathSync(String(dir || '')); } catch { return { ok: false, error: 'no-plugin' }; }
  const man = readJson(root, path.join('.claude-plugin', 'plugin.json'));
  if (man.error) return { ok: false, error: man.error };
  if (!isObj(man.value)) return { ok: false, error: 'no-plugin' };
  const name = text(man.value.name, 40);
  if (!NAME_RE.test(name)) return { ok: false, error: 'bad-name' };

  // Sunucu tablosu: plugin.json içindeki `mcpServers` nesnesi; yoksa `./...json` yolu ya da varsayılan `.mcp.json`
  let table = isObj(man.value.mcpServers) ? man.value.mcpServers : null;
  if (!table) {
    let rel = '.mcp.json';
    if (typeof man.value.mcpServers === 'string') {
      rel = man.value.mcpServers.replace(/^\.\//, '');
      if (!rel || rel.includes('..') || path.isAbsolute(rel)) return { ok: false, error: 'outside' };
    }
    const m = readJson(root, rel);
    if (m.error) return { ok: false, error: m.error };
    table = m.missing ? null : serverTable(m.value);
  }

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
  return { ok: true, plugin: { name, description: text(man.value.description, 200), version: text(man.value.version, 20) }, servers, skipped };
}

module.exports = { scanPlugin, MAX_BYTES, MAX_SERVERS };
