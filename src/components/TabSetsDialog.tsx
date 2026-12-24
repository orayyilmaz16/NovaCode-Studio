import React, { useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextEdExplorer';
import '../i18n/uiTextEdNav';
import { useFocusTrap } from '../services/useFocusTrap';
import { deleteSet, forgetAllSets, loadSets, MAX_SETS, normRoot, pathsToSave, restoreSet, saveSet, visibleSets, type TabSet } from '../services/tabSets';
import type { FileItem } from '../types';

const store = (): Storage | null => { try { return window.localStorage; } catch { return null; } };
const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const fill = (s: string, v: Record<string, string | number>) => Object.entries(v).reduce((a, [k, x]) => a.split(`{${k}}`).join(String(x)), s);

/**
 * Sekme grupları: açık sekmeleri adla kaydet, tek tıkla geri yükle, tek tek sil ya da tümünü unut.
 * Yalnız dosya yolları + ad (+ "yalnız bu klasör" ise klasör yolu) localStorage'a yazılır (içerik yok, ağ yok). Geri yükleme varsayılan olarak mevcut sekmeleri kapatmaz,
 * olmayan dosyaları atlar; "mevcut sekmeleri kapat" seçiliyse grup dışındaki sekmeler kapanır (kaydedilmemiş olan varsa Kaydet/Kaydetme/İptal sorulur, vazgeçilirse hiçbir şey değişmez).
 */
const TabSetsDialog: React.FC<{ openFiles: FileItem[]; activePath?: string; rootPath: string | null; onClose: () => void; onMessage: (m: string) => void; closeTabs?: (keep: (f: FileItem) => boolean) => Promise<boolean> }> = ({ openFiles, activePath, rootPath, onClose, onMessage, closeTabs }) => {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  const [sets, setSets] = useState<TabSet[]>(() => loadSets(store()));
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [folderOnly, setFolderOnly] = useState(true); // yeni grup yalnız bu klasörde görünsün
  const [closeOld, setCloseOld] = useState(false); // geri yüklerken grup dışındaki sekmeleri kapat
  const { shown, hidden } = visibleSets(sets, rootPath);

  const save = () => {
    const paths = pathsToSave(openFiles, rootPath);
    if (!name.trim()) { setNote(t('eeTsNoName')); return; }
    const r = saveSet(store(), name, paths, activePath, Date.now(), folderOnly ? rootPath : null);
    if (!r.ok) { setNote(r.reason === 'empty' ? t('eeTsNoFiles') : r.reason === 'full' ? fill(t('eeTsFull'), { c: MAX_SETS }) : r.reason === 'storage' ? t('eeTsStorage') : t('eeTsNoName')); return; }
    setSets(r.sets);
    const m = fill(t(r.replaced ? 'eeTsUpdated' : 'eeTsSaved'), { n: name.trim(), c: paths.length });
    setNote(m); onMessage(m); setName('');
  };
  const restore = async (s: TabSet) => {
    if (busy) return;
    setBusy(true);
    const r = await restoreSet(s, {
      root: rootPath,
      wait: sleep,
      open: (path) => window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path } })),
      existing: async (paths) => {
        const res = await window.electronAPI?.statMany?.(paths);
        return res?.success && res.stats ? new Set(Object.keys(res.stats)) : null;
      },
      closeOthers: closeOld && closeTabs ? (keepPaths) => { const keep = new Set(keepPaths.map((p) => p.split('\\').join('/').toLowerCase())); return closeTabs((f) => !!f.path && keep.has(f.path.split('\\').join('/').toLowerCase())); } : undefined,
    });
    if (r.cancelled) { setBusy(false); const m = t('ednTsCancelled'); setNote(m); onMessage(m); return; }
    onMessage(fill(t(r.missing ? 'eeTsRestoredMissing' : 'eeTsRestored'), { n: s.name, c: r.opened, m: r.missing }));
    onClose();
  };
  const remove = (s: TabSet) => { setSets(deleteSet(store(), s.name, s.root ?? '')); const m = fill(t('eeTsDeleted'), { n: s.name }); setNote(m); onMessage(m); document.getElementById('tabset-name')?.focus(); /* silinen düğmeyle odak yitmesin */ };
  const forget = () => {
    if (!sure) { setSure(true); return; }
    forgetAllSets(store()); setSets([]); setSure(false);
    const m = t('eeTsForgotten'); setNote(m); onMessage(m);
  };

  return (
    <div className="app-no-drag fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4 animate-editor-in">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={t('eeTabSets')} className="animate-dialog w-[min(480px,100%)] rounded-xl border border-nv-border bg-nv-editor p-5 text-zinc-300">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-medium text-zinc-100">{t('eeTabSets')}</h2>
          <button className="icon-btn" onClick={onClose} title={t('eeTsClose')} aria-label={`${t('eeTsClose')} · ${t('eeTabSets')}`}><X size={15} /></button>
        </div>
        <label className="mb-1 block text-[12px] text-zinc-400" htmlFor="tabset-name">{t('eeTsNameLabel')}</label>
        <div className="flex gap-2">
          <input id="tabset-name" data-autofocus value={name} maxLength={40} spellCheck={false} placeholder={t('eeTsNamePh')}
            onChange={(e) => { setName(e.target.value); setNote(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }}
            className="h-8 min-w-0 flex-1 rounded-md border border-nv-border bg-nv-input px-2 text-[12.5px] text-zinc-100 outline-none focus:border-indigo-500" />
          <button className="btn-primary shrink-0" onClick={save}>{t('eeTsSave')}</button>
        </div>
        {rootPath && (
          <label className="mt-2 flex items-center gap-2 text-[12px] text-zinc-400">
            <input type="checkbox" checked={folderOnly} onChange={(e) => setFolderOnly(e.target.checked)} />
            {t('ednTsFolderOnly')}
          </label>
        )}
        {shown.length === 0 ? (
          <p className="mt-4 text-[12.5px] text-zinc-500">{t('eeTsEmpty')}</p>
        ) : (
          <ul className="mt-3 max-h-64 overflow-y-auto" aria-label={t('eeTabSets')}>
            {shown.map((s) => (
              <li key={`${s.name}\0${normRoot(s.root)}`} className="flex items-center gap-1 rounded-md hover:bg-nv-hover">
                <button className="min-w-0 flex-1 truncate px-2 py-1.5 text-start text-[13px] text-zinc-200 motion-press" disabled={busy}
                  title={fill(t('eeTsRestore'), { n: s.name, c: s.paths.length })} aria-label={fill(t('eeTsRestore'), { n: s.name, c: s.paths.length })}
                  onClick={() => void restore(s)}>
                  {s.name}<span className="ms-2 text-[11.5px] text-zinc-500">{s.paths.length}</span>{s.root && <span className="ms-2 text-[11px] text-zinc-500">{t('ednTsThisFolder')}</span>}
                </button>
                <button className="icon-btn shrink-0" onClick={() => remove(s)} title={fill(t('eeTsDelete'), { n: s.name })} aria-label={fill(t('eeTsDelete'), { n: s.name })}><Trash2 size={14} /></button>
              </li>
            ))}
          </ul>
        )}
        {hidden > 0 && <p className="mt-2 text-[11.5px] text-zinc-500">{fill(t('ednTsHidden'), { c: hidden })}</p>}
        {closeTabs && shown.length > 0 && (
          <label className="mt-3 flex items-center gap-2 text-[12px] text-zinc-400">
            <input type="checkbox" checked={closeOld} onChange={(e) => setCloseOld(e.target.checked)} />
            {t('ednTsCloseOld')}
          </label>
        )}
        {note && <p className="mt-3 text-[12px] text-zinc-400">{note}</p>}
        <p className="mt-3 text-[11.5px] leading-relaxed text-zinc-500">{t('eeTsPrivacy')}</p>
        <div className="mt-4 flex flex-wrap justify-between gap-2">
          <button className={`btn-ghost ${sure ? 'text-rose-400' : ''}`} disabled={sets.length === 0} onClick={forget} onBlur={() => setSure(false)}>{sure ? t('eeTsForgetSure') : t('eeTsForgetAll')}</button>
          <button className="btn-ghost" onClick={onClose}>{t('eeTsClose')}</button>
        </div>
      </div>
    </div>
  );
};

export default TabSetsDialog;
