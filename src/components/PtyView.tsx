import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { attachPty } from '../services/ptyBus';
import { pickCommandLine } from '../services/terminalMenu';
import { TerminalSearchBar } from './TerminalSearchBar';
import { logicalIndexOfRow, toBufferSpan, type LogicalLine, type FindMatch } from '../services/terminalSearch';
import { bufferText, extractBlock, logicalAt, readLogical, type BufferLike } from '../services/terminalBuffer';
import { findLinks, linkTouchesRow } from '../services/terminalLinks';
import type { PaneRect } from '../services/terminalLayout';

// Gerçek terminal görünümü (xterm.js). Gecikmeli yüklenir (ayrı paket parçası); oturumu Terminal.tsx başlatır, burası yalnız çizer ve girdiyi iletir.
// Renkler uygulamanın --ansi-N değişkenlerinden okunur (koyu/açık tema uyumlu); sabit hex yok.
/** Dışarıdan (terminal menüsü) kullanılan işlemler: temizle, odakla, komutlar arası gez, seçili metni oku. */
export interface PtyHandle {
  clear: () => void;
  focus: () => void;
  /** Önceki/sonraki komutun satırına kaydırır; sonraki yoksa en alta iner. Kaydırma yapıldıysa true. */
  scrollToCommand: (dir: 'prev' | 'next') => boolean;
  getSelection: () => string;
  /** Çıktıda arama çubuğunu açar (Ctrl+F ile aynı). */
  openSearch: () => void;
  /** Kaydırma tamponunun tamamı düz metin olarak (dışa aktarma için). */
  getText: () => string;
  /**
   * Tek komutun çıktısı (komut işaretçilerinden): 'last' son komut, 'view' görünümün üstündeki komut.
   * İşaretçi yoksa null, çıktı boşsa ''. İstem + komut satırı dahil değildir.
   */
  getCommandOutput: (which: 'last' | 'view') => string | null;
}

const MAX_MARKS = 500;

interface Props {
  id: string;
  cwd: string;
  active: boolean;
  /** Bölünmüş görünümde bu terminalin alanı (kapsayıcının yüzdesi); yoksa tam alan. */
  rect?: PaneRect | null;
  /** Bölünmüş görünümde ekran okuyucuya okunan bölme adı. */
  label?: string;
  /** Görünür mü (varsayılan: active). Bölünmüş eşin odağı çalmadan görünmesi için active'ten ayrıdır. */
  shown?: boolean;
  /** Bu terminale tıklanınca/odaklanınca (bölünmüş görünümde etkin oturumu değiştirmek için). */
  onFocusPane?: (id: string) => void;
  fontSize: number;
  lineHeight: number;
  cursor: 'block' | 'bar' | 'underline';
  scrollback: number;
  onReady?: (id: string, h: PtyHandle | null) => void;
}

const cssVar = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const themeFromCss = () => {
  const a = (i: number) => cssVar(`--ansi-${i}`);
  return {
    background: cssVar('--color-nv-side'), foreground: cssVar('--color-zinc-300'), cursor: cssVar('--color-zinc-100'), cursorAccent: cssVar('--color-nv-side'),
    selectionBackground: cssVar('--selection'),
    black: a(0), red: a(1), green: a(2), yellow: a(3), blue: a(4), magenta: a(5), cyan: a(6), white: a(7),
    brightBlack: a(8), brightRed: a(9), brightGreen: a(10), brightYellow: a(11), brightBlue: a(12), brightMagenta: a(13), brightCyan: a(14), brightWhite: a(15)
  };
};

