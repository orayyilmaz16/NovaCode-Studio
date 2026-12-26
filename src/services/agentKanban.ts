// Ajan görev panosu (G30): canlı ajan çalıştırmalarını sütunlara ayırır (sürüyor / onay bekliyor (inceleme) / bitti). Saf mantık.
// "Bekleyen" sütunu yok: ajanlar kuyruğa alınmaz, başlatılan hemen çalışır. Test: agent-kanban.test.cjs
import type { AgentRunInfo } from '../types';

export type KanbanColumn = 'running' | 'review' | 'done';
export const KANBAN_COLUMNS: readonly KanbanColumn[] = ['running', 'review', 'done'];

export function columnOf(r: Pick<AgentRunInfo, 'status'>): KanbanColumn {
  if (r.status === 'approval') return 'review';
  if (r.status === 'running') return 'running';
  return 'done';
}

/** Sütunlara böler; sürüyor/inceleme en eski başlayan önce, bitti en yeni biten önce. */
export function groupKanban(runs: readonly AgentRunInfo[]): Record<KanbanColumn, AgentRunInfo[]> {
  const out: Record<KanbanColumn, AgentRunInfo[]> = { running: [], review: [], done: [] };
  for (const r of runs) out[columnOf(r)].push(r);
  out.running.sort((a, b) => a.startedAt - b.startedAt);
  out.review.sort((a, b) => a.startedAt - b.startedAt);
  out.done.sort((a, b) => (b.endedAt || b.startedAt) - (a.endedAt || a.startedAt));
  return out;
}
