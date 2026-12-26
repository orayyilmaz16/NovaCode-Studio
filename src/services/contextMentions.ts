// Sohbette "@" ile eklenen bağlam anmaları (saf mantık): @diff (çalışma ağacı farkı), @errors (Sorunlar paneli), @selection (editör seçimi) ve @klasör/.
// İçerik gönderim anında yerelde toplanır, sır maskesinden geçer, kısaltılır; yalnız kullanıcının seçtiği yerel modele gider. Test: context-mentions.test.cjs
import { redactText } from './secretMask';

export type CtxId = 'diff' | 'errors' | 'selection' | 'library' | 'refs' | 'code';
export const CTX_IDS: readonly CtxId[] = ['diff', 'errors', 'selection', 'library', 'refs', 'code'];
export const CTX_CAP = 6000;

/** Metindeki bilinen bağlam anmaları (sıra korunur, tekrarsız). Yalnız tam sözcük: "@diffusion" sayılmaz. */
export function findCtxMentions(text: string): CtxId[] {
  const out: CtxId[] = [];
  for (const m of text.matchAll(/(?:^|\s)@(diff|errors|selection|library|refs|code)(?=$|[\s.,;:!?)\]])/g)) {
    const id = m[1] as CtxId;
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

/** Dosya listesinden klasör adayları ("src/a/"): en çok `max`, sığ olanlar önce. */
export function deriveDirs(files: readonly string[], max = 300): string[] {
  const set = new Set<string>();
  for (const f of files) {
    const p = f.replace(/\\/g, '/').split('/');
    for (let i = 1; i < p.length; i++) set.add(p.slice(0, i).join('/') + '/');
  }
  return [...set].sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b)).slice(0, max);
}

/** Klasör anması: o klasörün altındaki dosya adları (en çok 60), içerik değil. */
export function folderListing(dir: string, files: readonly string[], max = 60): string {
  const d = dir.replace(/\\/g, '/');
  const hit = files.map((f) => f.replace(/\\/g, '/')).filter((f) => f.startsWith(d));
  return hit.slice(0, max).join('\n') + (hit.length > max ? `\n… (+${hit.length - max})` : '');
}

export interface ProblemLike { path: string; severity: string; message: string; line: number; col: number }
/** Sorunlar paneli → kısa metin (en çok 40 satır; hata/uyarı, kök yola göreli). */
export function problemsText(items: readonly ProblemLike[], root?: string, max = 40): string {
  const rel = (p: string) => { const a = p.replace(/\\/g, '/'); const r = (root || '').replace(/\\/g, '/').replace(/\/?$/, '/'); return root && a.toLowerCase().startsWith(r.toLowerCase()) ? a.slice(r.length) : a; };
  const rows = items.filter((p) => p.severity === 'error' || p.severity === 'warning').slice(0, max).map((p) => `${rel(p.path)}:${p.line}:${p.col} ${p.severity} ${p.message.replace(/\s+/g, ' ').slice(0, 200)}`);
  return rows.join('\n');
}

/** Bir bağlam bloğu: sır maskeli, kısaltılmış, çitli. Boş içerik boş dize. */
export function formatCtxBlock(id: string, text: string): string {
  const body = (text || '').trim();
  if (!body) return '';
  const masked = redactText(body).text;
  const cut = masked.length > CTX_CAP ? masked.slice(0, CTX_CAP) + `\n… (${masked.length - CTX_CAP} chars cut)` : masked;
  return `[@${id}]\n\`\`\`${id === 'diff' ? 'diff' : ''}\n${cut.replace(/```/g, "'''")}\n\`\`\`\n`;
}

/** Gezgin/sekmeden sürüklenen öğenin taşıdığı veri türü (iç bırakma; dışarıya veri çıkmaz). */
export const NOVA_PATH_MIME = 'application/x-nova-path';

/**
 * Sürüklenen yolu sohbet anmasına çevirir: "@göreli/yol" (klasörse sonda "/"). Çalışma klasörü dışındaki, gizli dosya olan ya da
 * boşluk/"@" içeren (anma sözdizimini bozar) yollar için null. İçerik okunmaz; model dosyayı kendi araçlarıyla okur.
 */
export function mentionFromDrop(absPath: string, root: string | undefined, isDir: boolean, secretRe: RegExp): string | null {
  if (!root || !absPath) return null;
  const a = absPath.replace(/\\/g, '/');
  const r = root.replace(/\\/g, '/').replace(/\/+$/, '') + '/';
  if (!a.toLowerCase().startsWith(r.toLowerCase()) || a.length <= r.length) return null;
  const rel = a.slice(r.length).replace(/\/+$/, '');
  if (!rel || rel.split('/').some((p) => p === '..' || p === '.') || /[\s@]/.test(rel) || secretRe.test(rel)) return null;
  return '@' + rel + (isDir ? '/' : '');
}

/** Metne anma ekler (önceden aynısı varsa eklemez); araya tek boşluk koyar. */
export function appendMention(text: string, mention: string): string {
  if (text.split(/\s+/).includes(mention)) return text;
  return (text && !/\s$/.test(text) ? text + ' ' : text) + mention + ' ';
}
