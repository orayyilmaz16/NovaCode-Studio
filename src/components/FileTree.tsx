import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Folder,
  FolderOpen,
  FileText,
  FileCode,
  FileJson,
  FilePlus,
  FolderPlus,
  RefreshCw,
  ListCollapse,
  ListFilter,
  Ellipsis,
  X,
  Pencil,
  Trash2,
  Copy,
  UploadCloud,
  Download,
  ExternalLink,
  SquareTerminal,
  Search as SearchIcon,
  History,
  House,
  CopyPlus,
  Scissors,
  ClipboardPaste,
  Undo2,
  Info,
  Columns,
  Archive,
  GitCompareArrows,
} from 'lucide-react';
import type { FileItem } from '../types';
import { t, type UiTextKey } from '../i18n/uiText';
import { BulkRenameDialog } from './AppDialogs';
import { PresenceBadge, useFilePresence } from './PresenceBadge';
import { MAX_BULK, type BulkRow } from '../services/bulkRename';
import { showsFor, type Task } from '../services/tasks';
import { dropNested } from '../services/fileTreeUtils';
import { useSettingValue, useSettingsActions } from '../services/SettingsContext';
import { FileTypeIcon } from './FileTypeIcon';
import { PopupMenu, type MenuItem } from './Menu';
import { useProblems } from '../services/problems';
import { forgetRecentFolder, getRecentFolders } from '../services/recentFolders';
import '../i18n/uiTextExplorerNav'; // son klasör yönetimi metinleri (gecikmeli sözlük)
import '../i18n/uiTextWorkflow'; // yalnız değişen dosyalar metinleri
import '../i18n/uiTextGitLocal'; // Git HEAD ile karşılaştır
import '../i18n/uiTextRemoteIo'; // uzak klasörde SFTP yükle/indir menü metinleri
import '../i18n/uiTextRemoteXfer';
import { pruneToChanged } from '../services/changedFilter';
import { matchesExt, parseTreeFilter } from '../services/treeFilter';
import '../i18n/uiTextEdExplorer'; // tür süzgeci ve değişen dosyalar metinleri
import '../i18n/uiTextEdNav'; // süzgeç ipucu (-ext:, is:folder)
import '../i18n/uiTextAi'; // ajan rozeti ipucu
import { askConfirm } from '../services/confirmBridge';
import { NOVA_PATH_MIME } from '../services/contextMentions';
import { isAgentTouched, useAgentTouched } from '../services/agentTouched';
import { fuzzyMatch, fuzzyTest, loadHistory, recordOpen, saveHistory, suggest, type OpenHistory, type SuggestReason } from '../services/explorerSmart';

type Density = 'compact' | 'comfortable' | 'spacious';
/** Bu kadar satırdan sonra gezgin pencereli (sanallaştırılmış) çizilir; taşma payı satır sayısı. */
export const VIRTUAL_MIN = 400;
const VIRTUAL_OVERSCAN = 12;
type SortMode = 'foldersFirst' | 'filesFirst' | 'mixed' | 'type' | 'modified' | 'size';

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

const GIT_NAME_COLOR: Record<string, string> = {
  M: 'text-amber-300',
  A: 'text-emerald-300',
  U: 'text-emerald-300',
  D: 'text-rose-300 line-through',
  R: 'text-sky-300'
};
export const normGitPath = (p?: string) => (p ? p.split('\\').join('/').toLowerCase() : '');

/** Seçilen öğeler aynı klasörde mi (toplu yeniden adlandırma için). */
const sameFolder = (items: FileItem[]) => items.length > 1 && items.every((i) => !!i.path && dirOf(i.path) === dirOf(items[0].path ?? '\0'));
const dirOf = (p: string) => {
  const i = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
  return i < 0 ? '' : p.slice(0, i);
};
const extOf = (n: string) => (n.includes('.') ? n.split('.').pop()!.toLowerCase() : '');
const trimSep = (p: string) => p.replace(/[\\/]+$/, '');
const sameDir = (a: string, b: string) => trimSep(a).split('\\').join('/').toLowerCase() === trimSep(b).split('\\').join('/').toLowerCase();

const CODE_EXT = new Set(['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs', 'py', 'go', 'rs', 'java', 'php', 'c', 'cpp', 'h', 'cs', 'rb', 'sh', 'ps1', 'html', 'css', 'scss', 'vue', 'svelte', 'sql', 'kt', 'swift', 'dart', 'lua']);

// Simge stili: renkli rozet (dosya türü) ya da sade tek renkli simgeler
function fileIcon(name: string, style: 'color' | 'minimal', size = 15) {
  if (style === 'color') return <FileTypeIcon name={name} size={size} />;
  const ext = extOf(name);
  const cls = 'shrink-0 text-zinc-400';
  if (ext === 'json') return <FileJson size={size} className={cls} />;
  return CODE_EXT.has(ext) ? <FileCode size={size} className={cls} /> : <FileText size={size} className={cls} />;
}

function folderIcon(open: boolean, style: 'color' | 'minimal', size = 15) {
  const cls = `shrink-0 ${style === 'color' ? 'text-amber-400' : 'text-zinc-400'}`;
  return open ? <FolderOpen size={size} className={cls} /> : <Folder size={size} className={cls} />;
}

// Yumuşak açılıp kapanan bölüm (grid satır geçişi): içerik yüksekliğini ölçmeden animasyon verir.
const Collapse: React.FC<{ open: boolean; children: React.ReactNode }> = ({ open, children }) => (
  <div style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: 'grid-template-rows var(--dur-base) var(--ease-out-soft)' }}>
    <div className="overflow-hidden min-h-0">{children}</div>
  </div>
);

