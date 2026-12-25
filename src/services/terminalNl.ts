// Terminalde "# istek" ile doğal dilden komut (G71) için saf mantık. Kabuklarda "#" yorumdur: satır zararsızca yutulur, öneri sonradan komut satırına YAZILIR
// (çalıştırılmaz; Enter'ı kullanıcı basar). Veri: yalnız yazılan istek (ana süreçte sır temizliği), yerel Ollama. Test: terminal-nl.test.cjs

// İstem işaretinden (>, $, %, ❯, ») ya da satır başından sonra gelen İLK belirteç "#" olmalı: "echo a # b" ya da "git log #12" tetiklemez.
const NL_RE = /(?:^|[>$%❯»›]\s*)#\s+(\S.{2,299})$/u;

/** Enter basılan satırdan (istem dahil) doğal dil isteğini çıkarır; yoksa null. */
export function nlRequestOf(lineText: string): string | null {
  const m = NL_RE.exec((lineText || '').replace(/\s+$/, ''));
  return m ? m[1].trim() : null;
}

/** Komut satırına yazılacak metin: tek satır, denetim karakteri yok, en çok 300; aksi halde ''. Sonuna Enter EKLENMEZ. */
export function safeSuggestion(cmd: unknown): string {
  if (typeof cmd !== 'string') return '';
  const c = cmd.trim();
  return !c || c.length > 300 || /[\u0000-\u001f\u007f\u2028\u2029]/.test(c) ? '' : c;
}

export type RiskLevel = 'read' | 'write' | 'network' | 'destructive' | 'privileged';
const LEVELS: readonly string[] = ['read', 'write', 'network', 'destructive', 'privileged'];
export const riskKey = (level: unknown): `tsNlRisk_${RiskLevel}` => `tsNlRisk_${(LEVELS.includes(String(level)) ? level : 'write') as RiskLevel}`;
