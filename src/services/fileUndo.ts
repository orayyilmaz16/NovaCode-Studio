// Gezgin geri alma: son işlemleri tutan küçük yığın ve her kaydın tersini üreten saf işlevler (src/services/useFileOperations.ts kullanır).
// Kapsam bilinçli dar: yeniden adlandırma, taşıma, kopyalama/çoğaltma ve yeni dosya/klasör oluşturma geri alınır. Silme zaten çöp kutusuna gider
// (oradan geri yüklenir). Geri alma hiçbir zaman kalıcı silme yapmaz; kopyayı ve yeni oluşturulanı yalnız çöp kutusuna taşır.
// Önemli: "oluştur" yalnız öğe önceden YOKSA kaydedilir (fs:createFile var olan dosyaya dokunmadan başarı döner; var olanı çöpe atmamak için).

export type UndoEntry =
  | { kind: 'rename' | 'move'; from: string; to: string }
  | { kind: 'copy' | 'create'; to: string };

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

/** Bir kaydın tersi: taşıma/yeniden adlandırma geri taşınır, kopya ve yeni oluşturulan çöp kutusuna gider. */
export function planUndo(entry: UndoEntry): UndoPlan {
  if ('from' in entry) return { op: 'rename', from: entry.to, to: entry.from };
  return { op: 'trash', path: entry.to };
}
