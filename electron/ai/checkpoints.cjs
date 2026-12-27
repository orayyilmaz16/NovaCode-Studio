'use strict';
// Ajan kontrol noktaları (G2): ajanın her yazma adımından ÖNCE dosyanın eski içeriği (yoksa "yoktu") bellekte tutulur; kullanıcı "bu adımdan öncesine dön" diyebilir.
// Geri alma yalnız ajanın dokunduğu dosyaları kapsar; kullanıcı ajandan SONRA bir dosyayı değiştirdiyse (şimdiki içerik ≠ ajanın bıraktığı) o dosya
// `userChanged` işaretlenir ve ancak açıkça seçilirse ezilir (arayüz varsayılan seçmez, fark gösterir). Geri yüklemeden önce şimdiki içerik yerel geçmişe alınır
// (geri alma da geri alınabilir). Veri bellekte tutulur ve (configure ile dizin verilirse) uygulama verisi altına 7 gün kalıcı yazılır (yalnız bu cihaz; yeniden açılışta geri alma sürer); cihazdan çıkmaz.
// Diskten yüklenen kayıt YALNIZ kaydedildiği çalışma klasörü şu an açıksa geçerlidir (değiştirilmiş dosya başka kökü işaret edemez). run_command'ın dosya etkileri cmd-effects.cjs ile komut sonrası `recordBefore` ile eklenir (yalnız git deposunda; git geçmişi geri alınmaz).
// Test: scripts/tests/checkpoints.test.cjs
const fs = require('fs');
const path = require('path');

const MAX_FILE = 1024 * 1024;
const MAX_TOTAL = 20 * 1024 * 1024;
const MAX_RUNS = 20;
const MAX_FILES_PER_RUN = 200;
const SHOW_CAP = 200 * 1024;

const RETAIN_MS = 7 * 86400000;
let dir = null; let liveRoot = () => '';
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const fileOf = (id) => (dir && ID_RE.test(String(id)) ? path.join(dir, id + '.json') : null);
const sameRoot = (a, b) => !!a && !!b && (process.platform === 'win32' ? String(a).toLowerCase() === String(b).toLowerCase() : a === b);
const store = new Map(); // runId -> { root, turns: Map<turn, Map<abs, {before, after, skipped}>>, bytes }

function readText(file) {
  let st;
  try { st = fs.statSync(file); } catch { return { text: null, skipped: false }; }
  if (!st.isFile()) return { text: null, skipped: true };
  if (st.size > MAX_FILE) return { text: null, skipped: true };
  const buf = fs.readFileSync(file);
  if (buf.includes(0)) return { text: null, skipped: true };
  return { text: buf.toString('utf8'), skipped: false };
}
/** Kalıcılık dizini ve açık kök sağlayıcısı; eski (>7 gün) kayıtlar silinir. */
function configure({ dir: d, getRoot } = {}) {
  dir = d || null; liveRoot = typeof getRoot === 'function' ? getRoot : () => '';
  if (!dir) return;
  try {
    fs.mkdirSync(dir, { recursive: true });
    for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); try { if (/\.json$/.test(f) && Date.now() - fs.statSync(p).mtimeMs > RETAIN_MS) fs.unlinkSync(p); } catch { /* */ } }
  } catch { /* yazılamıyorsa bellek kipi */ }
}
function persist(runId) {
  const f = fileOf(runId); const r = store.get(runId);
  if (!f || !r) return;
  try { fs.writeFileSync(f, JSON.stringify({ v: 1, root: r.root, turns: [...r.turns.entries()].map(([t, m]) => [t, [...m.entries()]]) })); } catch { /* */ }
}
function hydrate(runId) {
  if (store.has(runId)) return;
  const f = fileOf(runId);
  if (!f) return;
  try {
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (!j || j.v !== 1 || typeof j.root !== 'string' || !Array.isArray(j.turns) || !sameRoot(j.root, liveRoot())) return;
    const r = { root: j.root, turns: new Map(), bytes: 0 };
    for (const [t, ents] of j.turns.slice(0, 500)) {
      if (!Number.isInteger(t) || !Array.isArray(ents)) continue;
      const m = new Map();
      for (const [file, e] of ents.slice(0, MAX_FILES_PER_RUN)) {
        if (typeof file !== 'string' || !e || typeof e !== 'object') continue;
        const rl = path.relative(r.root, file);
        if (!rl || rl === '..' || rl.startsWith('..' + path.sep) || path.isAbsolute(rl)) continue; // kök dışı yol atılır
        const before = typeof e.before === 'string' ? e.before : null; const after = typeof e.after === 'string' ? e.after : e.after === null ? null : undefined;
        r.bytes += before ? Buffer.byteLength(before) : 0;
        m.set(file, { before, after, skipped: e.skipped === true });
      }
      if (m.size) r.turns.set(t, m);
    }
    if (r.turns.size) store.set(runId, r);
  } catch { /* yok/bozuk */ }
}
const totalBytes = () => { let n = 0; for (const r of store.values()) n += r.bytes; return n; };
const relOf = (root, abs) => path.relative(root, abs).split(path.sep).join('/');

/** Yazmadan ÖNCE çağrılır: bu run + adım + dosya için eski içeriği saklar (aynı adımda ilk çağrı geçerli). */
function record(runId, root, turn, file) {
  if (typeof runId !== 'string' || !root || !Number.isInteger(turn)) return false;
  let r = store.get(runId);
  if (!r) {
    if (store.size >= MAX_RUNS) store.delete(store.keys().next().value);
    r = { root, turns: new Map(), bytes: 0 };
    store.set(runId, r);
  }
  let t = r.turns.get(turn);
  if (!t) { t = new Map(); r.turns.set(turn, t); }
  if (t.has(file)) return true;
  const files = new Set(); for (const m of r.turns.values()) for (const k of m.keys()) files.add(k);
  if (!files.has(file) && files.size >= MAX_FILES_PER_RUN) return false;
  const cur = readText(file);
  const size = cur.text === null ? 0 : Buffer.byteLength(cur.text);
  if (totalBytes() + size > MAX_TOTAL) { t.set(file, { before: null, after: undefined, skipped: true }); return false; }
  r.bytes += size;
  t.set(file, { before: cur.text, after: undefined, skipped: cur.skipped });
  return true;
}

