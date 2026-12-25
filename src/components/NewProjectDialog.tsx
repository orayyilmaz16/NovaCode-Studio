import React, { useEffect, useRef, useState } from 'react';
import { Atom, FileCode2, FlaskConical, Globe, Notebook, NotebookText, Send, Server, SquareTerminal, X } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextTemplates';
import '../i18n/uiTextEditor';
import { useFocusTrap } from '../services/useFocusTrap';
import { onRadioKeyDown, radioTab } from '../services/radioNav';
import type { FileItem } from '../types';

// Başlangıç şablonları penceresi. Kural ve güvenlik: docs/brain/actions/templates.md
// Üst klasörü işletim sistemi diyaloğu seçtirir (renderer yol göndermez); var olan klasörün üzerine yazılmaz.

type Workspace = { rootPath: string; rootName: string; trusted?: boolean; tree: FileItem[] };

const TEMPLATES: { id: string; icon: React.ReactNode; title: TextKey; desc: TextKey }[] = [
  { id: 'web', icon: <Globe size={16} />, title: 'tplWeb', desc: 'tplWebD' },
  { id: 'node', icon: <SquareTerminal size={16} />, title: 'tplNode', desc: 'tplNodeD' },
  { id: 'python', icon: <FileCode2 size={16} />, title: 'tplPython', desc: 'tplPythonD' },
  { id: 'http', icon: <Send size={16} />, title: 'tplHttp', desc: 'tplHttpD' },
  { id: 'notebook', icon: <Notebook size={16} />, title: 'tplNotebook', desc: 'tplNotebookD' },
  { id: 'api', icon: <Server size={16} />, title: 'tplApi', desc: 'tplApiD' },
  { id: 'notes', icon: <NotebookText size={16} />, title: 'tplNotes', desc: 'tplNotesD' },
  { id: 'react', icon: <Atom size={16} />, title: 'tplReact', desc: 'tplReactD' },
  { id: 'flask', icon: <FlaskConical size={16} />, title: 'tplFlask', desc: 'tplFlaskD' },
];
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

