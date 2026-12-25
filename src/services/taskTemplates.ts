// Hazır ajan görev şablonları (G6): "/task-fix", "/task-test", "/task-refactor", "/task-docs", "/task-deps". Her biri ön yönerge + doğrulama adımı içerir;
// ajan kipinde çalışır, onay ve izin kuralları aynen geçerli. Kullanıcı kendi şablonunu `.nova/commands/` altına yazar (özel komutlar). İstem metni
// modele giden yönergedir (İngilizce, model dili kullanıcınınkine uyar); arayüz metinleri sözlüktedir. Test: task-templates.test.cjs

export const TASK_IDS = ['task-fix', 'task-test', 'task-refactor', 'task-docs', 'task-deps'] as const;
export type TaskId = (typeof TASK_IDS)[number];
export const isTaskId = (n: string): n is TaskId => (TASK_IDS as readonly string[]).includes(n);

const VERIFY = 'At the end, run the project\'s own typecheck/lint/test commands that already exist (check package.json or the build files; do not invent commands) and report the result honestly. If you could not verify, say so.';
const RULES = 'Make the smallest change that does the job. Do not touch unrelated files. Never read or write secret files (.env, keys). Reply in the user\'s language.';

const BODY: Record<TaskId, string> = {
  'task-fix': `Fix the bug described below. First find the root cause by reading the relevant code and reproducing the failure if a test or command can do it; then fix the cause, not the symptom; add or update a regression test when the project has tests. ${RULES} ${VERIFY}`,
  'task-test': `Add tests for the code described below (or for the open file when nothing is described). Follow the project's existing test framework, file naming and style; cover normal cases, edge cases and one failure case; do not change production code unless a tiny testability fix is unavoidable (say so). ${RULES} ${VERIFY}`,
  'task-refactor': `Refactor the code described below without changing its behavior: improve naming and structure, remove duplication, keep public interfaces unless told otherwise. Do it in small steps and keep the tests green after each. ${RULES} ${VERIFY}`,
  'task-docs': `Write or update the documentation for the code described below: purpose, usage with a short example, parameters and return values, notable edge cases. Put it where the project already keeps such docs (comments, README, docs folder) and match the existing tone. Do not change code behavior. ${RULES}`,
  'task-deps': `Review dependency updates (analysis only, do NOT install or change anything): read the package manifest and lock file, list outdated or risky dependencies you can identify from the files, propose which to update first and why, and note breaking-change risks to check. Do not run network commands. Reply with a short prioritized list. ${RULES}`,
};

/** Modele giden istem: şablon yönergesi + kullanıcının ek açıklaması (yoksa "açık dosya" ipucu). `extra` 600 karakterle sınırlanır. */
export function buildTaskPrompt(id: TaskId, extra: string, file = ''): string {
  const e = extra.replace(/\u0000/g, '').trim().slice(0, 600);
  const f = file.replace(/[\r\n\u0000-\u001f]+/g, ' ').trim().slice(0, 200);
  const what = e ? `\n\nTask details:\n${e}` : f ? `\n\nNo details were given; use the currently open file: ${f}` : '';
  return `${BODY[id]}${what}`;
}
