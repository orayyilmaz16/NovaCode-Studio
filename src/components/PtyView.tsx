import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { attachPty } from '../services/ptyBus';
import { pickCommandLine } from '../services/terminalMenu';
import { TerminalSearchBar } from './TerminalSearchBar';
import { t } from '../i18n/uiText';
import '../i18n/uiTextOpenItems';
import { joinWrapped, logicalIndexOfRow, toBufferPos, type LogicalLine } from '../services/terminalSearch';

import { bufferToText } from '../services/terminalExport';
import type { FindMatch } from '../services/terminalSearch';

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
}

const MAX_MARKS = 500;

interface Props {
  id: string;
  cwd: string;
  active: boolean;
  /** Yan yana bölünmüş görünüm: 'start' sol/başta, 'end' sağ/sonda (yalnız görünürken); varsayılan tam alan. */
  pane?: 'full' | 'start' | 'end';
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

// Çıktıdaki dosya yolları (yol:satır:sütun) ve adresler Ctrl+Tık ile açılır
const FILE_RE = /((?:[A-Za-z]:)?[\w.\\/@~-]+\.[A-Za-z0-9]{1,8}):(\d+)(?::(\d+))?/g;
const URL_RE = /https?:\/\/[^\s'")>\]]+/g;

export const PtyView: React.FC<Props> = ({ id, cwd, active, pane = 'full', shown, onFocusPane, fontSize, lineHeight, cursor, scrollback, onReady }) => {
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
    const link = x.registerLinkProvider({
      provideLinks(y, cb) {
        const text = x.buffer.active.getLine(y - 1)?.translateToString(true) ?? '';
        const out: { range: { start: { x: number; y: number }; end: { x: number; y: number } }; text: string; activate: (e: MouseEvent) => void }[] = [];
        for (const m of text.matchAll(URL_RE)) {
          out.push({ range: { start: { x: m.index! + 1, y }, end: { x: m.index! + m[0].length, y } }, text: m[0], activate: (e) => { if (e.ctrlKey || e.metaKey) window.open(m[0]); } });
        }
        for (const m of text.matchAll(FILE_RE)) {
          if (/^https?:/i.test(m[1])) continue;
          out.push({
            range: { start: { x: m.index! + 1, y }, end: { x: m.index! + m[0].length, y } }, text: m[0],
            activate: (e) => { if (e.ctrlKey || e.metaKey) window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: m[1], line: Number(m[2]), cwd: cwdRef.current } })); }
          });
        }
        cb(out);
      }
    });

    const ro = new ResizeObserver(doFit);
    ro.observe(el);
    // Tema değişince (data-theme) renkler yeniden okunur
    const mo = new MutationObserver(() => { x.options.theme = themeFromCss(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] });

    onReady?.(id, { clear: () => x.clear(), focus: () => x.focus(), scrollToCommand, getSelection: () => x.getSelection(), openSearch: () => setSearchOpen(true), getText: () => { const b = x.buffer.active; const ls = []; for (let i = 0; i < b.length; i++) { const l = b.getLine(i); ls.push({ text: l?.translateToString(!b.getLine(i + 1)?.isWrapped) ?? '', wrapped: !!l?.isWrapped }); } return bufferToText(ls); } });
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
    const rows: { text: string; wrapped: boolean }[] = [];
    if (b) for (let i = 0; i < b.length; i++) { const ln = b.getLine(i); rows.push({ text: ln?.translateToString(false) ?? '', wrapped: !!ln?.isWrapped }); }
    logical.current = joinWrapped(rows);
    return { lines: logical.current.map((l) => l.text), top: logicalIndexOfRow(logical.current, b?.viewportY ?? 0) };
  }, []);
  const reveal = useCallback((m: FindMatch | null) => {
    const x = term.current;
    if (!x) return;
    const l = m ? logical.current[m.line] : null;
    if (!m || !l) { x.clearSelection(); return; }
    const pos = toBufferPos(l, m.col);
    x.select(pos.col, pos.row, m.len); // uzunluk hücre sayısıdır; sonraki satıra taşan seçim xterm'de sarılmış satırda sürer
    const top = x.buffer.active.viewportY;
    if (pos.row < top || pos.row >= top + x.rows) x.scrollToLine(Math.max(0, pos.row - Math.floor(x.rows / 2)));
  }, []);
  const closeSearch = useCallback(() => { setSearchOpen(false); term.current?.clearSelection(); term.current?.focus(); }, []);

  return (
    <>
      <div ref={host} dir="ltr" {...(visible && pane !== 'full' ? { role: 'group', 'aria-label': t(pane === 'start' ? 'oiPaneA' : 'oiPaneB') } : {})} className={`${!visible ? 'hidden' : pane === 'full' ? 'absolute inset-0 animate-editor-in' : `absolute inset-y-0 w-1/2 animate-editor-in ${pane === 'start' ? 'start-0 border-e border-nv-border' : 'end-0'}`} px-2 py-1`} data-pty="" />
      {visible && searchOpen && <TerminalSearchBar collect={collect} reveal={reveal} onClose={closeSearch} anchor={pane === 'start' ? 'mid' : 'end'} />}
    </>
  );
};

export default PtyView;
