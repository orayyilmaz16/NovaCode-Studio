// Yerel performans izleme: açılış/kapanış aşamalarının süresi (ms). Kural: docs/brain/actions/performance.md
// Yalnız NOVA_PERF=1 ya da --trace-startup ile açılır; kapalıyken işaretler bellekte birkaç sayıdır, dosya yazılmaz.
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

  return { enabled, mark, measure, report, flush };
}

/** Raporun marks listesinden iki aşama arası süre; eksikse null. */
function between(rep, from, to) {
  const f = rep && rep.marks && rep.marks.find((m) => m.name === from);
  const t = rep && rep.marks && rep.marks.find((m) => m.name === to);
  return f && t ? round(t.t - f.t) : null;
}

module.exports = { create, between, MAX_MARKS };
