'use strict';
// Ajan kontrol noktaları (G2): ajanın her yazma adımından ÖNCE dosyanın eski içeriği (yoksa "yoktu") bellekte tutulur; kullanıcı "bu adımdan öncesine dön" diyebilir.
// Geri alma yalnız ajanın dokunduğu dosyaları kapsar; kullanıcı ajandan SONRA bir dosyayı değiştirdiyse (şimdiki içerik ≠ ajanın bıraktığı) o dosya
// `userChanged` işaretlenir ve ancak açıkça seçilirse ezilir (arayüz varsayılan seçmez, fark gösterir). Geri yüklemeden önce şimdiki içerik yerel geçmişe alınır
// (geri alma da geri alınabilir). Veri yalnız bellekte (uygulama kapanınca silinir), cihazdan çıkmaz. Sınır: run_command'ın dosya etkileri izlenmez.
// Test: scripts/tests/checkpoints.test.cjs
const fs = require('fs');
const path = require('path');

const MAX_FILE = 1024 * 1024;
const MAX_TOTAL = 20 * 1024 * 1024;
const MAX_RUNS = 20;
const MAX_FILES_PER_RUN = 200;
const SHOW_CAP = 200 * 1024;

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

/** Adımdaki yazmalar bitince çağrılır: ajanın bıraktığı içeriği kaydeder (kullanıcı değişikliğini ayırt etmek için). */
function seal(runId, turn) {
  const r = store.get(runId); const t = r && r.turns.get(turn);
  if (!t) return;
  for (const [file, e] of t) if (e.after === undefined) e.after = readText(file).text;
}

/** Adım listesi: [{ turn, files: [rel] }] */
function list(runId) {
  const r = store.get(runId);
  if (!r) return [];
  return [...r.turns.entries()].sort((a, b) => a[0] - b[0]).map(([turn, m]) => ({ turn, files: [...m.keys()].map((f) => relOf(r.root, f)) }));
}

/** `fromTurn` ve sonrasını geri almanın planı: dosya başına en eski "önce" içeriği, ajanın bıraktığı son içerik, şimdiki içerik. */
function plan(runId, fromTurn) {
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
  return { restored, failed };
}

const clear = (runId) => { store.delete(runId); };
module.exports = { record, seal, list, plan, apply, clear, _store: store, MAX_FILE };
