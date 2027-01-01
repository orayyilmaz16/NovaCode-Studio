// Etkin Monaco düzenleyicisine köprü: komut paleti, menüler ve yapay zekâ düzenleyiciye buradan ulaşır.
// Düzenleyici EditorArea içinde kaydedilir; yoksa işlevler sessizce boş döner.
import { changedLines, createFormattedMemo, externalExt, formatDetailed, formatExternal, minimalEdit, prettierParserFor, type FormatResult } from './formatter';
import { loadProjectConfig } from './formatConfig';
import { setFormatState } from './formatStatus';
import { LINE_TRANSFORMS, lineSpan, transformText, type TransformId } from './textTransforms';
import { trackIndentConversion, type IndentModel } from './indentUndo';

type Ed = {
  getModel: () => {
    getValueInRange: (r: unknown) => string; getLanguageId: () => string; getEOL?: () => string; pushEOL?: (eol: number) => void;
    getOptions?: () => { tabSize: number; insertSpaces: boolean };
    updateOptions?: (o: { tabSize?: number; insertSpaces?: boolean }) => void;
    detectIndentation?: (defaultInsertSpaces: boolean, defaultTabSize: number) => void;
    getAlternativeVersionId?: () => number;
    onDidChangeContent?: (cb: () => void) => { dispose: () => void };
    getLineMaxColumn?: (line: number) => number;
    getLineCount?: () => number;
    getWordAtPosition?: (p: { lineNumber: number; column: number }) => { startColumn: number; endColumn: number } | null;
  } | null;
  getSelection: () => (unknown & { isEmpty: () => boolean; startLineNumber?: number; endLineNumber?: number; endColumn?: number }) | null;
  getPosition: () => { lineNumber: number; column: number } | null;
  executeEdits: (src: string, edits: unknown[]) => boolean;
  revealLineInCenter: (line: number) => void;
  setPosition: (p: { lineNumber: number; column: number }) => void;
  focus: () => void;
  getValue?: () => string;
  trigger: (src: string, id: string, payload?: unknown) => void;
  getContribution: (id: string) => { insert?: (tpl: string) => void } | null;
  getAction?: (id: string) => { run: () => Promise<void> } | null;
  getRawOptions?: () => { cursorSmoothCaretAnimation?: string; smoothScrolling?: boolean };
  updateOptions?: (o: Record<string, unknown>) => void;
  getScrollTop?: () => number;
  getScrollLeft?: () => number;
  setScrollPosition?: (p: { scrollTop?: number; scrollLeft?: number }, type?: number) => void;
  onDidScrollChange?: (cb: () => void) => { dispose: () => void };
  getVisibleRanges?: () => { startLineNumber: number; endLineNumber: number }[];
  getTopForLineNumber?: (line: number) => number;
  getScrollHeight?: () => number;
};

let editor: Ed | null = null;

// Kaydırma dinleyicileri (Markdown önizlemesi eşzamanlı kaydırma): etkin düzenleyicide üstte görünen satır bildirilir.
export interface EditorScrollInfo { line: number; atEnd: boolean }
const scrollFns = new Set<(i: EditorScrollInfo) => void>();
let scrollSub: { dispose: () => void } | null = null;
function emitScroll() {
  if (!scrollFns.size || !editor) return;
  try {
    const r = editor.getVisibleRanges?.()?.[0];
    if (!r) return;
    const total = editor.getModel()?.getLineCount?.() ?? 0;
    const info = { line: r.startLineNumber, atEnd: total > 0 && r.endLineNumber >= total };
    for (const fn of [...scrollFns]) fn(info);
  } catch { /* düzenleyici kapanmış */ }
}
function bindScroll() {
  try { scrollSub?.dispose(); } catch { /* kapanmış */ }
  scrollSub = editor?.onDidScrollChange ? editor.onDidScrollChange(emitScroll) : null;
}
/** Etkin düzenleyicinin kaydırmasını dinler; ilk çağrıda mevcut konumu da bildirir. */
export function onEditorScroll(fn: (i: EditorScrollInfo) => void): () => void {
  scrollFns.add(fn);
  emitScroll();
  return () => { scrollFns.delete(fn); };
}

