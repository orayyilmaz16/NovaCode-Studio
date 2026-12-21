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
    const left = ((e.startedAt - t0) / span) * 100;
    const width = Math.min(100 - left, Math.max(MIN_WIDTH, ((e.endedAt - e.startedAt) / span) * 100));
    return { runId: e.runId, label: e.label ?? '', status: e.status ?? '', left: Math.max(0, Math.min(100 - MIN_WIDTH, left)), width, ms: e.endedAt - e.startedAt };
  });
}

/** Çizelge en az 2 kayıtla anlamlıdır. */
export const TIMELINE_MIN = 2;
