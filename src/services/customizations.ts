import type { FileItem } from '../types';

// Özelleştirmeler penceresi veri katmanı: çalışma klasöründeki gerçek dosyalar (ajanlar, beceriler, komutlar, yönergeler,
// kancalar, tuvaller) okunur. Sahte/örnek veri yoktur; dosya yoksa liste boştur. Okuma yalnız yerel/uzak çalışma klasörü içindedir
// (ana süreçteki yol doğrulaması geçerli); içerik hiçbir yere gönderilmez, yalnız ekranda gösterilir.
// Ayrıntı: docs/brain/actions/ai-assistant.md

export type CustFileKind = 'agents' | 'skills' | 'commands' | 'instructions';

export interface CustFile {
  id: string;
  kind: CustFileKind;
  name: string;
  desc: string;
  path: string;
  /** Bulunduğu konum, çalışma klasörüne göre (ör. `.claude/agents`). */
  where: string;
  meta: Record<string, string>;
  /** Dosyanın ilk bölümü (ayrıntı önizlemesi). */
  preview: string;
}

export interface HookRow { id: string; event: string; matcher: string; type: string; command: string; file: string }
export interface CanvasInfo { id: string; name: string; path: string; nodes: number; edges: number }
export interface ScanResult { files: CustFile[]; hooks: HookRow[]; canvases: CanvasInfo[]; failed: string[]; at: number }

export const EMPTY_SCAN: ScanResult = { files: [], hooks: [], canvases: [], failed: [], at: 0 };

const PREVIEW_MAX = 4000;
const READ_MAX = 128 * 1024;
const CANVAS_MAX = 60;

/** `---` ile çevrili basit anahtar: değer başlığını ayırır (iç içe YAML desteklenmez; liste `[a, b]` düz metin kalır). */
export function parseFrontmatter(text: string): { meta: Record<string, string>; body: string } {
  const src = String(text ?? '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const m = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(src);
  if (!m) return { meta: {}, body: src };
  const meta: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"') && v.length >= 2) || (v.startsWith("'") && v.endsWith("'") && v.length >= 2)) v = v.slice(1, -1);
    meta[kv[1].toLowerCase()] = v.slice(0, 400);
  }
  return { meta, body: src.slice(m[0].length) };
}