/**
 * Düzenleyiciyi verilen (kesirli) satır en üstte olacak şekilde anında kaydırır; `atEnd` ise en alta. İmleci ve odağı değiştirmez.
 * Markdown önizlemesinden editöre ters kaydırma için (döngüyü mdOutline.mdScrollGuard keser). Düzenleyici/destek yoksa false.
 */
export function scrollEditorToLine(line: number, atEnd = false): boolean {
  const ed = editor;
  try {
    if (!ed?.setScrollPosition || !Number.isFinite(line)) return false;
    if (atEnd && ed.getScrollHeight) { ed.setScrollPosition({ scrollTop: ed.getScrollHeight() }, 1); return true; }
    if (!ed.getTopForLineNumber) return false;
    const l = Math.max(1, Math.floor(line));
    const a = ed.getTopForLineNumber(l);
    const b = ed.getTopForLineNumber(l + 1);
    ed.setScrollPosition({ scrollTop: a + (b - a) * Math.min(1, Math.max(0, line - l)) }, 1); // 1 = ScrollType.Immediate
    return true;
  } catch { return false; }
}

export function setActiveEditor(ed: unknown) {
  const next = (ed as Ed) || null;
  if (next === editor) return;
  editor = next;
  bindScroll();
}
/** Kapanan düzenleyici hâlâ etkin sayılıyorsa bırakır (bölünmüş editörde öteki grup devralır). */
/** Etkin düzenleyici (yeniden adlandırma önizlemesi gibi Monaco'ya özgü işler için); yoksa null. */
export const getActiveEditorRaw = (): unknown => editor;
export function releaseActiveEditor(ed: unknown) {
  if (editor === (ed as Ed)) { editor = null; bindScroll(); }
}

/** İmlecin altındaki sözcük (seçim yoksa); yoksa boş. */
export function getWordAtCursor(): string {
  try {
    const pos = editor?.getPosition(); const m = editor?.getModel();
    const w = pos && m ? m.getWordAtPosition?.(pos) : null;
    return pos && m && w ? m.getValueInRange({ startLineNumber: pos.lineNumber, startColumn: w.startColumn, endLineNumber: pos.lineNumber, endColumn: w.endColumn }).slice(0, 80) : '';
  } catch { return ''; }
}

export function getSelectedText(): string {
  try {
    const sel = editor?.getSelection();
    if (!editor || !sel || sel.isEmpty()) return '';
    return (editor.getModel()?.getValueInRange(sel) ?? '').slice(0, 20000);
  } catch {
    return '';
  }
}

/** Seçimi (yoksa imleç konumunu) verilen metinle değiştirir. */
export function replaceSelection(text: string): boolean {
  if (!editor) return false;
  try {
    const sel = editor.getSelection();
    if (!sel) return false;
    editor.executeEdits('nova-ai', [{ range: sel, text, forceMoveMarkers: true }]);
    editor.focus();
    return true;
  } catch {
    return false;
  }
}

/** Etkin belgenin satır sonu: 'LF' | 'CRLF' (editör yoksa null). */
export function getEol(): 'LF' | 'CRLF' | null {
  try {
    const e = editor?.getModel()?.getEOL?.();
    return e === '\r\n' ? 'CRLF' : e === '\n' ? 'LF' : null;
  } catch {
    return null;
  }
}

/** Satır sonunu değiştirir (Monaco TextModel.pushEOL: 0 = LF, 1 = CRLF); geri alınabilir bir düzenleme olarak işlenir. */
export function setEol(kind: 'LF' | 'CRLF'): boolean {
  try {
    const m = editor?.getModel();
    if (!m?.pushEOL) return false;
    m.pushEOL(kind === 'CRLF' ? 1 : 0);
    return true;
  } catch {
    return false;
  }
}