interface NameInputProps {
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

const NameInput: React.FC<NameInputProps> = ({ depth, rowH, icon, placeholder, value, error, onChange, onCommit, onCancel }) => (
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
interface DNode {
  item: FileItem;
  label: string;
  isFolder: boolean;
  children: DNode[];
}
type Row = { node: DNode; depth: number };

const tk = (key: string) => t(key as UiTextKey);

export const FileTree: React.FC<FileTreeProps> = ({
  files,
  openFiles,
  activeFileId,
  rootName,
  rootPath,
  density,
  indentGuides,
  showOpenEditors,
  isLoading = false,
  gitDecor,
  gitRepo,
  onSelectFile,
  onCloseOpenFile,
  onCloseAll,
  onCloseFolder,
  onCreate,
  onRename,
  onDuplicate,
  onPaste,
  canUndo,
  onUndo,
  onProperties,
  onImport,
  onZip,
  onUnzip,
  loadItemTasks,
  onRunItemTask,
  onFileHistory,
  onCompare,
  onMove,
  onDelete,
  onRefresh,
  onLoadChildren,
  onOpenFolder,
  onOpenFiles,
  onOpenRecent,
  onOpenInTerminal
}) => {
  useAgentTouched(); // son ajan turunda değişen dosya rozetleri yeniden çizilsin
  const peersAt = useFilePresence(); // ortak düzenleme: bu dosyada kim var (yalnız oturum içi awareness)
  const { set } = useSettingsActions();
  const treeSort = useSettingValue('treeSort');
  const sort = (['foldersFirst', 'filesFirst', 'mixed', 'type', 'modified', 'size'].includes(String(treeSort)) ? treeSort : 'foldersFirst') as SortMode;
  const showHidden = useSettingValue('treeShowHidden') !== false;
  const compact = useSettingValue('treeCompactFolders') === true;
  const iconStyle: 'color' | 'minimal' = useSettingValue('treeIconStyle') === 'minimal' ? 'minimal' : 'color';
  const autoReveal = useSettingValue('treeAutoReveal') !== false;
  const problems = useProblems();
  const gitOn = useSettingValue('showGitDecorations') !== false;
  const changedOnly = useSettingValue('treeChangedOnly') === true; // kalıcı ayar: yalnız Git'te değişen dosyalar

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [everOpened, setEverOpened] = useState<Record<string, boolean>>({});
  const loadingLazy = useRef<Set<string>>(new Set());
  const [openEditorsOpen, setOpenEditorsOpen] = useState(true);
  const [workspaceOpen, setWorkspaceOpen] = useState(true);
  const [suggestOpen, setSuggestOpen] = useState(true);
  const [history, setHistory] = useState<OpenHistory>(() => loadHistory(rootPath));
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [creating, setCreating] = useState<{ parentDir: string; isFolder: boolean } | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [nameError, setNameError] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number; item: FileItem | null } | null>(null);
  const [itemTasks, setItemTasks] = useState<Task[]>([]); // gezgin menüsüne katkı veren görevler
  const [bulk, setBulk] = useState<FileItem[] | null>(null); // toplu yeniden adlandırma iletişim kutusunun öğeleri
  const [viewMenu, setViewMenu] = useState<{ x: number; y: number } | null>(null);
  const viewMenuWasOpen = useRef(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const [dropId, setDropId] = useState<string | null>(null);
  const [recent, setRecent] = useState<{ path: string; name: string }[]>([]);
  const treeRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<FileItem | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const filesRef = useRef(files);
  filesRef.current = files;

  const rowH = density === 'spacious' ? 34 : density === 'comfortable' ? 28 : 22;
  const pf = useMemo(() => parseTreeFilter(filter), [filter]); // ad parçası + ext:ts / .md tür süzgeci
  const q = pf.text;
  const filtering = pf.active;
  const noFolder = !rootPath;

  // Son açılan klasörler (klasör açık değilken boş durumda gösterilir)
  useEffect(() => {
    if (rootName) return;
    void getRecentFolders().then((r) => setRecent(r.slice(0, 5))).catch(() => undefined);
  }, [rootName]);

  // Sıralama 'son değiştirilen' ya da 'boyut' iken ağaçtaki yolların mtime/boyutu ana süreçten istenir (ağaç taramasına stat eklenmez).
  const [stats, setStats] = useState<Record<string, [number, number]>>({});
  useEffect(() => {
    if (sort !== 'modified' && sort !== 'size') return;
    const paths: string[] = [];
    const walk = (items: FileItem[]) => { for (const it of items) { if (it.path && paths.length < 5000) paths.push(it.path); if (it.children) walk(it.children); } };
    walk(files);
    let alive = true;
    void window.electronAPI?.statMany?.(paths).then((r) => { if (alive && r.success && r.stats) setStats(r.stats); }).catch(() => undefined);
    return () => { alive = false; };
  }, [sort, files]);

  const changedView = changedOnly && gitOn && gitRepo !== false;
  const treeFiles = useMemo(() => (changedView ? pruneToChanged(files, gitDecor) : files), [changedView, files, gitDecor]);
  const isOpen = useCallback((it: FileItem) => filtering || changedView || (expanded[it.id] ?? it.isOpen ?? false), [expanded, filtering, changedView]);

  // ---- Görüntülenen ağaç ----
  const tree = useMemo<DNode[]>(() => {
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
  }, [treeFiles, sort, showHidden, compact, filtering, q, pf, stats]);

  // Klavye gezinmesi için görünen satırların düz listesi
  const visible = useMemo(() => {
    const out: Row[] = [];
    const walk = (nodes: DNode[], depth: number) => {
      for (const n of nodes) {
        out.push({ node: n, depth });
        if (n.isFolder && isOpen(n.item)) walk(n.children, depth + 1);
      }
    };
    walk(tree, 0);
    return out;
  }, [tree, isOpen]);

  // ---- Sanallaştırma (büyük ağaçlar) ----
  // Görünen satır sayısı VIRTUAL_MIN'i aşınca satırlar düz ve pencereli çizilir: yalnız ekrandakiler (+ taşma payı) DOM'dadır.
  // Satır adı yazılırken (yeniden adlandırma/yeni öğe) iç içe çizime dönülür (satır içi giriş kutusu konumu için); küçük ağaçlarda
  // animasyonlu iç içe çizim kalır.
  const virtual = visible.length > VIRTUAL_MIN && !creating && !renamingId;
  const listRef = useRef<HTMLDivElement>(null);
  const [win, setWin] = useState({ start: 0, end: 80 });
  const listTop = () => {
    const tree = treeRef.current, list = listRef.current;
    return tree && list ? list.getBoundingClientRect().top - tree.getBoundingClientRect().top + tree.scrollTop : 0;
  };
  useEffect(() => {
    const tree = treeRef.current;
    if (!virtual || !tree) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const rel = tree.scrollTop - listTop();
      const start = Math.max(0, Math.floor(rel / rowH) - VIRTUAL_OVERSCAN);
      const end = Math.min(visible.length, Math.ceil((rel + tree.clientHeight) / rowH) + VIRTUAL_OVERSCAN);
      setWin((w) => (w.start === start && w.end === end ? w : { start, end }));
    };
    const schedule = () => { if (!raf) raf = window.requestAnimationFrame(measure); };
    measure();
    tree.addEventListener('scroll', schedule, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    ro?.observe(tree);
    return () => { tree.removeEventListener('scroll', schedule); ro?.disconnect(); if (raf) window.cancelAnimationFrame(raf); };
  }, [virtual, rowH, visible.length]); // eslint-disable-line react-hooks/exhaustive-deps
  /** Satırı görünür yap: DOM'daysa scrollIntoView; sanallaştırmada DOM'da olmayabilir, konumu hesaplanıp kaydırılır. */
  const revealRow = (id: string) => {
    const tree = treeRef.current;
    if (!tree) return;
    const el = tree.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(id)}"]`);
    if (el) { el.scrollIntoView({ block: 'nearest' }); return; }
    if (!virtual) return;
    const idx = visible.findIndex((r) => r.node.item.id === id);
    if (idx < 0) return;
    const top = listTop() + idx * rowH;
    if (top < tree.scrollTop) tree.scrollTop = top;
    else if (top + rowH > tree.scrollTop + tree.clientHeight) tree.scrollTop = top + rowH - tree.clientHeight;
  };

  // Açık ama içi okunmamış (lazy) klasörler: gizli/izlenmeyen (node_modules, .git, .venv…) ve derin klasörler açılınca yüklenir.
  // Tam yenilemeden sonra da (ağaç yeniden kurulunca) açık kalan klasörün içi geri gelir. Filtre yazarken yüklenmez (tüm node_modules açılmasın).
  useEffect(() => {
    if (!onLoadChildren || filtering) return;
    for (const r of visible) {
      const it = r.node.item;
      if (!r.node.isFolder || !it.lazy || !isOpen(it) || loadingLazy.current.has(it.id)) continue;
      loadingLazy.current.add(it.id);
      void Promise.resolve(onLoadChildren(it)).finally(() => loadingLazy.current.delete(it.id));
    }
  }, [visible, onLoadChildren, filtering, isOpen]);

  // ---- Akıllı öneriler (yerel): sık/yakın açılan, birlikte açılan, Git'te değişen dosyalar ----
  const activePath = useMemo(() => openFiles.find((f) => f.id === activeFileId)?.path ?? null, [openFiles, activeFileId]);
  useEffect(() => { setHistory(loadHistory(rootPath)); }, [rootPath]);
  useEffect(() => {
    if (!activePath || !rootPath) return;
    setHistory((h) => {
      const next = recordOpen(h, activePath, Date.now());
      if (next !== h) saveHistory(rootPath, next);
      return next;
    });
  }, [activePath, rootPath]);
  const fileIndex = useMemo(() => {
    const m = new Map<string, FileItem>();
    const walk = (items: FileItem[]) => {
      for (const it of items) {
        if (it.type === 'folder') walk(it.children ?? []);
        else if (it.path && !it.ignored && (showHidden || !it.name.startsWith('.'))) m.set(it.path, it); // izlenmeyen/gizli dosyalar öneri ve hızlı açma dizinine girmez
      }
    };
    walk(files);
    return m;
  }, [files, showHidden]);
  const suggestions = useMemo(
    () => (rootPath ? suggest({ history, allPaths: [...fileIndex.keys()], gitDecor: gitOn ? gitDecor : undefined, activePath, openPaths: openFiles.map((f) => f.path ?? ''), now: Date.now(), limit: 5 }) : []),
    [history, fileIndex, gitDecor, gitOn, activePath, openFiles, rootPath]
  );
  const reasonKey: Record<SuggestReason, string> = { frequent: 'expSugFrequent', changed: 'expSugChanged', together: 'expSugTogether', nearby: 'expSugNearby' };

  const matchCount = useMemo(() => visible.filter((r) => !r.node.isFolder).length, [visible]);

  const findById = useCallback((id: string | null) => (id ? visible.find((r) => r.node.item.id === id)?.node.item ?? null : null), [visible]);

  const toggle = (it: FileItem, force?: boolean) => {
    const next = force ?? !isOpen(it);
    setExpanded((s) => ({ ...s, [it.id]: next }));
    if (next) setEverOpened((s) => ({ ...s, [it.id]: true }));
  };

  const collapseAll = () => {
    const all: Record<string, boolean> = {};
    const walk = (items: FileItem[]) => items.forEach((it) => it.type === 'folder' && ((all[it.id] = false), it.children && walk(it.children)));
    walk(files);
    setExpanded(all);
  };

  // Etkin dosyayı ağaçta otomatik göster: üst klasörleri aç ve görünür yap (yalnız etkin dosya değişince)
  useEffect(() => {
    if (!autoReveal || !activeFileId) return;
    const chain: string[] = [];
    const find = (items: FileItem[]): boolean => {
      for (const it of items) {
        if (it.id === activeFileId) return true;
        if (it.type === 'folder' && it.children) {
          chain.push(it.id);
          if (find(it.children)) return true;
          chain.pop();
        }
      }
      return false;
    };
    if (!find(filesRef.current) || chain.length === 0) return;
    setExpanded((s) => {
      const next = { ...s };
      chain.forEach((id) => (next[id] = true));
      return next;
    });
    setEverOpened((s) => {
      const next = { ...s };
      chain.forEach((id) => (next[id] = true));
      return next;
    });
    const id = window.setTimeout(() => {
      revealRow(activeFileId);
    }, 220);
    return () => window.clearTimeout(id);
  }, [activeFileId, autoReveal]);

  // Kopyala/Kes/Yapıştır: uygulama içi pano (sistem panosuna yazılmaz); kesme yapıştırınca taşır, kopya yapıştırınca çoğaltır
  const [clip, setClip] = useState<{ items: FileItem[]; mode: 'copy' | 'cut' } | null>(null);
  const pasteInto = (dir: string) => {
    if (!clip || !onPaste || !dir) return;
    onPaste(clip.items, clip.mode, dir);
    if (clip.mode === 'cut') setClip(null);
  };

  // Çoklu seçim: Ctrl/Cmd+tık ekler/çıkarır, Shift+tık aralık seçer, Ctrl+A tümünü seçer, Esc temizler. Seçim yalnız bellekte ve görünür satırlarla sınırlı.
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const anchorId = useRef<string | null>(null);
  const dragItems = useRef<FileItem[]>([]);
  const pickedItems = (): FileItem[] => dropNested(visible.filter((r) => picked.has(r.node.item.id) && r.node.item.path).map((r) => r.node.item));
  /** Eylemin hedefleri: tıklanan öğe çoklu seçimin içindeyse tüm seçim, değilse yalnız o öğe. */
  const targetsFor = (item: FileItem): FileItem[] => (picked.size > 1 && picked.has(item.id) ? pickedItems() : [item]);
  /** @returns true: tıklama seçimi değiştirdi (dosya açma/klasör aç-kapa yapılmaz). */
  const clickPick = (e: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }, item: FileItem): boolean => {
    const from = anchorId.current ?? focusedId;
    if (e.shiftKey && from) {
      const a = visible.findIndex((r) => r.node.item.id === from);
      const b = visible.findIndex((r) => r.node.item.id === item.id);
      if (a >= 0 && b >= 0) {
        setPicked(new Set(visible.slice(Math.min(a, b), Math.max(a, b) + 1).map((r) => r.node.item.id)));
        setFocusedId(item.id);
        return true;
      }
    }
    if (e.ctrlKey || e.metaKey) {
      setPicked((prev) => {
        const n = new Set(prev);
        if (n.size === 0 && focusedId && focusedId !== item.id) n.add(focusedId); // ilk Ctrl+tıkta odaktaki öğe de seçime katılır
        if (n.has(item.id)) n.delete(item.id); else n.add(item.id);
        return n;
      });
      anchorId.current = item.id;
      setFocusedId(item.id);
      return true;
    }
    if (picked.size) setPicked(new Set());
    anchorId.current = item.id;
    return false;
  };

