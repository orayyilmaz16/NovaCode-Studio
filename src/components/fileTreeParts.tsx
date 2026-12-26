import React from 'react';
import { Folder, FolderOpen, FileText, FileCode, FileJson } from 'lucide-react';
import type { FileItem } from '../types';
import { t, type UiTextKey } from '../i18n/uiText';
import { FileTypeIcon } from './FileTypeIcon';
import type { Task } from '../services/tasks';
import { fuzzyTest } from '../services/explorerSmart';
import { matchesExt, type TreeFilter } from '../services/treeFilter';

export type SortMode = 'foldersFirst' | 'filesFirst' | 'mixed' | 'type' | 'modified' | 'size';

export const GIT_NAME_COLOR: Record<string, string> = {
  M: 'text-amber-300',
  A: 'text-emerald-300',
  U: 'text-emerald-300',
  D: 'text-rose-300 line-through',
  R: 'text-sky-300'
};
export const normGitPath = (p?: string) => (p ? p.split('\\').join('/').toLowerCase() : '');

/** Seçilen öğeler aynı klasörde mi (toplu yeniden adlandırma için). */
export const sameFolder = (items: FileItem[]) => items.length > 1 && items.every((i) => !!i.path && dirOf(i.path) === dirOf(items[0].path ?? '\0'));
export const dirOf = (p: string) => {
  const i = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
  return i < 0 ? '' : p.slice(0, i);
};
export const extOf = (n: string) => (n.includes('.') ? n.split('.').pop()!.toLowerCase() : '');
export const trimSep = (p: string) => p.replace(/[\\/]+$/, '');
export const sameDir = (a: string, b: string) => trimSep(a).split('\\').join('/').toLowerCase() === trimSep(b).split('\\').join('/').toLowerCase();

export const CODE_EXT = new Set(['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs', 'py', 'go', 'rs', 'java', 'php', 'c', 'cpp', 'h', 'cs', 'rb', 'sh', 'ps1', 'html', 'css', 'scss', 'vue', 'svelte', 'sql', 'kt', 'swift', 'dart', 'lua']);

// Simge stili: renkli rozet (dosya türü) ya da sade tek renkli simgeler
export function fileIcon(name: string, style: 'color' | 'minimal', size = 15) {
  if (style === 'color') return <FileTypeIcon name={name} size={size} />;
  const ext = extOf(name);
  const cls = 'shrink-0 text-zinc-400';
  if (ext === 'json') return <FileJson size={size} className={cls} />;
  return CODE_EXT.has(ext) ? <FileCode size={size} className={cls} /> : <FileText size={size} className={cls} />;
}

export function folderIcon(open: boolean, style: 'color' | 'minimal', size = 15) {
  const cls = `shrink-0 ${style === 'color' ? 'text-amber-400' : 'text-zinc-400'}`;
  return open ? <FolderOpen size={size} className={cls} /> : <Folder size={size} className={cls} />;
}

// Yumuşak açılıp kapanan bölüm (grid satır geçişi): içerik yüksekliğini ölçmeden animasyon verir.
export const Collapse: React.FC<{ open: boolean; children: React.ReactNode }> = ({ open, children }) => (
  <div style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: 'grid-template-rows var(--dur-base) var(--ease-out-soft)' }}>
    <div className="overflow-hidden min-h-0">{children}</div>
  </div>
);

export interface NameInputProps {
  depth: number;
  rowH: number;
  icon: React.ReactNode;
  placeholder?: string;
  value: string;
  error: boolean;
  onChange: (v: string) => void;
  onCommit: () => void;
  onCancel: () => void;
}

export const NameInput: React.FC<NameInputProps> = ({ depth, rowH, icon, placeholder, value, error, onChange, onCommit, onCancel }) => (
  <div className="flex items-center gap-1.5 pe-2 animate-fade-in" style={{ height: rowH, paddingInlineStart: depth * 12 + 22 }}>
    {icon}
    <input
      autoFocus
      value={value}
      placeholder={placeholder}
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') onCommit();
        else if (e.key === 'Escape') onCancel();
      }}
      onBlur={onCancel}
      onFocus={(e) => e.currentTarget.select()}
      title={error ? t('expInvalidName') : undefined}
      aria-invalid={error}
      className={`flex-1 min-w-0 h-[19px] px-1 text-[13px] bg-nv-input text-zinc-100 outline-none border ${error ? 'border-rose-500' : 'border-indigo-500'} rounded-sm`}
    />
  </div>
);

// Görüntülenen düğüm: sıralama / gizli dosya / klasör sıkıştırma / filtre uygulanmış hâli
export interface DNode {
  item: FileItem;
  label: string;
  isFolder: boolean;
  children: DNode[];
}
export type Row = { node: DNode; depth: number };

export const tk = (key: string) => t(key as UiTextKey);

