// CPU profil yorumlayıcı (G53): Chrome/Node `.cpuprofile` (V8) dosyasını yerelde ayrıştırır; en pahalı işlevleri (kendi süresi / toplam süre) ve
// kural tabanlı öneriler verir. SALT OKUNUR, ağ ve model yok (deterministik). Test: cpu-profile.test.cjs
export const CPU_MAX_CHARS = 24 * 1024 * 1024;
export const CPU_TOP = 15;

export interface Fn { name: string; url: string; line: number; self: number; total: number; hits: number }
export interface Profile { durationMs: number; samples: number; top: Fn[]; selfPct: Record<string, number>; hints: string[]; truncated: boolean }
interface RawNode { id: number; callFrame?: { functionName?: string; url?: string; lineNumber?: number }; children?: number[]; hitCount?: number }

const isNode = (n: unknown): n is RawNode => !!n && typeof n === 'object' && typeof (n as RawNode).id === 'number';
const keyOf = (n: RawNode) => `${n.callFrame?.functionName || ''}|${n.callFrame?.url || ''}|${n.callFrame?.lineNumber ?? -1}`;
const labelOf = (n: RawNode) => n.callFrame?.functionName || '(anonymous)';

/** JSON metnini ayrıştırır; geçerli bir .cpuprofile değilse null. Süreler mikro saniyeden ms'ye çevrilir. */
export function parseCpuProfile(text: string): Profile | null {
  if (typeof text !== 'string' || text.length > CPU_MAX_CHARS) return null;
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as { nodes?: unknown; samples?: unknown; timeDeltas?: unknown; startTime?: number; endTime?: number };
  if (!Array.isArray(p.nodes) || !p.nodes.length || !p.nodes.every(isNode)) return null;
  const nodes = p.nodes as RawNode[];
  const byId = new Map(nodes.map((n) => [n.id, n]));
  // Örnek başına süre: timeDeltas varsa onunla, yoksa hitCount ile (eşit ağırlık)
  const self = new Map<number, number>();
  const samples = Array.isArray(p.samples) ? (p.samples as unknown[]).filter((x): x is number => typeof x === 'number') : [];
  const deltas = Array.isArray(p.timeDeltas) ? (p.timeDeltas as unknown[]).map((x) => (typeof x === 'number' && x > 0 ? x : 0)) : [];
  let total = 0;
  if (samples.length) {
    samples.forEach((id, i) => {
      // V8: delta[i+1] örnek i'nin süresidir; yoksa ortalama
      const d = deltas.length > i + 1 ? deltas[i + 1] : deltas.length ? deltas[deltas.length - 1] : 1;
      if (byId.has(id)) { self.set(id, (self.get(id) || 0) + d); total += d; }
    });
  } else {
    for (const n of nodes) { const h = Math.max(0, Number(n.hitCount) || 0); if (h) { self.set(n.id, h); total += h; } }
  }
  if (!total) return null;
  const unit = samples.length && deltas.length ? 1 / 1000 : (typeof p.endTime === 'number' && typeof p.startTime === 'number' && p.endTime > p.startTime ? (p.endTime - p.startTime) / 1000 / total : 1);
  // toplam süre: alt ağaçtaki öz süreler (özyinelemede aynı işlev bir yol boyunca bir kez sayılır)
  const agg = new Map<string, Fn>();
  const get = (n: RawNode): Fn => {
    const k = keyOf(n); let f = agg.get(k);
    if (!f) { f = { name: labelOf(n), url: n.callFrame?.url || '', line: (n.callFrame?.lineNumber ?? -1) + 1, self: 0, total: 0, hits: 0 }; agg.set(k, f); }
    return f;
  };
  let visited = 0; const LIMIT = 500_000; let truncated = false;
  const walk = (id: number, onPath: Set<string>): number => {
    const n = byId.get(id); if (!n || visited++ > LIMIT) { truncated = visited > LIMIT; return 0; }
    const f = get(n); const k = keyOf(n);
    const own = self.get(id) || 0; f.self += own; if (own) f.hits++;
    let sub = own;
    const fresh = !onPath.has(k); if (fresh) onPath.add(k);
    for (const c of n.children || []) sub += walk(c, onPath);
    if (fresh) { f.total += sub; onPath.delete(k); }
    return sub;
  };
  const childIds = new Set(nodes.flatMap((n) => n.children || []));
  for (const n of nodes) if (!childIds.has(n.id)) walk(n.id, new Set());
  const all = [...agg.values()].map((f) => ({ ...f, self: f.self * unit, total: f.total * unit }));
  const dur = total * unit;
  const real = all.filter((f) => !/^\((root|program|idle)\)$/.test(f.name));
  const top = real.sort((a, b) => b.self - a.self).slice(0, CPU_TOP);
  const selfPct: Record<string, number> = {};
  for (const f of top) selfPct[`${f.name}|${f.url}|${f.line}`] = dur > 0 ? Math.round((f.self / dur) * 1000) / 10 : 0;
  const idle = all.find((f) => f.name === '(idle)');
  const gc = all.find((f) => f.name === '(garbage collector)');
  const hints: string[] = [];
  const pct = (x: number) => (dur > 0 ? (x / dur) * 100 : 0);
  if (top[0] && pct(top[0].self) >= 25) hints.push('hot');
  if (gc && pct(gc.self) >= 10) hints.push('gc');
  if (idle && pct(idle.self) >= 60) hints.push('idle');
  if (top.some((f) => /node_modules/.test(f.url) && pct(f.self) >= 10)) hints.push('dep');
  if (top.some((f) => pct(f.total) >= 50 && pct(f.self) < 5)) hints.push('wide');
  return { durationMs: Math.round(dur), samples: samples.length || total, top, selfPct, hints, truncated };
}

export const fnKey = (f: Fn) => `${f.name}|${f.url}|${f.line}`;
/** Gösterim için yol: dosya adı + satır; URL/yol uzunluğu sınırlanır. */
export function shortWhere(f: Fn): string {
  if (!f.url) return '';
  const tail = f.url.replace(/^file:\/\/\/?/, '').split(/[\\/]/).slice(-2).join('/');
  return `${tail.length > 60 ? '…' + tail.slice(-59) : tail}${f.line > 0 ? `:${f.line}` : ''}`;
}