  // Yeni öğe nereye eklenecek: odaktaki klasör, odaktaki dosyanın klasörü ya da kök
  const targetDir = (item?: FileItem | null): string => {
    const base = item ?? findById(focusedId);
    if (base?.path) return base.type === 'folder' ? base.path : dirOf(base.path);
    return rootPath ?? '';
  };

  const startCreate = (isFolder: boolean, item?: FileItem | null) => {
    if (noFolder) return;
    const dir = targetDir(item);
    const folder = (item ?? findById(focusedId)) as FileItem | null;
    if (folder?.type === 'folder') toggle(folder, true);
    setWorkspaceOpen(true);
    setRenamingId(null);
    setDraft('');
    setNameError(false);
    setCreating({ parentDir: dir, isFolder });
  };

  const startRename = (item: FileItem) => {
    setCreating(null);
    setDraft(item.name);
    setNameError(false);
    setRenamingId(item.id);
  };

  const validName = (n: string) => n.trim().length > 0 && !/[\\/]/.test(n.trim());

  const commitCreate = () => {
    if (!creating) return;
    if (!validName(draft)) return setNameError(true);
    onCreate(draft.trim(), creating.isFolder, creating.parentDir || undefined);
    setCreating(null);
  };

  const commitRename = (item: FileItem) => {
    const n = draft.trim();
    if (n === item.name) return setRenamingId(null);
    if (!validName(n)) return setNameError(true);
    onRename(item, n);
    setRenamingId(null);
  };

  const askDelete = async (items: FileItem[]) => {
    if (items.length === 0) return;
    const msg = items.length > 1 ? t('expDeleteManyConfirm').replace('{n}', String(items.length)) : t('expDeleteConfirm').replace('{name}', items[0].name);
    if (!(await askConfirm(msg, { danger: true }))) return;
    for (const it of items) onDelete(it.id);
    setPicked(new Set());
  };

  const copy = (text: string) => {
    try {
      void navigator.clipboard.writeText(text);
    } catch {
      /* pano kapalı */
    }
  };
  // Kök klasöre göre yol (ayırıcı ve büyük/küçük harf farkından etkilenmez)
  const relPath = (p: string) => {
    if (!rootPath) return p;
    const np = p.split('\\').join('/');
    const nr = rootPath.split('\\').join('/').replace(/\/+$/, '');
    if (np.toLowerCase().startsWith(nr.toLowerCase() + '/')) return np.slice(nr.length + 1);
    return np.toLowerCase() === nr.toLowerCase() ? '' : p;
  };

  // ---- Sürükle-bırak taşıma (Ctrl/Alt basılıysa kopyalama; aynı klasöre bırakınca çoğaltır) ----
  const wantsCopy = (e: { ctrlKey: boolean; altKey: boolean }) => !!onPaste && (e.ctrlKey || e.altKey);
  const canDropPath = (src: string | undefined, targetDirPath: string, copy: boolean) => {
    if (!src || !(copy ? onPaste : onMove) || !targetDirPath) return false;
    if (!copy && sameDir(dirOf(src), targetDirPath)) return false; // zaten orada (kopyada aynı klasör geçerli: çoğaltır)
    const s = src.split('\\').join('/').toLowerCase();
    const d = targetDirPath.split('\\').join('/').toLowerCase();
    return d !== s && !d.startsWith(s + '/'); // klasör kendi içine taşınamaz
  };
  const canDrop = (targetDirPath: string, copy = false) => canDropPath(dragRef.current?.path, targetDirPath, copy);
  const endDrag = () => {
    dragRef.current = null;
    dragItems.current = [];
    setDropId(null);
    window.clearTimeout(hoverTimer.current);
  };
  const dropOn = (targetDirPath: string, copy = false) => {
    const item = dragRef.current;
    const items = dragItems.current.length ? dragItems.current : item ? [item] : [];
    const ok = canDrop(targetDirPath, copy);
    endDrag();
    if (!ok || !item?.path) return;
    const valid = items.filter((i) => canDropPath(i.path, targetDirPath, copy)); // seçimdeki her öğe ayrıca denetlenir
    if (copy) onPaste?.(valid, 'copy', targetDirPath);
    else for (const i of valid) if (i.path) onMove?.(i.path, targetDirPath);
  };

