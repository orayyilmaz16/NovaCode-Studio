import type { GitStatus } from '../types';
import { formatDetailed, prettierParserFor } from './formatter';

// Yalnız biçim farkı olan dosyalar Git değişikliği sayılmaz: kod biçimlendirilince (tırnak, boşluk, satır bölme) içerikte bir şey eklenmediyse
// ya da silinmediyse dosya durum listesinde ve değişiklik sayacında görünmez. Karar: aynı Prettier ayarlarıyla biçimlendirilmiş iki sürüm eşitse
// fark yalnız biçimdir. Yerelde çalışır, veri dışarı gitmez. Ayar: `gitIgnoreFormatOnly` (varsayılan açık).

/** Biçimlendirme ayarından bağımsız sabit seçenekler: iki taraf da aynı kurallarla normalleştirilir. */
const NORMAL = { tabSize: 2, insertSpaces: true, printWidth: 100, semi: true, singleQuote: false, trailingComma: 'all' as const, objectWrap: 'collapse' as const };
const MAX_CANDIDATES = 5; // her yenilemede en çok bu kadar dosya için diff IPC'si + Prettier (eskiden 10)
const MAX_CHARS = 40_000; // Prettier arayüz iş parçacığında çalışır: ölçüm 06.12.2026, 145 KB dosya iki sürümle ~2,6 sn donduruyor; 40 KB ≈ 0,2 sn
const BUDGET_MS = 300; // tek yenilemede biçimlendirmeye ayrılan en çok süre; kalanlar sonraki yenilemeye (değişiklik sayılır)
const COOLDOWN_MS = 2500; // Prettier çalıştıktan sonra bu sürede yenisi başlamaz: dışarıdan (Claude, derleyici) sürekli dosya yazılırken arayüz sürekli Prettier'a kilitlenmesin
let lastPrettierAt = 0;
const CACHE_MAX = 300;

/** Hızlı içerik özeti (FNV-1a): aynı iki sürüm için Prettier yeniden çalışmaz. */
export function quickHash(a: string, b: string): string {
  let h = 2166136261;
  for (const str of [a, '\u0000', b]) {
    for (let k = 0; k < str.length; k++) { h ^= str.charCodeAt(k); h = Math.imul(h, 16777619); }
  }
  return `${a.length}:${b.length}:${(h >>> 0).toString(36)}`;
}

/** Olay döngüsüne nefes aldırır: sıralı biçimlendirmeler arasında arayüz çizim/girdi işleyebilir. */
const yieldUi = () => new Promise<void>((r) => setTimeout(r, 0));

/** İki sürüm yalnız biçim açısından farklıysa true. Desteklenmeyen dil, sözdizimi hatası ya da gerçek içerik farkı: false. */
export async function isFormatOnlyChange(original: string, modified: string, fileName: string): Promise<boolean> {
  if (original === modified || !prettierParserFor(fileName)) return false;
  const a = await formatDetailed(original, fileName, NORMAL);
  await yieldUi(); // iki biçimlendirme arasında arayüz çizim/girdi işler
  const b = await formatDetailed(modified, fileName, NORMAL);
  return a.ok && b.ok && a.text === b.text;
}

// Önbellek içerik özetine bağlıdır (süreye değil): dosya değişmediği sürece sonuç sonsuza dek geçerli
const cache = new Map<string, boolean>();
const remember = (key: string, v: boolean) => {
  cache.set(key, v);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string);
};
/** Kayıt/biçimlendirme sonrası önbelleği boşalt: durum hemen yeniden hesaplanır. */
export const invalidateFormatOnly = () => cache.clear();

// Aynı depo için eşzamanlı çağrılar tek işe birleştirilir (izleyici + yoklama + git olayları üst üste binmesin)
const inflight = new Map<string, Promise<GitStatus>>();

/** Durumdan "yalnız biçim" dosyalarını çıkarır. Aday: yalnız çalışma ağacında değişmiş, sahnelenmemiş, izlenen, desteklenen dosyalar. */
export function dropFormatOnly(status: GitStatus, repoPath: string): Promise<GitStatus> {
  const key = repoPath + '\u0000' + (status.files ?? []).map((f) => f.path + f.index + f.worktree).join('|');
  let p = inflight.get(key);
  if (!p) {
    p = run(status, repoPath).finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return p;
}

async function run(status: GitStatus, repoPath: string): Promise<GitStatus> {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  const files = status.files;
  if (!api?.gitDiffFile || !files?.length) return status;
  const candidates = files.filter((f) => f.worktree === 'M' && !f.index && !f.untracked && !f.conflict && !f.orig && prettierParserFor(f.path)).slice(0, MAX_CANDIDATES);
  if (!candidates.length) return status;
  const hidden = new Set<string>();
  const started = Date.now();
  // Sıralı: aynı anda tek Prettier; her dosyadan sonra arayüze nefes
  for (const f of candidates) {
    let formatOnly = false;
    try {
      const r = await api.gitDiffFile(repoPath, { path: f.path });
      const a = r?.original ?? '';
      const b = r?.modified ?? '';
      if (r?.success && !r.tooLarge && !r.binary && a.length <= MAX_CHARS && b.length <= MAX_CHARS) {
        const ck = f.path + '\u0000' + quickHash(a, b);
        const hit = cache.get(ck);
        if (hit !== undefined) formatOnly = hit;
        else if (Date.now() - started < BUDGET_MS && Date.now() - lastPrettierAt >= COOLDOWN_MS) {
          formatOnly = await isFormatOnlyChange(a, b, f.path);
          lastPrettierAt = Date.now();
          remember(ck, formatOnly);
          await yieldUi();
        } // bütçe doldu: bu yenilemede gerçek değişiklik say, sonraki yenilemede hesaplanır
      }
    } catch { /* okunamadı: gerçek değişiklik say */ }
    if (formatOnly) hidden.add(f.path);
  }
  if (!hidden.size) return status;
  return { ...status, files: files.filter((f) => !hidden.has(f.path)), changes: status.changes.filter((c) => !hidden.has(c.file)) };
}
