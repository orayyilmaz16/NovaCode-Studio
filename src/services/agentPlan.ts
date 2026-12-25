// Ajan planı onayı: `/plan <görev>` ajana önce yalnız numaralı bir plan yazdırır (dosya değiştirme/komut yok); kullanıcı adımları seçer,
// "Seçilenleri uygula" ile ajan yalnız onaylı adımları yapar. Tamamen istem düzeyindedir; yeni IPC/yetki yok (uygulama adımları normal onay kurallarına tabidir).
// Kural: docs/brain/actions/ai-assistant.md (Ajan planı onayı)
export const MAX_PLAN_STEPS = 20;
export interface PlanStep { n: number; text: string }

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
    (no.length ? `\n\nSkip these steps (not approved):\n${no.map((s) => `${s.n}. ${s.text}`).join('\n')}` : '') + `\n\nIf a step turns out to need more than approved, stop and ask.`;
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