export const NewProjectDialog: React.FC<{ onClose: () => void; onCreated: (w: Workspace) => void }> = ({ onClose, onCreated }) => {
  const [tpl, setTpl] = useState('web');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pack, setPack] = useState<{ title: string; files: { path: string; size: number }[] } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const dlg = useRef<HTMLDivElement>(null);

  useEffect(() => { input.current?.focus(); }, []);
  useFocusTrap(dlg, true, () => { if (!busy) onClose(); }); // Tab pencere içinde döner, Esc kapatır, kapanınca odak çağırana döner

  const valid = NAME_RE.test(name) && !/[. ]$/.test(name);
  const create = async () => {
    const api = window.electronAPI?.templates;
    if (!api || busy) return;
    if (!valid) { setErr(t('tplErrName')); return; }
    setBusy(true); setErr('');
    try {
      const r = pack ? await api.packCreate(name) : await api.create(tpl, name);
      if (r.ok) { onClose(); onCreated(r.workspace); return; }
      if (r.error === 'canceled') return;
      setErr(r.error === 'exists' ? t('tplErrExists') : r.error === 'bad-name' ? t('tplErrName') : t('tplErrFail').replace('{e}', r.error));
    } catch (e) {
      setErr(t('tplErrFail').replace('{e}', String(e)));
    } finally {
      setBusy(false);
    }
  };
  const pickPack = async () => {
    const api = window.electronAPI?.templates;
    if (!api || busy) return;
    setErr('');
    const r = await api.packPick();
    if (r.ok) { setPack({ title: r.title, files: r.files }); return; }
    if (r.error !== 'canceled') setErr(t('tplPackErr').replace('{e}', r.error));
  };
  const btn = 'h-8 px-3 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 whitespace-nowrap motion-press';
  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 px-4">
      <div ref={dlg} role="dialog" aria-modal="true" aria-label={t('tplTitle')} className="animate-menu w-[min(520px,94vw)] max-h-[86vh] flex flex-col rounded-xl border border-nv-border bg-nv-side overflow-hidden">
        <div className="flex items-center justify-between px-4 pt-3">
          <h2 className="text-[14px] font-medium text-zinc-100">{t('tplTitle')}</h2>
          <button onClick={() => !busy && onClose()} aria-label={t('wcClose')} title={t('wcClose')} className="size-7 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] flex items-center justify-center"><X size={14} /></button>
        </div>
        <div className="p-4 min-h-0 overflow-y-auto">
          <div role="radiogroup" aria-label={t('tplTemplates')} onKeyDown={onRadioKeyDown} className="grid gap-1.5">
            {TEMPLATES.map((x, ix) => (
              <button key={x.id} role="radio" aria-checked={tpl === x.id} tabIndex={radioTab(ix, TEMPLATES.findIndex((y) => y.id === tpl))} onClick={() => { setTpl(x.id); setPack(null); }}
                className={`flex items-start gap-3 p-2.5 rounded-lg text-start border motion-press ${tpl === x.id ? 'border-indigo-400/60 bg-nv-active' : 'border-transparent hover:bg-white/[0.04]'}`}>
                <span className="mt-0.5 text-indigo-300 shrink-0">{x.icon}</span>
                <span className="min-w-0">
                  <span className="block text-[13px] text-zinc-100">{t(x.title)}</span>
                  <span className={`block text-[12px] ${tpl === x.id ? 'text-zinc-300' : 'text-zinc-500'}`}>{t(x.desc)}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3">
            <button type="button" data-tpl-pack onClick={() => void pickPack()} disabled={busy} className={`${btn} border border-nv-border text-zinc-200 hover:bg-white/[0.06] disabled:opacity-50`}>{t('tplPackBtn')}</button>
            {pack && (
              <div data-tpl-pack-info className="mt-2 rounded-lg border border-indigo-400/40 bg-nv-active p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-zinc-100 truncate">{pack.title}</span>
                  <button type="button" onClick={() => setPack(null)} aria-label={t('wcClose')} title={t('wcClose')} className="size-6 shrink-0 rounded text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] flex items-center justify-center"><X size={13} /></button>
                </div>
                <p className="text-[11.5px] text-zinc-400">{t('tplPackFiles').replace('{n}', String(pack.files.length)).replace('{kb}', String(Math.max(1, Math.round(pack.files.reduce((n, f) => n + f.size, 0) / 1024))))}</p>
                <ul dir="ltr" className="mt-1 max-h-28 overflow-auto font-mono text-[11.5px] text-zinc-300">{pack.files.map((f) => <li key={f.path} className="truncate">{f.path}</li>)}</ul>
                <p className="mt-1 text-[11.5px] text-amber-300">{t('tplPackNote')}</p>
              </div>
            )}
          </div>
          <label className="block mt-4 text-[12px] text-zinc-300" htmlFor="tpl-name">{t('tplName')}</label>
          <input id="tpl-name" ref={input} value={name} maxLength={64} dir="ltr" spellCheck={false} autoComplete="off"
            onChange={(e) => { setName(e.target.value); setErr(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') void create(); }}
            aria-describedby="tpl-hint" aria-invalid={!!err}
            className="mt-1 w-full h-8 px-2.5 rounded-md bg-black/30 border border-nv-border text-[13px] font-mono text-zinc-100 outline-none focus:border-indigo-400/70" />
          <p id="tpl-hint" className="mt-1.5 text-[11.5px] text-zinc-500 leading-relaxed">{t('tplNameHint')}</p>
          {(err || (name && !valid)) && <p role="alert" className="mt-2 text-[12px] text-rose-300">{err || t('tplErrName')}</p>}
        </div>
        <div className="flex justify-end gap-2 px-4 pb-3">
          <button onClick={onClose} disabled={busy} className={`${btn} text-zinc-300 hover:bg-white/[0.06] disabled:opacity-50`}>{t('tplCancel')}</button>
          <button onClick={() => void create()} disabled={busy || !valid} className={`${btn} bg-indigo-500 text-white hover:bg-indigo-400 disabled:opacity-50`}>{t('tplCreate')}</button>
        </div>
      </div>
    </div>
  );
};
