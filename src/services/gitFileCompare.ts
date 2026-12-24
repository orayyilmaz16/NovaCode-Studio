// Dosya geçmişinde iki sürüm seçimi: en çok iki karma tutulur (üçüncü seçim en eskisini düşürür); karşılaştırma eski → yeni sırasıyla yapılır.
export function toggleVersion(sel: string[], hash: string): string[] {
  if (sel.includes(hash)) return sel.filter((h) => h !== hash);
  return [...sel, hash].slice(-2);
}
/** `order`: geçmiş listesi (yeniden eskiye). Dönüş: [eski, yeni] ya da seçim eksikse null. */
export function orderPair(sel: string[], order: string[]): [string, string] | null {
  if (sel.length !== 2) return null;
  const [a, b] = sel;
  const ia = order.indexOf(a);
  const ib = order.indexOf(b);
  if (ia < 0 || ib < 0 || ia === ib) return null;
  return ia > ib ? [a, b] : [b, a]; // listede daha aşağıdaki (büyük dizin) daha eskidir
}
