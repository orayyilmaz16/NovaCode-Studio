// Referans kitaplık (G25): kullanıcının KENDİ seçtiği yerel belge klasörü (md/txt/html) parçalanıp yalnız bellekte dizinlenir; sohbette `@library` ile aranır.
// İnternetten çekme YOK; ağ yok. Düz dosya okunur (sembolik bağ, gizli/bağımlılık klasörü, büyük dosya atlanır), kök dışına çıkılmaz. Arama anahtar sözcük
// tabanlıdır (gömme modeli yok). Dizin diske yazılmaz; yalnız seçilen klasör yolu userData'da saklanır. Test: scripts/tests/library.test.cjs
const fs = require('fs');
const path = require('path');

const EXT = /\.(md|markdown|txt|html?)$/i;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'release', 'coverage', '.next', 'out', 'target', 'vendor']);
const SECRET_NAME = /(^|[\\/])(\.env|id_rsa|id_ed25519|.*\.(pem|key|pfx|p12)|.*secret.*|.*credential.*|.*password.*|.*(gizli|sifre|şifre|parola).*)$/i;
const MAX_FILES = 400;
const MAX_FILE_BYTES = 512 * 1024;
const MAX_DEPTH = 6;
const CHUNK = 800;
const MAX_CHUNKS = 5000;
const TOP = 4;
const HIT_MAX = 900;

function stripHtml(s) {
  return s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+/g, ' ');
}
function chunkText(text) {
  const paras = text.replace(/\r\n/g, '\n').split(/\n{2,}/); const out = []; let cur = '';
  for (const p of paras) {
    const t = p.trim(); if (!t) continue;
    if (cur && cur.length + t.length + 2 > CHUNK) { out.push(cur); cur = ''; }
    if (t.length > CHUNK) { for (let i = 0; i < t.length; i += CHUNK) out.push(t.slice(i, i + CHUNK)); continue; }
    cur = cur ? cur + '\n\n' + t : t;
  }
  if (cur) out.push(cur);
  return out;
}
const tokens = (s) => (String(s).toLowerCase().match(/[\p{L}\p{N}_]{3,}/gu) || []);

/** Klasörü okur, parçalar. Döner: {files, chunks:[{file,text,tf:Map}], df:Map}. Yalnız düz dosya; sınırlar aşılırsa kalan atlanır (truncated). */
function build(folder) {
  const base = path.resolve(folder);
  const chunks = []; const df = new Map(); let files = 0; let truncated = false;
  const walk = (dir, depth) => {
    if (depth > MAX_DEPTH || truncated) return;
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (truncated) return;
      if (e.name.startsWith('.') || e.isSymbolicLink()) continue;
      const abs = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(abs, depth + 1); continue; }
      if (!e.isFile() || !EXT.test(e.name) || SECRET_NAME.test(e.name)) continue;
      let st; try { st = fs.lstatSync(abs); } catch { continue; }
      if (!st.isFile() || st.isSymbolicLink() || st.size === 0 || st.size > MAX_FILE_BYTES) continue;
      if (files >= MAX_FILES) { truncated = true; return; }
      let raw; try { raw = fs.readFileSync(abs, 'utf8'); } catch { continue; }
      if (raw.includes('\u0000')) continue;
      const text = /\.html?$/i.test(e.name) ? stripHtml(raw) : raw;
      files++;
      const rel = path.relative(base, abs).split(path.sep).join('/');
      for (const c of chunkText(text)) {
        if (chunks.length >= MAX_CHUNKS) { truncated = true; return; }
        const tf = new Map(); for (const t of tokens(`${rel} ${c}`)) tf.set(t, (tf.get(t) || 0) + 1);
        for (const t of tf.keys()) df.set(t, (df.get(t) || 0) + 1);
        chunks.push({ file: rel, text: c, tf });
      }
    }
  };
  walk(base, 0);
  return { files, chunks, df, truncated };
}

/** Anahtar sözcük puanı (tf × idf); en iyi TOP parça. Eşleşme yoksa boş. */
function search(index, query) {
  const q = [...new Set(tokens(query))].slice(0, 12);
  if (!q.length || !index.chunks.length) return [];
  const N = index.chunks.length;
  const scored = [];
  for (const c of index.chunks) {
    let s = 0;
    for (const t of q) { const f = c.tf.get(t); if (f) s += (1 + Math.log(f)) * Math.log(1 + N / (index.df.get(t) || 1)); }
    if (s > 0) scored.push({ s, c });
  }
  scored.sort((a, b) => b.s - a.s);
  return scored.slice(0, TOP).map(({ c }) => ({ file: c.file, text: c.text.slice(0, HIT_MAX) }));
}

module.exports = { build, search, tokens, chunkText, stripHtml, MAX_FILES, MAX_FILE_BYTES, TOP, HIT_MAX };
