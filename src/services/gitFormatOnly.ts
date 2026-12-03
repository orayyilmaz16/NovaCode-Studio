import type { GitStatus } from '../types';
import { formatDetailed, prettierParserFor } from './formatter';

// Yalnız biçim farkı olan dosyalar Git değişikliği sayılmaz: kod biçimlendirilince (tırnak, boşluk, satır bölme) içerikte bir şey eklenmediyse
// ya da silinmediyse dosya durum listesinde ve değişiklik sayacında görünmez. Karar: aynı Prettier ayarlarıyla biçimlendirilmiş iki sürüm eşitse
// fark yalnız biçimdir. Yerelde çalışır, veri dışarı gitmez. Ayar: `gitIgnoreFormatOnly` (varsayılan açık).

/** Biçimlendirme ayarından bağımsız sabit seçenekler: iki taraf da aynı kurallarla normalleştirilir. */
const NORMAL = { tabSize: 2, insertSpaces: true, printWidth: 100, semi: true, singleQuote: false, trailingComma: 'all' as const, objectWrap: 'collapse' as const };
const MAX_CANDIDATES = 10;
const MAX_CHARS = 300_000;
const TTL_MS = 20_000;

/** İki sürüm yalnız biçim açısından farklıysa true. Desteklenmeyen dil, sözdizimi hatası ya da gerçek içerik farkı: false. */
export async function isFormatOnlyChange(original: string, modified: string, fileName: string): Promise<boolean> {
  if (original === modified || !prettierParserFor(fileName)) return false;
  const [a, b] = await Promise.all([formatDetailed(original, fileName, NORMAL), formatDetailed(modified, fileName, NORMAL)]);
  return a.ok && b.ok && a.text === b.text;
}

const cache = new Map<string, { at: number; formatOnly: boolean }>();
/** Kayıt/biçimlendirme sonrası önbelleği boşalt: durum hemen yeniden hesaplanır. */
export const invalidateFormatOnly = () => cache.clear();

/** Durumdan "yalnız biçim" dosyalarını çıkarır. Aday: yalnız çalışma ağacında değişmiş, sahnelenmemiş, izlenen, desteklenen dosyalar. */
export async function dropFormatOnly(status: GitStatus, repoPath: string): Promise<GitStatus> {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  const files = status.files;
  if (!api?.gitDiffFile || !files?.length) return status;
  const candidates = files.filter((f) => f.worktree === 'M' && !f.index && !f.untracked && !f.conflict && !f.orig && prettierParserFor(f.path)).slice(0, MAX_CANDIDATES);
  if (!candidates.length) return status;
  const hidden = new Set<string>();
  await Promise.all(candidates.map(async (f) => {
    const hit = cache.get(f.path);
    if (hit && Date.now() - hit.at < TTL_MS) { if (hit.formatOnly) hidden.add(f.path); return; }
    let formatOnly = false;
    try {
      const r = await api.gitDiffFile(repoPath, { path: f.path });
      const a = r?.original ?? '';
      const b = r?.modified ?? '';
      if (r?.success && !r.tooLarge && !r.binary && a.length <= MAX_CHARS && b.length <= MAX_CHARS) formatOnly = await isFormatOnlyChange(a, b, f.path);
    } catch { /* okunamadı: gerçek değişiklik say */ }
    cache.set(f.path, { at: Date.now(), formatOnly });
    if (formatOnly) hidden.add(f.path);
  }));
  if (!hidden.size) return status;
  return { ...status, files: files.filter((f) => !hidden.has(f.path)), changes: status.changes.filter((c) => !hidden.has(c.file)) };
}
