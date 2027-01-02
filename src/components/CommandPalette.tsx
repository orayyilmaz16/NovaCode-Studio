import React, { useEffect, useMemo, useRef, useState } from 'react';
import { loadRecent, orderByRecent } from '../services/recentFiles';
import { loadRecentCommands, orderCommands, pushRecentCommand } from '../services/recentCommands';
import { Palette, ChevronRight, Hash, Bookmark, Search as SearchIcon, Terminal, X, Braces, Box, Type, ListOrdered, Package, Variable } from 'lucide-react';
import { t } from '../i18n/uiText';
import { baseName } from '../services/lang';
import { bookmarkEntries, loadBookmarks } from '../services/bookmarks';
import { FileTypeIcon } from './FileTypeIcon';
import '../i18n/uiTextTheme'; // taşınan metinler (gecikmeli sözlük)
import '../i18n/uiTextExplorerNav'; // "dosya:satır" metni (gecikmeli sözlük)
import { parseFileLine } from '../services/quickOpenQuery';
import { Sym, kindGroup, parseSymbolQuery, searchSymbols, validSymbolQuery } from '../services/symbolSearch';

// Tür simgesi (GZ9): işlev { }, sınıf kutu, tür T, enum liste, modül paket, değişken
const SYM_ICON = { function: <Braces size={13} />, class: <Box size={13} />, type: <Type size={13} />, enum: <ListOrdered size={13} />, module: <Package size={13} />, var: <Variable size={13} /> } as const;
const symIcon = (kind: string) => { const g = kindGroup(kind); return g ? SYM_ICON[g] : <Hash size={13} />; };
import { useFocusTrap } from '../services/useFocusTrap';

export interface PaletteCommand {
  id: string;
  label: string;
  shortcut?: string;
  run: () => void;
}

interface Props {
  /** '' dosya, '>' komut, ':' satır, '*' yer imleri, '#' çalışma alanı sembolleri */
  initial: '' | '>' | ':' | '*' | '#';
  rootPath: string | null;
  commands: PaletteCommand[];
  fallbackFiles: string[];
  onOpenFile: (path: string) => void;
  onGoToLine: (line: number) => void;
  /** Yer imi seçilince: dosyayı aç ve satıra git. */
  onOpenAt?: (path: string, line: number) => void;
  onClose: () => void;
  /** Hızlı giriş konumu: true ise ekranın üstünden biraz aşağıda ortalanır */
  centered?: boolean;
  /** Tema seçici modu: verilirse palet tema listesi gösterir; ok tuşlarıyla gezilirken tema CANLI uygulanır, Esc geri alır. */
  themes?: { id: string; label: string; ext?: string }[];
  currentTheme?: string;
  onThemePreview?: (id: string) => void;
  onThemeRevert?: () => void;
}

// Basit bulanık eşleşme: harfler sırayla geçmeli; ardışık ve kelime başı eşleşmeler daha yüksek puan alır.
function score(text: string, q: string): number {
  if (!q) return 1;
  const a = text.toLowerCase();
  const b = q.toLowerCase();
  let i = 0;
  let s = 0;
  let prev = -2;
  for (const ch of b) {
    const j = a.indexOf(ch, i);
    if (j < 0) return 0;
    s += 1 + (j === prev + 1 ? 2 : 0) + (j === 0 || /[\\/._\- ]/.test(a[j - 1]) ? 2 : 0);
    prev = j;
    i = j + 1;
  }
  return s - a.length * 0.01;
}

type Item = { key: string; icon: React.ReactNode; label: string; detail?: string; right?: string; run: () => void };

