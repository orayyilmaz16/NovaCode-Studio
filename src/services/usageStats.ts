// Yerel kullanım istatistikleri (G77): yalnız SAYAÇLAR (içerik, istem, dosya adı, kimlik YOK) — ajan çalıştırma sayısı/süresi/token, onay kabul/ret,
// satır içi düzenleme kabul/ret. Yalnız bu cihazda (localStorage), Ayarlar > Yapay zekâ'da gösterilir, tek tuşla silinir, hiçbir yere gönderilmez.
// Test: usage-stats.test.cjs
export interface UsageStats { since: number; runs: number; runMs: number; tokIn: number; tokOut: number; apprYes: number; apprNo: number; inlYes: number; inlNo: number }
export const STATS_KEY = 'nova.usage.stats.v1';
const NUM_KEYS = ['runs', 'runMs', 'tokIn', 'tokOut', 'apprYes', 'apprNo', 'inlYes', 'inlNo'] as const;
const CAP = 1e12;

export const emptyStats = (now = Date.now()): UsageStats => ({ since: now, runs: 0, runMs: 0, tokIn: 0, tokOut: 0, apprYes: 0, apprNo: 0, inlYes: 0, inlNo: 0 });
const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.min(Math.floor(v), CAP) : 0);

export const addRun = (s: UsageStats, ms: number, tokIn: number, tokOut: number): UsageStats => ({ ...s, runs: s.runs + 1, runMs: Math.min(s.runMs + n(ms), CAP), tokIn: Math.min(s.tokIn + n(tokIn), CAP), tokOut: Math.min(s.tokOut + n(tokOut), CAP) });
export const addApproval = (s: UsageStats, accepted: boolean): UsageStats => (accepted ? { ...s, apprYes: s.apprYes + 1 } : { ...s, apprNo: s.apprNo + 1 });
export const addInline = (s: UsageStats, accepted: boolean): UsageStats => (accepted ? { ...s, inlYes: s.inlYes + 1 } : { ...s, inlNo: s.inlNo + 1 });

export interface Summary { avgRunSec: number | null; apprRate: number | null; inlRate: number | null }
const rate = (y: number, no: number) => (y + no > 0 ? Math.round((y / (y + no)) * 100) : null);
export const summarize = (s: UsageStats): Summary => ({ avgRunSec: s.runs > 0 ? Math.round(s.runMs / s.runs / 100) / 10 : null, apprRate: rate(s.apprYes, s.apprNo), inlRate: rate(s.inlYes, s.inlNo) });

export function normalizeStats(raw: unknown, now = Date.now()): UsageStats {
  const out = emptyStats(now);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const o = raw as Record<string, unknown>;
  for (const k of NUM_KEYS) out[k] = n(o[k]);
  out.since = typeof o.since === 'number' && Number.isFinite(o.since) && o.since > 0 && o.since <= now ? o.since : now;
  return out;
}
export function loadStats(): UsageStats {
  try { return normalizeStats(JSON.parse(window.localStorage.getItem(STATS_KEY) || '{}')); } catch { return emptyStats(); }
}
export function storeStats(s: UsageStats): void { try { window.localStorage.setItem(STATS_KEY, JSON.stringify(s)); } catch { /* dolu/yasak depolama */ } }
export function resetStats(): UsageStats { const s = emptyStats(); storeStats(s); return s; }

/** Olay kaydı: oku → artır → yaz (hata sessizce yutulur; istatistik asla ana akışı bozmaz). */
export const trackRun = (ms: number, tokIn: number, tokOut: number): void => { try { storeStats(addRun(loadStats(), ms, tokIn, tokOut)); } catch { /* yok say */ } };
export const trackApproval = (accepted: boolean): void => { try { storeStats(addApproval(loadStats(), accepted)); } catch { /* yok say */ } };
export const trackInline = (accepted: boolean): void => { try { storeStats(addInline(loadStats(), accepted)); } catch { /* yok say */ } };
