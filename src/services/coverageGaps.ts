// Kapsam boşluğu avcısı (G49): çalışma klasöründeki kapsam raporunu (lcov.info ya da istanbul coverage-final.json) yerelde okur, kapsanmayan satır ve
// dalları dosya bazında sıralar ve ajan için test isteği üretir (`/tests` ile aynı akış: mevcut test düzenini bul, yaz, çalıştır). Ağ/model burada yok;
// sonuç ekranda düz metin. Test: coverage-gaps.test.cjs
export const COV_MAX_CHARS = 24 * 1024 * 1024;
export const COV_TOP = 10;
export const COV_PATHS = ['coverage/lcov.info', 'coverage/coverage-final.json'] as const;

export interface FileGap { file: string; total: number; covered: number; lines: number[]; branchLines: number[]; branches: number }
const SKIP = /(^|[\\/])(node_modules|dist|build|release|coverage)[\\/]|\.(test|spec)\.[cm]?[jt]sx?$|(^|[\\/])(__tests__|tests?)[\\/]/i;
const num = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) ? x : 0);
const uniq = (a: number[]) => [...new Set(a)].sort((x, y) => x - y);

export function parseLcov(text: string): FileGap[] {
  const out: FileGap[] = []; let cur: FileGap | null = null;
  for (const raw of String(text).split(/\r?\n/)) {
    if (raw.startsWith('SF:')) { cur = { file: raw.slice(3).trim(), total: 0, covered: 0, lines: [], branchLines: [], branches: 0 }; }
    else if (!cur) continue;
    else if (raw.startsWith('DA:')) {
      const [l, h] = raw.slice(3).split(',').map(Number);
      if (Number.isInteger(l) && l > 0) { cur.total++; if (h > 0) cur.covered++; else cur.lines.push(l); }
    } else if (raw.startsWith('BRDA:')) {
      const p = raw.slice(5).split(',');
      const l = Number(p[0]);
      if (Number.isInteger(l) && l > 0 && (p[3] === '-' || Number(p[3]) === 0)) { cur.branches++; cur.branchLines.push(l); }
    } else if (raw === 'end_of_record') { out.push(finish(cur)); cur = null; }
  }
  if (cur) out.push(finish(cur));
  return out;
}

export function parseIstanbul(text: string): FileGap[] | null {
  let j: unknown; try { j = JSON.parse(text); } catch { return null; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
  const out: FileGap[] = [];
  for (const [key, v] of Object.entries(j as Record<string, unknown>)) {
    const f = v as { path?: string; statementMap?: Record<string, { start?: { line?: number } }>; s?: Record<string, number>; branchMap?: Record<string, { locations?: { start?: { line?: number } }[] }>; b?: Record<string, number[]> };
    if (!f || typeof f !== 'object' || !f.statementMap || !f.s) continue;
    const g: FileGap = { file: String(f.path || key), total: 0, covered: 0, lines: [], branchLines: [], branches: 0 };
    const seen = new Map<number, boolean>(); // satır → kapsandı mı (satırdaki tüm deyimler)
    for (const [id, st] of Object.entries(f.statementMap)) { const l = num(st?.start?.line); if (l > 0) seen.set(l, (seen.get(l) ?? true) && num(f.s[id]) > 0); }
    for (const [l, c] of seen) { g.total++; if (c) g.covered++; else g.lines.push(l); }
    for (const [id, counts] of Object.entries(f.b || {})) {
      (Array.isArray(counts) ? counts : []).forEach((n, i) => { if (num(n) === 0) { g.branches++; const l = num(f.branchMap?.[id]?.locations?.[i]?.start?.line); if (l > 0) g.branchLines.push(l); } });
    }
    out.push(finish(g));
  }
  return out.length ? out : null;
}

function finish(g: FileGap): FileGap { return { ...g, lines: uniq(g.lines), branchLines: uniq(g.branchLines) }; }

/** Raporu dosya bazında sıralar: kapsanmayan satır + dal sayısı en çok olanlar önde; test/bağımlılık dosyaları ve tam kapsananlar çıkar. */
export function rankGaps(files: FileGap[], root = '', top = COV_TOP): FileGap[] {
  const r = root.split('\\').join('/').replace(/\/+$/, '').toLowerCase();
  return files
    .map((f) => { let p = f.file.split('\\').join('/'); if (r && p.toLowerCase().startsWith(r + '/')) p = p.slice(r.length + 1); return { ...f, file: p.replace(/[\u0000-\u001f]/g, '').slice(0, 300) }; })
    .filter((f) => !SKIP.test(f.file) && (f.lines.length > 0 || f.branches > 0))
    .sort((a, b) => (b.lines.length + b.branches) - (a.lines.length + a.branches) || a.file.localeCompare(b.file))
    .slice(0, Math.max(1, top));
}

/** [3,4,5,9] → "3-5, 9" (en çok `max` aralık, fazlası "…"). */
export function ranges(lines: number[], max = 12): string {
  const out: string[] = []; let i = 0;
  while (i < lines.length) { let j = i; while (j + 1 < lines.length && lines[j + 1] === lines[j] + 1) j++; out.push(j > i ? `${lines[i]}-${lines[j]}` : String(lines[i])); i = j + 1; }
  return out.length > max ? `${out.slice(0, max).join(', ')}, …` : out.join(', ');
}

export const pct = (f: FileGap) => (f.total > 0 ? Math.round((f.covered / f.total) * 100) : 100);

/** Ajan isteği: yalnız kapsanmayan kısımlar için test, mevcut test düzeni izlenir, çalıştırılır; gereksiz kaynak değişikliği yok. */
export function coverageGapPrompt(g: FileGap): string {
  return `The coverage report shows code in "${g.file}" that no test covers. Uncovered lines: ${ranges(g.lines, 20) || 'none'}.` +
    (g.branches ? ` Branches never taken are on lines: ${ranges(g.branchLines, 20) || '?'} (${g.branches} in total).` : '') +
    ` First read those lines and find how this project organizes and runs tests (existing test files, framework, test command) and follow it. ` +
    `Add or extend the matching test file with focused tests that exercise exactly the uncovered paths (including error and edge cases), run them (with coverage if the project supports it) and fix the TEST first if it fails; ` +
    `only change source code if you found a real bug, and say so. Summarize which lines are now covered.`;
}
