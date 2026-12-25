// Son ajan turunda değişen dosyalar (G65): gezginde rozet ve "sıradaki değişeni incele" gezintisi için küçük, bellek içi depo.
// Yalnız çalışma anında yollar tutulur; diske/ağa yazılmaz, sonraki ajan turunda ya da kullanıcı temizleyince sıfırlanır. Test: agent-touched.test.cjs
import { useSyncExternalStore } from 'react';

const norm = (p: string): string => p.split('\\').join('/').toLowerCase();
let files: string[] = [];
let keys = new Set<string>();
let cursor = 0;
let snap: readonly string[] = [];
const subs = new Set<() => void>();
const emit = () => { snap = files.slice(); subs.forEach((f) => f()); };

/** Tur sonunda çağrılır: önceki kümenin yerini alır (yalnız dizge, tekrarsız, en çok 200). Boş dizi kümeyi temizler. */
export function setAgentTouched(paths: readonly unknown[] | undefined): void {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of paths ?? []) {
    if (typeof p !== 'string' || !p || out.length >= 200) continue;
    const k = norm(p);
    if (seen.has(k)) continue;
    seen.add(k); out.push(p);
  }
  files = out; keys = seen; cursor = 0; emit();
}
export const clearAgentTouched = (): void => setAgentTouched([]);
export const isAgentTouched = (path: string | undefined): boolean => !!path && keys.has(norm(path));
export const getAgentTouched = (): readonly string[] => snap;
/** Sıradaki değişen dosya (döngüsel); küme boşsa null. */
export function nextAgentTouched(): string | null {
  if (!files.length) return null;
  const p = files[cursor % files.length];
  cursor = (cursor + 1) % files.length;
  return p;
}
export const subscribeAgentTouched = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useAgentTouched = (): readonly string[] => useSyncExternalStore(subscribeAgentTouched, getAgentTouched, getAgentTouched);
