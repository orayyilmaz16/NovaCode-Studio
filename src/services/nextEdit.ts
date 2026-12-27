// Sonraki düzenleme tahmini (G32): saf mantık. Kullanıcının bir satırdaki net değişikliğinden ("eski parça → yeni parça") örüntü çıkarır,
// dosyada aynı parçanın başka geçtiği yeri bulur. Model KULLANMAZ, hiçbir veri cihazdan çıkmaz; kalite eşiği: yalnız tek satırlık, anlamlı, kısa değiştirmeler.
export interface EditPattern { oldFrag: string; newFrag: string }
export interface NextEdit extends EditPattern { line: number; start: number; end: number; left: number }

const WORD = /[\w$]/;
export const MAX_FRAG = 60;
export const MAX_LEFT = 50;
export const MAX_LINES = 20000;

/** İki satır metni arasındaki net değişikliği (kimlik parçası genişletilmiş) çıkarır; gürültülü/anlamsız değişiklikte null. */
export function derivePattern(before: string, after: string): EditPattern | null {
  if (before === after || before.includes('\n') || after.includes('\n')) return null;
  let p = 0;
  const max = Math.min(before.length, after.length);
  while (p < max && before[p] === after[p]) p++;
  let s = 0;
  while (s < max - p && before[before.length - 1 - s] === after[after.length - 1 - s]) s++;
  let a = p; let bEnd = before.length - s; let aEnd = after.length - s;
  // tanımlayıcının ortasındaki değişiklik: kelimenin tamamına genişlet
  while (a > 0 && WORD.test(before[a - 1]) && WORD.test(after[a - 1])) a--;
  while (bEnd < before.length && aEnd < after.length && WORD.test(before[bEnd]) && WORD.test(after[aEnd])) { bEnd++; aEnd++; }
  const oldFrag = before.slice(a, bEnd);
  const newFrag = after.slice(a, aEnd);
  if (oldFrag.length < 2 || oldFrag.length > MAX_FRAG || newFrag.length < 1 || newFrag.length > MAX_FRAG) return null;
  if (!oldFrag.trim() || !newFrag.trim() || oldFrag === newFrag || !/[A-Za-z0-9_$]/.test(oldFrag)) return null;
  return { oldFrag, newFrag };
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matcher = (oldFrag: string) => (/^[\w$]+$/.test(oldFrag) ? new RegExp(`(?<![\\w$])${esc(oldFrag)}(?![\\w$])`) : new RegExp(esc(oldFrag)));

/** Düzenlenen satırdan sonra (sonra başa dönerek) örüntünün ilk uygulanabilir yerini bulur; yoksa ya da çok belirsizse (>MAX_LEFT) null. */
export function findNext(lines: string[], pat: EditPattern, fromLine: number): NextEdit | null {
  if (lines.length > MAX_LINES) return null;
  const re = matcher(pat.oldFrag);
  const hits: { line: number; start: number }[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (i + 1 === fromLine) continue;
    const m = re.exec(lines[i]);
    if (!m) continue;
    if (lines[i].startsWith(pat.newFrag, m.index)) continue; // zaten uygulanmış (newFrag oldFrag'ı içerebilir)
    hits.push({ line: i + 1, start: m.index });
    if (hits.length > MAX_LEFT) return null;
  }
  if (!hits.length) return null;
  const after = hits.find((h) => h.line > fromLine) ?? hits[0];
  return { ...pat, line: after.line, start: after.start, end: after.start + pat.oldFrag.length, left: hits.length };
}

// ---- Model destekli genelleme (isteğe bağlı, yerel model) ----
const WINDOW = 80;
/** Yerel modele gidecek bağlam: yapılan değişiklik + düzenlenen satır çevresindeki ≤80 numaralı satır (yalnız yerel Ollama). */
export function modelContext(lines: string[], pat: EditPattern, fromLine: number): string {
  const start = Math.max(0, Math.min(lines.length - WINDOW, fromLine - 1 - Math.floor(WINDOW / 2)));
  const body = lines.slice(start, start + WINDOW).map((l, i) => `${start + i + 1}: ${l.slice(0, 200)}`).join('\n');
  return `OLD: ${pat.oldFrag}\nNEW: ${pat.newFrag}\nEdited line: ${fromLine}\n\n${body}`;
}
/** Model yanıtı → doğrulanmış aday (aksi null): satır aralıkta ve düzenlenen satır değil, `old` o satırda birebir geçer, parçalar ≤MAX_FRAG, new boş değil ve old'dan farklı. */
export function parseModelEdit(text: string, lines: string[], fromLine: number, pat?: EditPattern): NextEdit | null {
  const m = /\{[^{}]*\}/.exec(String(text || ''));
  if (!m) return null;
  let j: { line?: unknown; old?: unknown; new?: unknown };
  try { j = JSON.parse(m[0]); } catch { return null; }
  const line = Number(j.line);
  if (!Number.isInteger(line) || line < 1 || line > lines.length || line === fromLine || lines.length > MAX_LINES) return null;
  if (typeof j.old !== 'string' || typeof j.new !== 'string') return null;
  const oldFrag = j.old; const newFrag = j.new;
  if (oldFrag.length < 1 || oldFrag.length > MAX_FRAG || newFrag.length < 1 || newFrag.length > MAX_FRAG || oldFrag === newFrag || /[\r\n]/.test(oldFrag + newFrag) || !oldFrag.trim() || !newFrag.trim()) return null;
  const start = lines[line - 1].indexOf(oldFrag);
  if (start < 0) return null;
  // Tutarlılık (gerçek küçük modelle denemede çıktı: satırın yalnız bir kısmı düzeltilmiş, geri kalanı bozuk): model parçası kullanıcının değişikliğini içeriyorsa
  // `new` tam olarak 'old içindeki TÜM eski→yeni değişimleri' olmalı; aksi halde öneri uydurmadır, gösterilmez.
  if (pat && pat.oldFrag && oldFrag.includes(pat.oldFrag)) {
    if (newFrag !== oldFrag.split(pat.oldFrag).join(pat.newFrag)) return null;
  }
  return { oldFrag, newFrag, line, start, end: start + oldFrag.length, left: 1 };
}
