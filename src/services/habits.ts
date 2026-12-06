// Akıllı karşılama: CİHAZ İÇİ alışkanlık modeli. Kural: docs/brain/actions/smart-welcome.md
// Üç hafif istatistiksel algoritma (sinir ağı/bulut yok, hepsi birkaç yüz olay üzerinde milisaniyede çalışır):
//  1) Frecency: sık + yakın kullanılan özellik; eski kullanım üstel azalır (yarı ömür 7 gün).
//  2) Markov zinciri (1. derece, Laplace yumuşatmalı): bir eylemden / oturum başından sonra ne açıldığı.
//  3) Günün saati eğilimi: gece/sabah/öğleden sonra/akşam diliminde hangi özelliğin öne çıktığı (lift).
// KVKK: saklanan yalnız KAPALI LİSTEDEKİ özellik kimliği + zaman damgası. Dosya adı, yol, içerik, kullanıcı kimliği YOK.
// Yalnız bu cihazda (localStorage); ağa gitmez, 3. tarafa verilmez. Saklama: en çok 300 olay ve 30 gün. Kullanıcı kapatabilir
// (kapatınca kayıt silinir ve yeniden başlamaz) ya da tek tıkla silebilir.

export const HABIT_ACTIONS = [
  'openFolder', 'newFile', 'quickOpen', 'palette', 'search', 'git', 'ai', 'terminal', 'settings', 'extensions', 'debug', 'mcp', 'remote', 'run', 'save',
] as const;
export type HabitAction = (typeof HABIT_ACTIONS)[number];
export type HabitState = HabitAction | 'START';

const ACTION_SET = new Set<string>(HABIT_ACTIONS);
export const isHabitAction = (v: unknown): v is HabitAction => typeof v === 'string' && ACTION_SET.has(v);

/** Karşılamada tek dokunuşla tetiklenebilen eylemler (run/save bir sekme gerektirir, önerilmez ama modele girer). */
export const SUGGESTABLE: readonly HabitAction[] = [
  'openFolder', 'newFile', 'quickOpen', 'palette', 'search', 'git', 'ai', 'terminal', 'settings', 'extensions', 'debug', 'mcp', 'remote',
];
/** Açık klasör gerektirenler: klasör yokken önerilmez (öneri her zaman uygulanabilir olsun). */
const NEEDS_FOLDER: ReadonlySet<HabitAction> = new Set<HabitAction>(['quickOpen', 'search', 'git', 'terminal', 'debug']);
/** "Henüz denemedin" keşif sırası. */
const DISCOVERY_ORDER: readonly HabitAction[] = ['ai', 'git', 'search', 'terminal', 'palette', 'extensions'];

export const STORAGE_KEY = 'nova.habits.v1';
export const MAX_EVENTS = 300;
export const MAX_AGE_MS = 30 * 24 * 3600 * 1000;
export const HALF_LIFE_MS = 7 * 24 * 3600 * 1000;
export const SESSION_GAP_MS = 30 * 60 * 1000;
export const DEDUPE_MS = 1500; // aynı eylemin art arda (çift tetik/yeniden çizim) sayılmasını önler
export const MIN_EVENTS = 6; // altında "öğreniyor": başlangıç önerileri gösterilir
const CLOCK_SKEW_MS = 60 * 1000;
const ALPHA = 0.5; // Laplace yumuşatma

export interface HabitEvent { a: HabitAction; t: number }
export interface HabitData { v: 1; enabled: boolean; events: HabitEvent[] }

export type DayPart = 'night' | 'morning' | 'afternoon' | 'evening';
export const DAY_PARTS: readonly DayPart[] = ['night', 'morning', 'afternoon', 'evening'];
export function dayPartOf(ts: number): DayPart {
  const h = new Date(ts).getHours();
  return h < 6 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
}

// ---------- Doğrulama ve bakım ----------

/** Süresi dolanları ve sınır dışını atar, en yeni MAX_EVENTS olayı tutar. Girdi zaman sırasında olmalıdır. */
export function pruneEvents(events: HabitEvent[], now: number): HabitEvent[] {
  const fresh = events.filter((e) => e.t >= now - MAX_AGE_MS);
  return fresh.length > MAX_EVENTS ? fresh.slice(fresh.length - MAX_EVENTS) : fresh;
}