  // ---- Bağlam menüsü ----
  const dirForTerminal = (item: FileItem) => (item.type === 'folder' ? item.path : item.path ? dirOf(item.path) : '');
  const menuItems = (item: FileItem | null): MenuItem[] => {
    const base: MenuItem[] = [
      { label: t('newFile'), icon: <FilePlus size={13} />, onClick: () => startCreate(false, item) },
      { label: t('expNewFolder'), icon: <FolderPlus size={13} />, onClick: () => startCreate(true, item) }
    ];
    if (!item) {
      return [...base, { label: t('expPaste'), icon: <ClipboardPaste size={13} />, shortcut: 'Ctrl+V', disabled: !clip || !onPaste, onClick: () => pasteInto(rootPath ?? '') }, { label: t('expImport'), icon: <UploadCloud size={13} />, disabled: !onImport || !rootPath, onClick: () => rootPath && onImport?.(rootPath) }, { label: t('expUndo'), icon: <Undo2 size={13} />, shortcut: 'Ctrl+Z', disabled: !canUndo || !onUndo, onClick: () => onUndo?.() }, { separator: true }, { label: t('expRefresh'), icon: <RefreshCw size={13} />, onClick: onRefresh }, { label: t('expCollapseAll'), icon: <ListCollapse size={13} />, onClick: collapseAll }];
    }
    if (picked.size > 1 && picked.has(item.id)) {
      const many = pickedItems();
      const paths = many.map((i) => i.path).filter((p): p is string => !!p);
      return [
        { label: t('expSelectedCount').replace('{n}', String(many.length)), disabled: true },
        { separator: true },
        { label: t('expCopy'), icon: <Copy size={13} />, shortcut: 'Ctrl+C', onClick: () => setClip({ items: many, mode: 'copy' }) },
        { label: t('expCut'), icon: <Scissors size={13} />, shortcut: 'Ctrl+X', onClick: () => setClip({ items: many, mode: 'cut' }) },
        { label: t('expPaste'), icon: <ClipboardPaste size={13} />, shortcut: 'Ctrl+V', disabled: !clip || !onPaste, onClick: () => pasteInto(targetDir(item)) },
        { separator: true },
        { label: t('expCompare'), icon: <Columns size={13} />, disabled: !(many.length === 2 && many.every((i) => i.type === 'file' && i.path)) || !onCompare, onClick: () => onCompare?.(many[0], many[1]) },
        { label: t('expZip'), icon: <Archive size={13} />, disabled: !onZip || !(many.length === 1 || sameFolder(many)) || many.some((i) => !i.path), onClick: () => onZip?.(many.map((i) => i.path as string)) },
        { label: t('expUnzip'), icon: <Archive size={13} />, disabled: !onUnzip || !(many.length === 1 && many[0].type === 'file' && /\.zip$/i.test(many[0].name) && many[0].path), onClick: () => many[0].path && onUnzip?.(many[0].path) },
        { label: t('expBulkRename'), icon: <Pencil size={13} />, disabled: !sameFolder(many) || many.length > MAX_BULK, onClick: () => setBulk(many) },
        { label: t('expCopyPaths'), icon: <Copy size={13} />, disabled: !paths.length, onClick: () => copy(paths.join('\n')) },
        { label: t('expCopyRelPaths'), icon: <Copy size={13} />, disabled: !paths.length, onClick: () => copy(paths.map(relPath).join('\n')) },
        { separator: true },
        { label: t('expDelete'), icon: <Trash2 size={13} />, shortcut: 'Del', danger: true, onClick: () => askDelete(many) },
      ];
    }
    const dir = dirForTerminal(item);
    return [
      ...base,
      { separator: true },
      { label: t('expRename'), icon: <Pencil size={13} />, shortcut: 'F2', onClick: () => startRename(item) },
      { label: t('expCopy'), icon: <Copy size={13} />, shortcut: 'Ctrl+C', disabled: !item.path, onClick: () => setClip({ items: [item], mode: 'copy' }) },
      { label: t('expCut'), icon: <Scissors size={13} />, shortcut: 'Ctrl+X', disabled: !item.path, onClick: () => setClip({ items: [item], mode: 'cut' }) },
      { label: t('expPaste'), icon: <ClipboardPaste size={13} />, shortcut: 'Ctrl+V', disabled: !clip || !onPaste, onClick: () => pasteInto(targetDir(item)) },
      { label: t('expDuplicate'), icon: <CopyPlus size={13} />, disabled: !item.path || !onDuplicate, onClick: () => onDuplicate?.(item) },
      { label: t('expUndo'), icon: <Undo2 size={13} />, shortcut: 'Ctrl+Z', disabled: !canUndo || !onUndo, onClick: () => onUndo?.() },
      { label: t('expDelete'), icon: <Trash2 size={13} />, shortcut: 'Del', danger: true, onClick: () => askDelete([item]) },
      { separator: true },
      { label: t('expCopyPath'), icon: <Copy size={13} />, disabled: !item.path, onClick: () => item.path && copy(item.path) },
      { label: t('expCopyRelPath'), icon: <Copy size={13} />, disabled: !item.path, onClick: () => item.path && copy(relPath(item.path)) },
      { label: t('expCopyName'), icon: <Copy size={13} />, onClick: () => copy(item.name) },
      { label: t('expFileHistory'), icon: <History size={13} />, disabled: item.type !== 'file' || !item.path || !onFileHistory, onClick: () => onFileHistory?.(item) },
      { label: t('glCompareHead'), icon: <GitCompareArrows size={13} />, disabled: item.type !== 'file' || !item.path || !onFileHistory, onClick: () => onFileHistory?.(item, 'head') },
      { label: t('expProperties'), icon: <Info size={13} />, disabled: !item.path || !onProperties, onClick: () => onProperties?.(item) },
      { separator: true },
      { label: t('expReveal'), icon: <ExternalLink size={13} />, disabled: !item.path, onClick: () => item.path && void window.electronAPI?.revealInFolder(item.path) },
      { label: t('expZip'), icon: <Archive size={13} />, disabled: !onZip || !item.path, onClick: () => item.path && onZip?.([item.path]) },
      ...(item.type === 'file' && /\.zip$/i.test(item.name) ? [{ label: t('expUnzip'), icon: <Archive size={13} />, disabled: !onUnzip || !item.path, onClick: () => item.path && onUnzip?.(item.path) }] : []),
      { label: t('expImport'), icon: <UploadCloud size={13} />, disabled: !onImport || !targetDir(item), onClick: () => onImport?.(targetDir(item)) },
      // Uzak (SSH) klasörde SFTP aktarımı: ilerleme + iptal penceresi (TunnelHost); yerel yol yalnız ana sürecin diyaloğundan gelir
      ...(item.path?.startsWith('ssh://') ? [{ label: item.type === 'file' ? t('rioDownload') : t('rxfDownloadFolder'), icon: <Download size={13} />, onClick: () => window.dispatchEvent(new CustomEvent('nova:sftp', { detail: { mode: item.type === 'file' ? 'download' : 'downloadFolder', path: item.path } })) }, { label: t('rioUploadHere'), icon: <UploadCloud size={13} />, onClick: () => window.dispatchEvent(new CustomEvent('nova:sftp', { detail: { mode: 'upload', path: targetDir(item) } })) }] as MenuItem[] : []),
      ...(itemTasks.filter((x) => showsFor(x, item.type === 'folder')).length ? [{ separator: true } as MenuItem] : []),
      ...itemTasks.filter((x) => showsFor(x, item.type === 'folder')).map((x): MenuItem => ({ label: x.label, icon: <SquareTerminal size={13} />, disabled: !item.path || !onRunItemTask, onClick: () => onRunItemTask?.(x, item) })),
      { label: t('expOpenInTerminal'), icon: <SquareTerminal size={13} />, disabled: !dir || !onOpenInTerminal, onClick: () => dir && onOpenInTerminal?.(dir) }
    ];
  };

