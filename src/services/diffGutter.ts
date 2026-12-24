// Monaco fark editörüne satır seçimi bağlar: kenar çubuğunda (glyph margin) onay kutusu, fare tıklaması, Shift+tık aralığı ve klavye eylemleri.
// Monaco'nun tuş/anahtar sayıları sabittir (KeyCode.Space=10, Enter=3, Escape=9; KeyMod.CtrlCmd=2048, Shift=1024); monaco nesnesine bağımlı olmamak için sayı olarak yazıldı.
// Veri akışı: yalnız satır numaraları; metin buradan hiçbir yere gitmez.
import type { PickMap, PickTarget } from './diffLinePick';
import { targetAt } from './diffLinePick';

interface Editor {
  createDecorationsCollection: (d: unknown[]) => { set: (d: unknown[]) => void; clear: () => void };
  onMouseDown: (cb: (e: { target: { type: number; position?: { lineNumber: number } | null }; event: { shiftKey: boolean; preventDefault?: () => void } }) => void) => { dispose: () => void };
  addAction: (a: { id: string; label: string; keybindings: number[]; precondition?: string; run: () => void }) => { dispose: () => void };
  getPosition: () => { lineNumber: number } | null;
  updateOptions?: (o: object) => void;
}
interface DiffEditorLike { getModifiedEditor: () => Editor; getOriginalEditor: () => Editor }

const GUTTER_GLYPH_MARGIN = 2; // monaco.editor.MouseTargetType.GUTTER_GLYPH_MARGIN

export interface GutterHandlers {
  /** Satıra tıklandı/Boşluk basıldı. */
  onToggle: (t: PickTarget, range: boolean) => void;
  /** Seçilemeyen (değişmemiş) satırda Boşluk basıldı. */
  onNoLine: () => void;
  onApply: () => void;
  onClear: () => void;
}
export interface GutterController {
  render: (map: PickMap, picked: ReadonlySet<string>, tip: string) => void;
  dispose: () => void;
}

export function attachDiffGutter(diff: DiffEditorLike, labels: { toggle: string; range: string; apply: string; clear: string }, h: GutterHandlers): GutterController {
  const mod = diff.getModifiedEditor();
  const orig = diff.getOriginalEditor();
  const colMod = mod.createDecorationsCollection([]);
  const colOrig = orig.createDecorationsCollection([]);
  let map: PickMap | null = null;
  const disposables: Array<{ dispose: () => void }> = [];
  const lineOpt = (on: boolean, tip: string) => ({
    isWholeLine: true,
    glyphMarginClassName: on ? 'nova-pick nova-pick-on' : 'nova-pick',
    glyphMarginHoverMessage: { value: tip },
    className: on ? 'nova-pick-line' : undefined
  });
  const toDeco = (t: PickTarget, picked: ReadonlySet<string>, tip: string) => ({
    range: { startLineNumber: t.line, startColumn: 1, endLineNumber: t.line, endColumn: 1 },
    options: lineOpt(picked.has(t.key), tip)
  });
  const wire = (ed: Editor, side: 'modified' | 'original') => {
    disposables.push(ed.onMouseDown((e) => {
      if (e.target.type !== GUTTER_GLYPH_MARGIN || !e.target.position || !map) return;
      const t = targetAt(map, side, e.target.position.lineNumber);
      if (!t) return;
      e.event.preventDefault?.();
      h.onToggle(t, e.event.shiftKey);
    }));
    const cursor = (range: boolean) => () => {
      const p = ed.getPosition();
      const t = p && map ? targetAt(map, side, p.lineNumber) : undefined;
      if (t) h.onToggle(t, range);
      else h.onNoLine();
    };
    disposables.push(
      ed.addAction({ id: `nova.git.pick.${side}`, label: labels.toggle, keybindings: [10], precondition: 'editorTextFocus', run: cursor(false) }),
      ed.addAction({ id: `nova.git.pickRange.${side}`, label: labels.range, keybindings: [1024 | 10], precondition: 'editorTextFocus', run: cursor(true) }),
      ed.addAction({ id: `nova.git.pickApply.${side}`, label: labels.apply, keybindings: [2048 | 3], precondition: 'editorTextFocus', run: () => h.onApply() }),
      ed.addAction({ id: `nova.git.pickClear.${side}`, label: labels.clear, keybindings: [9], precondition: 'editorTextFocus', run: () => h.onClear() })
    );
  };
  wire(mod, 'modified');
  wire(orig, 'original');
  return {
    render(m, picked, tip) {
      map = m;
      colMod.set([...m.added.values()].map((t) => toDeco(t, picked, tip)));
      colOrig.set([...m.removed.values()].map((t) => toDeco(t, picked, tip)));
    },
    dispose() {
      try { colMod.clear(); colOrig.clear(); } catch { /* editör kapanmış */ }
      for (const d of disposables) { try { d.dispose(); } catch { /* zaten atılmış */ } }
    }
  };
}