/** Diskten gelen her şeyi güvensiz sayar: bozuk/yabancı/gelecek tarihli kayıtlar atılır, varsayılan açık. */
export function sanitize(raw: unknown, now: number): HabitData {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const list = Array.isArray(o.events) ? o.events : [];
  const events: HabitEvent[] = [];
  for (const e of list) {
    if (!e || typeof e !== 'object') continue;
    const { a, t } = e as Record<string, unknown>;
    if (!isHabitAction(a) || typeof t !== 'number' || !Number.isFinite(t) || t > now + CLOCK_SKEW_MS) continue;
    events.push({ a, t });
  }
  events.sort((x, y) => x.t - y.t);
  return { v: 1, enabled: o.enabled !== false, events: pruneEvents(events, now) };
}

// ---------- Algoritmalar ----------

/** 1) Frecency: her olay yaşıyla üstel azalan ağırlık verir (0.5 ^ (yaş / yarı ömür)). */
export function frecency(events: readonly HabitEvent[], now: number): Record<HabitAction, number> {
  const out = Object.fromEntries(HABIT_ACTIONS.map((a) => [a, 0])) as Record<HabitAction, number>;
  for (const e of events) out[e.a] += Math.pow(0.5, Math.max(0, now - e.t) / HALF_LIFE_MS);
  return out;
}

/** (önceki durum → sonraki eylem) çiftleri. Oturum boşluğu sonrası 'START'tan başlar; kendine geçişler sayılmaz. */
export function transitionPairs(events: readonly HabitEvent[]): Array<[HabitState, HabitAction]> {
  const pairs: Array<[HabitState, HabitAction]> = [];
  let prev: HabitState = 'START';
  events.forEach((e, i) => {
    if (i > 0 && e.t - events[i - 1].t > SESSION_GAP_MS) prev = 'START';
    if (e.a === prev) return;
    pairs.push([prev, e.a]);
    prev = e.a;
  });
  return pairs;
}

/** 2) Markov: `from` durumundan sonra gelen eylemlerin ham sayıları. */
export function nextCounts(from: HabitState, events: readonly HabitEvent[]): { counts: Partial<Record<HabitAction, number>>; samples: number } {
  const counts: Partial<Record<HabitAction, number>> = {};
  let samples = 0;
  for (const [p, a] of transitionPairs(events)) {
    if (p !== from) continue;
    counts[a] = (counts[a] ?? 0) + 1;
    samples++;
  }
  return { counts, samples };
}

/** Laplace yumuşatmalı olasılık: (c + α) / (n + α·K). Hiç gözlem yoksa tekdüze dağılım. */
export function nextProbs(from: HabitState, events: readonly HabitEvent[]): { probs: Record<HabitAction, number>; samples: number } {
  const { counts, samples } = nextCounts(from, events);
  const K = HABIT_ACTIONS.length;
  const probs = Object.fromEntries(HABIT_ACTIONS.map((a) => [a, ((counts[a] ?? 0) + ALPHA) / (samples + ALPHA * K)])) as Record<HabitAction, number>;
  return { probs, samples };
}

/** Şimdiki durum: son olay oturum boşluğundan yeniyse o eylem, değilse oturum başı. */
export function currentState(events: readonly HabitEvent[], now: number): HabitState {
  const last = events[events.length - 1];
  return last && now - last.t <= SESSION_GAP_MS ? last.a : 'START';
}

/** 3) Zaman dilimi eğilimi: P(dilim | eylem) yumuşatılmış; dörtte birden (tekdüze) sapma 0..1 arasına ölçeklenir. */
export function timeLift(events: readonly HabitEvent[], part: DayPart): Record<HabitAction, number> {
  const total = Object.fromEntries(HABIT_ACTIONS.map((a) => [a, 0])) as Record<HabitAction, number>;
  const inPart = { ...total };
  for (const e of events) {
    total[e.a]++;
    if (dayPartOf(e.t) === part) inPart[e.a]++;
  }
  const out = { ...total };
  for (const a of HABIT_ACTIONS) {
    const p = (inPart[a] + 1) / (total[a] + DAY_PARTS.length);
    out[a] = Math.min(1, Math.max(0, (p - 1 / DAY_PARTS.length) / (1 - 1 / DAY_PARTS.length)));
  }
  return out;
}

// ---------- Öneri motoru ----------

export type WhyKind = 'start' | 'recent' | 'next' | 'time';
export interface Suggestion { action: HabitAction; score: number; why: WhyKind }
export interface SuggestCtx { now: number; hasFolder: boolean; limit?: number }
export interface SuggestResult { learning: boolean; items: Suggestion[]; state: HabitState; samples: number }

const eligible = (hasFolder: boolean) => SUGGESTABLE.filter((a) => hasFolder || !NEEDS_FOLDER.has(a));

