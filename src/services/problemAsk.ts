// Sorunlar panelinden "yapay zekâ ile açıkla/düzelt": hata iletisi + çevresindeki birkaç satır yerel asistana istem olarak bırakılır.
// Gizli dosyalardan (.env, anahtar) çevre satırı alınmaz; satırlar sır maskesinden geçer. Veri yalnız kullanıcının yerel modeline gider. Test: problem-ask.test.cjs
import { redactText } from './secretMask';

export interface ProblemRef { path: string; line: number; col: number; severity: string; message: string; source?: string; code?: string }
const SECRET_PATH = /(^|[\\/])(\.env(\.|$)|id_(rsa|dsa|ecdsa|ed25519)|[^\\/]*\.(pem|key|p12|pfx|keystore|jks)$|\.npmrc$|\.netrc$|credentials?(\.[a-z]+)?$)/i;
export const isSecretLikePath = (p: string): boolean => SECRET_PATH.test(p);
export { SECRET_PATH as SECRET_PATH_RE };

/** Hata satırı çevresi (±radius), satır numaralı; hata satırı ">" ile işaretlenir. Aralık dışı satır ya da boş metin → ''. */
export function excerptLines(text: string, line: number, radius = 3): string {
  if (!text || !Number.isInteger(line) || line < 1) return '';
  const lines = text.split(/\r?\n/);
  if (line > lines.length) return '';
  const from = Math.max(1, line - radius), to = Math.min(lines.length, line + radius);
  const out: string[] = [];
  for (let n = from; n <= to; n++) out.push(`${n === line ? '>' : ' '} ${n}: ${lines[n - 1].slice(0, 240)}`);
  return out.join('\n');
}

/** Modele giden istem: yönerge + hata + (varsa) çevre satırlar. rel: kök yola göreli dosya yolu. */
export function buildProblemPrompt(instruction: string, p: ProblemRef, rel: string, excerpt: string): string {
  const head = `${rel}:${p.line}:${p.col} ${p.severity}${p.source || p.code ? ` (${[p.source, p.code].filter(Boolean).join(' ')})` : ''}\n${p.message.replace(/\s+/g, ' ').slice(0, 600)}`;
  const body = excerpt ? `\n\n\`\`\`\n${redactText(excerpt).text.replace(/```/g, "'''")}\n\`\`\`` : '';
  return `${instruction}\n\n${redactText(head).text}${body}`;
}
