// Yerel performans izleme: açılış/kapanış aşamalarının süresi (ms). Kural: docs/brain/actions/performance.md
// Yalnız NOVA_PERF=1 ya da --nova-perf ile açılır; kapalıyken işaretler bellekte birkaç sayıdır, dosya yazılmaz.
// KVKK: yalnız aşama adı ve süre; yol, kullanıcı adı, dosya içeriği yazılmaz. Ağa gitmez, otomatik gönderilmez (yerel dosya).
const fs = require('fs');
const path = require('path');

const MAX_MARKS = 200;
const round = (n) => Math.round(n * 10) / 10;

function create({ enabled = false, file = '', version = '', platform = process.platform, now = () => process.uptime() * 1000 } = {}) {
  const marks = [];
  const spans = [];
  const push = (list, item) => { if (list.length < MAX_MARKS) list.push(item); };

  /** Süreç başlangıcından beri geçen ms ile bir aşama işaretler. */
  function mark(name) {
    push(marks, { name: String(name).slice(0, 60), t: round(now()) });
  }

  /** İşi çalıştırır, süresini kaydeder; iş hata verirse hatayı değiştirmeden yeniden fırlatır. */
  function measure(name, fn) {
    const t0 = now();
    try { return fn(); } finally { push(spans, { name: String(name).slice(0, 60), ms: round(now() - t0) }); }
  }

  /** Dışarıda ölçülmüş süreyi (ms) aralık olarak ekler (ör. renderer kaynak süreleri). */
  function addSpan(name, ms) { if (typeof ms === 'number' && isFinite(ms) && ms >= 0) push(spans, { name: String(name).slice(0, 60), ms: round(ms) }); }

  /** Açılış boyunca `require` sürelerini ölçer (kendi süresi: iç içe yüklemeler düşülür); eşik üstü modüller `load:<ad>` aralığı olur.
   *  Kapalıyken hiçbir şey yapmaz. Dönen işlev izlemeyi bitirir. Yalnız dosya adı kaydedilir (tam yol, kullanıcı adı içerir: yazılmaz). */
  function trackRequires(Module, thresholdMs = 4) {
    if (!enabled || !Module || !Module.prototype || Module.prototype.__novaTracked) return () => {};
    const orig = Module.prototype.require;
    const stack = [];
    Module.prototype.require = function tracked(id) {
      const frame = { child: 0 };
      stack.push(frame);
      const t0 = now();
      try { return orig.apply(this, arguments); } finally {
        stack.pop();
        const total = now() - t0;
        const own = total - frame.child;
        if (stack.length) stack[stack.length - 1].child += total;
        if (own >= thresholdMs) push(spans, { name: ('load:' + path.basename(String(id))).slice(0, 60), ms: round(own) });
      }
    };
    Module.prototype.__novaTracked = true;
    return () => { Module.prototype.require = orig; delete Module.prototype.__novaTracked; };
  }

  const report = () => ({ version, platform, marks: marks.slice(), spans: spans.slice() });

  /** Açıksa raporu atomik yazar (yarım dosya kalmaz); kapalıysa ya da yazılamazsa sessizce atlar. */
  function flush() {
    if (!enabled || !file) return false;
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(report(), null, 2));
      fs.renameSync(tmp, file);
      return true;
    } catch { return false; }
  }

  return { enabled, mark, measure, addSpan, trackRequires, report, flush };
}

/** Raporun marks listesinden iki aşama arası süre; eksikse null. */
function between(rep, from, to) {
  const f = rep && rep.marks && rep.marks.find((m) => m.name === from);
  const t = rep && rep.marks && rep.marks.find((m) => m.name === to);
  return f && t ? round(t.t - f.t) : null;
}

// ---- Açılış geçmişi: son açılışların yalnız sayıları (ms), yerelde kalır, hiçbir yere gönderilmez ----
// KVKK: kişisel veri yok (yol, ad, içerik yazılmaz); tarih yalnız gün düzeyindedir. Saklama: en yeni HISTORY_MAX kayıt, eskisi kendiliğinden düşer.
const HISTORY_MAX = 30;
const METRICS = ['ready_ms', 'loaded_ms', 'deferred_ms', 'fcp_ms', 'interactive_ms', 'quit_ms'];

/** Ham raporu (marks) tek satırlık geçmiş kaydına çevirir; sayı olmayan/eksik değerler atlanır. */
function toRecord(rep, { cold = false, day = '' } = {}) {
  const n = (v) => (typeof v === 'number' && isFinite(v) && v >= 0 ? round(v) : undefined);
  const at = (name) => { const m = rep && rep.marks && rep.marks.find((x) => x.name === name); return m ? m.t : undefined; };
  const rec = { day: String(day).slice(0, 10), v: String((rep && rep.version) || '').slice(0, 20), cold: !!cold };
  const ready = n(at('ready-to-show')); if (ready !== undefined) rec.ready_ms = ready;
  const loaded = n(at('did-finish-load')); if (loaded !== undefined) rec.loaded_ms = loaded;
  const d0 = at('deferred-core-loaded'), d1 = at('deferred-modules-done');
  const deferred = d0 !== undefined && d1 !== undefined ? n(d1 - d0) : undefined; if (deferred !== undefined) rec.deferred_ms = deferred;
  const fcp = n(at('first-contentful-paint')); if (fcp !== undefined) rec.fcp_ms = fcp;
  const ia = n(at('nova-interactive')); if (ia !== undefined) rec.interactive_ms = ia;
  return rec;
}

/** Kaydı listeye ekler (en yeni sonda); HISTORY_MAX'ı aşan eski kayıtlar düşer. Yeni dizi döner. */
function pushHistory(list, rec, max = HISTORY_MAX) {
  const out = (Array.isArray(list) ? list : []).filter((r) => r && typeof r === 'object');
  out.push(rec);
  return out.slice(Math.max(0, out.length - max));
}

/** Son kaydın kapanış süresini (ms) işler; liste boşsa değişmez. */
function setLastQuit(list, ms) {
  const out = (Array.isArray(list) ? list : []).slice();
  if (!out.length || !(typeof ms === 'number' && isFinite(ms) && ms >= 0)) return out;
  out[out.length - 1] = { ...out[out.length - 1], quit_ms: round(ms) };
  return out;
}

const pct = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(p * sorted.length) - 1))];

/** Her ölçü için n/min/p50/p95/max. Soğuk açılışlar (ilk koşu) `cold: true` ile ayrı sayılır, medyanı bozmaz. */
function summarize(list) {
  const rows = (Array.isArray(list) ? list : []).filter((r) => r && typeof r === 'object');
  const out = { count: rows.length, cold: rows.filter((r) => r.cold).length, metrics: {} };
  for (const m of METRICS) {
    const v = rows.filter((r) => !r.cold).map((r) => r[m]).filter((x) => typeof x === 'number').sort((a, b) => a - b);
    if (v.length) out.metrics[m] = { n: v.length, min: v[0], p50: pct(v, 0.5), p95: pct(v, 0.95), max: v[v.length - 1] };
  }
  return out;
}

function loadHistory(file) {
  try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return Array.isArray(j) ? j.filter((r) => r && typeof r === 'object').slice(-HISTORY_MAX) : []; } catch { return []; }
}

/** Atomik yazar; yazılamazsa sessizce false (açılışı asla bozmaz). */
function saveHistory(file, list) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(list));
    fs.renameSync(tmp, file);
    return true;
  } catch { return false; }
}

module.exports = { create, between, MAX_MARKS, HISTORY_MAX, METRICS, toRecord, pushHistory, setLastQuit, summarize, loadHistory, saveHistory };
