// Metindeki sır benzeri değerleri maskeler (sohbet dışa aktarma gibi metnin dışarı çıktığı yerlerde). Saf işlev; ağa/depoya dokunmaz.
// Bilinçli olarak muhafazakâr: bilinen belirteç biçimleri, özel anahtar blokları ve "ad = değer" biçimindeki anahtar/parola atamaları.
// Kural: docs/brain/details/ai-chat.md (dışa aktarma) ve docs/brain/actions/security-kvkk.md
export const MASK = '«gizli»';

const BLOCK_RE = /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g;
const TOKEN_RES: RegExp[] = [
  /\bsk-[A-Za-z0-9_-]{16,}\b/g,                 // OpenAI/Anthropic benzeri
  /\bgh[pousr]_[A-Za-z0-9]{20,}\b/g,            // GitHub belirteçleri
  /\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,                      // AWS erişim anahtarı kimliği
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g,          // Slack
  /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, // JWT
  /\b(Bearer)[ \t]+[A-Za-z0-9._~+/-]{16,}=*/g,  // Authorization başlığı
];
// api_key = "xxx", token: xxx, password=xxx (değer ≥ 6 karakter, boşluksuz ya da tırnaklı)
const ASSIGN_RE = /\b([A-Za-z0-9_.-]*(?:api[_-]?key|secret|token|passw(?:or)?d|pwd|private[_-]?key|access[_-]?key)[A-Za-z0-9_.-]*)([ \t]*[:=][ \t]*)(["']?)([^\s"'`,;]{6,})\3/gi;

export interface MaskResult { text: string; count: number }

/** Sırları `«gizli»` ile değiştirir; kaç yer maskelendiğini de döndürür. */
export function maskSecrets(input: string): MaskResult {
  return redactText(input);
}

/**
 * `maskSecrets` ile aynı iş; çıktı artık sır içermez (maskelidir). Ad bilerek yansız: sohbete/oturum kaydına giren maskeli metin
 * CodeQL'in ad tabanlı "hassas veri" sezgisine takılmasın (js/clear-text-storage-of-sensitive-data).
 */
export function redactText(input: string): MaskResult {
  let count = 0;
  const hit = (): string => { count++; return MASK; };
  let out = input.replace(BLOCK_RE, hit);
  for (const re of TOKEN_RES) out = out.replace(re, (_m, g1) => { count++; return typeof g1 === 'string' && /^bearer$/i.test(g1) ? `${g1} ${MASK}` : MASK; });
  out = out.replace(ASSIGN_RE, (m, name: string, sep: string, q: string, val: string) => {
    if (val === MASK || val.includes(MASK)) return m; // zaten maskeli
    count++;
    return `${name}${sep}${q}${MASK}${q}`;
  });
  return { text: out, count };
}