export const PtyView: React.FC<Props> = ({ id, cwd, active, rect, label, shown, onFocusPane, fontSize, lineHeight, cursor, scrollback, onReady }) => {
  const visible = shown ?? active;
  const logical = useRef<LogicalLine[]>([]); // son aramanın mantıksal satırları (sonucu tampon konumuna çevirmek için)
  const focusRef = useRef(onFocusPane); focusRef.current = onFocusPane;
  const host = useRef<HTMLDivElement>(null);
  const term = useRef<XTerm | null>(null);
  const fit = useRef<FitAddon | null>(null);
  const cwdRef = useRef(cwd);
  cwdRef.current = cwd;
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const api = window.electronAPI?.pty;
    const el = host.current;
    if (!api || !el) return;
    const x = new XTerm({
      fontFamily: cssVar('--font-mono') || 'Consolas, monospace',
      fontSize, lineHeight, cursorStyle: cursor, cursorBlink: true,
      scrollback: Math.min(Math.max(scrollback, 1000), 50000),
      theme: themeFromCss(), allowProposedApi: true, convertEol: false
    });
    const f = new FitAddon();
    x.loadAddon(f);
    x.open(el);
    term.current = x;
    fit.current = f;
    const onFocusIn = () => focusRef.current?.(id);
    x.textarea?.addEventListener('focus', onFocusIn);
    const doFit = () => { if (el.clientWidth > 20 && el.clientHeight > 20) { try { f.fit(); } catch { /* gizliyken boyut yok */ } } };
    doFit();

    const detach = attachPty(id, (d) => x.write(d));
    // Komut işaretçileri: Enter'a basılan satır işaretlenir (Ctrl+↑/↓ ile komutlar arası gezinme). Kaydırma tamponundan düşenler atılır.
    const marks: { line: number; isDisposed: boolean }[] = [];
    const markRows = () => marks.filter((m) => !m.isDisposed && m.line >= 0).map((m) => m.line);
    const scrollToCommand = (dir: 'prev' | 'next'): boolean => {
      for (let i = marks.length - 1; i >= 0; i--) if (marks[i].isDisposed) marks.splice(i, 1);
      const target = pickCommandLine(marks.map((m) => m.line), x.buffer.active.viewportY, dir);
      if (target === null) { if (dir === 'next') { x.scrollToBottom(); return true; } return false; }
      x.scrollToLine(target);
      return true;
    };
    const dData = x.onData((d) => {
      if (d === '\r') { const m = x.registerMarker(0); if (m) { marks.push(m); if (marks.length > MAX_MARKS) marks.shift(); } }
      void api.write(id, d);
    });
    // Ctrl+↑ / Ctrl+↓ kabuğa gitmez, komutlar arasında gezdirir (kabuk geçmişi için ↑/↓ olduğu gibi çalışır)
    x.attachCustomKeyEventHandler((e) => {
      // Ctrl+F (⌘+F): çıktıda ara; kabuğa gitmez
      if (e.type === 'keydown' && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setSearchOpen(true);
        return false;
      }
      if (e.type === 'keydown' && e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        scrollToCommand(e.key === 'ArrowUp' ? 'prev' : 'next');
        return false;
      }
      return true;
    });
    const dResize = x.onResize(({ cols, rows }) => { void api.resize(id, cols, rows); });
    void api.resize(id, x.cols, x.rows);

    // Ctrl+Tık: dosya yolu → editörde aç, adres → tarayıcı/önizleme
    // Sarılmış (birden çok satıra bölünen) yollar da bağlantıdır: arama mantıksal satır üzerinde, konumlar hücre bazlıdır (geniş karakterlerden sonra kaymaz)
    const link = x.registerLinkProvider({
      provideLinks(y, cb) {
        const l = logicalAt(x.buffer.active as unknown as BufferLike, y - 1);
        if (!l) { cb(undefined); return; }
        cb(findLinks(l).filter((k) => linkTouchesRow(k, y)).map((k) => ({
          range: { start: k.start, end: k.end }, text: k.text,
          activate: (e: MouseEvent) => {
            if (!(e.ctrlKey || e.metaKey)) return;
            if (k.kind === 'url') window.open(k.text);
            else window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: k.path, line: k.line, cwd: cwdRef.current } }));
          }
        })));
      }
    });

    const ro = new ResizeObserver(doFit);
    ro.observe(el);
    // Tema değişince (data-theme) renkler yeniden okunur
    const mo = new MutationObserver(() => { x.options.theme = themeFromCss(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] });

    const buf = () => x.buffer.active as unknown as BufferLike;
    const getCommandOutput = (which: 'last' | 'view'): string | null => {
      const b = x.buffer.active;
      return extractBlock(readLogical(buf()), markRows(), { which, viewportY: b.viewportY, cursorRow: b.baseY + b.cursorY });
    };
    onReady?.(id, { clear: () => x.clear(), focus: () => x.focus(), scrollToCommand, getSelection: () => x.getSelection(), openSearch: () => setSearchOpen(true), getText: () => bufferText(buf()), getCommandOutput });
    return () => {
      onReady?.(id, null);
      x.textarea?.removeEventListener('focus', onFocusIn);
      ro.disconnect(); mo.disconnect(); link.dispose(); dData.dispose(); dResize.dispose(); detach();
      x.dispose();
      term.current = null; fit.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Ayarlar değişince yazı tipi / imleç / satır yüksekliği canlı güncellenir
  useEffect(() => {
    const x = term.current;
    if (!x) return;
    x.options.fontSize = fontSize;
    x.options.lineHeight = lineHeight;
    x.options.cursorStyle = cursor;
    try { fit.current?.fit(); } catch { /* gizli */ }
  }, [fontSize, lineHeight, cursor]);

  // Görünür olunca boyutu yeniden hesapla ve odaklan
  useEffect(() => {
    if (!active) return;
    const tm = window.setTimeout(() => { try { fit.current?.fit(); } catch { /* gizli */ } term.current?.focus(); }, 30);
    return () => window.clearTimeout(tm);
  }, [active]);

  // Arama: tampondaki tüm satırlar okunur (kaydırma dahil); sonuç xterm seçimiyle gösterilir
  // Sarılmış satırlar tek mantıksal satırda aranır (sınırı kesen eşleşme kaçmaz); sonuç tampon satır/sütununa geri çevrilir.
  const collect = useCallback(() => {
    const b = term.current?.buffer.active;
    logical.current = b ? readLogical(b as unknown as BufferLike) : [];
    return { lines: logical.current.map((l) => l.text), top: logicalIndexOfRow(logical.current, b?.viewportY ?? 0) };
  }, []);
  const reveal = useCallback((m: FindMatch | null) => {
    const x = term.current;
    if (!x) return;
    const l = m ? logical.current[m.line] : null;
    if (!m || !l) { x.clearSelection(); return; }
    const pos = toBufferSpan(l, m.col, m.len, x.cols); // geniş karakterlerde hücre bazlı başlangıç ve uzunluk
    x.select(pos.col, pos.row, pos.length);
    const top = x.buffer.active.viewportY;
    if (pos.row < top || pos.row >= top + x.rows) x.scrollToLine(Math.max(0, pos.row - Math.floor(x.rows / 2)));
  }, []);
  const closeSearch = useCallback(() => { setSearchOpen(false); term.current?.clearSelection(); term.current?.focus(); }, []);

  // Bölünmüşse kapsayıcının yüzdesiyle konumlanır (mantıksal başlangıç: RTL'de ilk bölme sağdadır); arama çubuğu kendi bölmesinin içindedir.
  const style: React.CSSProperties | undefined = rect ? { insetInlineStart: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.w}%`, height: `${rect.h}%` } : undefined;
  return (
    <div
      {...(visible && rect ? { role: 'group', 'aria-label': label } : {})}
      className={`${!visible ? 'hidden' : rect ? 'absolute' : 'absolute inset-0'} animate-editor-in`}
      style={style}
    >
      <div ref={host} dir="ltr" className="absolute inset-0 px-2 py-1" data-pty="" />
      {visible && searchOpen && <TerminalSearchBar collect={collect} reveal={reveal} onClose={closeSearch} anchor="end" />}
    </div>
  );
};

export default PtyView;
