// "TODO ve FIXME ara": mevcut proje aramasını hazır bir düzenli ifadeyle açar (yeni panel yok, veri yalnız yerelde aranır).
export const TODO_QUERY = '\\b(TODO|FIXME|HACK|XXX)\\b';

/** Arama paneline tohum: `n` her çağrıda artar, böylece aynı sorgu yeniden uygulanabilir. */
export interface SearchSeed { query: string; regex: boolean; n: number }
export const nextTodoSeed = (prev: SearchSeed | null): SearchSeed => ({ query: TODO_QUERY, regex: true, n: (prev?.n ?? 0) + 1 });

export type TodoTag = 'TODO' | 'FIXME' | 'HACK' | 'XXX';
export const TODO_TAGS: readonly TodoTag[] = ['TODO', 'FIXME', 'HACK', 'XXX'];
export interface TodoInfo { tag: TodoTag; owner?: string; note: string }

/** Bir kod satırındaki ilk TODO işaretini çözer: `TODO(ad): not` ya da `FIXME not`. İşaret yoksa null. */
export function parseTodo(line: string): TodoInfo | null {
  const m = /\b(TODO|FIXME|HACK|XXX)\b(?:\(([^)\s]{1,40})\))?[:\s-]*(.*)$/.exec(line);
  if (!m) return null;
  return { tag: m[1] as TodoTag, owner: m[2] || undefined, note: m[3].replace(/(\*\/|--!?>)\s*$/, '').trim().slice(0, 300) };
}

/** Etikete ve (varsa) sahibe göre süzer; sahip büyük/küçük harf duyarsız tam eşleşir. Çözülemeyen satırlar elenir. */
export function filterTodos<T extends { text: string }>(hits: readonly T[], tags: ReadonlySet<TodoTag>, owner = ''): T[] {
  const o = owner.trim().toLowerCase();
  return hits.filter((h) => {
    const p = parseTodo(h.text);
    if (!p) return false;
    if (tags.size && !tags.has(p.tag)) return false;
    return !o || (p.owner || '').toLowerCase() === o;
  });
}

/** "Ajanla çöz" istemi: yalnız yer + not; kodu ajan kendi araçlarıyla okur (içerik taşınmaz). */
export function buildTodoPrompt(instruction: string, rel: string, line: number, p: TodoInfo): string {
  return `${instruction}\n\n${rel}:${line} ${p.tag}${p.owner ? `(${p.owner})` : ''}${p.note ? `: ${p.note.replace(/```/g, "'''")}` : ''}`;
}
