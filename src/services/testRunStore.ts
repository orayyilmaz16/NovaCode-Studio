// Test çalıştırıcı durumu (renderer). Ana süreçteki electron/dev/testrun.cjs olaylarını dinler; sekme değişse de koşu ve çıktı kaybolmaz.
// Yalnız görev etiketi ana sürece gider; komutu ana süreç çalışma klasöründen çözer (renderer rastgele komut gönderemez).
import { useSyncExternalStore } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { loadTasks, type Task } from './tasks';
import { isTestTask } from './testParse';
import { grantTrust } from './trustService';
import { askConfirm } from './confirmBridge';
import { announce } from './announcer';
import { exitAnnouncement, startAnnouncement, type TestAnnouncement } from './testAnnounce';

export interface TestRunState {
  phase: 'idle' | 'running' | 'done';
  runId: string;
  label: string;
  command: string;
  startedAt: number;
  raw: string;
  truncated: boolean;
  exit: { code: number; ms: number; cancelled: boolean; error?: string } | null;
  /** Başlatma hatası için i18n anahtarı */
  errorKey: 'pnlTestBusy' | 'pnlTestUntrusted' | 'pnlTestStartFail' | 'pnlTestRerunFailedBad' | null;
  watch: boolean;
}

const MAX_RAW = 1_000_000;
const EMPTY: TestRunState = { phase: 'idle', runId: '', label: '', command: '', startedAt: 0, raw: '', truncated: false, exit: null, errorKey: null, watch: false };

let state: TestRunState = EMPTY;
const listeners = new Set<() => void>();
const set = (patch: Partial<TestRunState>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };

export const getTestRun = (): TestRunState => state;
export function useTestRun(): TestRunState {
  wire();
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => state);
}

const say = (a: TestAnnouncement) => announce(Object.entries(a.vars).reduce((m, [k, v]) => m.split(`{${k}}`).join(v), t(a.key)), a.assertive ? 'assertive' : 'polite');

let wired = false;
function wire() {
  if (wired || typeof window === 'undefined') return;
  const api = window.electronAPI?.testrun;
  if (!api) return;
  wired = true;
  api.onEvent((ev) => {
    if (ev.type === 'start') {
      set({ phase: 'running', runId: ev.runId, label: ev.label, command: ev.command, startedAt: ev.at, raw: '', truncated: false, exit: null, errorKey: null });
      if (!state.watch) say(startAnnouncement(ev.label)); // izleme modunda her kayıtta "başladı" demek gürültü olur; sonuç yine duyurulur
      return;
    }
    if (ev.runId !== state.runId) return;
    if (ev.type === 'out') {
      const raw = state.raw + ev.text;
      set(raw.length > MAX_RAW ? { raw: raw.slice(-MAX_RAW), truncated: true } : { raw });
    } else if (ev.type === 'truncated') set({ truncated: true });
    else if (ev.type === 'exit') {
      set({ phase: 'done', exit: { code: ev.code, ms: ev.ms, cancelled: ev.cancelled, error: ev.error } });
      say(exitAnnouncement(state.raw, { code: ev.code, cancelled: ev.cancelled, error: ev.error }));
    }
  });
  // Kaydedince yeniden çalıştır (izleme açıksa): art arda kayıtlar tek koşuya birleşir
  let timer: ReturnType<typeof setTimeout> | null = null;
  window.addEventListener('nova:file-saved', () => {
    if (!state.watch || state.phase === 'running' || !state.label) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { timer = null; if (state.watch && state.phase !== 'running') void startTestRun(state.label, state.command); }, 600);
  });
}

/** Etiketi verilen test görevini çalıştırır. Güvenilmeyen klasörde (ana süreç reddederse) tek sefer onay sorar. */
/** Yalnız başarısızları çalıştır (HD3): çalıştırıcı + başarısız test adları; komutu ana süreç kurar. */
export type TestFilter = { runner: 'jest' | 'vitest' | 'node' | 'pytest'; names: string[] };

export async function startTestRun(label: string, command = '', filter?: TestFilter): Promise<boolean> {
  wire();
  const api = window.electronAPI?.testrun;
  if (!api) { set({ errorKey: 'pnlTestStartFail' }); return false; }
  const tryStart = () => api.start(label, filter);
  let r = await tryStart();
  if (!r.success && r.error === 'untrusted') {
    if (command && (await askConfirm(t('taskTrust').replace('{cmd}', command), { danger: true }))) {
      await grantTrust();
      r = await tryStart();
    }
  }
  if (r.success) { set({ errorKey: null, label, command: command || state.command }); return true; }
  set({ errorKey: r.error === 'bad-filter' ? 'pnlTestRerunFailedBad' : r.error === 'busy' ? 'pnlTestBusy' : r.error === 'untrusted' ? 'pnlTestUntrusted' : 'pnlTestStartFail' });
  return false;
}

export const cancelTestRun = () => void window.electronAPI?.testrun?.cancel();
export function clearTestRun() {
  if (state.phase === 'running') return; // çalışırken temizlenmez; önce durdur
  set({ ...EMPTY, watch: state.watch });
}
export const setTestWatch = (watch: boolean) => set({ watch });

/** Klasördeki test görevleri (etiketi test içerenler) */
export async function loadTestTasks(root: string): Promise<Task[]> {
  const r = await loadTasks(root);
  return r.tasks.filter((x) => isTestTask(x.label));
}

/** En uygun test görevini seçer: önce "test" betiği, yoksa ilk test görevi. */
export const pickDefaultTestTask = (tasks: Task[]): Task | undefined =>
  tasks.find((x) => /^npm run test$/i.test(x.label)) ?? tasks.find((x) => /(^|\s)test$/i.test(x.label)) ?? tasks[0];

/** Palet/menü/slash komutundan: Test sekmesini açtırır ve varsayılan testi çalıştırır. */
export async function runDefaultTests(root: string | null): Promise<'ok' | 'no-folder' | 'no-script' | 'failed'> {
  if (!root) return 'no-folder';
  if (state.phase === 'running') return 'ok';
  const task = pickDefaultTestTask(await loadTestTasks(root));
  if (!task) return 'no-script';
  return (await startTestRun(task.label, task.command)) ? 'ok' : 'failed';
}