/** Veri yokken (soğuk başlangıç) gösterilen sabit akış: klasör yoksa aç/oluştur, varsa gez/AI/Git. */
export function onboarding(hasFolder: boolean, limit = 3): Suggestion[] {
  const order: HabitAction[] = hasFolder ? ['quickOpen', 'ai', 'git', 'search'] : ['openFolder', 'newFile', 'ai'];
  return order.filter((a) => eligible(hasFolder).includes(a)).slice(0, limit).map((action, i) => ({ action, score: 1 - i * 0.1, why: 'start' as const }));
}

/** Üç sinyali birleştirir: 0.45 frecency + 0.35 sıradaki tahmin (örnek sayısıyla güvenilirlik) + 0.20 gün saati. */
export function suggest(events: readonly HabitEvent[], ctx: SuggestCtx): SuggestResult {
  const limit = ctx.limit ?? 3;
  const state = currentState(events, ctx.now);
  const { samples } = nextCounts(state, events);
  if (events.length < MIN_EVENTS) return { learning: true, items: onboarding(ctx.hasFolder, limit), state, samples };

  const pool = eligible(ctx.hasFolder);
  const fr = frecency(events, ctx.now);
  const { probs } = nextProbs(state, events);
  const lift = timeLift(events, dayPartOf(ctx.now));
  const maxFr = Math.max(...pool.map((a) => fr[a]), 1e-9);
  const maxP = Math.max(...pool.map((a) => probs[a]), 1e-9);
  const conf = samples / (samples + 3); // az örnekte tahmine az güven

  const scored = pool.map((action) => {
    const parts = { recent: 0.45 * (fr[action] / maxFr), next: 0.35 * conf * (probs[action] / maxP), time: 0.2 * lift[action] };
    const score = parts.recent + parts.next + parts.time;
    const why = (Object.entries(parts) as Array<[WhyKind, number]>).sort((x, y) => y[1] - x[1])[0][0];
    return { action, score, why, used: fr[action] > 0 };
  });
  // Hiç kullanılmamış eylemler "keşif" bölümüne aittir; öneri yalnız kullanılanlardan gelir
  const items = scored.filter((s) => s.used && s.score > 0).sort((a, b) => b.score - a.score).slice(0, limit)
    .map(({ action, score, why }) => ({ action, score, why }));
  // Öğrenilmiş öneri sayısı azsa başlangıç akışıyla doldurulur: kart ızgarası boş kalmaz, her öneri uygulanabilir olur
  for (const o of onboarding(ctx.hasFolder, 8)) {
    if (items.length >= limit) break;
    if (!items.some((i) => i.action === o.action)) items.push({ ...o, score: 0 });
  }
  return { learning: false, items, state, samples };
}

// ---------- Bilgi kartları ----------

export type Insight =
  | { kind: 'next'; from: HabitAction; to: HabitAction; pct: number }
  | { kind: 'start'; to: HabitAction; pct: number }
  | { kind: 'top'; action: HabitAction; n: number }
  | { kind: 'peak'; part: DayPart; pct: number }
  | { kind: 'unused'; action: HabitAction };

const MIN_SHARE = 0.4;
const MIN_SAMPLES = 4;
const WEEK_MS = 7 * 24 * 3600 * 1000;

/** Yeterli veri varsa en çok 4 kart: sıradaki/başlangıç tahmini, haftanın en çoğu, gün saati, keşif. */
export function insights(events: readonly HabitEvent[], now: number, hasFolder = true): Insight[] {
  const out: Insight[] = [];
  if (events.length < MIN_EVENTS) return out;

  const state = currentState(events, now);
  const { counts, samples } = nextCounts(state, events);
  if (samples >= MIN_SAMPLES) {
    const best = SUGGESTABLE.map((a) => [a, counts[a] ?? 0] as const).sort((x, y) => y[1] - x[1])[0];
    if (best && best[1] / samples >= MIN_SHARE) {
      const pct = Math.round((100 * best[1]) / samples);
      out.push(state === 'START' ? { kind: 'start', to: best[0], pct } : { kind: 'next', from: state, to: best[0], pct });
    }
  }

  const week: Partial<Record<HabitAction, number>> = {};
  for (const e of events) if (now - e.t <= WEEK_MS && SUGGESTABLE.includes(e.a)) week[e.a] = (week[e.a] ?? 0) + 1;
  const top = SUGGESTABLE.map((a) => [a, week[a] ?? 0] as const).sort((x, y) => y[1] - x[1])[0];
  if (top && top[1] >= 3) out.push({ kind: 'top', action: top[0], n: top[1] });

  if (events.length >= 12) {
    const share = DAY_PARTS.map((p) => [p, events.filter((e) => dayPartOf(e.t) === p).length] as const).sort((x, y) => y[1] - x[1])[0];
    if (share[1] / events.length >= 0.45) out.push({ kind: 'peak', part: share[0], pct: Math.round((100 * share[1]) / events.length) });
  }

  if (events.length >= 10) {
    const used = new Set(events.map((e) => e.a));
    const unused = DISCOVERY_ORDER.find((a) => !used.has(a) && (hasFolder || !NEEDS_FOLDER.has(a)));
    if (unused) out.push({ kind: 'unused', action: unused });
  }
  return out;
}

