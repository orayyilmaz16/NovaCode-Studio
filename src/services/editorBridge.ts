// Etkin Monaco düzenleyicisine köprü: komut paleti, menüler ve yapay zekâ düzenleyiciye buradan ulaşır.
// Düzenleyici EditorArea içinde kaydedilir; yoksa işlevler sessizce boş döner.
import { changedLines, createFormattedMemo, formatDetailed, minimalEdit, prettierParserFor, type FormatResult } from './formatter';
import { loadProjectConfig } from './formatConfig';
import { setFormatState } from './formatStatus';

type Ed = {
  getModel: () => { getValueInRange: (r: unknown) => string; getLanguageId: () => string; getEOL?: () => string; pushEOL?: (eol: number) => void } | null;
  getSelection: () => (unknown & { isEmpty: () => boolean }) | null;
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
};

let editor: Ed | null = null;

export function setActiveEditor(ed: unknown) {
  editor = (ed as Ed) || null;
}
/** Kapanan düzenleyici hâlâ etkin sayılıyorsa bırakır (bölünmüş editörde öteki grup devralır). */
export function releaseActiveEditor(ed: unknown) {
  if (editor === (ed as Ed)) editor = null;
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

function runMonacoAction(id: string) {
  if (!editor) return;
  try {
    editor.focus();
    const action = editor.getAction?.(id);
    if (action) void action.run();
    else editor.trigger('nova-menu', id); // undo, redo, expandLineSelection gibi doğrudan komutlar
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
    if (model?.uri?.path && prettierParserFor(model.uri.path)) {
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
        formatDetailed(before, model.uri.path, {
          ...model.getOptions(), cursorOffset: pos ? model.getOffsetAt(pos) : 0,
          printWidth: fs.printWidth, semi: fs.semi, singleQuote: fs.singleQuote, trailingComma: fs.trailingComma, project
        }),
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
