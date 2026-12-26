// Yanıt karşılaştırma (G42): aynı soruyu iki kurulu yerel modele sırayla sorar, yanıtları yan yana ve ortak/farklı satır özetiyle gösterir.
// Veri: yalnız kullanıcının yazdığı soru (≤1500 karakter; ana süreçte sırlar maskelenir) yerel Ollama'ya gider, hiçbir yerde saklanmaz.
// Modeller sırayla çalışır (ana süreçteki tek açıklama isteği yenisi gelince eskisini keser). Test: model-compare.test.cjs
import { explain } from './debugAi';

export const COMPARE_MAX_QUESTION = 1500;
export type CompareSide = { model: string; ok: true; text: string } | { model: string; ok: false; error: 'no-model' | 'failed' | 'aborted' | 'empty' };

export function validCompareModel(name: string): boolean { return typeof name === 'string' && /^[\w.:/-]{1,60}$/.test(name); }
export function cleanQuestion(q: string): string { return String(q ?? '').trim().slice(0, COMPARE_MAX_QUESTION); }

const norm = (l: string) => l.trim().replace(/\s+/g, ' ').toLowerCase();
/** İki yanıtın satır düzeyinde farkı: ortak satır sayısı ve yalnız birinde olan satırlar. Saf mantık. */
export function lineDiff(a: string, b: string): { common: number; onlyA: string[]; onlyB: string[]; similarity: number } {
  const la = a.split('\n').map((l) => l.trim()).filter(Boolean);
  const lb = b.split('\n').map((l) => l.trim()).filter(Boolean);
  const sb = new Set(lb.map(norm)); const sa = new Set(la.map(norm));
  const onlyA = la.filter((l) => !sb.has(norm(l)));
  const onlyB = lb.filter((l) => !sa.has(norm(l)));
  const common = la.length - onlyA.length;
  const total = Math.max(la.length, lb.length);
  return { common, onlyA, onlyB, similarity: total ? Math.round((common / total) * 100) : 0 };
}

export async function compareModels(question: string, a: string, b: string): Promise<{ a: CompareSide; b: CompareSide } | null> {
  const q = cleanQuestion(question);
  if (!q || !validCompareModel(a) || !validCompareModel(b) || a === b) return null;
  const run = async (model: string): Promise<CompareSide> => {
    const r = await explain('compare', q, model);
    return r.ok ? { model, ok: true, text: r.text } : { model, ok: false, error: r.error };
  };
  const ra = await run(a);
  return { a: ra, b: await run(b) };
}
