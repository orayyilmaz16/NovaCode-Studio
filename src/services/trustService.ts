// Çalışma klasörü güveni (renderer tarafı). Karar ve depo ana süreçtedir (electron/security/trust.cjs); burada yalnız durum ve pencere bayrağı tutulur.
// Web sürümünde güven kavramı yoktur: her zaman güvenilir sayılır.
import { useSyncExternalStore } from 'react';

export interface TrustState {
  root: string;
  trusted: boolean;
  /** Güven penceresi açık mı. */
  prompt: boolean;
}

let state: TrustState = { root: '', trusted: true, prompt: false };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const set = (patch: Partial<TrustState>) => { state = { ...state, ...patch }; emit(); };

let wired = false;
function wire() {
  if (wired) return;
  wired = true;
  // Ajan onayı ya da ayarlardan geri alma gibi başka yerlerde değişen güveni yansıt.
  window.electronAPI?.trust?.onChange((s) => {
    if (s.root === state.root || !state.root) set({ root: s.root, trusted: s.trusted, prompt: s.trusted ? false : state.prompt });
  });
}

// "Kısıtlı modda aç" seçilen klasörler: pencere yalnız ilk açılışta sorar, sonra rozet ve Ayarlar → Güven'den değiştirilir.
// Veri: yalnız klasör yolu, yalnız bu cihazda (localStorage); hiçbir yere gönderilmez. Güvenli taraf: kayıt güven VERMEZ, yalnız soruyu susturur.
const DECIDED_KEY = 'nova.trust.restricted';
const DECIDED_MAX = 200;
const normRoot = (r: string) => r.replace(/[\\/]+$/, '').toLowerCase();
function readDecided(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(DECIDED_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, DECIDED_MAX) : [];
  } catch { return []; }
}
function writeDecided(list: string[]) {
  try { localStorage.setItem(DECIDED_KEY, JSON.stringify(list.slice(0, DECIDED_MAX))); } catch { /* depolama yok: her açılışta sorar */ }
}
const isDecided = (root: string) => !!root && readDecided().includes(normRoot(root));
function rememberRestricted(root: string) {
  if (!root) return;
  const k = normRoot(root);
  writeDecided([k, ...readDecided().filter((x) => x !== k)]);
}
function forgetRestricted(root: string) {
  if (!root) return;
  const k = normRoot(root);
  const list = readDecided();
  if (list.includes(k)) writeDecided(list.filter((x) => x !== k));
}

/** Klasör açıldığında çağrılır: güvenilmiyorsa ve daha önce "Kısıtlı modda aç" seçilmediyse pencere açılır. */
export function trustOnOpen(root: string, trusted: boolean | undefined) {
  wire();
  const ok = trusted !== false; // alan yoksa (web / eski ana süreç) güvenilir
  set({ root, trusted: ok, prompt: !ok && !isDecided(root) });
}

/** Anlık durum (React dışı kullanım: görev çalıştırıcı vb.). */
export const getTrust = (): TrustState => state;

export function openTrustPrompt() { set({ prompt: true }); }
/** "Kısıtlı modda aç" (ve Esc): güven verilmez, seçim hatırlanır; bu klasör bir daha açılışta sormaz. */
export function closeTrustPrompt() {
  if (state.root && !state.trusted) rememberRestricted(state.root);
  set({ prompt: false });
}

export async function grantTrust(): Promise<boolean> {
  const r = await window.electronAPI?.trust?.grant();
  const ok = !!r?.trusted;
  if (ok) forgetRestricted(state.root);
  set({ trusted: ok || state.trusted, prompt: false });
  return ok;
}

/** Açık klasörü kısıtlı moda alır (Ayarlar → Güven). Ana süreç güveni kaldırır; seçim hatırlanır, pencere açılmaz. */
export async function restrictTrust(): Promise<boolean> {
  const r = await window.electronAPI?.trust?.restrict();
  if (!r?.success) return false;
  rememberRestricted(state.root);
  set({ trusted: !!r.trusted, prompt: false });
  return !r.trusted;
}

export function useTrust(): TrustState {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => state,
    () => state // sunucu anlık görüntüsü: SSR ile bileşen testi (scripts/tests/trust-dialog.test.cjs); uygulamada istemci tarafı
  );
}