/** Etkin belgenin girinti ayarı (editör yoksa null). */
export function getIndent(): { insertSpaces: boolean; tabSize: number } | null {
  try {
    const o = editor?.getModel()?.getOptions?.();
    return o ? { insertSpaces: !!o.insertSpaces, tabSize: o.tabSize } : null;
  } catch {
    return null;
  }
}

/** Girinti ayarını yalnız bu belge için değiştirir (metne dokunmaz). */
export function setIndent(o: { insertSpaces?: boolean; tabSize?: number }): boolean {
  try {
    const m = editor?.getModel();
    if (!m?.updateOptions) return false;
    m.updateOptions({ ...(o.tabSize ? { tabSize: Math.max(1, Math.min(16, Math.floor(o.tabSize))) } : {}), ...(o.insertSpaces === undefined ? {} : { insertSpaces: o.insertSpaces }) });
    return true;
  } catch {
    return false;
  }
}

/** Dosyadaki girintiye bakarak boşluk/sekme ve genişliği algılar (algılanamazsa verilen varsayılan kalır). */
export function detectIndent(defaults: { insertSpaces: boolean; tabSize: number }): boolean {
  try {
    const m = editor?.getModel();
    if (!m?.detectIndentation) return false;
    m.detectIndentation(defaults.insertSpaces, defaults.tabSize);
    return true;
  } catch {
    return false;
  }
}

/** Girintiyi metin üzerinde çevirir (geri alınabilir tek düzenleme): Monaco'nun kendi eylemi, belgenin güncel genişliğini kullanır. */
export function convertIndent(to: 'spaces' | 'tabs') {
  const id = to === 'spaces' ? 'editor.action.indentationToSpaces' : 'editor.action.indentationToTabs';
  const m = editor?.getModel();
  // Geri alınca girinti seçeneği de eski değerine döner (indentTools.trackIndentConversion); model yüzeyi eksikse yalnız eylem çalışır.
  if (m?.getOptions && m.updateOptions && m.getAlternativeVersionId && m.onDidChangeContent) void trackIndentConversion(m as unknown as IndentModel, () => runMonacoAction(id));
  else runMonacoAction(id);
}

/**
 * Satır/metin dönüştürücüsünü etkin düzenleyiciye uygular (tek geri alma adımı). Satır işleri seçimi tam satırlara genişletir,
 * seçim yoksa tüm belgeyi işler; harf/biçim dönüşümleri seçime (yoksa imlecin kelimesine) uygulanır. Değişiklik yoksa dokunmaz.
 */
export function transformActive(id: TransformId): boolean {
  const ed = editor;
  try {
    const m = ed?.getModel();
    const sel = ed?.getSelection();
    if (!ed || !m || !sel) return false;
    let range: Record<string, number> | null = null;
    if (LINE_TRANSFORMS.has(id)) {
      const doc = m.getLineCount?.() ?? 1;
      const span = sel.isEmpty() ? { from: 1, to: doc } : lineSpan(sel.startLineNumber ?? 1, sel.endLineNumber ?? 1, sel.endColumn ?? 1);
      range = { startLineNumber: span.from, startColumn: 1, endLineNumber: span.to, endColumn: m.getLineMaxColumn?.(span.to) ?? 1 };
    } else if (!sel.isEmpty()) {
      range = sel as unknown as Record<string, number>;
    } else {
      const pos = ed.getPosition();
      const w = pos ? m.getWordAtPosition?.(pos) : null;
      if (pos && w) range = { startLineNumber: pos.lineNumber, startColumn: w.startColumn, endLineNumber: pos.lineNumber, endColumn: w.endColumn };
    }
    if (!range) return false;
    const before = m.getValueInRange(range);
    const after = transformText(id, before);
    if (after === before.replace(/\r\n/g, '\n')) return false;
    ed.executeEdits('nova-transform', [{ range, text: after }]);
    ed.focus();
    return true;
  } catch {
    return false;
  }
}

export function goToLine(line: number) {
  if (!editor || !Number.isFinite(line)) return;
  const p = { lineNumber: Math.max(1, Math.floor(line)), column: 1 };
  editor.setPosition(p);
  editor.revealLineInCenter(p.lineNumber);
  editor.focus();
}

