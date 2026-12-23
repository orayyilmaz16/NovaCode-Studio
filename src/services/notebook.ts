// .ipynb (nbformat 4) modeli: saf işlevler, ağ/DOM yok. Bilinmeyen alanlar (metadata, nbformat_minor, hücre kimliği...) korunur;
// yalnız düzenlediğimiz alanlar değişir, böylece dosya Jupyter'de de sorunsuz açılır.
export type NbOutput =
  | { output_type: 'stream'; name: string; text: string | string[] }
  | { output_type: 'execute_result' | 'display_data'; data: Record<string, unknown>; metadata?: unknown; execution_count?: number | null }
  | { output_type: 'error'; ename: string; evalue: string; traceback: string[] };

export interface NbCell {
  cell_type: 'code' | 'markdown' | 'raw';
  source: string | string[];
  metadata?: Record<string, unknown>;
  outputs?: NbOutput[];
  execution_count?: number | null;
  id?: string;
  [k: string]: unknown;
}
export interface Notebook {
  cells: NbCell[];
  metadata: Record<string, unknown>;
  nbformat: number;
  nbformat_minor: number;
  [k: string]: unknown;
}

export const MAX_NOTEBOOK_BYTES = 8 * 1024 * 1024;

export const emptyNotebook = (): Notebook => ({
  cells: [newCell('code')],
  metadata: { kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' }, language_info: { name: 'python' } },
  nbformat: 4,
  nbformat_minor: 5,
});

let idSeq = 0;
export const newCell = (type: 'code' | 'markdown'): NbCell => {
  const id = `n${Date.now().toString(36)}${(++idSeq).toString(36)}`;
  return type === 'code' ? { cell_type: 'code', id, metadata: {}, source: '', outputs: [], execution_count: null } : { cell_type: 'markdown', id, metadata: {}, source: '' };
};

export const sourceOf = (c: NbCell): string => (Array.isArray(c.source) ? c.source.join('') : String(c.source ?? ''));

/** JSON metnini okur; boş metin boş defter sayılır. Geçersizse { error }. */
export function parseNotebook(text: string): { nb?: Notebook; error?: 'too-large' | 'invalid' | 'version' } {
  if (text.length > MAX_NOTEBOOK_BYTES) return { error: 'too-large' };
  if (!text.trim()) return { nb: emptyNotebook() };
  let j: unknown;
  try { j = JSON.parse(text); } catch { return { error: 'invalid' }; }
  const o = j as Partial<Notebook> | null;
  if (!o || typeof o !== 'object' || !Array.isArray(o.cells)) return { error: 'invalid' };
  if (typeof o.nbformat === 'number' && o.nbformat < 4) return { error: 'version' };
  const cells = o.cells.filter((c): c is NbCell => !!c && typeof c === 'object' && ['code', 'markdown', 'raw'].includes((c as NbCell).cell_type));
  return { nb: { ...o, cells, metadata: (o.metadata as Record<string, unknown>) ?? {}, nbformat: o.nbformat ?? 4, nbformat_minor: o.nbformat_minor ?? 5 } as Notebook };
}

/** Jupyter'in yazdığı biçim: 1 boşluk girinti, kaynak satır dizisi, sonda yeni satır. */
export function serializeNotebook(nb: Notebook): string {
  const cells = nb.cells.map((c) => {
    const src = sourceOf(c);
    const lines = src === '' ? [] : src.split(/(?<=\n)/);
    const base = { ...c, source: lines };
    if (c.cell_type === 'code') return { ...base, outputs: (c.outputs ?? []).map(packOutput), execution_count: c.execution_count ?? null };
    return base;
  });
  return JSON.stringify({ ...nb, cells }, null, 1) + '\n';
}

function packOutput(o: NbOutput): NbOutput {
  if (o.output_type === 'stream') {
    const text = Array.isArray(o.text) ? o.text.join('') : o.text;
    return { ...o, text: text === '' ? [] : text.split(/(?<=\n)/) };
  }
  return o;
}

export const setSource = (nb: Notebook, i: number, source: string): Notebook => ({ ...nb, cells: nb.cells.map((c, k) => (k === i ? { ...c, source } : c)) });
export const insertCell = (nb: Notebook, at: number, type: 'code' | 'markdown'): Notebook => ({ ...nb, cells: [...nb.cells.slice(0, at), newCell(type), ...nb.cells.slice(at)] });
export const deleteCell = (nb: Notebook, i: number): Notebook => {
  const cells = nb.cells.filter((_, k) => k !== i);
  return { ...nb, cells: cells.length ? cells : [newCell('code')] };
};
export const moveCell = (nb: Notebook, i: number, d: -1 | 1): Notebook => {
  const j = i + d;
  if (j < 0 || j >= nb.cells.length) return nb;
  const cells = nb.cells.slice();
  [cells[i], cells[j]] = [cells[j], cells[i]];
  return { ...nb, cells };
};
export const setCellType = (nb: Notebook, i: number, type: 'code' | 'markdown'): Notebook => ({
  ...nb,
  cells: nb.cells.map((c, k) => {
    if (k !== i || c.cell_type === type) return c;
    if (type === 'markdown') { const { outputs: _o, execution_count: _e, ...rest } = c; return { ...rest, cell_type: 'markdown' } as NbCell; }
    return { ...c, cell_type: 'code', outputs: [], execution_count: null };
  }),
});
export const setOutputs = (nb: Notebook, i: number, outputs: NbOutput[], count: number | null): Notebook => ({
  ...nb, cells: nb.cells.map((c, k) => (k === i && c.cell_type === 'code' ? { ...c, outputs, execution_count: count } : c)),
});
export const clearOutputs = (nb: Notebook): Notebook => ({
  ...nb, cells: nb.cells.map((c) => (c.cell_type === 'code' ? { ...c, outputs: [], execution_count: null } : c)),
});

/** Tek hücrenin çıktısını ve çalışma sayacını temizler (kod hücresi değilse değişmez). */
export const clearCellOutputs = (nb: Notebook, i: number): Notebook => ({
  ...nb, cells: nb.cells.map((c, k) => (k === i && c.cell_type === 'code' ? { ...c, outputs: [], execution_count: null } : c)),
});
/** Hücreyi hemen altına çoğaltır: yeni kimlik, kod hücresinde çıktı/sayaç boş (büyük çıktılar kopyalanmaz). */
export const duplicateCell = (nb: Notebook, i: number): Notebook => {
  const c = nb.cells[i];
  if (!c) return nb;
  const id = newCell('markdown').id;
  const copy: NbCell = { ...c, id, metadata: { ...(c.metadata ?? {}) } };
  if (c.cell_type === 'code') { copy.outputs = []; copy.execution_count = null; }
  return { ...nb, cells: [...nb.cells.slice(0, i + 1), copy, ...nb.cells.slice(i + 1)] };
};

const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]/g;
export const stripAnsi = (s: string): string => s.replace(ANSI, '');

