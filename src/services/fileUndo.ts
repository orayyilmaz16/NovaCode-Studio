// Gezgin geri alma: son işlemleri tutan küçük yığın ve her kaydın tersini üreten saf işlevler (src/services/useFileOperations.ts kullanır).
// Kapsam bilinçli dar: yeniden adlandırma, taşıma ve kopyalama/çoğaltma geri alınır. Silme zaten çöp kutusuna gider (oradan geri yüklenir),
// oluşturma ise "Sil" ile geri alınır. Geri alma hiçbir zaman kalıcı silme yapmaz; kopyayı yalnız çöp kutusuna taşır.

export type UndoEntry =
  | { kind: 'rename' | 'move'; from: string; to: string }
  | { kind: 'copy'; to: string };

/** Geri alınabilir işlem sayısı sınırı (bellekte tutulur, oturum boyunca; çalışma klasörü değişince sıfırlanır). */
export const UNDO_LIMIT = 30;

/** Yığına kayıt ekler; sınırı aşınca en eskiyi atar. Aynı nesneyi değiştirmez. */
export function pushUndo(stack: readonly UndoEntry[], entry: UndoEntry, limit = UNDO_LIMIT): UndoEntry[] {
  const next = [...stack, entry];
  return next.length > limit ? next.slice(next.length - limit) : next;
}

/** Yolun son bileşeni (ayırıcıdan bağımsız). */
export function baseName(p: string): string {
  return p.slice(Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\')) + 1);
}

export type UndoPlan = { op: 'rename'; from: string; to: string } | { op: 'trash'; path: string };

/** Bir kaydın tersi: taşıma/yeniden adlandırma geri taşınır, kopya çöp kutusuna gider. */
export function planUndo(entry: UndoEntry): UndoPlan {
  return entry.kind === 'copy' ? { op: 'trash', path: entry.to } : { op: 'rename', from: entry.to, to: entry.from };
}