/** Monaco eylemi çalıştırır (ör. 'editor.action.quickOutline'). Belge biçimlendirme Prettier'a yönlenir (Monaco'da yalnız yedek). */
export function runEditorAction(id: string) {
  if (!editor) return;
  if (id === 'editor.action.formatDocument') { void formatActiveDocument(); return; }
  runMonacoAction(id);
}

function runMonacoAction(id: string): Promise<void> | void {
  if (!editor) return;
  try {
    editor.focus();
    const action = editor.getAction?.(id);
    if (action) return action.run().catch(() => undefined);
    editor.trigger('nova-menu', id); // undo, redo, expandLineSelection gibi doğrudan komutlar
  } catch { /* eylem yok */ }
}

// Prettier'ın ihtiyaç duyduğu model parçaları (Ed.getModel dar tutulur; burada genişletilir)
interface FmtModel {
  uri: { path: string };
  getValue: () => string;
  getOffsetAt: (p: { lineNumber: number; column: number }) => number;
  getPositionAt: (o: number) => { lineNumber: number; column: number };
  getFullModelRange: () => unknown;
  getOptions: () => { tabSize: number; insertSpaces: boolean };
}

/**
 * Biçimlendirilmiş metni düzenleyiciye uygular: yalnız değişen aralık yazılır (tek geri alma adımı), imleç Prettier'ın
 * eşlediği konuma konur, kaydırma olduğu yerde kalır. Sırasında yumuşak imleç ve yumuşak kaydırma kapatılır; imleç satır başına
 * ya da başka satıra "kaymaz", animasyon görünmez. Ayar kısa süre sonra eski değerine döner.
 */
function applyFormatted(model: FmtModel, before: string, res: FormatResult) {
  const ed = editor;
  const e = minimalEdit(before, res.text);
  if (!ed || !e) return;
  const raw = ed.getRawOptions?.();
  const top = ed.getScrollTop?.();
  const left = ed.getScrollLeft?.();
  ed.updateOptions?.({ cursorSmoothCaretAnimation: 'off', smoothScrolling: false });
  const from = model.getPositionAt(e.start);
  const to = model.getPositionAt(e.end);
  ed.executeEdits('nova-format', [{ range: { startLineNumber: from.lineNumber, startColumn: from.column, endLineNumber: to.lineNumber, endColumn: to.column }, text: e.text }]);
  ed.setPosition(model.getPositionAt(res.cursorOffset));
  if (top !== undefined) ed.setScrollPosition?.({ scrollTop: top, scrollLeft: left }, 1); // 1 = ScrollType.Immediate
  setTimeout(() => ed.updateOptions?.({ cursorSmoothCaretAnimation: raw?.cursorSmoothCaretAnimation ?? 'off', smoothScrolling: raw?.smoothScrolling ?? false }), 250);
}

/** Biçimlendirme ayarları: App kaydeder (Ayarlar bağlamı bu modülden bağımsız kalır); proje ayar dosyası verilen alanları ezer. */
export interface FormatSettings {
  printWidth?: number; semi?: boolean; singleQuote?: boolean; trailingComma?: 'all' | 'es5' | 'none'; useProjectConfig?: boolean;
  /** 'prettier' (varsayılan, yerleşik) | 'biome' | 'black' (DL2b; PATH'teki araç, yalnız güvenilen klasör). */
  formatter?: string;
}
let formatSettings: () => FormatSettings = () => ({});
// Zaten biçimlendirilmiş (metin + ayar aynı) dosya bir daha biçimlendirilmez: gösterge "Zaten biçimli" der, Prettier çalışmaz
const formattedMemo = createFormattedMemo();
export const registerFormatSettings = (fn: () => FormatSettings) => { formatSettings = fn; };

