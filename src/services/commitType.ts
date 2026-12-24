// Commit mesajı türü (Conventional Commits): ilk satırın başındaki "tür(kapsam)!: " önekini okur ve değiştirir. Saf işlev, arayüzden bağımsız.
export const COMMIT_TYPES = ['feat', 'fix', 'docs', 'style', 'refactor', 'perf', 'test', 'build', 'ci', 'chore', 'revert'] as const;
export type CommitType = (typeof COMMIT_TYPES)[number];

const PREFIX_RE = /^([a-z]+)(\([^)\n]*\))?(!)?:[ \t]*/;

const isType = (s: string): s is CommitType => (COMMIT_TYPES as readonly string[]).includes(s);

/** İlk satırda tanınan bir tür öneki varsa türü döndürür. */
export function detectCommitType(message: string): CommitType | null {
  const m = PREFIX_RE.exec(message.split('\n', 1)[0] ?? '');
  return m && isType(m[1]) ? m[1] : null;
}

/** Türü ilk satıra uygular: önek varsa türü değiştirir (kapsam ve "!" korunur), yoksa başa "tür: " ekler. Gövde satırlarına dokunmaz. */
export function applyCommitType(message: string, type: CommitType): string {
  const nl = message.indexOf('\n');
  const first = nl < 0 ? message : message.slice(0, nl);
  const rest = nl < 0 ? '' : message.slice(nl);
  const m = PREFIX_RE.exec(first);
  if (m && isType(m[1])) return `${type}${m[2] ?? ''}${m[3] ?? ''}: ${first.slice(m[0].length)}${rest}`;
  return `${type}: ${first}${rest}`;
}

/** Boş mesaja şablon konur; doluysa şablon, boş satırla ayrılarak sona eklenir (mevcut yazı kaybolmaz). */
export function insertTemplate(message: string, template: string): string {
  const tpl = template.replace(/\s+$/, '');
  if (!tpl) return message;
  if (!message.trim()) return tpl;
  return `${message.replace(/\s+$/, '')}\n\n${tpl}`;
}

export type CommitLintKey = 'noType' | 'trailingDot' | 'noBlankLine';

/** Commit mesajı için yumuşak uyarılar (engellemez): tür öneki yok, konu satırı noktayla bitiyor, konu ile gövde arasında boş satır yok. Boş mesaj için uyarı yok. */
export function lintCommitMessage(message: string): CommitLintKey[] {
  const lines = message.replace(/\r/g, '').split('\n');
  const subject = (lines[0] ?? '').trim();
  if (!subject) return [];
  const out: CommitLintKey[] = [];
  if (detectCommitType(subject) === null && !/^(merge\b|revert\b|fixup!|squash!)/i.test(subject)) out.push('noType');
  if (/[.。]$/.test(subject)) out.push('trailingDot');
  if (lines.length > 1 && (lines[1] ?? '').trim() !== '') out.push('noBlankLine');
  return out;
}
