// "Yapay zekâ ile düzelt" test kurtarma döngüsü (G48): deneme sınırı, ilgili test dosyaları ve aynı testi yeniden çalıştırma yönergesi (saf mantık).
// Ajan zaten yerel modelle ve onay/izin kurallarıyla çalışır; burada yalnız istem kurulur. Veri: başarısız test adları + çıktı sonu (buildTestContext). Test: test-fix.test.cjs

export const MAX_FIX_ATTEMPTS = 3;

/** Başarısız test kümesinin imzası: sıralı, küçük harf, tekrarsız. Boş küme → ''. */
export function failSignature(names: readonly string[]): string {
  return [...new Set(names.map((n) => n.trim().toLowerCase()).filter(Boolean))].sort().join('\n');
}

export interface FixLimiter {
  /** Yeni deneme: aynı başarısız küme sürüyorsa sayaç artar, küme değiştiyse (ilerleme) 1'e döner. allowed: sınır aşılmadıysa. */
  attempt(sig: string): { allowed: boolean; n: number; max: number };
  /** Kullanıcı "yine de dene" dedi: sayacı 1'e çek. */
  force(sig: string): { allowed: true; n: 1; max: number };
  reset(): void;
}

export function createFixLimiter(max = MAX_FIX_ATTEMPTS): FixLimiter {
  let cur = '';
  let n = 0;
  return {
    attempt(sig) { if (!sig || sig !== cur) { cur = sig; n = 0; } n++; return { allowed: n <= max, n, max }; },
    force(sig) { cur = sig; n = 1; return { allowed: true, n: 1, max }; },
    reset() { cur = ''; n = 0; },
  };
}
export const fixLimiter = createFixLimiter();

const TEST_FILE_RE = /(?:^|[\s("'`])((?:[A-Za-z]:[\\/])?(?:[\w@.~-]+[\\/])*[\w@.~-]+\.(?:test|spec)\.(?:[cm]?[jt]sx?|py|rb|go|rs)|(?:[\w@.~-]+[\\/])*test_[\w.-]+\.py|(?:[\w@.~-]+[\\/])*[\w.-]+_test\.(?:go|py|rs))(?=$|[\s:)"'`,])/gm;

/** Çıktıda geçen test dosyası yolları (en çok 5, tekrarsız, "./" atılır; ".." içeren ya da mutlak üst yol dışı elenir). */
export function testFilesOf(output: string, max = 5): string[] {
  const out: string[] = [];
  for (const m of output.matchAll(TEST_FILE_RE)) {
    const p = m[1].replace(/\\/g, '/').replace(/^\.\//, '');
    if (p.split('/').includes('..') || p.length > 200 || out.includes(p)) continue;
    out.push(p);
    if (out.length >= max) break;
  }
  return out;
}

export interface FixPromptParts { instruction: string; rerun: string; filesLabel: string; attemptLabel: string }
/** Ajana giden istem: yönerge + deneme sayısı + ilgili dosyalar + yeniden çalıştırma komutu + bağlam. command boşsa yeniden çalıştırma satırı yazılmaz. */
export function buildFixPrompt(p: FixPromptParts, ctx: string, command: string, files: readonly string[], n: number, max: number): string {
  const lines = [p.instruction, `${p.attemptLabel} ${n}/${max}`];
  if (files.length) lines.push(`${p.filesLabel} ${files.join(', ')}`);
  const cmd = command.replace(/[\r\n\u0000-\u001f]+/g, ' ').trim().slice(0, 200);
  if (cmd) lines.push(`${p.rerun} ${cmd}`);
  return `${lines.join('\n')}\n\n${ctx}`;
}
