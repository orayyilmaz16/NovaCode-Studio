// .editorconfig desteği (ED3): kaydederken trim_trailing_whitespace ve insert_final_newline proje dosyasına uyar.
// Saf ayrıştırma/eşleme burada; diskten okuma `resolveEditorConfig` içinde (yalnız çalışma alanı IPC'si, yol doğrulaması ana süreçte).
// Gizlilik: dosya yerelde okunur, hiçbir yere gönderilmez. Kural: docs/brain/actions/editor-tools.md

export interface EditorConfigProps {
  trimTrailingWhitespace?: boolean;
  insertFinalNewline?: boolean;
  /** indent_style (space|tab), indent_size/tab_width (1-16) ve end_of_line (lf|crlf|cr): ED3 kapsam eki */
  indentStyle?: 'space' | 'tab';
  indentSize?: number;
  tabWidth?: number;
  endOfLine?: 'lf' | 'crlf' | 'cr';
}

interface Section { glob: string; props: Record<string, string>; }
export interface ParsedEditorConfig { root: boolean; sections: Section[]; }

export function parseEditorConfig(text: string): ParsedEditorConfig {
  const out: ParsedEditorConfig = { root: false, sections: [] };
  let cur: Section | null = null;
  for (const raw of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line[0] === '#' || line[0] === ';') continue;
    const sec = /^\[(.+)\]$/.exec(line);
    if (sec) { cur = { glob: sec[1], props: {} }; out.sections.push(cur); continue; }
    const kv = /^([^=:]+?)\s*[=:]\s*(.*?)\s*$/.exec(line);
    if (!kv) continue;
    const key = kv[1].trim().toLowerCase();
    const val = kv[2].trim().toLowerCase();
    if (cur) cur.props[key] = val;
    else if (key === 'root') out.root = val === 'true';
  }
  return out;
}

/** EditorConfig glob → düzenli ifade. `*` (/ hariç), `**` (her şey), `?`, `{a,b}`, `[abc]`; `/` içermeyen kalıp her derinlikte dosya adına uyar. */
export function globToRegExp(glob: string): RegExp {
  const anchored = glob.includes('/');
  let g = glob.replace(/^\//, '');
  let re = '';
  let brace = 0;
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === '*') {
      if (g[i + 1] === '*') { re += '.*'; i++; } else re += '[^/]*';
    } else if (c === '?') re += '[^/]';
    else if (c === '[') {
      const end = g.indexOf(']', i + 1);
      if (end < 0) re += '\\[';
      else { const body = g.slice(i + 1, end).replace(/^!/, '^').replace(/\\/g, '\\\\'); re += `[${body}]`; i = end; }
    } else if (c === '{') { brace++; re += '(?:'; }
    else if (c === '}' && brace > 0) { brace--; re += ')'; }
    else if (c === ',' && brace > 0) re += '|';
    else if (c === '\\' && i + 1 < g.length) { re += g[i + 1].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'); i++; }
    else re += c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  while (brace-- > 0) re += ')';
  try { return new RegExp(anchored ? `^${re}$` : `(?:^|/)${re}$`); } catch { return /$^/; }
}

const asBool = (v: string | undefined): boolean | undefined => (v === 'true' ? true : v === 'false' ? false : undefined);

/** Yakından uzağa sıralı yapılandırmalardan (en yakın ilk) dosyaya uyan özellikleri birleştirir; yakın dosya ve sonraki bölüm kazanır. */
export function propsFor(relPaths: { cfg: ParsedEditorConfig; rel: string }[]): EditorConfigProps {
  const merged: Record<string, string> = {};
  for (const { cfg, rel } of [...relPaths].reverse()) {
    for (const s of cfg.sections) if (globToRegExp(s.glob).test(rel)) Object.assign(merged, s.props);
  }
  const num = (v: string | undefined) => { const n = v !== undefined && /^\d{1,2}$/.test(v) ? Number(v) : NaN; return n >= 1 && n <= 16 ? n : undefined; };
  const style = merged.indent_style === 'space' || merged.indent_style === 'tab' ? merged.indent_style : undefined;
  const eol = merged.end_of_line === 'lf' || merged.end_of_line === 'crlf' || merged.end_of_line === 'cr' ? merged.end_of_line : undefined;
  return {
    trimTrailingWhitespace: asBool(merged.trim_trailing_whitespace), insertFinalNewline: asBool(merged.insert_final_newline),
    indentStyle: style, indentSize: merged.indent_size === 'tab' ? undefined : num(merged.indent_size), tabWidth: num(merged.tab_width), endOfLine: eol
  };
}

/** Editör model seçenekleri (girinti): yalnız .editorconfig bir şey söylüyorsa; `indent_size=tab` ya da eksik boyutta tab_width kullanılır. */
export function indentOptions(p: EditorConfigProps): { insertSpaces?: boolean; tabSize?: number } | null {
  const o: { insertSpaces?: boolean; tabSize?: number } = {};
  if (p.indentStyle) o.insertSpaces = p.indentStyle === 'space';
  const size = p.indentSize ?? p.tabWidth;
  if (size) o.tabSize = size;
  return Object.keys(o).length ? o : null;
}

const EOL_CHARS = { lf: '\n', crlf: '\r\n', cr: '\r' } as const;
/** Tüm satır sonlarını istenen türe çevirir (tutarlı hale getirir); tür yoksa metne dokunmaz. */
export function applyEol(text: string, eol: EditorConfigProps['endOfLine']): string {
  return eol ? text.replace(/\r\n|\r|\n/g, EOL_CHARS[eol]) : text;
}

export type Reader = (p: string) => Promise<string | null>;
const norm = (p: string) => p.replace(/\\/g, '/');

/** Dosyadan yukarı doğru en fazla 12 klasörde .editorconfig arar (root=true'da durur). Okuma hatası yok sayılır. */
export async function resolveEditorConfig(filePath: string, read: Reader): Promise<EditorConfigProps> {
  const abs = norm(filePath);
  const parts = abs.split('/');
  const found: { cfg: ParsedEditorConfig; rel: string }[] = [];
  for (let up = 1; up <= 12 && parts.length - up >= 1; up++) {
    const dir = parts.slice(0, parts.length - up).join('/');
    let text: string | null = null;
    try { text = await read(`${dir}/.editorconfig`); } catch { text = null; }
    if (text === null) continue;
    const cfg = parseEditorConfig(text);
    found.push({ cfg, rel: abs.slice(dir.length + 1) });
    if (cfg.root) break;
  }
  return propsFor(found);
}

/** .editorconfig okuması: yoksa ya da okunamazsa null (ana süreç yol doğrulaması geçerli). */
export const readEditorConfigText: Reader = async (p) => {
  const r = await window.electronAPI?.readFile?.(p, { maxBytes: 65536, optional: true });
  return typeof r === 'string' ? r : null;
};