/** Başlık ve boş satırları atlayıp ilk anlamlı satırı verir (açıklama yedeği). */
export function firstLine(body: string, max = 140): string {
  for (const raw of String(body ?? '').split('\n')) {
    const l = raw.trim().replace(/^[#>*\-\s]+/, '').trim();
    if (l && !l.startsWith('<!--') && !l.startsWith('```')) return l.slice(0, max);
  }
  return '';
}

const stripExt = (n: string) => n.replace(/\.(agent|prompt|instructions)\.md$/i, '').replace(/\.(md|mdc|txt)$/i, '');

/** Bir markdown dosyasını liste satırına çevirir. */
export function describeMd(kind: CustFileKind, path: string, where: string, fileName: string, text: string): CustFile {
  const { meta, body } = parseFrontmatter(text);
  const name = (meta.name || stripExt(fileName) || fileName).slice(0, 80);
  const desc = (meta.description || meta['argument-hint'] || firstLine(body)).slice(0, 240);
  return { id: `${kind}:${path}`, kind, name, desc, path, where, meta, preview: String(text ?? '').replace(/\r\n/g, '\n').slice(0, PREVIEW_MAX) };
}

/** `.claude/settings.json` içindeki `hooks` nesnesini düz satırlara açar: olay → eşleşen → komut. Bozuk girdi atlanır. */
export function parseHooks(jsonText: string, file: string): HookRow[] {
  let data: unknown;
  try { data = JSON.parse(String(jsonText ?? '').replace(/^\uFEFF/, '')); } catch { return []; }
  const hooks = data && typeof data === 'object' ? (data as { hooks?: unknown }).hooks : null;
  if (!hooks || typeof hooks !== 'object' || Array.isArray(hooks)) return [];
  const rows: HookRow[] = [];
  for (const [event, groups] of Object.entries(hooks as Record<string, unknown>)) {
    if (!Array.isArray(groups)) continue;
    groups.forEach((g, gi) => {
      if (!g || typeof g !== 'object') return;
      const group = g as { matcher?: unknown; hooks?: unknown };
      const list = Array.isArray(group.hooks) ? group.hooks : [];
      list.forEach((h, hi) => {
        if (!h || typeof h !== 'object') return;
        const o = h as { type?: unknown; command?: unknown; prompt?: unknown; url?: unknown };
        const command = String(o.command ?? o.prompt ?? o.url ?? '').trim();
        if (!command) return;
        rows.push({ id: `${file}:${event}:${gi}:${hi}`, event: event.slice(0, 40), matcher: String(group.matcher ?? '').slice(0, 120), type: String(o.type ?? 'command').slice(0, 20), command: command.slice(0, 600), file });
      });
    });
  }
  return rows;
}

/** Obsidian/JSON Canvas dosyasından düğüm ve bağlantı sayısı. Bozuksa null. */
export function parseCanvas(text: string): { nodes: number; edges: number } | null {
  try {
    const d = JSON.parse(String(text ?? '').replace(/^\uFEFF/, '')) as { nodes?: unknown; edges?: unknown };
    if (!d || typeof d !== 'object') return null;
    return { nodes: Array.isArray(d.nodes) ? d.nodes.length : 0, edges: Array.isArray(d.edges) ? d.edges.length : 0 };
  } catch { return null; }
}

/** Dosya ağacındaki `.canvas` dosyaları (ağaç canlıdır: dosya eklenince/silinince değişir). */
export function collectCanvasPaths(tree: FileItem[], limit = CANVAS_MAX): string[] {
  const out: string[] = [];
  const walk = (items: FileItem[]) => {
    for (const it of items) {
      if (out.length >= limit) return;
      if (it.type === 'folder') { if (it.children) walk(it.children); }
      else if (it.path && /\.canvas$/i.test(it.name) && !it.ignored) out.push(it.path);
    }
  };
  walk(tree);
  return out;
}

const baseName = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;
const relTo = (root: string, p: string) => {
  const r = root.replace(/[\\/]+$/, '');
  return (p.startsWith(r) ? p.slice(r.length) : p).replace(/^[\\/]+/, '').split('\\').join('/');
};

const MD_DIRS: { kind: CustFileKind; dir: string }[] = [
  { kind: 'agents', dir: '.claude/agents' },
  { kind: 'agents', dir: '.github/agents' },
  { kind: 'commands', dir: '.claude/commands' },
  { kind: 'commands', dir: '.github/prompts' },
  { kind: 'instructions', dir: '.github/instructions' },
];
const SKILL_DIRS = ['.claude/skills', '.github/skills'];
const ROOT_INSTRUCTIONS = ['CLAUDE.md', 'AGENTS.md', 'GEMINI.md', '.cursorrules', '.github/copilot-instructions.md'];
const SETTINGS_FILES = ['.claude/settings.json', '.claude/settings.local.json'];

/** Çalışma klasörünü tarar. Her kaynak bağımsızdır: biri okunamazsa `failed` listesine yazılır, diğerleri gelir. */
export async function scanWorkspace(root: string, tree: FileItem[]): Promise<ScanResult> {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  if (!root || !api) return { ...EMPTY_SCAN, at: Date.now() };
  const sep = root.includes('\\') ? '\\' : '/';
  const base = root.replace(/[\\/]+$/, '');
  const abs = (rel: string) => base + sep + rel.split('/').join(sep);
  const failed: string[] = [];

  const list = async (rel: string): Promise<FileItem[]> => {
    try { const r = await api.readDirectory(abs(rel), { shallow: true }); return Array.isArray(r) ? r : []; } catch { failed.push(rel); return []; }
  };
  const read = async (p: string): Promise<string | null> => {
    try {
      const r = await api.readFile(p, { optional: true, maxBytes: READ_MAX });
      return typeof r === 'string' ? r : null;
    } catch { failed.push(relTo(root, p)); return null; }
  };

  const files: CustFile[] = [];
  const hooks: HookRow[] = [];
  const canvases: CanvasInfo[] = [];

  await Promise.all([
    ...MD_DIRS.map(async ({ kind, dir }) => {
      for (const it of await list(dir)) {
        if (it.type !== 'file' || !it.path || !/\.(md|mdc)$/i.test(it.name)) continue;
        const text = await read(it.path);
        if (text !== null) files.push(describeMd(kind, it.path, dir, it.name, text));
      }
    }),
    ...SKILL_DIRS.map(async (dir) => {
      for (const it of await list(dir)) {
        if (it.type !== 'folder' || !it.path) continue;
        const sp = it.path.replace(/[\\/]+$/, '') + sep + 'SKILL.md';
        const text = await read(sp);
        if (text !== null) files.push(describeMd('skills', sp, `${dir}/${it.name}`, it.name, text));
      }
    }),
    ...ROOT_INSTRUCTIONS.map(async (rel) => {
      const p = abs(rel);
      const text = await read(p);
      if (text !== null) files.push(describeMd('instructions', p, rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '.', baseName(rel), text));
    }),
    ...SETTINGS_FILES.map(async (rel) => {
      const text = await read(abs(rel));
      if (text !== null) hooks.push(...parseHooks(text, rel));
    }),
    ...collectCanvasPaths(tree).map(async (p) => {
      const text = await read(p);
      const info = text === null ? null : parseCanvas(text);
      if (info) canvases.push({ id: p, name: stripExt(baseName(p)).replace(/\.canvas$/i, ''), path: p, ...info });
    }),
  ]);

  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
  files.sort((a, b) => (a.kind === b.kind ? byName(a, b) : a.kind.localeCompare(b.kind)));
  canvases.sort(byName);
  hooks.sort((a, b) => a.event.localeCompare(b.event) || a.file.localeCompare(b.file));
  return { files, hooks, canvases, failed: [...new Set(failed)], at: Date.now() };
}

/** Değişen yollardan biri özelleştirme dosyası mı (izleyici olayında gereksiz taramayı önler). `changed` boşsa güvenli tarafta: evet. */
export function touchesCustomizations(changed: string[] | undefined): boolean {
  if (!changed || changed.length === 0) return true;
  return changed.some((p) => /(^|[\\/])(\.claude|\.github)([\\/]|$)|(^|[\\/])(CLAUDE|AGENTS|GEMINI)\.md$|\.cursorrules$|\.canvas$/i.test(p));
}

/** Yerleşik ajan araçları: adlar ana süreçteki `TOOLS` listesiyle aynı olmalıdır (test denetler). */
export const BUILTIN_TOOLS: { name: string; key: string; approval: boolean }[] = [
  { name: 'list_dir', key: 'czTlListDir', approval: false },
  { name: 'read_file', key: 'czTlReadFile', approval: false },
  { name: 'search_text', key: 'czTlSearch', approval: false },
  { name: 'write_file', key: 'czTlWrite', approval: true },
  { name: 'edit_lines', key: 'czTlEdit', approval: true },
  { name: 'replace_in_file', key: 'czTlReplace', approval: true },
  { name: 'debug_inspect', key: 'czTlDebug', approval: true },
  { name: 'run_command', key: 'czTlRun', approval: true },
];