  // ---- Görünüm seçenekleri menüsü (… düğmesi): her seçenek bir ayardır, anında uygulanır ve saklanır ----
  const viewItems = (): MenuItem[] => {
    const choice = (id: string, value: string, labelKey: string, current: string): MenuItem => ({ label: tk(labelKey), checked: current === value, onClick: () => set(id, value) });
    const toggleItem = (id: string, on: boolean): MenuItem => ({ label: tk(`set_${id}`), checked: on, onClick: () => set(id, !on) });
    return [
      { label: t('expSortBy'), disabled: true },
      choice('treeSort', 'foldersFirst', 'optSortFoldersFirst', sort),
      choice('treeSort', 'filesFirst', 'optSortFilesFirst', sort),
      choice('treeSort', 'mixed', 'optSortMixed', sort),
      choice('treeSort', 'type', 'optSortType', sort),
      choice('treeSort', 'modified', 'optSortModified', sort),
      choice('treeSort', 'size', 'optSortSize', sort),
      { separator: true },
      toggleItem('treeShowHidden', showHidden),
      toggleItem('treeCompactFolders', compact),
      toggleItem('treeAutoReveal', autoReveal),
      toggleItem('treeIndentGuides', indentGuides),
      toggleItem('showOpenEditors', showOpenEditors),
      toggleItem('showGitDecorations', gitOn),
      { label: t('wfChangedOnly'), checked: changedOnly, disabled: !changedOnly && !(gitOn && gitRepo !== false && gitDecor && Object.keys(gitDecor).length > 0), hint: t('wfChangedOnlyHint'), onClick: () => set('treeChangedOnly', !changedOnly) },
      { separator: true },
      { label: tk('set_treeIconStyle'), disabled: true },
      choice('treeIconStyle', 'color', 'optIconColor', iconStyle),
      choice('treeIconStyle', 'minimal', 'optIconMinimal', iconStyle),
      { separator: true },
      { label: tk('set_treeDensity'), disabled: true },
      choice('treeDensity', 'compact', 'optCompact', density),
      choice('treeDensity', 'comfortable', 'optComfortable', density),
      choice('treeDensity', 'spacious', 'optSpacious', density)
    ];
  };

