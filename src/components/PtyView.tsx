import { TerminalRecorder } from '../services/terminalRecord';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Terminal as XTerm, type IMarker } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';
import { attachPty } from '../services/ptyBus';
import { pickCommandLine } from '../services/terminalMenu';
import { nlRequestOf } from '../services/terminalNl';
import { TerminalSearchBar } from './TerminalSearchBar';
import { logicalIndexOfRow, toBufferSpan, type LogicalLine, type FindMatch } from '../services/terminalSearch';
import { bufferText, logicalAt, rangeText, readLogical, type BufferLike } from '../services/terminalBuffer';
import { classifyInput, commandStartRow, markBlockCommand, markBlocks, markBlockText, parseOsc133, pickMarkBlock, shouldMarkEnter, ShellBlockTracker, trimBlockTail, type MarkLike, type ShellMark } from '../services/terminalOsc';
import { readStyled, rowsToHtml, toHex, type HtmlPalette } from '../services/terminalHtml';
import type { NavDir } from '../services/terminalLayout';
import { announce } from '../services/announcer';
import { t } from '../i18n/uiText';
import '../i18n/uiTextShellInt';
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
  /** Aynı komut bloğu ANSI renkli HTML + düz metin olarak (yalnız panoya kopyalamak için; HTML'i çağıran dompurify'dan geçirir). */
  getCommandHtml: (which: 'last' | 'view') => { html: string; text: string } | null;
  /** Kabuk entegrasyonu açıkken son bitmiş komut BAŞARISIZSA (çıkış kodu ≠ 0): komut ve çıktı metni. Yoksa null. */
  getFailedBlock: () => { command: string; output: string; exit: number } | null;
  /** Seçilen bloğun komut satırı metni (istem hariç); blok yoksa null. */
  getCommandText: (which: 'last' | 'view') => string | null;
  /** Oturum kaydı (asciicast): başlat / durdur (maskelenmiş .cast metni + maskelenen yer sayısı; hiçbir şey kaydedilmediyse null) / sürüyor mu. */
  recordStart: () => void;
  recordStop: () => { cast: string; masked: number; full: boolean } | null;
  isRecording: () => boolean;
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
  /** Kabuk entegrasyonu (OSC 133) açık oturum: komut sınırı ve çıkış kodu kabuktan gelir. */
  integration?: boolean;
  /** Son bitmiş komutun çıkış kodu değişince (başarısızsa kod, değilse null). */
  onBlocks?: (id: string, info: { failedExit: number | null }) => void;
  /** Alt+Ok: komşu bölmeye geç. Geçildiyse true (tuş kabuğa gitmez), komşu yoksa false. */
  onNavigate?: (id: string, dir: NavDir) => boolean;
  /** Ayar açıksa: satır "# istek" ile bittiyse çağrılır (G71). */
  onNlCommand?: (id: string, request: string) => void;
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

/** CSS rengini (değişken, oklch…) #rrggbb'ye çözer; çözülemezse yedek. */
const resolveHex = (v: string, fallback: string): string => {
  const probe = document.createElement('span');
  probe.style.color = v || fallback;
  document.body.appendChild(probe);
  const hex = toHex(getComputedStyle(probe).color);
  probe.remove();
  return hex || fallback;
};
const paletteFromCss = (): HtmlPalette => ({
  ansi: Array.from({ length: 16 }, (_, i) => resolveHex(cssVar(`--ansi-${i}`), '#cccccc')),
  fg: resolveHex(cssVar('--color-zinc-300'), '#d4d4d4'), bg: resolveHex(cssVar('--color-nv-side'), '#1e1e1e'),
});

