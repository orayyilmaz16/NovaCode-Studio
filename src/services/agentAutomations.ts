// Ajan penceresi otomasyonları: zamanlanmış veya elle çalıştırılan ajan istemleri + çalıştırma günlüğü.
// Veri yalnız bu cihazda (localStorage); istem, mevcut Ajan sohbetiyle aynı yerel modele (Ollama) gider. Yeni 3. parti servis, hesap
// ya da yurt dışı aktarım yoktur. Otomasyon ek yetki taşımaz: normal ajan sohbeti açılır, otonomi/onay kuralları aynen geçerlidir
// (varsayılan "ask" ise her düzenleme/komut için kullanıcıya sorulur). Ayrıntı: docs/brain/actions/ai-assistant.md

export type Every = 'manual' | 'onOpen' | '15m' | '1h' | 'daily';
export const EVERY_LIST: Every[] = ['manual', 'onOpen', '15m', '1h', 'daily'];
const EVERY_MS: Partial<Record<Every, number>> = { '15m': 15 * 60_000, '1h': 60 * 60_000, daily: 24 * 60 * 60_000 };

export interface Automation {
  id: string;
  name: string;
  prompt: string;
  every: Every;
  enabled: boolean;
  lastRun?: number;
  /** Oluşturma zamanı: ilk zamanlı çalıştırma, oluşturulur oluşturulmaz değil, aralık dolunca olur. */
  created: number;
  runs: number;
}
export interface RunLog { id: string; at: number; title: string; source: 'auto' | 'manual' }

export const AUTO_LIMIT = 20;
export const NAME_MAX = 60;
export const PROMPT_MAX = 2000;
const LOG_LIMIT = 50;
const KEY = 'nova.agentWin.auto';
const KEY_LOG = 'nova.agentWin.autoLog';

interface Snapshot { list: Automation[]; log: RunLog[] }
let snap: Snapshot | null = null;
const listeners = new Set<() => void>();

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '');
const isEvery = (v: unknown): v is Every => typeof v === 'string' && (EVERY_LIST as string[]).includes(v);

function load(): Snapshot {
  let list: Automation[] = [];
  let log: RunLog[] = [];
  try {
    const a = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(a)) {
      list = a.flatMap((x): Automation[] => {
        const name = clean(x?.name, NAME_MAX), prompt = clean(x?.prompt, PROMPT_MAX);
        if (typeof x?.id !== 'string' || !name || !prompt) return [];
        return [{ id: x.id.slice(0, 40), name, prompt, every: isEvery(x.every) ? x.every : 'manual', enabled: x.enabled === true, lastRun: typeof x.lastRun === 'number' ? x.lastRun : undefined, created: typeof x.created === 'number' ? x.created : Date.now(), runs: Number.isFinite(x.runs) ? Math.max(0, Math.floor(x.runs)) : 0 }];
      }).slice(0, AUTO_LIMIT);
    }
    const l = JSON.parse(localStorage.getItem(KEY_LOG) || '[]');
    if (Array.isArray(l)) {
      log = l.flatMap((x): RunLog[] => (typeof x?.id === 'string' && typeof x?.at === 'number' && clean(x?.title, NAME_MAX) ? [{ id: x.id.slice(0, 40), at: x.at, title: clean(x.title, NAME_MAX), source: x.source === 'manual' ? 'manual' : 'auto' }] : [])).slice(0, LOG_LIMIT);
    }
  } catch { /* bozuk kayıt: boş başla */ }
  return { list, log };
}

function persist() {
  try {
    const s = getAutomations();
    localStorage.setItem(KEY, JSON.stringify(s.list));
    localStorage.setItem(KEY_LOG, JSON.stringify(s.log));
  } catch { /* depolama dolu/kapalı */ }
}
const emit = () => listeners.forEach((f) => f());
export function getAutomations(): Snapshot {
  if (!snap) snap = load();
  return snap;
}
export function subscribeAutomations(cb: () => void): () => void {
  listeners.add(cb);
  // Ana pencere ve Ajan penceresi aynı depoyu paylaşır
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === KEY_LOG) { snap = load(); emit(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(cb); window.removeEventListener('storage', onStorage); };
}
function update(fn: (s: Snapshot) => Snapshot) { snap = fn(getAutomations()); persist(); emit(); }

const rid = () => `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function addAutomation(p: { name: string; prompt: string; every: Every }): string | null {
  const name = clean(p.name, NAME_MAX), prompt = clean(p.prompt, PROMPT_MAX);
  if (!name || !prompt || getAutomations().list.length >= AUTO_LIMIT) return null;
  const id = rid();
  update((s) => ({ ...s, list: [...s.list, { id, name, prompt, every: isEvery(p.every) ? p.every : 'manual', enabled: true, created: Date.now(), runs: 0 }] }));
  return id;
}
export function patchAutomation(id: string, p: Partial<Pick<Automation, 'name' | 'prompt' | 'every' | 'enabled'>>) {
  update((s) => ({
    ...s,
    list: s.list.map((a) => (a.id !== id ? a : {
      ...a,
      ...(p.name !== undefined && clean(p.name, NAME_MAX) ? { name: clean(p.name, NAME_MAX) } : {}),
      ...(p.prompt !== undefined && clean(p.prompt, PROMPT_MAX) ? { prompt: clean(p.prompt, PROMPT_MAX) } : {}),
      ...(p.every !== undefined && isEvery(p.every) ? { every: p.every } : {}),
      ...(p.enabled !== undefined ? { enabled: p.enabled === true } : {}),
    })),
  }));
}
export function removeAutomation(id: string) { update((s) => ({ ...s, list: s.list.filter((a) => a.id !== id) })); }
export function clearRunLog() { update((s) => ({ ...s, log: [] })); }

/** Çalıştırıldı olarak işaretle (günlüğe yazar). Gerçek gönderimi çağıran yapar: `nova:ai-send` olayı. */
export function markRun(id: string, source: 'auto' | 'manual') {
  const a = getAutomations().list.find((x) => x.id === id);
  if (!a) return;
  const at = Date.now();
  update((s) => ({
    list: s.list.map((x) => (x.id === id ? { ...x, lastRun: at, runs: x.runs + 1 } : x)),
    log: [{ id: rid(), at, title: a.name, source }, ...s.log].slice(0, LOG_LIMIT),
  }));
}

/** Sıradaki otomasyon: zamanı gelen (ya da pencere açılışında `onOpen` olan, bu oturumda henüz çalışmamış) ilk etkin kayıt. */
export function dueAutomation(now: number, firstTick: boolean, ranThisSession: Set<string>): Automation | null {
  for (const a of getAutomations().list) {
    if (!a.enabled || a.every === 'manual') continue;
    if (a.every === 'onOpen') { if (firstTick && !ranThisSession.has(a.id)) return a; continue; }
    const gap = EVERY_MS[a.every] ?? 0;
    if (gap && now - (a.lastRun ?? a.created) >= gap) return a;
  }
  return null;
}
