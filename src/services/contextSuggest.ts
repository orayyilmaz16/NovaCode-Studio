// Akıllı bağlam seçici (G21): sohbet girişinde "bu soru için şu dosyaları da ekleyebilirsin" önerisi. Kaynaklar (hepsi yerel, içerik göndermez):
// (1) etkin dosyanın göreli import/require komşuları, (2) sorudaki sözcükle eşleşen dosya adları, (3) son açılan dosyalar. Otomatik ekleme YOK:
// çipe basınca giriş kutusuna `@yol` yazılır (mevcut bahsetme akışı). Gizli yollar ve boşluklu adlar önerilmez. Test: context-suggest.test.cjs
import { SECRET_PATH_RE } from './problemAsk';

export type Why = 'import' | 'name' | 'recent';
export interface Suggestion { path: string; why: Why }
const EXTS = ['', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.vue', '.svelte', '/index.ts', '/index.tsx', '/index.js', '/index.jsx'];

/** Koddaki göreli içe aktarma belirteçleri ("./x", "../y"); en çok 40. */
export function importSpecs(code: string): string[] {
  const out: string[] = [];
  const re = /(?:from\s+|import\s*\(?\s*|require\s*\(\s*)['"](\.{1,2}\/[^'"\n]{1,200})['"]/g;
  for (const m of String(code ?? '').slice(0, 200_000).matchAll(re)) { if (!out.includes(m[1])) out.push(m[1]); if (out.length >= 40) break; }
  return out;
}

const dirOf = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '');
/** "src/a/b.ts" + "../c" → "src/c" (kökün dışına çıkarsa null). */
export function joinRel(fromFile: string, spec: string): string | null {
  const parts = dirOf(fromFile).split('/').filter(Boolean);
  for (const seg of spec.split('/')) {
    if (seg === '.' || seg === '') continue;
    if (seg === '..') { if (!parts.length) return null; parts.pop(); } else parts.push(seg);
  }
  return parts.join('/');
}
export function resolveImport(fromFile: string, spec: string, files: ReadonlySet<string>): string | null {
  const base = joinRel(fromFile, spec);
  if (!base) return null;
  for (const e of EXTS) if (files.has(base + e)) return base + e;
  return null;
}

const words = (q: string) => [...new Set((q.toLowerCase().match(/[\p{L}\p{N}_-]{3,}/gu) ?? []))];
const stem = (p: string) => (p.split('/').pop() ?? p).replace(/\.[^.]+$/, '').toLowerCase();

export function suggestFiles(o: { question: string; activeRel?: string; activeCode?: string; files: readonly string[]; recent?: readonly string[]; max?: number }): Suggestion[] {
  const files = new Set(o.files);
  const mentioned = (p: string) => o.question.includes(`@${p}`);
  const ok = (p: string) => p !== o.activeRel && files.has(p) && !/\s/.test(p) && !SECRET_PATH_RE.test(p) && !mentioned(p);
  const score = new Map<string, { s: number; why: Why }>();
  const bump = (p: string, s: number, why: Why) => {
    if (!ok(p)) return;
    const c = score.get(p);
    if (!c) score.set(p, { s, why });
    else score.set(p, s > c.s ? { s: s + 0.1, why } : { s: c.s + 0.1, why: c.why }); // birden çok kaynak: en güçlü gerekçe kalır, hafif öne geçer
  };
  if (o.activeRel && o.activeCode) for (const sp of importSpecs(o.activeCode)) { const r = resolveImport(o.activeRel, sp, files); if (r) bump(r, 3, 'import'); }
  const w = words(o.question);
  if (w.length) for (const f of o.files) { const st = stem(f); if (st.length >= 3 && w.includes(st)) bump(f, 4, 'name'); }
  (o.recent ?? []).slice(0, 10).forEach((p, i) => bump(p, 2 - i * 0.1, 'recent'));
  return [...score.entries()].sort((a, b) => b[1].s - a[1].s || a[0].localeCompare(b[0])).slice(0, Math.max(1, o.max ?? 4)).map(([path, v]) => ({ path, why: v.why }));
}

/** Giriş kutusuna eklenecek metin: sonda boşluk yoksa bir boşluk, ardından @yol ve boşluk. */
export const appendMention = (text: string, path: string): string => `${text}${text && !/\s$/.test(text) ? ' ' : ''}@${path} `;
