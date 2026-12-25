// Ajan planı onayı: `/plan <görev>` ajana önce yalnız numaralı bir plan yazdırır (dosya değiştirme/komut yok); kullanıcı adımları seçer,
// "Seçilenleri uygula" ile ajan yalnız onaylı adımları yapar. Tamamen istem düzeyindedir; yeni IPC/yetki yok (uygulama adımları normal onay kurallarına tabidir).
// Kural: docs/brain/actions/ai-assistant.md (Ajan planı onayı)
export const MAX_PLAN_STEPS = 20;
export interface PlanStep { n: number; text: string }
export type StepState = 'todo' | 'doing' | 'done' | 'blocked' | 'skipped';

/** Görev panosu düzenlemeleri (G1; saf): adım ekle (en çok 20, 300 karakter), sil, bir yukarı/aşağı taşı. Numara (n) kimliktir, sıra dizideki konumdur. */
export function addStep(steps: readonly PlanStep[], text: string): PlanStep[] {
  const t = text.replace(/[\r\n\u0000-\u001f]+/g, ' ').trim().slice(0, 300);
  if (t.length < 2 || steps.length >= MAX_PLAN_STEPS) return [...steps];
  return [...steps, { n: steps.reduce((m, s) => Math.max(m, s.n), 0) + 1, text: t }];
}
export const removeStep = (steps: readonly PlanStep[], n: number): PlanStep[] => steps.filter((s) => s.n !== n);
export function moveStep(steps: readonly PlanStep[], n: number, dir: -1 | 1): PlanStep[] {
  const a = [...steps]; const i = a.findIndex((s) => s.n === n); const j = i + dir;
  if (i < 0 || j < 0 || j >= a.length) return a;
  [a[i], a[j]] = [a[j], a[i]];
  return a;
}

/** Ajan yanıtındaki ilerleme satırları: `STEP 2: done`, `STEP 3: blocked - neden`. Sonraki satır öncekini ezer; bilinmeyen numaralar atılır. */
export function parseProgress(text: string, known: readonly number[]): Map<number, { state: 'done' | 'blocked'; note: string }> {
  const out = new Map<number, { state: 'done' | 'blocked'; note: string }>();
  const ok = new Set(known);
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = /^\s*(?:[-*]\s*)?\**STEP\s+(\d{1,2})\**\s*:\s*(done|blocked)\b\s*[-–—:]?\s*(.{0,200})$/i.exec(line);
    if (m && ok.has(Number(m[1]))) out.set(Number(m[1]), { state: m[2].toLowerCase() as 'done' | 'blocked', note: m[3].trim() });
  }
  return out;
}

/** Her adımın durumu: seçilmeyen = skipped; uygulama başlamadıysa todo; başladıysa ilerleme satırı, yoksa çalışırken ilk bitmemiş adım doing. */
export function stepStates(steps: readonly PlanStep[], chosen: ReadonlySet<number>, started: boolean, running: boolean, followText: string): Map<number, { state: StepState; note: string }> {
  const prog = parseProgress(followText, steps.map((s) => s.n));
  const out = new Map<number, { state: StepState; note: string }>();
  let doingSet = false;
  for (const s of steps) {
    if (!chosen.has(s.n)) { out.set(s.n, { state: 'skipped', note: '' }); continue; }
    if (!started) { out.set(s.n, { state: 'todo', note: '' }); continue; }
    const p = prog.get(s.n);
    if (p) { out.set(s.n, p); continue; }
    if (running && !doingSet) { doingSet = true; out.set(s.n, { state: 'doing', note: '' }); } else out.set(s.n, { state: 'todo', note: '' });
  }
  return out;
}

/** Modele giden plan isteği (arayüz dilinden bağımsız İngilizce; yanıt dili kullanıcınınkine uyar). */
export function planPrompt(task: string): string {
  return `Make a plan only for the task below. Do NOT modify files, do NOT run commands; you may read files to understand the code. ` +
    `Reply with a numbered list (1., 2., ...) of at most ${MAX_PLAN_STEPS} short, concrete, independently reviewable steps, one line each, then stop. Reply in the user's language.\n\nTask: ${task}`;
}

/** Yanıttaki numaralı satırlar → adımlar (en çok 20; "1." ve "1)" biçimi; kod çitleri içi yok sayılır). */
export function parsePlanSteps(text: string): PlanStep[] {
  const out: PlanStep[] = [];
  let fence = false;
  for (const line of String(text || '').split(/\r?\n/)) {
    if (/^\s*```/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = /^\s{0,3}(\d{1,2})[.)]\s+(.{2,300}?)\s*$/.exec(line);
    if (m) { out.push({ n: Number(m[1]), text: m[2].replace(/\*\*/g, '') }); if (out.length >= MAX_PLAN_STEPS) break; }
  }
  return out.length >= 2 ? out : [];
}

/** Onaylanan adımlar için uygulama isteği; seçilmeyenler açıkça atlanır. Seçim boşsa null. */
export function applyPrompt(steps: readonly PlanStep[], chosen: ReadonlySet<number>): string | null {
  const yes = steps.filter((s) => chosen.has(s.n));
  if (!yes.length) return null;
  const no = steps.filter((s) => !chosen.has(s.n));
  return `I approve this plan. Carry out ONLY these steps, in order:\n${yes.map((s) => `${s.n}. ${s.text}`).join('\n')}` +
    (no.length ? `\n\nSkip these steps (not approved):\n${no.map((s) => `${s.n}. ${s.text}`).join('\n')}` : '') + `\n\nIf a step turns out to need more than approved, stop and ask. ` +
    `After you finish each step, write a line on its own: "STEP <number>: done", or "STEP <number>: blocked - <short reason>" if you cannot do it.`;
}

/** Seçili kod için test üretme isteği (`/tests`): ajan mevcut test düzenini bulur, taslak yazar, çalıştırır, kırmızıysa düzeltir. Seçim 6000 karakterle sınırlanır. */
export function testGenPrompt(file: string, selection: string, extra: string): string {
  const sel = selection.trim().slice(0, 6000);
  return `Write tests for ${sel ? 'the selected code' : `the file "${file || 'the active file'}"`}${extra ? ` (${extra})` : ''}. ` +
    `First find how this project organizes and runs tests (existing test files, framework, test command) and follow it. ` +
    `Add or extend the matching test file with a focused draft (normal case, edge cases, error case), run it, and if it fails fix the TEST first; ` +
    `only change source code if you found a real bug, and say so. Keep going until the new tests are green or you are blocked, then summarize.` +
    (sel ? `\n\nSelected code${file ? ` from ${file}` : ''}:\n\`\`\`\n${sel}\n\`\`\`` : '');
}
