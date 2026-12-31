'use strict';
// Yerel anlamsal kod dizini (G18): çalışma klasörü ~40 satırlık parçalara bölünür, YEREL Ollama gömme uç noktasıyla (/api/embed, yalnız loopback) vektörlenir;
// "projede X nerede?" sorusu için en benzer parçalar getirilir. Dizin YALNIZ `.nova-cache/semindex.json` içinde (git'e girmez): vektörler (int8) + satır aralığı +
// dosya imzası; KOD METNİ ÖNBELLEĞE YAZILMAZ (sorguda dosyadan okunur, sır maskelenir). Gizli dosyalar, ikili dosyalar, ignore klasörleri dışarıda.
// Artımlı: dosya imzası (mtime:boyut) değişmeyen dosya yeniden gömülmez. Sınırlar: 1500 dosya, 300 KB/dosya, 4000 parça. Veri cihazdan çıkmaz.
// Test: scripts/tests/semindex.test.cjs
const fs = require('fs');
const path = require('path');
const search = require('../workspace/search.cjs');
const { BINARY_EXT, SECRET } = require('../workspace/search-rules.cjs');
const { SECRET_FILE } = require('../security/secret-files.cjs');

const MAX_FILES = 1500;
const MAX_FILE_BYTES = 300 * 1024;
const MAX_CHUNKS = 4000;
const WIN = 40;
const STEP = 35;
const MAX_CHUNK_CHARS = 1500;
const BATCH = 16;
const TOP = 6;
const EMBED_RE = /embed|nomic|bge-|minilm|e5-|gte-|arctic/i;
const rel = (root, f) => path.relative(root, f).split(path.sep).join('/');

const cachePath = (root) => path.join(root, '.nova-cache', 'semindex.json');

/** Dosya metni → [{ s, e, text }] (1 tabanlı satır aralığı); boş/çok kısa parçalar atılır. */
function chunk(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i += STEP) {
    const part = lines.slice(i, i + WIN);
    const body = part.join('\n').slice(0, MAX_CHUNK_CHARS);
    if (body.trim().length >= 20) out.push({ s: i + 1, e: i + part.length, text: body });
    if (i + WIN >= lines.length) break;
  }
  return out;
}

const quant = (v) => { let n = 0; for (const x of v) n += x * x; n = Math.sqrt(n) || 1; return Buffer.from(Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round((x / n) * 127))))).toString('base64'); };
const dequant = (b64) => Int8Array.from(Buffer.from(b64, 'base64'));
function cosine(a, b) { let d = 0; let na = 0; let nb = 0; const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return d / (Math.sqrt(na * nb) || 1); }

const isLoopbackBase = (base) => { try { const h = new URL(base).hostname; return h === '127.0.0.1' || h === 'localhost' || h === '[::1]' || h === '::1'; } catch { return false; } };

async function pickModel(base, fetchImpl, signal) {
  const r = await fetchImpl(base + '/api/tags', { signal: AbortSignal.any([signal, AbortSignal.timeout(4000)].filter(Boolean)) }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  const names = r && Array.isArray(r.models) ? r.models.map((m) => String(m.name || '')) : [];
  return names.find((n) => EMBED_RE.test(n)) || '';
}

async function embed(base, model, inputs, fetchImpl, signal) {
  const r = await fetchImpl(base + '/api/embed', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model, input: inputs }), signal: AbortSignal.any([signal, AbortSignal.timeout(60000)].filter(Boolean)) });
  if (!r.ok) throw new Error('embed-http-' + r.status);
  const j = await r.json();
  if (!j || !Array.isArray(j.embeddings) || j.embeddings.length !== inputs.length || !j.embeddings.every((e) => Array.isArray(e) && e.length > 0 && e.every((x) => typeof x === 'number'))) throw new Error('embed-shape');
  return j.embeddings;
}

function loadCache(root) {
  try {
    const j = JSON.parse(fs.readFileSync(cachePath(root), 'utf8'));
    if (j && j.v === 1 && typeof j.model === 'string' && j.files && typeof j.files === 'object') return j;
  } catch { /* yok/bozuk */ }
  return null;
}
/** Önbellek klasörü kullanıcının depoda yanlışlıkla commit etmemesi için .git/info/exclude'a (yalnız yerel, izlenmeyen) eklenir; en iyi çaba. */
function ensureExcluded(root) {
  try {
    const ex = path.join(root, '.git', 'info', 'exclude');
    if (!fs.existsSync(path.join(root, '.git', 'info'))) return;
    const cur = fs.existsSync(ex) ? fs.readFileSync(ex, 'utf8') : '';
    if (!/^\.nova-cache\/?$/m.test(cur)) fs.appendFileSync(ex, (cur && !cur.endsWith('\n') ? '\n' : '') + '.nova-cache/\n');
  } catch { /* yazılamadı */ }
}
/** Büyük JSON'u olay döngüsünü bloklamadan yazar (kurma sonunda). */
async function saveCacheAsync(root, c) {
  const dir = path.join(root, '.nova-cache');
  await fs.promises.mkdir(dir, { recursive: true });
  ensureExcluded(root);
  const tmp = cachePath(root) + '.tmp';
  await fs.promises.writeFile(tmp, JSON.stringify(c));
  await fs.promises.rename(tmp, cachePath(root));
}