  // ---- Klavye ----
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (renamingId || creating) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      setFilterOpen(true);
      return;
    }
    const idx = visible.findIndex((r) => r.node.item.id === focusedId);
    const cur = idx >= 0 ? visible[idx] : null;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && ['c', 'x', 'v'].includes(e.key.toLowerCase())) {
      if ((e.target as HTMLElement).closest?.('input, textarea')) return; // filtre kutusunda normal metin kopyala/yapıştır çalışır
      const k = e.key.toLowerCase();
      if (k === 'v') { if (clip) { e.preventDefault(); pasteInto(targetDir(cur?.node.item)); } return; }
      if (cur?.node.item.path) { e.preventDefault(); setClip({ items: targetsFor(cur.node.item), mode: k === 'x' ? 'cut' : 'copy' }); }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'a') {
      if ((e.target as HTMLElement).closest?.('input, textarea')) return;
      e.preventDefault();
      setPicked(new Set(visible.filter((r) => r.node.item.path).map((r) => r.node.item.id)));
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z') {
      if ((e.target as HTMLElement).closest?.('input, textarea')) return; // metin kutusunda normal geri al
      if (canUndo && onUndo) { e.preventDefault(); onUndo(); }
      return;
    }
    // Alt+Enter: Özellikler; Shift+Alt+C: yolu kopyala (Ctrl ile göreli yol) — VS Code / Windows alışkanlığı
    if (e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey && e.key === 'Enter' && cur?.node.item.path && onProperties) { e.preventDefault(); onProperties(cur.node.item); return; }
    if (e.altKey && e.shiftKey && !e.metaKey && e.key.toLowerCase() === 'c' && cur?.node.item.path) { e.preventDefault(); copy(e.ctrlKey ? relPath(cur.node.item.path) : cur.node.item.path); return; }
    const focus = (i: number, extend = false) => {
      const r = visible[Math.max(0, Math.min(visible.length - 1, i))];
      if (!r) return;
      if (extend) { // Shift+ok: bağlantı noktasından odaklanan satıra aralık seçer (klavyeyle çoklu seçim)
        const from = anchorId.current ?? focusedId ?? r.node.item.id;
        anchorId.current = from;
        const a = visible.findIndex((x) => x.node.item.id === from);
        const b = visible.indexOf(r);
        if (a >= 0 && b >= 0) setPicked(new Set(visible.slice(Math.min(a, b), Math.max(a, b) + 1).map((x) => x.node.item.id)));
      }
      setFocusedId(r.node.item.id);
    };
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focus(idx + 1, e.shiftKey);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focus(idx < 0 ? 0 : idx - 1, e.shiftKey);
        break;
      case ' ':
        if (cur && (e.ctrlKey || e.metaKey)) { // Ctrl+Boşluk: odaktaki satırı seçime ekler/çıkarır
          e.preventDefault();
          clickPick({ ctrlKey: true, metaKey: false, shiftKey: false }, cur.node.item);
        }
        break;
      case 'Home':
        e.preventDefault();
        focus(0);
        break;
      case 'End':
        e.preventDefault();
        focus(visible.length - 1);
        break;
      case 'ArrowRight':
        if (cur?.node.isFolder) {
          e.preventDefault();
          if (!isOpen(cur.node.item)) toggle(cur.node.item, true);
          else focus(idx + 1);
        }
        break;
      case 'ArrowLeft':
        if (cur) {
          e.preventDefault();
          if (cur.node.isFolder && isOpen(cur.node.item)) toggle(cur.node.item, false);
          else {
            const parent = [...visible.slice(0, idx)].reverse().find((r) => r.depth < cur.depth);
            if (parent) setFocusedId(parent.node.item.id);
          }
        }
        break;
      case 'Enter':
      case ' ':
        if (cur) {
          e.preventDefault();
          if (cur.node.isFolder) toggle(cur.node.item);
          else onSelectFile(cur.node.item);
        }
        break;
      case 'F2':
        if (cur) {
          e.preventDefault();
          startRename(cur.node.item);
        }
        break;
      case 'Delete':
        if (cur) {
          e.preventDefault();
          askDelete(targetsFor(cur.node.item));
        }
        break;
      case 'Escape':
        if (picked.size) { e.preventDefault(); setPicked(new Set()); }
        break;
    }
  };

  // Odaktaki satırı görünür tut
  useEffect(() => {
    if (!focusedId) return;
    revealRow(focusedId);
  }, [focusedId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Satır içi ad girişi için ortak özellikler (bileşen en üstte tanımlı: yeniden bağlanıp odağı kaybetmez)
  const inputProps = {
    rowH,
    value: draft,
    error: nameError,
    onChange: (v: string) => {
      setDraft(v);
      setNameError(false);
    }
  };

  // Filtre eşleşmesini vurgula (bulanık eşleşmede eşleşen her karakter)
  const hl = (label: string) => {
    if (!filtering || !q) return label;
    const m = fuzzyMatch(q, label);
    if (!m || m.ranges.length === 0) return label;
    const on = new Set(m.ranges);
    const parts: React.ReactNode[] = [];
    let i = 0;
    while (i < label.length) {
      const hit = on.has(i);
      let j = i;
      while (j < label.length && on.has(j) === hit) j++;
      const seg = label.slice(i, j);
      parts.push(hit ? <mark key={i} className="bg-indigo-500/35 text-inherit rounded-sm">{seg}</mark> : seg);
      i = j;
    }
    return <>{parts}</>;
  };

  /** Tek satır (başlık): normal ve sanallaştırılmış (düz) çizim ortak kullanır. */
  const rowFor = (node: DNode, depth: number): React.ReactNode => {
      const item = node.item;
      const isFolder = node.isFolder;
      const open = isFolder && isOpen(item);
      const decor = gitOn ? gitDecor?.[normGitPath(item.path)] : undefined;
      const selected = !isFolder && item.id === activeFileId;
      const focused = focusedId === item.id;
      const renaming = renamingId === item.id;
      const pb = item.path ? problems.byPath[normGitPath(item.path)] : undefined;
      const nameCls = pb?.e ? 'text-rose-400' : pb?.w ? 'text-amber-300' : decor && decor !== 'dir' ? GIT_NAME_COLOR[decor] ?? '' : '';
      const dropping = dropId === item.id;

      return renaming ? (
            <NameInput
              {...inputProps}
              depth={depth}
              icon={isFolder ? folderIcon(false, iconStyle) : fileIcon(item.name, iconStyle)}
              onCommit={() => commitRename(item)}
              onCancel={() => setRenamingId(null)}
            />
          ) : (
            <div
              data-row-id={item.id}
              role="treeitem"
              aria-expanded={isFolder ? open : undefined}
              aria-selected={selected || picked.has(item.id)}
              title={item.ignored ? `${item.path ?? item.name}
${t('expIgnoredTip')}` : item.path}
              draggable={!!item.path && !!onMove}
              onDragStart={(e) => {
                dragRef.current = item;
                dragItems.current = targetsFor(item);
                e.dataTransfer.effectAllowed = onPaste ? 'copyMove' : 'move';
                e.dataTransfer.setData('text/plain', item.path ?? item.name);
                if (item.path) e.dataTransfer.setData(NOVA_PATH_MIME, JSON.stringify({ path: item.path, dir: isFolder })); // sohbete bırakılınca @anma olur
              }}
              onDragEnd={endDrag}
              onDragOver={(e) => {
                if (!isFolder || !item.path || !canDrop(item.path, wantsCopy(e))) return;
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = wantsCopy(e) ? 'copy' : 'move';
                if (dropId !== item.id) {
                  setDropId(item.id);
                  window.clearTimeout(hoverTimer.current);
                  // Kapalı klasörün üzerinde bekleyince kendiliğinden açılır
                  if (!open) hoverTimer.current = window.setTimeout(() => toggle(item, true), 700);
                }
              }}
              onDragLeave={() => dropId === item.id && setDropId(null)}
              onDrop={(e) => {
                if (!isFolder || !item.path) return;
                e.preventDefault();
                e.stopPropagation();
                dropOn(item.path, wantsCopy(e));
              }}
              onClick={(e) => {
                if (clickPick(e, item)) return;
                setFocusedId(item.id);
                if (isFolder) toggle(item);
                else onSelectFile(item);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                if (!picked.has(item.id)) setPicked(new Set());
                setFocusedId(item.id);
                setMenu({ x: e.clientX, y: e.clientY, item });
                void loadItemTasks?.().then(setItemTasks).catch(() => setItemTasks([]));
              }}
              className={`relative flex items-center gap-1 pe-2 cursor-pointer text-[13px] transition-colors ${
                dropping
                  ? 'bg-indigo-500/25 outline outline-1 -outline-offset-1 outline-indigo-400'
                  : picked.has(item.id)
                    ? 'bg-nv-active text-zinc-50 shadow-[inset_2px_0_0_var(--color-indigo-500)]'
                    : selected
                    ? 'bg-nv-active text-zinc-50 shadow-[inset_2px_0_0_var(--color-indigo-500)]'
                    : 'text-zinc-300 hover:bg-nv-hover'
              } ${focused && !dropping ? 'outline outline-1 -outline-offset-1 outline-indigo-500/70' : ''} ${item.ignored && !selected ? 'opacity-55' : ''}`}
              // Ekran dışındaki satırlar çizilmez ve yerleşimi hesaplanmaz (content-visibility); sabit yükseklik bilindiği için kaydırma çubuğu zıplamaz
              style={{ height: rowH, paddingInlineStart: depth * 12 + 6, contentVisibility: 'auto', containIntrinsicSize: `auto ${rowH}px` }}
            >
              {indentGuides &&
                Array.from({ length: depth }).map((_, i) => (
                  <span key={i} className="absolute top-0 bottom-0 w-px bg-zinc-600/25 group-hover/tree:bg-zinc-600/60 transition-colors" style={{ insetInlineStart: 13 + i * 12 }} />
                ))}
              {isFolder ? (
                <ChevronRight size={14} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ${open ? 'rotate-90' : ''}`} />
              ) : (
                <span className="w-[14px] shrink-0" />
              )}
              {isFolder ? folderIcon(open, iconStyle) : fileIcon(item.name, iconStyle)}
              <span className={`truncate flex-1 ms-0.5 ${nameCls}`}>{hl(node.label)}</span>
              {item.isModified && <span className="size-1.5 rounded-full bg-zinc-300 shrink-0" />}
              {!isFolder && <PresenceBadge peers={peersAt(item.path)} />}
              {pb && (pb.e || pb.w) ? (
                <span className={`font-mono text-[11px] shrink-0 ${pb.e ? 'text-rose-400' : 'text-amber-300'}`} title={`${pb.e} ✕ · ${pb.w} ⚠`}>{isFolder ? '●' : pb.e || pb.w}</span>
              ) : null}
              {!isFolder && isAgentTouched(item.path) && <span data-agent-touched-dot title={t('aiTouchedTip')} aria-label={t('aiTouchedTip')} className="size-1.5 rounded-full bg-indigo-400 shrink-0" />}
              {decor === 'dir' && <span className="size-1.5 rounded-full bg-amber-400/70 shrink-0" />}
              {decor && decor !== 'dir' && (
                <span className={`font-mono text-[11px] shrink-0 w-3 text-center ${GIT_NAME_COLOR[decor]?.split(' ')[0] ?? 'text-zinc-400'}`}>{decor}</span>
              )}
            </div>
      );
    };

  const renderRows = (nodes: DNode[], depth: number): React.ReactNode =>
    nodes.map((node) => {
      const item = node.item;
      const isFolder = node.isFolder;
      const open = isFolder && isOpen(item);
      return (
        <div key={item.id}>
          {rowFor(node, depth)}

          {isFolder && (
            <Collapse open={open}>
              {(open || everOpened[item.id]) && (
                <>
                  {creating && creating.parentDir === item.path && (
                    <NameInput
                      {...inputProps}
                      depth={depth + 1}
                      icon={creating.isFolder ? folderIcon(false, iconStyle) : <FileText size={15} className="text-zinc-500 shrink-0" />}
                      placeholder={creating.isFolder ? t('expFolderPlaceholder') : t('expFilePlaceholder')}
                      onCommit={commitCreate}
                      onCancel={() => setCreating(null)}
                    />
                  )}
                  {renderRows(node.children, depth + 1)}
                </>
              )}
            </Collapse>
          )}
        </div>
      );
    });

  const hasContent = files.length > 0;
  const sectionHead = 'group/head flex items-center h-[24px] ps-1 pe-2 cursor-pointer select-none text-[11px] font-semibold uppercase tracking-wide text-zinc-300 hover:bg-nv-hover/60 transition-colors';
  // Bölüm başlığı klavyeyle de açılır/kapanır (Enter/Space; iç düğmelerin olayları yutulmaz)
  const headKey = (toggle: () => void) => (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    toggle();
  };
  const headBtn = 'icon-btn w-5! h-5! opacity-0 group-hover/head:opacity-100 focus:opacity-100 transition-opacity';
  // Başlık araç çubuğu: klasör yokken soluk (aria-disabled), üzerine gelince nedenini söyler
  const tool = (label: string, needsFolder = true) => (needsFolder && noFolder ? ({ 'aria-disabled': true, title: `${label} — ${t('mnHintNoFolder')}` } as const) : { title: label });

  return (
    <div className="flex flex-col h-full min-w-0 bg-nv-side text-zinc-300 select-none">
      {/* Başlık + araç çubuğu */}
      <div className="flex items-center justify-between h-9 ps-3 @min-[240px]/sp:ps-4 pe-1 @min-[240px]/sp:pe-1.5 shrink-0 gap-1">
        <span className="text-[11px] uppercase tracking-wide text-zinc-400 truncate min-w-0">{t('actExplorer')}</span>
        <div className="flex items-center shrink-0">
          <button {...tool(t('newFile'))} aria-label={t('newFile')} onClick={() => startCreate(false)} className="icon-btn w-6! @min-[240px]/sp:w-7!"><FilePlus size={15} /></button>
          <button {...tool(t('expNewFolder'))} aria-label={t('expNewFolder')} onClick={() => startCreate(true)} className="icon-btn w-6! @min-[240px]/sp:w-7!"><FolderPlus size={15} /></button>
          <button {...tool(t('expRefresh'))} aria-label={t('expRefresh')} onClick={() => !noFolder && onRefresh()} className="icon-btn w-6! @min-[240px]/sp:w-7!"><RefreshCw size={14} /></button>
          <button {...tool(`${t('expFilter')} (Ctrl+F)`)} aria-label={t('expFilter')} data-active={filterOpen || filtering || changedView} onClick={() => !noFolder && setFilterOpen((v) => !v)} className="icon-btn w-6! @min-[240px]/sp:w-7!"><ListFilter size={15} /></button>
          <button
            onPointerDown={() => { viewMenuWasOpen.current = viewMenu !== null; }}
            onClick={(e) => {
              // Menü açıkken düğmeye basmak: PopupMenu dışarı-tıklama ile zaten kapandı, yeniden açma (aç/kapa)
              if (viewMenuWasOpen.current) { viewMenuWasOpen.current = false; setViewMenu(null); return; }
              const r = e.currentTarget.getBoundingClientRect();
              setViewMenu({ x: Math.max(8, r.right - 230), y: r.bottom + 2 });
            }}
            title={t('expViewOptions')}
            aria-label={t('expViewOptions')}
            className="icon-btn w-6! @min-[240px]/sp:w-7!"
          >
            <Ellipsis size={15} />
          </button>
        </div>
      </div>

      {/* Filtre kutusu */}
      {filterOpen && (
        <div className="px-3 pb-2 shrink-0 animate-fade-in">
          <div className="flex items-center gap-1.5 h-7 px-2 rounded bg-nv-input border border-zinc-700 focus-within:border-indigo-500 transition-colors">
            <SearchIcon size={12} className="text-zinc-500 shrink-0" />
            <input
              autoFocus
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setFilter('');
                  setFilterOpen(false);
                  treeRef.current?.focus();
                }
              }}
              placeholder={t('eeFilterPh')}
              aria-label={t('expFilter')}
              title={t('ednFilterHelp')}
              spellCheck={false}
              className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-zinc-100 placeholder:text-zinc-500"
            />
            {filtering && <span className="text-[10.5px] text-zinc-500 shrink-0">{matchCount}</span>}
            {(filter || filterOpen) && (
              <button onClick={() => { setFilter(''); setFilterOpen(false); }} title={t('expFilterClear')} aria-label={t('expFilterClear')} className="text-zinc-500 hover:text-zinc-200 shrink-0"><X size={13} /></button>
            )}
          </div>
        </div>
      )}

      <div aria-live="polite" className="sr-only">{picked.size > 1 ? t('expSelectedCount').replace('{n}', String(picked.size)) : ''}</div>
      <div
        ref={treeRef}
        role="tree"
        aria-multiselectable="true"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onContextMenu={(e) => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            setMenu({ x: e.clientX, y: e.clientY, item: null });
          }
        }}
        // Boş alana bırakınca kök klasöre taşınır
        onDragOver={(e) => {
          if (rootPath && canDrop(rootPath, wantsCopy(e))) {
            e.preventDefault();
            e.dataTransfer.dropEffect = wantsCopy(e) ? 'copy' : 'move';
            if (dropId !== '__root') setDropId('__root');
          }
        }}
        onDragLeave={(e) => { if (e.currentTarget === e.target) setDropId(null); }}
        onDrop={(e) => {
          if (rootPath) {
            e.preventDefault();
            dropOn(rootPath, wantsCopy(e));
          }
        }}
        className={`group/tree flex-1 min-h-0 overflow-y-auto overflow-x-hidden outline-none pb-3 transition-colors ${dropId === '__root' ? 'bg-indigo-500/10' : ''}`}
      >
        {isLoading ? (
          <div className="px-4 py-3 flex items-center gap-2 text-zinc-500 text-[12px]">
            <span className="size-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
            {t('expLoading')}
          </div>
        ) : (
          <>
            {/* Açık düzenleyiciler */}
            {showOpenEditors && openFiles.length > 0 && (
              <section aria-label={t('expOpenEditors')}>
                <div className={sectionHead} role="button" tabIndex={0} aria-expanded={openEditorsOpen} onClick={() => setOpenEditorsOpen((v) => !v)} onKeyDown={headKey(() => setOpenEditorsOpen((v) => !v))}>
                  <ChevronRight size={14} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ${openEditorsOpen ? 'rotate-90' : ''}`} />
                  <span className="ms-0.5 truncate">{t('expOpenEditors')}</span>
                  <span className="flex-1" />
                  {onCloseAll && (
                    <button onClick={(e) => { e.stopPropagation(); onCloseAll(); }} title={t('expCloseAll')} aria-label={t('expCloseAll')} className={`${headBtn} me-1`}>
                      <X size={13} />
                    </button>
                  )}
                  <span className="text-[10px] px-1.5 rounded-full bg-indigo-500/25 text-indigo-300 font-medium">{openFiles.length}</span>
                </div>
                <Collapse open={openEditorsOpen}>
                  {openFiles.map((f) => {
                    const on = f.id === activeFileId;
                    return (
                      <div
                        key={f.id}
                        onClick={() => onSelectFile(f)}
                        title={f.path}
                        className={`group/oe flex items-center gap-1.5 ps-5 pe-1 cursor-pointer text-[13px] transition-colors ${on ? 'bg-nv-active text-zinc-50 shadow-[inset_2px_0_0_var(--color-indigo-500)]' : 'text-zinc-300 hover:bg-nv-hover'}`}
                        style={{ height: rowH }}
                      >
                        {fileIcon(f.name, iconStyle)}
                        <span className="shrink-0">{f.name}</span>
                        {f.path && relPath(dirOf(f.path)) && <span className={`truncate text-[11px] ${on ? 'text-zinc-300' : 'text-zinc-500'}`}>{relPath(dirOf(f.path))}</span>}
                        <span className="flex-1" />
                        {f.isModified && <span className="size-1.5 rounded-full bg-zinc-300 shrink-0 group-hover/oe:hidden" />}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onCloseOpenFile(f.id);
                          }}
                          title={t('expCloseEditor')}
                          aria-label={t('expCloseEditor')}
                          className="opacity-0 group-hover/oe:opacity-100 focus:opacity-100 p-0.5 rounded hover:bg-white/10 transition-opacity"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    );
                  })}
                </Collapse>
              </section>
            )}

            {/* Önerilen (yerel algoritma; veri cihazdan çıkmaz) */}
            {!filtering && suggestions.length > 0 && (
              <section aria-label={t('expSuggested')}>
                <div className={sectionHead} role="button" tabIndex={0} aria-expanded={suggestOpen} onClick={() => setSuggestOpen((v) => !v)} onKeyDown={headKey(() => setSuggestOpen((v) => !v))}>
                  <ChevronRight size={14} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ${suggestOpen ? 'rotate-90' : ''}`} />
                  <span className="ms-0.5 truncate">{t('expSuggested')}</span>
                  <span className="flex-1" />
                  <span className="text-[10px] px-1.5 rounded-full bg-indigo-500/25 text-indigo-300 font-medium">{suggestions.length}</span>
                </div>
                <Collapse open={suggestOpen}>
                  {suggestions.map((sg) => {
                    const f = fileIndex.get(sg.path);
                    if (!f) return null;
                    const dir = relPath(dirOf(sg.path));
                    return (
                      <div
                        key={sg.path}
                        role="button"
                        tabIndex={0}
                        onClick={() => onSelectFile(f)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectFile(f); } }}
                        title={`${sg.path} — ${tk(reasonKey[sg.reason])}`}
                        className="group/sg flex items-center gap-1.5 ps-5 pe-2 cursor-pointer text-[13px] text-zinc-300 hover:bg-nv-hover transition-colors"
                        style={{ height: rowH }}
                      >
                        {fileIcon(f.name, iconStyle)}
                        <span className="shrink-0">{f.name}</span>
                        {dir && <span className="truncate text-[11px] text-zinc-500">{dir}</span>}
                        <span className="flex-1" />
                        <span className="text-[10px] text-zinc-500 shrink-0 truncate max-w-[40%]">{tk(reasonKey[sg.reason])}</span>
                      </div>
                    );
                  })}
                </Collapse>
              </section>
            )}

            {/* Çalışma alanı */}
            {hasContent || rootName ? (
              <section aria-label={rootName}>
                <div className={`${sectionHead} sticky top-0 z-[1] bg-nv-side`} role="button" tabIndex={0} aria-expanded={workspaceOpen} onClick={() => setWorkspaceOpen((v) => !v)} onKeyDown={headKey(() => setWorkspaceOpen((v) => !v))}>
                  <ChevronRight size={14} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ${workspaceOpen ? 'rotate-90' : ''}`} />
                  <span className="ms-0.5 truncate">{rootName || t('actExplorer')}</span>
                  <span className="flex-1" />
                  {rootPath && (
                    <span className="flex items-center" onClick={(e) => e.stopPropagation()}>
                      <button onClick={collapseAll} title={t('expCollapseAll')} aria-label={t('expCollapseAll')} className={headBtn}>
                        <ListCollapse size={13} />
                      </button>
                      {onCloseFolder && (
                        <button onClick={onCloseFolder} title={t('expCloseFolder')} aria-label={t('expCloseFolder')} className={`${headBtn} hover:text-rose-300`}>
                          <House size={13} />
                        </button>
                      )}
                    </span>
                  )}
                </div>
                <Collapse open={workspaceOpen}>
                  {creating && creating.parentDir === (rootPath ?? '') && (
                    <NameInput
                      {...inputProps}
                      depth={0}
                      icon={creating.isFolder ? folderIcon(false, iconStyle) : <FileText size={15} className="text-zinc-500 shrink-0" />}
                      placeholder={creating.isFolder ? t('expFolderPlaceholder') : t('expFilePlaceholder')}
                      onCommit={commitCreate}
                      onCancel={() => setCreating(null)}
                    />
                  )}
                  {virtual ? (
                    // Pencereli düz liste: üst/alt boşluk ekran dışı satırların yerini tutar (kaydırma çubuğu gerçek uzunluğu gösterir)
                    <div ref={listRef} style={{ paddingTop: win.start * rowH, paddingBottom: Math.max(0, visible.length - win.end) * rowH }}>
                      {visible.slice(win.start, win.end).map((r) => <div key={r.node.item.id}>{rowFor(r.node, r.depth)}</div>)}
                    </div>
                  ) : renderRows(tree, 0)}
                  {changedView && !filtering && tree.length === 0 && <p className="px-4 py-3 text-[12px] text-zinc-500">{t('wfChangedOnlyEmpty')}</p>}
                  {filtering && tree.length === 0 && <p className="px-4 py-3 text-[12px] text-zinc-500">{t('expNoMatches')}</p>}
                  {!filtering && !hasContent && (
                    <div className="px-4 py-4 text-[12px] text-zinc-500 space-y-2 animate-fade-in">
                      <p>{t('expEmptyFolder')}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <button onClick={() => startCreate(false)} className="flex items-center gap-1.5 h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white whitespace-nowrap transition-colors"><FilePlus size={13} />{t('newFile')}</button>
                        <button onClick={() => startCreate(true)} className="flex items-center gap-1.5 h-7 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 whitespace-nowrap transition-colors"><FolderPlus size={13} />{t('expNewFolder')}</button>
                      </div>
                    </div>
                  )}
                </Collapse>
              </section>
            ) : (
              <div className="px-3 py-4 animate-fade-in">
                <div className="flex flex-col items-center text-center px-2 pt-2 pb-4">
                  <div className="size-11 rounded-xl bg-nv-active flex items-center justify-center mb-3"><FolderOpen size={22} className="text-indigo-300" /></div>
                  <p className="text-[12.5px] text-zinc-300 leading-snug">{t('expNoFolder')}</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  {onOpenFolder && (
                    <button onClick={onOpenFolder} className="flex items-center justify-center gap-2 h-8 px-3 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[12.5px] whitespace-nowrap transition-colors">
                      <FolderOpen size={14} />
                      <span className="truncate">{t('openFolder')}</span>
                      <kbd className="ms-1 px-1 rounded bg-black/20 text-[10px] font-mono hidden min-[240px]:inline">Ctrl+O</kbd>
                    </button>
                  )}
                  {onOpenFiles && (
                    <button onClick={onOpenFiles} className="flex items-center justify-center gap-2 h-8 px-3 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12.5px] whitespace-nowrap transition-colors">
                      <UploadCloud size={14} />
                      <span className="truncate">{t('openFiles')}</span>
                    </button>
                  )}
                </div>
                {recent.length > 0 && onOpenRecent && (
                  <div className="mt-5">
                    <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wide text-zinc-500 mb-1">
                      <History size={12} />{t('expRecent')}
                      <span className="flex-1" />
                      <button onClick={() => { void forgetRecentFolder(null); setRecent([]); }} title={t('expRecentClear')} aria-label={t('expRecentClear')} className="shrink-0 size-5 inline-flex items-center justify-center rounded text-zinc-500 hover:text-zinc-100 hover:bg-nv-hover motion-press"><X size={12} /></button>
                    </div>
                    {recent.map((r) => (
                      <div key={r.path} className="group flex items-center rounded hover:bg-nv-hover transition-colors min-w-0">
                        <button onClick={() => onOpenRecent(r.path)} title={r.path} className="flex-1 flex flex-col items-start px-2 py-1 text-start min-w-0">
                          <span className="text-[12.5px] text-zinc-200 truncate w-full">{r.name}</span>
                          <span className="text-[10.5px] text-zinc-500 truncate w-full">{r.path}</span>
                        </button>
                        <button onClick={() => { void forgetRecentFolder(r.path); setRecent((l) => l.filter((x) => x.path !== r.path)); }} title={t('expRecentRemove')} aria-label={`${t('expRecentRemove')}: ${r.name}`} className="shrink-0 me-1 size-5 inline-flex items-center justify-center rounded text-zinc-500 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-zinc-100 motion-press"><X size={12} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {menu && (
        <PopupMenu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={
            menu.item
              ? menuItems(menu.item)
              : [
                  ...menuItems(null),
                  ...(onOpenFolder || onOpenFiles ? ([{ separator: true }] as MenuItem[]) : []),
                  ...(onOpenFolder ? [{ label: t('openFolder'), icon: <FolderOpen size={13} />, onClick: onOpenFolder }] : []),
                  ...(onOpenFiles ? [{ label: t('openFiles'), icon: <UploadCloud size={13} />, onClick: onOpenFiles }] : [])
                ]
          }
        />
      )}
      {bulk && (
        <BulkRenameDialog
          names={bulk.map((i) => i.name)}
          siblings={visible.filter((r) => bulk[0].path && dirOf(r.node.item.path ?? '') === dirOf(bulk[0].path)).map((r) => r.node.item.name)}
          onCancel={() => setBulk(null)}
          onApply={(rows: BulkRow[]) => {
            const items = bulk;
            setBulk(null);
            for (const r of rows) { const it = items.find((i) => i.name === r.from); if (it) onRename(it, r.to); }
          }}
        />
      )}
      {viewMenu && <PopupMenu x={viewMenu.x} y={viewMenu.y} onClose={() => setViewMenu(null)} items={viewItems()} />}
    </div>
  );
};
