// Sohbette "@" ile eklenen bağlam anmaları (saf mantık): @diff (çalışma ağacı farkı), @errors (Sorunlar paneli), @selection (editör seçimi) ve @klasör/.
// İçerik gönderim anında yerelde toplanır, sır maskesinden geçer, kısaltılır; yalnız kullanıcının seçtiği yerel modele gider. Test: context-mentions.test.cjs
import { maskSecrets } from './secretMask';

export type CtxId = 'diff' | 'errors' | 'selection';
export const CTX_IDS: readonly CtxId[] = ['diff', 'errors', 'selection'];
export const CTX_CAP = 6000;

/** Metindeki bilinen bağlam anmaları (sıra korunur, tekrarsız). Yalnız tam sözcük: "@diffusion" sayılmaz. */
export function findCtxMentions(text: string): CtxId[] {
  const out: CtxId[] = [];
  for (const m of text.matchAll(/(?:^|\s)@(diff|errors|selection)(?=$|[\s.,;:!?)\]])/g)) {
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
  const masked = maskSecrets(body).text;
  const cut = masked.length > CTX_CAP ? masked.slice(0, CTX_CAP) + `\n… (${masked.length - CTX_CAP} chars cut)` : masked;
  return `[@${id}]\n\`\`\`${id === 'diff' ? 'diff' : ''}\n${cut.replace(/```/g, "'''")}\n\`\`\`\n`;
}
