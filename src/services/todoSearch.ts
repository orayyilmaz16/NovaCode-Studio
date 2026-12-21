// "TODO ve FIXME ara": mevcut proje aramasını hazır bir düzenli ifadeyle açar (yeni panel yok, veri yalnız yerelde aranır).
export const TODO_QUERY = '\\b(TODO|FIXME|HACK|XXX)\\b';

/** Arama paneline tohum: `n` her çağrıda artar, böylece aynı sorgu yeniden uygulanabilir. */
export interface SearchSeed { query: string; regex: boolean; n: number }
export const nextTodoSeed = (prev: SearchSeed | null): SearchSeed => ({ query: TODO_QUERY, regex: true, n: (prev?.n ?? 0) + 1 });
