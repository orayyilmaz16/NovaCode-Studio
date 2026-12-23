// Metinde gizli değer (anahtar, parola, belirteç, özel anahtar, .env satırı) izi var mı? Şablon kaydederken ve ayar dışa aktarırken
// uyarmak/atlamak için kullanılır. Sezgiseldir: yanlış pozitif olabilir, kaçırma garantisi yoktur. Metin cihazdan çıkmaz, bulunan değer
// hiçbir yere yazılmaz (yalnız "var/yok" ve tür adı döner). Test: scripts/tests/secret-scan.test.cjs.

export type SecretKind = 'private-key' | 'token' | 'assignment' | 'env-file' | 'jwt';

const RULES: { kind: SecretKind; re: RegExp }[] = [
  { kind: 'private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { kind: 'token', re: /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}|npm_[A-Za-z0-9]{30,})/ },
  { kind: 'jwt', re: /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/ },
  { kind: 'assignment', re: /\b(?:password|passwd|pwd|secret|token|api[_-]?key|access[_-]?key|private[_-]?key|client[_-]?secret)\b["']?\s*[:=]\s*["']?[^\s"',;]{8,}/i },
];

/** Satır başı AD=değer biçiminde en az iki satır (.env içeriği yapıştırılmış olabilir). */
const ENV_LINE = /^[A-Z][A-Z0-9_]{2,}=\S{6,}\s*$/;

/** İlk bulunan gizli değer türü; yoksa null. */
export function detectSecret(text: string): SecretKind | null {
  const s = String(text ?? '');
  if (!s) return null;
  for (const r of RULES) if (r.re.test(s)) return r.kind;
  const envLines = s.split(/\r?\n/).filter((l) => ENV_LINE.test(l)).length;
  return envLines >= 2 ? 'env-file' : null;
}

export const hasSecret = (text: string): boolean => detectSecret(text) !== null;
