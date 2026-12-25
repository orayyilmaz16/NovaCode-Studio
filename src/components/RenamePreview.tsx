import React, { useEffect, useId, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextEditor';
import { applyEdits, previewLines, type RnEdit, type RnFile, type RnLine } from '../services/lspRename';
import { LSP_LANGS, lspRename } from '../services/lspClient';
import { getActiveEditorRaw } from '../services/editorBridge';
import { samePath } from '../services/debugStore';
import { announce } from '../services/announcer';
import { useFocusTrap } from '../services/useFocusTrap';

// Çalışma alanı genelinde yeniden adlandırma (dil sunucusu `textDocument/rename`): önce dosya dosya önizleme, sonra seçilenler uygulanır.
// Etkin dosya Monaco modeliyle (geri alınabilir), diğerleri diske yazılarak güncellenir. Kaydedilmemiş sekmesi olan dosyalar atlanır.
// Veri yalnız yerel dil sunucusuna gider (sunucu zaten açık belgeleri görür); hiçbir şey dışarı çıkmaz.
export const RENAME_PREVIEW_EVENT = 'nova:rename-preview';
interface Props { modifiedPaths: string[] }
interface Item { file: RnFile; lines: RnLine[]; text: string; blocked: boolean; active: boolean }

export const RenamePreview: React.FC<Props> = ({ modifiedPaths }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [items, setItems] = useState<Item[] | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [dropped, setDropped] = useState(0);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = () => { setOpen(false); setItems(null); setMsg(''); };
  useFocusTrap(ref, open, close);
  useEffect(() => {
    const on = () => {
      const ed = getActiveEditorRaw() as { getModel?: () => { getLanguageId: () => string; getWordAtPosition: (p: unknown) => { word: string } | null } | null; getPosition?: () => unknown } | null;
      const model = ed?.getModel?.();
      setItems(null); setMsg(''); setBusy(false);
      if (!model || !LSP_LANGS.has(model.getLanguageId())) { setName(''); setMsg(t('rnUnsupported')); setOpen(true); return; }
      setName(model.getWordAtPosition(ed?.getPosition?.())?.word ?? '');
      setOpen(true);
    };
    window.addEventListener(RENAME_PREVIEW_EVENT, on);
    return () => window.removeEventListener(RENAME_PREVIEW_EVENT, on);
  }, []);
  if (!open) return null;

  const preview = async () => {
    const n = name.trim();
    if (!n || /\s/.test(n)) { setMsg(t('rnBadName')); return; }
    setBusy(true); setMsg('');
    const ed = getActiveEditorRaw() as { getModel?: () => { uri?: { fsPath?: string }; getValue: () => string } | null } | null;
    const r = await lspRename(ed, n);
    if (!r.ok) {
      setBusy(false);
      setMsg(t(r.reason === 'resource-ops' ? 'rnResourceOps' : r.reason === 'too-many' ? 'rnTooMany' : r.reason === 'invalid-name' ? 'rnBadName' : r.reason === 'empty' ? 'rnNoEdits' : 'rnUnsupported'));
      return;
    }
    const activePath = ed?.getModel?.()?.uri?.fsPath;
    const out: Item[] = [];
    for (const f of r.files) {
      const isActive = samePath(f.path, activePath);
      let text = isActive ? ed?.getModel?.()?.getValue() ?? '' : '';
      if (!isActive) { const rd = await window.electronAPI?.readFile(f.path).catch(() => null); if (typeof rd !== 'string') continue; text = rd; }
      if (!applyEdits(text, f.edits).ok) continue; // sunucunun görüşü diskle uyuşmuyor: bu dosya güvenle uygulanamaz
      out.push({ file: f, text, lines: previewLines(text, f.edits), active: isActive, blocked: !isActive && modifiedPaths.some((p) => samePath(p, f.path)) });
    }
    setBusy(false);
    if (!out.length) { setMsg(t('rnNoEdits')); return; }
    setItems(out); setDropped(r.dropped);
    setChecked(new Set(out.filter((i) => !i.blocked).map((i) => i.file.path)));
    announce(t('rnSummary').replace('{f}', String(out.length)).replace('{e}', String(out.reduce((n2, i) => n2 + i.file.edits.length, 0))));
  };

  const apply = async () => {
    if (!items) return;
    setBusy(true);
    let done = 0, failed = 0;
    const ed = getActiveEditorRaw() as { getModel?: () => { pushEditOperations: (s: unknown[], ops: unknown[], cb: () => null) => unknown } | null } | null;
    for (const it of items) {
      if (!checked.has(it.file.path) || it.blocked) continue;
      if (it.active) {
        const m = ed?.getModel?.();
        if (!m) { failed++; continue; }
        const ops = it.file.edits.map((e: RnEdit) => ({ range: { startLineNumber: e.sl + 1, startColumn: e.sc + 1, endLineNumber: e.el + 1, endColumn: e.ec + 1 }, text: e.text }));
        m.pushEditOperations([], ops, () => null); done++; // tek geri alma adımı; kaydetmek kullanıcıda
        continue;
      }
      const r = applyEdits(it.text, it.file.edits);
      const w = r.ok ? await window.electronAPI?.writeFile(it.file.path, r.text).catch(() => null) : null;
      if (w && w.success) done++; else failed++;
    }
    setBusy(false);
    announce(t('rnDone').replace('{f}', String(done)) + (failed ? ` ${t('rnFailed').replace('{n}', String(failed))}` : ''));
    if (failed) { setMsg(t('rnFailed').replace('{n}', String(failed))); setItems(null); return; }
    close();
  };

  const total = items ? items.filter((i) => checked.has(i.file.path)).length : 0;
  return (
    <div className="fixed inset-0 z-[230] flex items-center justify-center bg-black/50 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} data-rename-preview className="animate-menu w-[min(720px,96vw)] max-h-[85vh] flex flex-col rounded-xl border border-nv-border bg-nv-panel p-4 shadow-(--float-shadow)">
        <h2 id={`${id}-t`} className="text-[13.5px] font-medium text-zinc-100">{t('rnTitle')}</h2>
        <form className="mt-3 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (!busy) void preview(); }}>
          <label className="text-[12px] text-zinc-400" htmlFor={`${id}-n`}>{t('rnName')}</label>
          <input id={`${id}-n`} data-autofocus value={name} onChange={(e) => { setName(e.target.value); setItems(null); }} maxLength={200} spellCheck={false} dir="ltr" className="h-8 flex-1 px-2 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 text-[12.5px] font-mono text-zinc-100 outline-none" />
          <button type="submit" disabled={busy || !name.trim()} className="h-8 px-3 rounded-md border border-nv-border text-[12.5px] text-zinc-200 hover:bg-nv-hover disabled:opacity-40">{t('rnPreview')}</button>
        </form>
        {msg && <p role="alert" className="mt-2 text-[12px] text-amber-300">{msg}</p>}
        {items && (
          <div className="mt-3 min-h-0 flex-1 overflow-auto space-y-2">
            <p className="text-[11px] text-zinc-500">{t('rnSummary').replace('{f}', String(items.length)).replace('{e}', String(items.reduce((n, i) => n + i.file.edits.length, 0)))}{dropped ? ` · ${t('rnDropped').replace('{n}', String(dropped))}` : ''}</p>
            {items.map((it) => (
              <div key={it.file.path} className="rounded border border-zinc-800">
                <label className="flex items-center gap-2 px-2 py-1 bg-zinc-800/40 text-[12px] text-zinc-200">
                  <input type="checkbox" disabled={it.blocked} checked={checked.has(it.file.path) && !it.blocked} onChange={() => setChecked((s) => { const n = new Set(s); if (n.has(it.file.path)) n.delete(it.file.path); else n.add(it.file.path); return n; })} />
                  <span className="truncate font-mono" dir="ltr" title={it.file.path}>{it.file.path.split(/[\\/]/).slice(-3).join('/')}</span>
                  <span className="text-zinc-500 shrink-0">({it.file.edits.length})</span>
                  {it.blocked && <span className="text-amber-300 text-[11px] shrink-0">{t('rnUnsaved')}</span>}
                </label>
                <ul className="font-mono text-[11.5px]" dir="ltr">
                  {it.lines.slice(0, 30).map((l) => (
                    <li key={l.line} className="px-2 py-0.5 border-t border-zinc-800/60"><span className="text-zinc-600 me-2">{l.line}</span><span className="text-rose-300 line-through whitespace-pre-wrap break-all">{l.before.trim()}</span>{l.after && <><br /><span className="ms-6 text-emerald-300 whitespace-pre-wrap break-all">{l.after.trim()}</span></>}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        <div className="mt-3 flex items-center justify-end gap-2">
          <button type="button" onClick={close} className="h-8 px-3 rounded-md border border-nv-border text-[12.5px] text-zinc-200 hover:bg-nv-hover">{t('rnClose')}</button>
          {items && <button type="button" disabled={busy || total === 0} onClick={() => void apply()} className="h-8 px-3 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-[12.5px]">{t('rnApply')} ({total})</button>}
        </div>
      </div>
    </div>
  );
};