/**
 * Etkin düzenleyicideki belgeyi biçimlendirir ve son metni döndürür.
 * Önce Prettier (imleç konumu korunur, tek geri alma adımı); dil desteklenmiyorsa Monaco biçimlendiricisi.
 * Düzenleyici yoksa, biçimlendirici yoksa, sözdizimi hatası olursa ya da süre aşılırsa null döner
 * (çağıran kayıt akışını bozmadan olduğu gibi kaydeder). Durum çubuğu simgesi için `formatStatus` güncellenir.
 */
export async function formatActiveDocument(timeoutMs = 3000): Promise<string | null> {
  if (!editor) return null;
  try {
    const model = editor.getModel() as unknown as FmtModel | null;
    if (model?.uri?.path && (prettierParserFor(model.uri.path) || externalExt(formatSettings().formatter, model.uri.path))) {
      const before = model.getValue();
      const pos = editor.getPosition();
      const fs = formatSettings();
      const project = fs.useProjectConfig === false ? null : await loadProjectConfig(model.uri.path);
      const key = JSON.stringify([fs, model.getOptions(), project]);
      if (model.getValue() === before && formattedMemo.has(model.uri.path, before, key)) {
        setFormatState('clean', { lines: 0 }); // zaten biçimli: Prettier'ı tekrar çalıştırma
        return before;
      }
      setFormatState('busy');
      const res = await Promise.race([
        (externalExt(fs.formatter, model.uri.path)
          ? formatExternal(before, model.uri.path, fs.formatter as string, pos ? model.getOffsetAt(pos) : 0)
          : formatDetailed(before, model.uri.path, {
          ...model.getOptions(), cursorOffset: pos ? model.getOffsetAt(pos) : 0,
          printWidth: fs.printWidth, semi: fs.semi, singleQuote: fs.singleQuote, trailingComma: fs.trailingComma, project
        })),
        new Promise<{ ok: false; reason: 'timeout' }>((r) => setTimeout(() => r({ ok: false, reason: 'timeout' }), timeoutMs))
      ]);
      if (!res.ok) { // hata ya da süre: dosyaya dokunma; nedeni (ve sözdizimi hatasının satırını) göstergeye bildir
        setFormatState('error', { reason: res.reason === 'unsupported' ? 'other' : res.reason, line: 'line' in res ? res.line : undefined });
        return null;
      }
      // Biçimlendirme sürerken kullanıcı yazdıysa eski sonucu uygulama
      if (model.getValue() !== before) { setFormatState('idle'); return null; }
      applyFormatted(model, before, res);
      formattedMemo.set(model.uri.path, res.text, key);
      const lines = changedLines(before, res.text);
      setFormatState(lines === 0 ? 'clean' : 'done', { lines });
      return res.text;
    }
    const action = editor.getAction?.('editor.action.formatDocument');
    if (!action) return null;
    setFormatState('busy');
    await Promise.race([action.run(), new Promise<void>((_, rej) => setTimeout(() => rej(new Error('timeout')), timeoutMs))]);
    setFormatState('done', {});
    return editor.getValue?.() ?? null;
  } catch {
    setFormatState('error', { reason: 'other' });
    return null;
  }
}

/** Seçimi panoya kopyalar (kes = true ise siler). */
export function copySelection(cut = false) {
  const text = getSelectedText();
  if (!text) return;
  void navigator.clipboard.writeText(text).catch(() => undefined);
  if (cut) replaceSelection('');
}

export async function pasteClipboard() {
  try {
    const text = await navigator.clipboard.readText();
    if (text) replaceSelection(text);
  } catch { /* pano izni yok */ }
}

export const hasEditor = () => !!editor;

// Bekleyen (debounce'lu) editör değişikliğini hemen uygulamaya aktarır: kayıt/kapatma/oturum yazmadan önce çağrılır.
// Bölünmüş editörde her grup kendi bekleyen değişikliğini kaydeder; hepsi birlikte aktarılır.
const flushFns = new Set<() => void>();
export const addFlushHandler = (fn: () => void) => { flushFns.add(fn); return () => { flushFns.delete(fn); }; };
export const flushEditorChanges = () => { for (const fn of [...flushFns]) { try { fn(); } catch { /* editör kapanmış */ } } };