export type ShownOutput = { kind: 'text'; text: string; err?: boolean } | { kind: 'image'; src: string };
const MAX_SHOWN = 200_000;
const cap = (s: string) => (s.length > MAX_SHOWN ? s.slice(0, MAX_SHOWN) + '…' : s);
const isB64 = (s: string) => /^[A-Za-z0-9+/=\s]+$/.test(s);

/** Çıktıları güvenli gösterime çevirir: yalnız metin ve png/jpeg görsel (base64 doğrulanır). html/javascript/svg ASLA çizilmez. */
export function shownOutputs(outs: NbOutput[] | undefined): ShownOutput[] {
  const res: ShownOutput[] = [];
  for (const o of outs ?? []) {
    if (o.output_type === 'stream') res.push({ kind: 'text', text: cap(stripAnsi(Array.isArray(o.text) ? o.text.join('') : String(o.text))), err: o.name === 'stderr' });
    else if (o.output_type === 'error') res.push({ kind: 'text', text: cap(stripAnsi((o.traceback?.length ? o.traceback.join('\n') : `${o.ename}: ${o.evalue}`))), err: true });
    else {
      const d = o.data ?? {};
      const join = (v: unknown) => (Array.isArray(v) ? v.join('') : typeof v === 'string' ? v : '');
      const png = join(d['image/png']).replace(/\s/g, '');
      const jpg = join(d['image/jpeg']).replace(/\s/g, '');
      if (png && isB64(png)) res.push({ kind: 'image', src: `data:image/png;base64,${png}` });
      else if (jpg && isB64(jpg)) res.push({ kind: 'image', src: `data:image/jpeg;base64,${jpg}` });
      else if (d['text/plain'] !== undefined) res.push({ kind: 'text', text: cap(stripAnsi(join(d['text/plain']))) });
    }
  }
  return res;
}

/**
 * Defteri düz Python betiğine çevirir (VS Code/Spyder "# %%" hücre biçimi). Çıktılar yazılmaz.
 * markdown ve ham hücreler yorum satırı olur; kod hücresindeki IPython büyüleri (%magic, !komut) geçerli Python olmadığından
 * "# [ipython] " ile yoruma alınır (betik çalıştırılabilir kalır, bilgi kaybolmaz).
 */
export function notebookToPython(nb: Notebook, title = ''): string {
  const out: string[] = [];
  if (title) out.push(`# ${title.replace(/[\r\n]+/g, ' ').slice(0, 120)}`);
  out.push('# NovaCode Studio ile .ipynb dosyasından dışa aktarıldı (çıktılar dahil değildir).');
  for (const c of nb.cells) {
    const src = sourceOf(c).replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    if (c.cell_type === 'code') {
      out.push('', '# %%');
      if (src) out.push(...src.split('\n').map((l) => (/^\s*[%!]/.test(l) ? `# [ipython] ${l}` : l)));
    } else {
      out.push('', c.cell_type === 'markdown' ? '# %% [markdown]' : '# %% [raw]');
      if (src) out.push(...src.split('\n').map((l) => (l ? `# ${l}` : '#')));
    }
  }
  return out.join('\n') + '\n';
}

/** Süre metni: <1 sn "123 ms", <1 dk "1,2 sn", sonrası "2 dk 05 sn". Birimler çağıran tarafından (8 dil) verilir. */
export function formatDuration(ms: number, units: { ms: string; s: string; m: string }, locale?: string): string {
  const v = Number.isFinite(ms) && ms > 0 ? ms : 0;
  if (v < 1000) return `${Math.round(v)} ${units.ms}`;
  if (v < 60_000) return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(v / 1000)} ${units.s}`;
  const total = Math.round(v / 1000);
  return `${Math.floor(total / 60)} ${units.m} ${String(total % 60).padStart(2, '0')} ${units.s}`;
}
