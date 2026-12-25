// Görev çalıştırıcı geçmişi (G74): son çalıştırılan görevler (ad, komut, ne zaman, kaç kez), tek tıkla yeniden çalıştır. Yalnız bu cihazda (localStorage),
// klasör başına en çok 8 kayıt, toplam 40. Çıkış kodu/süre YOK: görev ortak terminalde çalışır, kabuk bütünleşmesi görevle eşleştirilmedi (bkz. Açık).
// Komut metni gizli değer içeriyorsa kayda alınmaz. Test: task-history.test.cjs
import { hasSecret } from './secretScan';
import { isSafeCwd, isValidCommand, isValidLabel, type Task } from './tasks';

export interface TaskRun { root: string; label: string; command: string; cwd?: string; source: 'nova' | 'npm'; at: number; count: number }
export const HISTORY_KEY = 'nova.task.history';
export const PER_ROOT = 8;
export const TOTAL = 40;

/** Çalıştırmayı kaydeder: aynı (klasör, ad, komut) varsa sayaç artar ve başa taşınır. Geçersiz görev ya da gizli değer izi olan komut kaydedilmez. */
export function recordRun(list: readonly TaskRun[], root: string, task: Task, now: number): TaskRun[] {
  if (!root || !isValidLabel(task.label) || !isValidCommand(task.command) || (task.cwd !== undefined && !isSafeCwd(task.cwd)) || hasSecret(task.command)) return [...list];
  const prev = list.find((r) => r.root === root && r.label === task.label && r.command === task.command);
  const entry: TaskRun = { root, label: task.label, command: task.command, ...(task.cwd ? { cwd: task.cwd } : {}), source: task.source === 'npm' ? 'npm' : 'nova', at: now, count: (prev?.count ?? 0) + 1 };
  const rest = list.filter((r) => r !== prev);
  const same = [entry, ...rest.filter((r) => r.root === root)].slice(0, PER_ROOT);
  const other = rest.filter((r) => r.root !== root);
  return [...same, ...other].slice(0, TOTAL);
}

export const recentFor = (list: readonly TaskRun[], root: string, n = PER_ROOT): TaskRun[] => list.filter((r) => r.root === root).sort((a, b) => b.at - a.at).slice(0, n);
export const toTask = (r: TaskRun): Task => ({ label: r.label, command: r.command, ...(r.cwd ? { cwd: r.cwd } : {}), source: r.source });

export function loadHistory(): TaskRun[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const out: TaskRun[] = [];
    for (const x of raw) {
      const r = x as Partial<TaskRun> | null;
      if (r && typeof r.root === 'string' && r.root && isValidLabel(r.label) && isValidCommand(r.command) && (r.cwd === undefined || isSafeCwd(r.cwd)) && Number.isFinite(r.at)) {
        out.push({ root: r.root, label: r.label, command: r.command, ...(r.cwd ? { cwd: r.cwd } : {}), source: r.source === 'npm' ? 'npm' : 'nova', at: Number(r.at), count: Math.max(1, Math.floor(Number(r.count)) || 1) });
      }
      if (out.length >= TOTAL) break;
    }
    return out;
  } catch { return []; }
}
export function storeHistory(list: readonly TaskRun[]): void {
  try { window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch { /* dolu/yasak depolama */ }
}
export function clearHistory(root?: string): void { storeHistory(root ? loadHistory().filter((r) => r.root !== root) : []); }