export const CommandPalette: React.FC<Props> = ({ initial, rootPath, commands, fallbackFiles, onOpenFile, onGoToLine, onOpenAt, onClose, centered, themes, currentTheme, onThemePreview, onThemeRevert }) => {
  const [query, setQuery] = useState<string>(initial);
  const [sel, setSel] = useState(0);
  const [files, setFiles] = useState<string[]>(fallbackFiles);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, true, onClose); // Tab palet içinde döner, Esc her yerde kapatır (odak girişten çıksa da), kapanınca odak çağırana döner

  useEffect(() => { inputRef.current?.focus(); }, []);
  // Başlığın sürükleme bölgesi işletim sistemi düzeyindedir; palet üstüne bindiği için açıkken kapatılır (aksi halde X ve tıklamalar yutulur)
  useEffect(() => {
    document.documentElement.setAttribute('data-overlay-open', '');
    return () => document.documentElement.removeAttribute('data-overlay-open');
  }, []);
  useEffect(() => {
    let alive = true;
    void window.electronAPI?.search?.files().then((r) => { if (alive && r.files.length) setFiles(r.files); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  const themeMode = !!themes;
  const mode: '' | '>' | ':' | '*' | '#' | 'theme' = themeMode ? 'theme' : query.startsWith('>') ? '>' : query.startsWith(':') ? ':' : query.startsWith('*') ? '*' : query.startsWith('#') ? '#' : '';
  const q = themeMode ? query.trim() : mode ? query.slice(1).trim() : query.trim();
  // Çalışma alanı sembolleri (G63): '#' + ad; yazmayı bekler (250 ms), yeni sorgu eskisini geçersiz kılar
  const [syms, setSyms] = useState<Sym[]>([]);
  useEffect(() => {
    if (mode !== '#' || !validSymbolQuery(parseSymbolQuery(q).name)) { setSyms([]); return; }
    let live = true;
    const h = window.setTimeout(() => { void searchSymbols(q).then((r) => { if (live) setSyms(r); }); }, 250);
    return () => { live = false; window.clearTimeout(h); };
  }, [mode, q]);
  const committed = useRef(false);
  const touched = useRef(false);

  const items = useMemo<Item[]>(() => {
    const norm = (p: string) => p.split('\\').join('/');
    const rel = (p: string) => {
      const r = rootPath ? norm(rootPath).replace(/\/+$/, '') + '/' : '';
      return r && norm(p).startsWith(r) ? norm(p).slice(r.length) : norm(p);
    };
    if (mode === 'theme') {
      return (themes ?? [])
        .map((th) => ({ th, s: Math.max(score(th.label, q), score(th.ext ?? '', q) * 0.5) }))
        .filter((x) => x.s > 0)
        .map(({ th }) => ({ key: th.id, icon: <Palette size={13} />, label: th.label, detail: th.ext, right: th.id === currentTheme ? '✓' : '', run: () => { committed.current = true; onThemePreview?.(th.id); } }));
    }
    if (mode === '>') {
      return (q ? commands : orderCommands(commands, loadRecentCommands()))
        .map((c) => ({ c, s: score(c.label, q) }))
        .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 50)
        .map(({ c }) => ({ key: c.id, icon: <Terminal size={13} />, label: c.label, right: c.shortcut, run: () => { pushRecentCommand(c.id); c.run(); } }));
    }
    if (mode === '#') {
      if (!validSymbolQuery(parseSymbolQuery(q).name)) return [{ key: 'symhint', icon: <Hash size={13} />, label: t('cpSymHint'), detail: t('cpSymFilter'), run: () => undefined }];
      return syms.map((s) => ({ key: `${s.rel}:${s.line}:${s.name}`, icon: symIcon(s.kind), label: s.name, detail: `${s.rel}:${s.line}`, right: s.kind, run: () => (onOpenAt ? onOpenAt(s.path, s.line) : onOpenFile(s.path)) }));
    }
    if (mode === '*') {
      const all = bookmarkEntries(loadBookmarks());
      if (!all.length) return [{ key: 'none', icon: <Bookmark size={13} />, label: t('cpBookmarksNone'), run: () => undefined }];
      return all
        .map((b) => ({ b, s: score(`${baseName(b.path)} ${rel(b.path)}`, q) }))
        .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 50)
        .map(({ b }) => ({ key: `${b.path}:${b.line}`, icon: <Bookmark size={13} />, label: `${baseName(b.path)}:${b.line}`, detail: rel(b.path), run: () => (onOpenAt ? onOpenAt(b.path, b.line) : onOpenFile(b.path)) }));
    }
    if (mode === ':') {
      const n = parseInt(q, 10);
      return [{ key: 'line', icon: <Hash size={13} />, label: Number.isFinite(n) ? t('cpGoLineN').replace('{n}', String(n)) : t('cpGoLineHint'), run: () => { if (Number.isFinite(n)) onGoToLine(n); } }];
    }
    // Boş sorguda son açılanlar önde (sıralama değişmez, yalnız başa alınır); sorgu varsa puanlama aynı kalır
    // "dosya:satır" yazımı: ad kısmı eşleşir, seçilince satıra gidilir
    const fl = parseFileLine(q);
    const fq = fl.name;
    const goLine = fl.line;
    const pool = fq ? files : orderByRecent(files, loadRecent());
    return pool
      .map((f) => ({ f, s: score(rel(f), fq) + (score(baseName(f), fq) > 0 ? 3 : 0) }))
      .filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 50)
      .map(({ f }) => ({ key: f, icon: <FileTypeIcon name={baseName(f)} size={14} />, label: baseName(f), detail: rel(f), right: goLine ? t('cpFileLineGo').replace('{n}', String(goLine)) : undefined, run: () => (goLine && onOpenAt ? onOpenAt(f, goLine) : onOpenFile(f)) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, q, commands, files, rootPath, themes, currentTheme, syms]);

  useEffect(() => { setSel(0); }, [query]);

  // Tema modu: gezilen satırdaki tema canlı uygulanır; Enter olmadan kapanırsa özgün tema geri yüklenir
  useEffect(() => {
    if (mode === 'theme' && touched.current && items[sel]) onThemePreview?.(items[sel].key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, mode]);
  useEffect(() => () => { if (themeMode && !committed.current) onThemeRevert?.(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { listRef.current?.querySelector('[data-sel="true"]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const accept = (i: Item | undefined) => {
    if (!i) return;
    onClose();
    i.run();
  };

  return (
    <div className="fixed inset-0 z-[200] app-no-drag" onMouseDown={onClose}>
      <div
        ref={panelRef}
        className={`cp-panel float-card app-no-drag absolute left-1/2 -translate-x-1/2 ${centered ? 'top-[28vh]' : 'top-[calc(var(--frame)+4px)]'} w-[min(600px,92vw)] rounded-[var(--r-lg)] border bg-nv-side overflow-hidden`}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={t('cpTitle')}
      >
        <div className="flex items-center gap-2 px-3 h-10 border-b border-zinc-700/70">
          {mode === '>' ? <ChevronRight size={14} className="text-zinc-500" /> : <SearchIcon size={14} className="text-zinc-500" />}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.preventDefault(); // kapatmayı odak tuzağı yapar (tek yol)
              else if (e.key === 'ArrowDown') { e.preventDefault(); touched.current = true; setSel((s) => Math.min(items.length - 1, s + 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); touched.current = true; setSel((s) => Math.max(0, s - 1)); }
              else if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); accept(items[sel]); }
            }}
            placeholder={themeMode ? t('cpThemePlaceholder') : t('cpPlaceholder')}
            aria-label={t('cpTitle')}
            className="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-zinc-100 placeholder:text-zinc-500"
          />
          <button type="button" onClick={onClose} title={t('layoutClose')} aria-label={t('layoutClose')} className="cp-close size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">
            <X size={16} />
          </button>
        </div>
        <div ref={listRef} className="cp-list overflow-y-auto py-1">
          {items.length === 0 && <div className="px-3 py-3 text-[12px] text-zinc-500">{t('cpNoResults')}</div>}
          {items.map((it, i) => (
            <button
              key={it.key}
              data-sel={i === sel}
              onMouseMove={() => { if (sel !== i) { touched.current = true; setSel(i); } }}
              onClick={() => accept(it)}
              className={`cp-item w-full flex items-center gap-2 px-3 h-7 text-left text-[13px] ${i === sel ? 'bg-nv-hover text-zinc-100' : 'text-zinc-300'}`}
            >
              <span className="text-zinc-500 shrink-0">{it.icon}</span>
              <span className="truncate min-w-0 shrink-0 max-w-[60%]">{it.label}</span>
              {it.detail && <span className={`cp-detail truncate min-w-0 text-[11px] ${i === sel ? 'text-zinc-400' : 'text-zinc-500'}`}>{it.detail}</span>}
              {it.right && <kbd className="cp-kbd ml-auto shrink-0 px-1.5 rounded bg-zinc-800 text-[10px] text-zinc-400 font-mono">{it.right}</kbd>}
            </button>
          ))}
        </div>
        <div className="cp-hints flex gap-3 px-3 min-h-6 items-center border-t border-zinc-700/70 text-[10px] text-zinc-500 overflow-hidden whitespace-nowrap">
          <span className="truncate">{t('cpHintFiles')}</span>
          <span className="truncate">{'> '}{t('cpHintCommands')}</span>
          <span className="truncate">{': '}{t('cpHintLine')}</span>
          <span className="truncate">{'# '}{t('cpHintSymbol')}</span>
        </div>
      </div>
    </div>
  );
};