export const PtyView: React.FC<Props> = ({ id, cwd, active, rect, label, shown, onFocusPane, fontSize, lineHeight, cursor, scrollback, onReady, integration, onBlocks, onNavigate, onNlCommand }) => {
  const nlRef = useRef(onNlCommand); nlRef.current = onNlCommand;
  const visible = shown ?? active;
  const logical = useRef<LogicalLine[]>([]); // son aramanın mantıksal satırları (sonucu tampon konumuna çevirmek için)
  const focusRef = useRef(onFocusPane); focusRef.current = onFocusPane;
  const navRef = useRef(onNavigate); navRef.current = onNavigate;
  const blocksRef = useRef(onBlocks); blocksRef.current = onBlocks;
  const shownRef = useRef(false); shownRef.current = visible;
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

    let rec: TerminalRecorder | null = null, recAt = 0;
    const detach = attachPty(id, (d) => { rec?.push(d, Date.now()); x.write(d); });
    // Komut işaretçileri. Kabuk entegrasyonu (OSC 133) açıksa sınır ve çıkış kodu kabuktan gelir (tracker); değilse Enter'a basılan satır işaretlenir (yedek sezgi).
    // Sezgi düzeltmeleri: boş istemde Enter / Ctrl+C sonrası blok açılmaz; çok satırlı (devam istemli) komut ilk satırından işaretlenir. Kaydırma tamponundan düşenler atılır.
    const marks: { start: IMarker; end: IMarker }[] = []; // start: komutun ilk satırı, end: son satırı (çıktı sonrasında başlar)
    const heurMarks = (): ShellMark[] => marks.filter((m) => !m.start.isDisposed && !m.end.isDisposed && m.start.line >= 0).map((m) => ({ row: m.start.line, out: m.end.line + 1, done: false }));
    const decorated = new WeakSet<object>();
    let announcedFail: object | null = null;
    const onBlocksChanged = () => {
      if (!tracker) return;
      for (const f of tracker.failedMarkers()) {
        if (decorated.has(f.marker)) continue;
        decorated.add(f.marker);
        // Başarısız komut bloğu: satırın solunda ince kırmızı çizgi (görsel işaret; ekran okuyucuya ayrıca duyurulur)
        const dec = x.registerDecoration({ marker: f.marker as unknown as IMarker, x: 0, width: 1, height: 1, layer: 'top' });
        dec?.onRender((el) => { el.classList.add('term-fail-mark'); el.setAttribute('aria-hidden', 'true'); el.style.width = '3px'; el.style.pointerEvents = 'none'; });
        if (announcedFail !== f.marker && shownRef.current) { announcedFail = f.marker; announce(t('tsFailAnnounce').replace('{code}', String(f.exit))); }
      }
      blocksRef.current?.(id, { failedExit: tracker.lastFailedExit() });
    };
    const tracker = integration ? new ShellBlockTracker((off = 0) => (x.registerMarker(off) ?? undefined) as MarkLike | undefined, onBlocksChanged) : null;
    const dOsc = tracker ? x.parser.registerOscHandler(133, (data) => { const e = parseOsc133(data); if (e) tracker.onOsc(e, x.buffer.active.cursorX); return true; }) : null;
    const navRows = () => (tracker?.active ? tracker.marks() : heurMarks()).map((m) => m.row);
    const scrollToCommand = (dir: 'prev' | 'next'): boolean => {
      for (let i = marks.length - 1; i >= 0; i--) if (marks[i].start.isDisposed || marks[i].end.isDisposed) marks.splice(i, 1);
      const target = pickCommandLine(navRows(), x.buffer.active.viewportY, dir);
      if (target === null) { if (dir === 'next') { x.scrollToBottom(); return true; } return false; }
      x.scrollToLine(target);
      return true;
    };
    let typed = false; // son Enter/Ctrl+C'den beri yazı ya da geri çağırma (↑, Tab…) oldu mu
    const dData = x.onData((d) => {
      const kind = classifyInput(d);
      const enter = kind === 'enter' || (kind === 'text' && /[\r\n]$/.test(d));
      if (kind === 'text' || kind === 'recall') typed = true;
      else if (kind === 'interrupt' || kind === 'clear') typed = false;
      if (enter) {
        const b = x.buffer.active, cur = b.baseY + b.cursorY;
        const lineText = b.getLine(cur)?.translateToString(true) ?? '';
        const nl = nlRef.current ? nlRequestOf(lineText) : null;
        if (nl) nlRef.current?.(id, nl); // "# istek": kabuk satırı yorum olarak yutar; öneri sonradan satıra yazılır
        if (shouldMarkEnter(typed, lineText)) {
          if (tracker?.active) tracker.onEnter();
          else {
            const start = commandStartRow((y) => b.getLine(y)?.translateToString(true), cur, (y) => marks.some((m) => m.start.line === y));
            const m = x.registerMarker(start - cur), e = x.registerMarker(0);
            if (m && e) { marks.push({ start: m, end: e }); if (marks.length > MAX_MARKS) marks.shift(); }
          }
        }
        typed = false;
      }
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
      // Alt+Ok: bölünmüş görünümde komşu bölmeye geç (komşu yoksa tuş kabuğa gider)
      if (e.type === 'keydown' && e.altKey && !e.ctrlKey && !e.shiftKey && !e.metaKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
        const dir = e.key === 'ArrowLeft' ? 'left' : e.key === 'ArrowRight' ? 'right' : e.key === 'ArrowUp' ? 'up' : 'down';
        if (navRef.current?.(id, dir)) { e.preventDefault(); return false; }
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
    /** Seçilen bloğun çıktı satırları: entegrasyonda kabuğun işaretlerinden, değilse Enter işaretçilerinden. */
    const pick = (which: 'last' | 'view') => {
      const b = x.buffer.active, lines = readLogical(buf());
      const integ = !!(tracker?.active && tracker.marks().length);
      const blocks = markBlocks(lines, integ ? tracker!.marks() : heurMarks(), integ ? tracker!.promptRows() : undefined);
      const blk = pickMarkBlock(blocks, lines, which, b.viewportY);
      if (!blk) return null;
      const i = blocks.indexOf(blk);
      // Entegrasyonda aralık kabuktan kesin gelir; yedek sezgide alttaki boş istem satırları ayrıca atılır
      const to = integ ? blk.end : trimBlockTail(lines, blk.out, blk.end, { cursorRow: i === blocks.length - 1 ? b.baseY + b.cursorY : undefined, nextCommand: blocks[i + 1] ? lines[blocks[i + 1].first]?.text : undefined });
      return { lines, range: { from: blk.out, to: Math.max(blk.out, to) }, blk };
    };
    const getCommandOutput = (which: 'last' | 'view'): string | null => { const p = pick(which); return p ? rangeText(p.lines, p.range) : null; };
    const getCommandHtml = (which: 'last' | 'view') => {
      const p = pick(which);
      if (!p) return null;
      const text = rangeText(p.lines, p.range);
      if (!text) return { html: '', text: '' };
      let last = p.range.to - 1;
      while (last > p.range.from && p.lines[last].text.trim() === '') last--; // sondaki boş satırlar
      const from = p.lines[p.range.from].rows[0], to = p.lines[last].rows[p.lines[last].rows.length - 1] + 1;
      return { html: rowsToHtml(readStyled(buf(), from, to), paletteFromCss()), text };
    };
    const getCommandText = (which: 'last' | 'view'): string | null => { const p = pick(which); return p ? markBlockCommand(p.lines, p.blk) : null; };
    const getFailedBlock = () => {
      if (!tracker?.active) return null;
      const lines = readLogical(buf());
      const bl = markBlocks(lines, tracker.marks(), tracker.promptRows());
      const last = bl[bl.length - 1];
      if (!last || !last.done || typeof last.exit !== 'number' || last.exit === 0) return null;
      return { command: markBlockCommand(lines, last), output: markBlockText(lines, last), exit: last.exit };
    };
    onReady?.(id, { clear: () => x.clear(), focus: () => x.focus(), scrollToCommand, getSelection: () => x.getSelection(), openSearch: () => setSearchOpen(true), getText: () => bufferText(buf()), getCommandOutput, getCommandHtml, getFailedBlock, getCommandText, recordStart: () => { rec = new TerminalRecorder(Date.now()); recAt = Date.now(); }, recordStop: () => { const r = rec; rec = null; if (!r || !r.size) return null; const o = r.finish(x.cols, x.rows, recAt); return { ...o, full: r.full }; }, isRecording: () => !!rec });
    return () => {
      onReady?.(id, null);
      dOsc?.dispose();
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