// ---------- Canlı sinyaller (bilgi kartlarındaki "şu an ne düşünüyor" satırları) ----------

export interface LiveSignals {
  recent: HabitAction | null;
  next: { to: HabitAction; pct: number } | null;
  time: HabitAction | null;
}

/** Üç algoritmanın şu anki en güçlü cevabı; yeterli veri yoksa hepsi null ("öğreniyor"). */
export function liveSignals(events: readonly HabitEvent[], ctx: { now: number; hasFolder: boolean }): LiveSignals {
  const none: LiveSignals = { recent: null, next: null, time: null };
  if (events.length < MIN_EVENTS) return none;
  const pool = eligible(ctx.hasFolder);
  const fr = frecency(events, ctx.now);
  const used = pool.filter((a) => fr[a] > 0);
  const recent = used.length ? used.reduce((b, a) => (fr[a] > fr[b] ? a : b)) : null;

  const { counts, samples } = nextCounts(currentState(events, ctx.now), events);
  let next: LiveSignals['next'] = null;
  if (samples >= 3) {
    const best = pool.map((a) => [a, counts[a] ?? 0] as const).reduce((b, c) => (c[1] > b[1] ? c : b), [pool[0], 0] as const);
    if (best[1] > 0) next = { to: best[0], pct: Math.round((100 * best[1]) / samples) };
  }

  const lift = timeLift(events, dayPartOf(ctx.now));
  const timed = used.filter((a) => lift[a] >= 0.3);
  const time = timed.length ? timed.reduce((b, a) => (lift[a] > lift[b] ? a : b)) : null;
  return { recent, next, time };
}

// ---------- Yerel depo ----------

export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

/** Her değişiklikte `get()` yeni bir nesne döner (useSyncExternalStore için kararlı anlık görüntü). Depolama hataları sessizce yutulur. */
export function createHabitStore(storage: KV | null, now: () => number = Date.now) {
  const load = (): HabitData => {
    try {
      const raw = storage?.getItem(STORAGE_KEY);
      return sanitize(raw ? JSON.parse(raw) : null, now());
    } catch { return sanitize(null, now()); }
  };
  let data = load();
  const listeners = new Set<() => void>();
  const commit = (next: HabitData) => {
    data = next;
    try { storage?.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* kota/erişim yok: bellekte devam */ }
    listeners.forEach((l) => l());
  };
  return {
    get: (): HabitData => data,
    subscribe(l: () => void): () => void { listeners.add(l); return () => { listeners.delete(l); }; },
    /** Yalnız kapalı listedeki kimlikler kaydedilir; kapalıyken ya da çift tetikte yok sayılır. */
    record(action: unknown): void {
      if (!data.enabled || !isHabitAction(action)) return;
      const last = data.events[data.events.length - 1];
      const t = Math.max(now(), last ? last.t : 0); // saat geri giderse sıra bozulmasın
      if (last && last.a === action && t - last.t < DEDUPE_MS) return;
      commit({ ...data, events: pruneEvents([...data.events, { a: action, t }], t) });
    },
    /** Kapatınca kayıt silinir ve yeniden başlamaz (rızanın geri alınması = unutma). */
    setEnabled(enabled: boolean): void { commit({ ...data, enabled, events: enabled ? data.events : [] }); },
    clear(): void { commit({ ...data, events: [] }); },
  };
}

function browserStorage(): KV | null {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
}

export const habits = createHabitStore(browserStorage());
/** Her yerden güvenle çağrılır: hata fırlatmaz, kapalıyken hiçbir şey yapmaz. */
export const recordHabit = (a: HabitAction): void => { try { habits.record(a); } catch { /* öneri özelliği asla uygulamayı bozmaz */ } };
