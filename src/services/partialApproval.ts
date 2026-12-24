// Ajan düzenleme onayında satır satır kabul/ret (renderer tarafı, saf mantık). Ana süreç (electron/ai/partial-edit.cjs) değişen satırları
// sıra numarasıyla gönderir; kullanıcı seçer, seçilen numaralar geri gider. Gelen veri şekil bakımından yeniden doğrulanır (sanitizeOps).
// Veri yalnız yerel dosya satırlarıdır, ağa gitmez. Test: scripts/tests/partial-edit.test.cjs. Arayüz: ApprovalLines.tsx.
export type ApprovalOp =
  | { t: 'hunk'; text: string }
  | { t: 'gap'; n: number }
  | { t: 'ctx'; text: string }
  | { t: 'del' | 'add'; i: number; text: string };

export const MAX_OPS = 1500;
export const MAX_PICK = 1000;

/** IPC'den gelen listeyi doğrular: bilinmeyen/biçimsiz öğe atılır; hiç değişen satır yoksa ya da çok fazlaysa undefined (yalnız hepsi/hiçbiri). */
export function sanitizeOps(raw: unknown): ApprovalOp[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: ApprovalOp[] = [];
  for (const o of raw.slice(0, MAX_OPS)) {
    if (!o || typeof o !== 'object') continue;
    const r = o as Record<string, unknown>;
    const text = typeof r.text === 'string' ? r.text.slice(0, 400) : '';
    if (r.t === 'hunk') out.push({ t: 'hunk', text });
    else if (r.t === 'ctx') out.push({ t: 'ctx', text });
    else if (r.t === 'gap' && Number.isInteger(r.n) && (r.n as number) > 0) out.push({ t: 'gap', n: r.n as number });
    else if ((r.t === 'del' || r.t === 'add') && Number.isInteger(r.i) && (r.i as number) >= 0 && (r.i as number) < MAX_PICK) out.push({ t: r.t, i: r.i as number, text });
  }
  return changeIndexes(out).length ? out : undefined;
}

export const changeIndexes = (ops: readonly ApprovalOp[]): number[] => ops.flatMap((o) => (o.t === 'del' || o.t === 'add' ? [o.i] : []));

/** Seçimi aç/kapat (girdi değişmez). */
export function toggleIndex(sel: ReadonlySet<number>, i: number): Set<number> {
  const n = new Set(sel);
  if (n.has(i)) n.delete(i); else n.add(i);
  return n;
}

/**
 * Ana sürece gidecek karar: hepsi seçiliyse `true` (eski tek-adım onay ile aynı), bir kısmı ise sıralı numara dizisi, hiçbiri ise `false`.
 */
export function decisionFor(sel: ReadonlySet<number>, all: readonly number[]): true | number[] | false {
  const picked = all.filter((i) => sel.has(i)).sort((a, b) => a - b);
  if (!picked.length) return false;
  return picked.length === all.length ? true : picked;
}
