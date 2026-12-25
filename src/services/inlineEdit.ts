// Satır içi düzenleme (G31, Ctrl+K Ctrl+I): seçili kodu doğal dille değiştirir; sonuç editörde fark olarak gösterilir, kabul/ret/yeniden dene.
// Tek istek, ajan döngüsü yok, dosya sistemine dokunmaz: kabul edince yalnız açık belgedeki seçim değişir (Ctrl+Z ile geri alınır).
// Veri: seçili kod (en çok 1500 karakter) + talimat (300) + dosya adı + dil; gizli dosyalardan hiç alınmaz. Yalnız yerel model (ai:explain 'code-edit',
// ana süreçte scrubSecrets), saklanmaz. Test: inline-edit.test.cjs
import { explain, type ExplainResult } from './debugAi';
import { SECRET_PATH_RE } from './problemAsk';

export const INLINE_EDIT_EVENT = 'nova:inline-edit';
export const INLINE_MAX = 1500;
export const INSTR_MAX = 300;
export const OUT_MAX = 3000; // ana süreç çıktıyı bu uzunlukta keser; ona ulaşan sonuç kesilmiş sayılır ve uygulanmaz
export interface InlineEditDetail {
  file: string; lang: string; code: string;
  /** Hazır talimat (G36 belge yorumu gibi): kart açılınca kendiliğinden çalışır; sonuç yine fark olarak onaya sunulur. */
  preset?: string;
  /** Kabul: belge hâlâ aynı seçimi içeriyorsa metni yerleştirir; değiştiyse false döner. */
  apply: (text: string) => boolean;
}

const base = (p: string) => p.split(/[\\/]/).pop() ?? p;

/** Modele giden bağlam; gizli dosya, boş seçim/talimat için null. */
export function buildInlineContext(file: string, lang: string, code: string, instruction: string): string | null {
  const ins = instruction.replace(/[\r\n\u0000-\u001f]+/g, ' ').trim().slice(0, INSTR_MAX);
  if (!ins || !code || code.trim().length < 2) return null;
  if (file && SECRET_PATH_RE.test(file)) return null;
  return `Talimat: ${ins}\nDosya: ${file ? base(file) : '-'}\nDil: ${/^[\w.+#-]{1,30}$/.test(lang) ? lang : '-'}\n\nKod:\n${code.replace(/\u0000/g, '')}`;
}

/** Model yanıtından yalnız kodu alır: ilk kod çitinin içi (çit yoksa tümü); boşsa null. Seçimin satır sonu düzenine uydurulur. */
export function parseEditResult(raw: string, original: string): string | null {
  let s = String(raw ?? '').replace(/\r\n/g, '\n');
  const m = /```[\w.+#-]*\n([\s\S]*?)(?:\n```|$)/.exec(s);
  if (m) s = m[1];
  s = s.replace(/^\n+/, '').replace(/\s+$/, '');
  if (!s) return null;
  const nl = original.includes('\r\n') ? '\r\n' : '\n';
  if (nl === '\r\n') s = s.replace(/\n/g, '\r\n');
  return original.endsWith('\n') ? s + nl : s;
}

export type DiffOp = { t: ' ' | '-' | '+'; s: string };
/** Satır farkı (LCS; seçim küçük olduğundan yeterli): eski → yeni. Satır sonu farkı yok sayılır. */
export function diffOps(a: string, b: string): DiffOp[] {
  const x = a.replace(/\r\n/g, '\n').split('\n'); const y = b.replace(/\r\n/g, '\n').split('\n');
  const n = x.length; const m = y.length;
  const L: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: DiffOp[] = []; let i = 0; let j = 0;
  while (i < n && j < m) {
    if (x[i] === y[j]) { out.push({ t: ' ', s: x[i] }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push({ t: '-', s: x[i++] });
    else out.push({ t: '+', s: y[j++] });
  }
  while (i < n) out.push({ t: '-', s: x[i++] });
  while (j < m) out.push({ t: '+', s: y[j++] });
  return out;
}
export const hasChange = (ops: readonly DiffOp[]) => ops.some((o) => o.t !== ' ');

export type InlineResult = { ok: true; text: string } | { ok: false; error: 'secret' | 'empty' | 'too-long' | 'truncated' | 'no-change' | 'no-model' | 'aborted' | 'failed' };

export async function inlineEdit(d: Pick<InlineEditDetail, 'file' | 'lang' | 'code'>, instruction: string, run: (ctx: string) => Promise<ExplainResult> = (c) => explain('code-edit', c)): Promise<InlineResult> {
  if (d.file && SECRET_PATH_RE.test(d.file)) return { ok: false, error: 'secret' };
  if (d.code.length > INLINE_MAX) return { ok: false, error: 'too-long' };
  const ctx = buildInlineContext(d.file, d.lang, d.code, instruction);
  if (!ctx) return { ok: false, error: 'empty' };
  const r = await run(ctx);
  if (!r.ok) return { ok: false, error: r.error === 'no-model' || r.error === 'aborted' ? r.error : r.error === 'empty' ? 'empty' : 'failed' };
  if (r.text.length >= OUT_MAX) return { ok: false, error: 'truncated' };
  const text = parseEditResult(r.text, d.code);
  if (text === null) return { ok: false, error: 'empty' };
  if (!hasChange(diffOps(d.code, text))) return { ok: false, error: 'no-change' };
  return { ok: true, text };
}

export function requestInlineEdit(d: InlineEditDetail): void {
  window.dispatchEvent(new CustomEvent<InlineEditDetail>(INLINE_EDIT_EVENT, { detail: d }));
}

/** Belge yorumu üretici (G36): yalnız EKSİK belge yorumlarını ekler (JSDoc/TSDoc, docstring, /// vb. dile göre); kodu ve var olan yorumları değiştirmez. */
export const DOC_GEN_INSTRUCTION = 'Add a documentation comment (JSDoc/TSDoc, docstring or the language\'s usual doc-comment style) to each function, method or class in the snippet that has none. Do not change any code or existing comments. If everything is already documented, return the snippet unchanged.';

/** Yorumdan kod üretme (G33): seçili (ya da imlecin olduğu) yorum satırlarını KORUR, hemen altına uygulamayı ekler; başka koda dokunmaz. */
export const FROM_COMMENT_INSTRUCTION = 'The snippet is a comment describing what to implement. Keep the comment exactly as is and add the implementation right below it, in the same language and style. Do not add explanations outside code. Do not touch other code.';
/** Satır bir yorum satırı mı (// # -- ; /* * ) */
export const isCommentLine = (line: string): boolean => /^\s*(\/\/|#|--|;|\/\*|\*)/.test(line);