/** Dosya komut tarafından zaten değiştirildiğinden eski içerik dışarıdan verilir (cmd-effects): `before` metin ya da null (dosya yoktu); `skipped` = içerik alınamadı. */
function recordBefore(runId, root, turn, file, before, skipped) {
  if (typeof runId !== 'string' || !root || !Number.isInteger(turn)) return false;
  let r = store.get(runId);
  if (!r) {
    if (store.size >= MAX_RUNS) store.delete(store.keys().next().value);
    r = { root, turns: new Map(), bytes: 0 };
    store.set(runId, r);
  }
  let t = r.turns.get(turn);
  if (!t) { t = new Map(); r.turns.set(turn, t); }
  if (t.has(file)) return true;
  const files = new Set(); for (const m of r.turns.values()) for (const k of m.keys()) files.add(k);
  if (!files.has(file) && files.size >= MAX_FILES_PER_RUN) return false;
  const size = typeof before === 'string' ? Buffer.byteLength(before) : 0;
  if (skipped || before === undefined || totalBytes() + size > MAX_TOTAL) { t.set(file, { before: null, after: undefined, skipped: true }); return false; }
  r.bytes += size;
  t.set(file, { before, after: undefined, skipped: false });
  return true;
}

/** Adımdaki yazmalar bitince çağrılır: ajanın bıraktığı içeriği kaydeder (kullanıcı değişikliğini ayırt etmek için). */
function seal(runId, turn) {
  const r = store.get(runId); const t = r && r.turns.get(turn);
  if (!t) return;
  for (const [file, e] of t) if (e.after === undefined) e.after = readText(file).text;
  persist(runId);
}

/** Adım listesi: [{ turn, files: [rel] }] */
function list(runId) {
  hydrate(runId);
  const r = store.get(runId);
  if (!r) return [];
  return [...r.turns.entries()].sort((a, b) => a[0] - b[0]).map(([turn, m]) => ({ turn, files: [...m.keys()].map((f) => relOf(r.root, f)) }));
}

/** `fromTurn` ve sonrasını geri almanın planı: dosya başına en eski "önce" içeriği, ajanın bıraktığı son içerik, şimdiki içerik. */
function plan(runId, fromTurn) {
  hydrate(runId);
  const r = store.get(runId);
  if (!r || !Number.isInteger(fromTurn)) return [];
  const per = new Map();
  for (const [turn, m] of [...r.turns.entries()].sort((a, b) => a[0] - b[0])) {
    if (turn < fromTurn) continue;
    for (const [file, e] of m) {
      const p = per.get(file);
      if (!p) per.set(file, { before: e.before, last: e.after, skipped: e.skipped });
      else { p.last = e.after; p.skipped = p.skipped || e.skipped; }
    }
  }
  const out = [];
  for (const [file, p] of per) {
    const cur = readText(file);
    const current = cur.text;
    out.push({
      rel: relOf(r.root, file), action: p.before === null && !p.skipped ? 'delete' : 'restore', skipped: !!p.skipped || cur.skipped,
      userChanged: !p.skipped && current !== p.last, same: current === p.before,
      before: p.before === null ? null : p.before.slice(0, SHOW_CAP), current: current === null ? null : current.slice(0, SHOW_CAP),
    });
  }
  return out.sort((a, b) => a.rel.localeCompare(b.rel));
}

/** Seçilen dosyaları geri yükler. `resolve(root, rel)` yol güvenliği (resolveInRoot), `snap(file)` yerel geçmiş. */
async function apply(runId, fromTurn, picks, { resolve, snap }) {
  hydrate(runId);
  const r = store.get(runId);
  if (!r || !Number.isInteger(fromTurn) || !Array.isArray(picks)) return { restored: [], failed: [] };
  const want = new Set(picks.filter((p) => typeof p === 'string'));
  const items = plan(runId, fromTurn);
  const restored = []; const failed = [];
  for (const it of items) {
    if (!want.has(it.rel)) continue;
    if (it.skipped) { failed.push({ rel: it.rel, reason: 'skipped' }); continue; }
    try {
      const abs = resolve(r.root, it.rel, true);
      if (snap) await snap(abs);
      if (it.action === 'delete') { if (fs.existsSync(abs)) fs.unlinkSync(abs); }
      else {
        const full = [...r.turns.entries()].sort((a, b) => a[0] - b[0]).filter(([t]) => t >= fromTurn).map(([, m]) => m.get(abs)).find(Boolean);
        fs.mkdirSync(path.dirname(abs), { recursive: true });
        fs.writeFileSync(abs, full.before, 'utf8');
      }
      restored.push(it.rel);
      for (const [t, m] of r.turns) if (t >= fromTurn) m.delete(abs);
    } catch (e) { failed.push({ rel: it.rel, reason: 'error' }); }
  }
  for (const [t, m] of r.turns) if (!m.size) r.turns.delete(t);
  persist(runId);
  return { restored, failed };
}

const clear = (runId) => { store.delete(runId); const f = fileOf(runId); if (f) { try { fs.unlinkSync(f); } catch { /* yok */ } } };
module.exports = { configure, record, recordBefore, seal, list, plan, apply, clear, _store: store, MAX_FILE };
