// Yer imlerinin Monaco bağlantısı: kenar boşluğu işareti, Ctrl+Alt+K (ekle/kaldır), Ctrl+Alt+L (sonraki), Ctrl+Alt+J (önceki).
// Satırlar düzenlemede kayar; bu yüzden kalıcı kayıt, Monaco'nun izlediği süs (decoration) aralıklarından okunur. Mantık: bookmarks.ts
import { loadBookmarks, saveBookmarks, toggleLine, stepLine, normalizeLines } from './bookmarks';

/* eslint-disable @typescript-eslint/no-explicit-any */
export function attachBookmarks(ed: any, mon: any): void {
  const coll = ed.createDecorationsCollection?.();
  if (!coll) return;
  const key = () => String(ed.getModel()?.uri ?? '');
  const current = (): number[] => normalizeLines((coll.getRanges() as Array<{ startLineNumber: number }>).map((r) => r.startLineNumber));
  const render = (lines: number[]) => coll.set(lines.map((l) => ({
    range: { startLineNumber: l, endLineNumber: l, startColumn: 1, endColumn: 1 },
    options: { isWholeLine: true, marginClassName: 'nova-bookmark', stickiness: 1 },
  })));
  const persist = (lines: number[]) => {
    const all = loadBookmarks();
    const k = key();
    if (!k) return;
    if (lines.length) all[k] = lines; else delete all[k];
    saveBookmarks(all);
  };
  const reload = () => render(loadBookmarks()[key()] ?? []);
  reload();
  ed.onDidChangeModel?.(reload);
  // İçerik değişince kayan satırları kaydet (yazma sırasında her tuşta değil)
  let timer: number | undefined;
  ed.onDidChangeModelContent?.(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => { if (coll.getRanges().length || loadBookmarks()[key()]) persist(current()); }, 600);
  });
  const here = () => ed.getPosition()?.lineNumber ?? 1;
  const mod = mon.KeyMod.CtrlCmd | mon.KeyMod.Alt;
  ed.addCommand(mod | mon.KeyCode.KeyK, () => { const next = toggleLine(current(), here()); render(next); persist(next); });
  const go = (dir: 1 | -1) => () => {
    const l = stepLine(current(), here(), dir);
    if (l == null) return;
    ed.setPosition({ lineNumber: l, column: 1 });
    ed.revealLineInCenter(l);
  };
  ed.addCommand(mod | mon.KeyCode.KeyL, go(1));
  ed.addCommand(mod | mon.KeyCode.KeyJ, go(-1));
}
