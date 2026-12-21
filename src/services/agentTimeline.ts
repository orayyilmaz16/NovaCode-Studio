// Ajan çalışma çizelgesi: geçmişte ZATEN saklanan alanlardan (başlangıç, bitiş, durum, başlık) hesaplanır.
// Yeni veri toplanmaz ve saklanmaz; yalnız ekrandaki liste çubuklara çevrilir (hiçbir yere gönderilmez).
export interface TimelineInput { runId: string; label?: string; status?: string; startedAt: number; endedAt: number }
export interface TimelineBar { runId: string; label: string; status: string; left: number; width: number; ms: number }

export const TIMELINE_MAX = 12;
const MIN_WIDTH = 2; // % ; çok kısa çalışma da görünür kalsın

/** En yeni `max` kaydı zaman ekseninde yerleştirir: left/width yüzde (0–100), eski olan solda. Geçersiz zaman damgaları atlanır. */
export function buildTimeline(entries: TimelineInput[], max = TIMELINE_MAX): TimelineBar[] {
  const valid = entries.filter((e) => Number.isFinite(e.startedAt) && Number.isFinite(e.endedAt) && e.endedAt >= e.startedAt && e.startedAt > 0);
  const recent = [...valid].sort((a, b) => b.startedAt - a.startedAt).slice(0, max).sort((a, b) => a.startedAt - b.startedAt);
  if (!recent.length) return [];
  const t0 = recent[0].startedAt;
  const t1 = Math.max(...recent.map((e) => e.endedAt));
  const span = Math.max(1, t1 - t0);
  return recent.map((e) => {
    // Önce sola yaslama sınırlanır, genişlik SINIRLANMIŞ konumdan hesaplanır (sondaki kısa çalışma %2'den dar kalmasın)
    const left = Math.max(0, Math.min(100 - MIN_WIDTH, ((e.startedAt - t0) / span) * 100));
    const width = Math.min(100 - left, Math.max(MIN_WIDTH, ((e.endedAt - e.startedAt) / span) * 100));
    return { runId: e.runId, label: e.label ?? '', status: e.status ?? '', left, width, ms: e.endedAt - e.startedAt };
  });
}

export interface StepInput { name?: string; at?: number; ms?: number; ok?: boolean }
export interface StepBar { name: string; ok: boolean; left: number; width: number; ms: number }
export const STEP_MAX = 60;

/** Tek çalıştırmanın adımlarını kendi süresi üzerinde yerleştirir (yüzde). Bozuk sayılar 0'a çekilir; en çok 60 adım. */
export function buildSteps(steps: StepInput[] | undefined, totalMs?: number): StepBar[] {
  const list = (Array.isArray(steps) ? steps : []).slice(0, STEP_MAX).map((s) => ({
    name: typeof s?.name === 'string' && s.name ? s.name : 'other', ok: s?.ok === true,
    at: Number.isFinite(s?.at) ? Math.max(0, s!.at as number) : 0, ms: Number.isFinite(s?.ms) ? Math.max(0, s!.ms as number) : 0,
  }));
  if (!list.length) return [];
  const span = Math.max(1, totalMs && totalMs > 0 ? totalMs : 0, ...list.map((s) => s.at + s.ms));
  return list.map((s) => {
    const left = Math.min(100 - MIN_WIDTH, (s.at / span) * 100);
    return { name: s.name, ok: s.ok, left, width: Math.min(100 - left, Math.max(MIN_WIDTH, (s.ms / span) * 100)), ms: s.ms };
  });
}

/** Çizelge en az 2 kayıtla anlamlıdır. */
export const TIMELINE_MIN = 2;