export interface TreeOpts { sort: SortMode; showHidden: boolean; compact: boolean; filtering: boolean; q: string; pf: TreeFilter; stats: Record<string, [number, number]> }
/** Gezgin ağacı: sıralama / gizli dosya / klasör sıkıştırma / filtre uygulanmış düğümler (saf işlev). */
export function buildFileTree(treeFiles: FileItem[], { sort, showHidden, compact, filtering, q, pf, stats }: TreeOpts): DNode[] {
  const cmp = (a: FileItem, b: FileItem) => {
    const af = a.type === 'folder';
    const bf = b.type === 'folder';
    if (sort === 'foldersFirst' && af !== bf) return af ? -1 : 1;
    if (sort === 'filesFirst' && af !== bf) return af ? 1 : -1;
    if (sort === 'modified' || sort === 'size') {
      if (af !== bf) return af ? -1 : 1; // klasörler önde; içlerinde en yeni / en büyük başta, bilinmeyen sonda
      const sa = stats[a.path ?? ''], sb = stats[b.path ?? ''];
      const k = sort === 'modified' ? 0 : 1;
      const d = (sb ? sb[k] : -1) - (sa ? sa[k] : -1);
      if (d && !af) return d;
      if (d && sort === 'modified') return d;
    }
    if (sort === 'type') {
      if (af !== bf) return af ? -1 : 1;
      if (!af) {
        const e = extOf(a.name).localeCompare(extOf(b.name));
        if (e) return e;
      }
    }
    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
  };
  const visibleKids = (it: FileItem) => (it.children ?? []).filter((k) => showHidden || !k.name.startsWith('.'));
  const build = (items: FileItem[], parentMatched: boolean): DNode[] => {
    const out: DNode[] = [];
    for (const it of [...items].sort(cmp)) {
      if (!showHidden && it.name.startsWith('.')) continue;
      if (it.type !== 'folder') {
        if (filtering && (pf.foldersOnly || !matchesExt(it.name, pf.exts, pf.notExts) || (q && !parentMatched && !fuzzyTest(q, it.name)))) continue;
        out.push({ item: it, label: it.name, isFolder: false, children: [] });
        continue;
      }
      let cur = it;
      let label = it.name;
      if (compact && !filtering) {
        // VS Code "klasörleri sıkıştır": tek alt klasörü olan zincir tek satırda (a / b / c)
        for (;;) {
          const kids = visibleKids(cur);
          if (kids.length === 1 && kids[0].type === 'folder') {
            cur = kids[0];
            label += ' / ' + cur.name;
          } else break;
        }
      }
      const selfMatch = filtering && !!q && fuzzyTest(q, label);
      const kids = build(cur.children ?? [], parentMatched || selfMatch);
      if (filtering && kids.length === 0 && (pf.foldersOnly ? !!q && !parentMatched && !selfMatch : !parentMatched && !selfMatch || pf.exts.length > 0)) continue;
      out.push({ item: cur, label, isFolder: true, children: kids });
    }
    return out;
  };
  return build(treeFiles, false);
}

export type Density = 'compact' | 'comfortable' | 'spacious';

export interface FileTreeProps {
  files: FileItem[];
  openFiles: FileItem[];
  activeFileId: string | null;
  rootName?: string;
  rootPath?: string | null;
  density: Density;
  indentGuides: boolean;
  showOpenEditors: boolean;
  isLoading?: boolean;
  /** Normalleştirilmiş mutlak yol -> Git durum harfi (M, A, U, D, R) veya 'dir' (içinde değişiklik var). */
  gitDecor?: Record<string, string>;
  /** Çalışma klasörü Git deposu mu (kalıcı "yalnız değişenler" görünümü depo değilse ağacı boşaltmasın). */
  gitRepo?: boolean;
  onSelectFile: (file: FileItem) => void;
  onCloseOpenFile: (id: string) => void;
  onCloseAll?: () => void;
  /** Projeyi kapatıp karşılama sayfasına döner. */
  onCloseFolder?: () => void;
  onCreate: (name: string, isFolder: boolean, parentDir?: string) => void;
  onRename: (item: FileItem, newName: string) => void;
  onDuplicate?: (item: FileItem) => void;
  onPaste?: (items: FileItem[], mode: 'copy' | 'cut', targetDir: string) => void;
  canUndo?: boolean;
  onUndo?: () => void;
  onProperties?: (item: FileItem) => void;
  /** Yerel seçiciyle dosya/klasör içeri aktar (hedef klasör). */
  onImport?: (targetDir: string) => void;
  /** Seçili öğeleri aynı klasörde .zip yap / .zip'i yanına klasör olarak çıkar. */
  onZip?: (paths: string[]) => void;
  onUnzip?: (zipPath: string) => void;
  /** Eklenti noktası: `.nova/tasks.json` içinde `explorer` işaretli görevler menüde görünür. Menü açılırken yüklenir. */
  loadItemTasks?: () => Promise<Task[]>;
  onRunItemTask?: (task: Task, item: FileItem) => void;
  /** Dosyanın git geçmişini Git panelinde gösterir. */
  onFileHistory?: (item: FileItem, mode?: 'head') => void;
  /** Seçili iki dosyayı yan yana karşılaştırır (git dışı). */
  onCompare?: (a: FileItem, b: FileItem) => void;
  /** Sürükle-bırak: mutlak kaynak yolu çalışma klasörü içindeki hedef klasöre taşınır. */
  onMove?: (srcPath: string, targetDir: string) => void;
  onDelete: (id: string) => void;
  onRefresh: () => void;
  /** İçi henüz okunmamış (gizli/izlenmeyen/derin) klasör açılınca çağrılır; çağıran children'ı doldurur. */
  onLoadChildren?: (item: FileItem) => Promise<void> | void;
  onOpenFolder?: () => void;
  onOpenFiles?: () => void;
  onOpenRecent?: (folderPath: string) => void;
  onOpenInTerminal?: (dir: string) => void;
}