/** Dizini kurar/günceller. progress({done,total}) çağrılır; signal ile iptal edilir. */
async function build(root, { base, fetchImpl = fetch, signal, progress = () => {} } = {}) {
  if (!isLoopbackBase(base)) return { ok: false, error: 'not-local' };
  const model = await pickModel(base, fetchImpl, signal);
  if (!model) return { ok: false, error: 'no-model' };
  const prev = loadCache(root);
  const old = prev && prev.model === model ? prev.files : {};
  const all = (await search.listFiles(root, signal, true)).filter((f) => !BINARY_EXT.test(f) && !SECRET.test(f) && !SECRET_FILE.test(f) && !f.includes(`${path.sep}.nova-cache${path.sep}`)).slice(0, MAX_FILES);
  const files = {}; let total = 0; let truncated = all.length >= MAX_FILES;
  const todo = [];
  for (const f of all) {
    if (signal && signal.aborted) return { ok: false, error: 'aborted' };
    let st; try { st = await fs.promises.stat(f); } catch { continue; } // async: büyük depoda olay döngüsünü bloklamaz (F3)
    if (!st.isFile() || st.size > MAX_FILE_BYTES) continue;
    const key = rel(root, f); const sig = `${Math.round(st.mtimeMs)}:${st.size}`;
    if (old[key] && old[key].sig === sig) { files[key] = old[key]; total += old[key].c.length; continue; }
    todo.push({ f, key, sig });
  }
  let done = 0; const pendingChunks = [];
  const flush = async () => {
    if (!pendingChunks.length) return;
    const batch = pendingChunks.splice(0, pendingChunks.length);
    const vecs = await embed(base, model, batch.map((b) => b.text), fetchImpl, signal);
    batch.forEach((b, i) => { b.entry.c.push({ s: b.s, e: b.e, v: quant(vecs[i]) }); });
  };
  for (const t of todo) {
    if (signal && signal.aborted) return { ok: false, error: 'aborted' };
    let text; try { text = await fs.promises.readFile(t.f, 'utf8'); } catch { continue; }
    if (text.includes('\0')) continue;
    const parts = chunk(text);
    if (total + parts.length > MAX_CHUNKS) { truncated = true; continue; }
    const entry = { sig: t.sig, c: [] };
    files[t.key] = entry; total += parts.length;
    for (const p of parts) { pendingChunks.push({ ...p, entry }); if (pendingChunks.length >= BATCH) await flush(); }
    done++; progress({ done, total: todo.length });
  }
  await flush();
  await saveCacheAsync(root, { v: 1, model, at: Date.now(), truncated, files });
  return { ok: true, model, files: Object.keys(files).length, chunks: total, truncated };
}

function status(root) {
  const c = root ? loadCache(root) : null;
  if (!c) return { ready: false, files: 0, chunks: 0, model: '', at: 0, truncated: false };
  let chunks = 0; for (const f of Object.values(c.files)) chunks += Array.isArray(f.c) ? f.c.length : 0;
  return { ready: true, files: Object.keys(c.files).length, chunks, model: c.model, at: Number(c.at) || 0, truncated: !!c.truncated };
}

function clear(root) { try { fs.unlinkSync(cachePath(root)); } catch { /* yok */ } }

/** Sorgu: en benzer parçalar. Metin dosyadan okunur; dosya değiştiyse (imza uyuşmuyor) atlanır. */
async function query(root, q, { base, fetchImpl = fetch, signal, scrub = (s) => s } = {}) {
  if (!isLoopbackBase(base)) return { ok: false, error: 'not-local', hits: [] };
  const c = loadCache(root);
  if (!c) return { ok: false, error: 'no-index', hits: [] };
  const [qv] = await embed(base, c.model, [String(q).slice(0, 500)], fetchImpl, signal).catch(() => [null]);
  if (!qv) return { ok: false, error: 'embed-failed', hits: [] };
  const qi = Int8Array.from(qv.map((x) => x * 127));
  const scored = [];
  for (const [key, f] of Object.entries(c.files)) for (const ch of f.c || []) scored.push({ key, sig: f.sig, s: ch.s, e: ch.e, score: cosine(qi, dequant(ch.v)) });
  scored.sort((a, b) => b.score - a.score);
  const hits = [];
  for (const h of scored.slice(0, TOP * 3)) {
    if (hits.length >= TOP) break;
    try {
      const abs = path.resolve(root, h.key);
      const r = path.relative(root, abs);
      if (r.startsWith('..') || path.isAbsolute(r) || SECRET.test(abs) || SECRET_FILE.test(abs)) continue;
      const st = fs.statSync(abs);
      if (`${Math.round(st.mtimeMs)}:${st.size}` !== h.sig) continue;
      const lines = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n').split('\n').slice(h.s - 1, h.e);
      hits.push({ file: h.key, startLine: h.s, endLine: h.e, score: Math.round(h.score * 1000) / 1000, text: scrub(lines.join('\n').slice(0, MAX_CHUNK_CHARS)) });
    } catch { /* silinmiş */ }
  }
  return { ok: true, hits };
}

module.exports = { build, query, status, clear, chunk, quant, dequant, cosine, pickModel, isLoopbackBase, cachePath, MAX_FILES, MAX_CHUNKS, TOP };
