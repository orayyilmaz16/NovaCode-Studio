'use strict';
// Bellek göstergesi (PF2): Electron süreç ölçümlerini (app.getAppMetrics) süreç türüne göre toplar.
// Yalnız tür adı ve MB döner; süreç kimliği, yol, komut satırı ya da içerik yok. Veri cihazdan çıkmaz.
const KNOWN = new Set(['Browser', 'Tab', 'GPU', 'Utility', 'Zygote', 'Sandbox helper', 'Pepper Plugin', 'Pepper Plugin Broker']);
const WARN_MB = 1500;

/** @param {Array<{type?: string, memory?: {workingSetSize?: number}}>} metrics workingSetSize KB cinsindendir */
function summarize(metrics) {
  const by = new Map();
  let total = 0;
  for (const m of Array.isArray(metrics) ? metrics : []) {
    const kb = m && m.memory ? m.memory.workingSetSize : undefined;
    if (typeof kb !== 'number' || !Number.isFinite(kb) || kb < 0) continue;
    const type = m && typeof m.type === 'string' && KNOWN.has(m.type) ? m.type : 'Other';
    const mb = kb / 1024;
    const cur = by.get(type) || { type, mb: 0, count: 0 };
    cur.mb += mb; cur.count += 1; by.set(type, cur);
    total += mb;
  }
  const items = [...by.values()].map((x) => ({ type: x.type, count: x.count, mb: Math.round(x.mb) })).sort((a, b) => b.mb - a.mb);
  return { items, totalMb: Math.round(total), high: total >= WARN_MB };
}

module.exports = { summarize, WARN_MB };
