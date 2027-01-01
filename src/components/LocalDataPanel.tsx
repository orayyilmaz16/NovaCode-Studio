import React, { useState } from 'react';
import { Download, Eraser, Trash2 } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { useConfirm } from './ConfirmDialog';
import { buildExport, clearLocal, summarize, type ClassMap } from '../services/localData';
import keyClasses from '../../scripts/storage-keys.json';

// Ayarlar > Hakkında: cihazdaki yerel kayıtların özeti (değer gösterilmez), dışa aktar, içeriği/hepsini sil (GV2; KVKK m.11 yerel karşılığı).
// Her şey yalnız bu cihazda: dışa aktarma kullanıcının indirdiği dosyadır, ağa bir şey gitmez. Kural: docs/brain/actions/security-kvkk.md
const btn = 'flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press';
const dangerBtn = 'flex items-center gap-1.5 h-8 px-3 rounded bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-[12px] motion-press';
const classes: ClassMap = keyClasses;

export const LocalDataPanel: React.FC = () => {
  const { confirm, dialog } = useConfirm();
  const [tick, setTick] = useState(0);
  const [withContent, setWithContent] = useState(false);
  const [msg, setMsg] = useState('');
  const sum = (() => { void tick; try { return summarize(window.localStorage, classes); } catch { return null; } })();

  const doExport = () => {
    try {
      const data = buildExport(window.localStorage, classes, withContent);
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'novacode-local-data.json'; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMsg(t('ldExported').replace('{n}', String(Object.keys(data.items).length)));
    } catch { setMsg(t('ldFail')); }
  };
  const doClear = async (scope: 'icerik' | 'hepsi') => {
    if (!(await confirm(t(scope === 'icerik' ? 'ldConfirmContent' : 'ldConfirmAll'), { danger: true }))) return;
    try {
      const n = clearLocal(window.localStorage, classes, scope);
      setMsg(t('ldCleared').replace('{n}', String(n)));
      setTick((x) => x + 1);
      if (scope === 'hepsi') setTimeout(() => window.location.reload(), 900); // bellekteki durum eski tercihleri geri yazmasın
    } catch { setMsg(t('ldFail')); }
  };

  return (
    <section className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="ld-title">
      <h3 id="ld-title" className="text-[13px] text-zinc-100">{t('ldTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('ldDesc')}</p>
      {sum && <p className="mt-2 text-[12px] text-zinc-300">{t('ldCount').replace('{n}', String(sum.total)).replace('{kb}', (sum.bytes / 1024).toFixed(1)).replace('{p}', String(sum.tercih)).replace('{c}', String(sum.icerik))}</p>}
      <label className="mt-2 flex items-center gap-2 text-[12px] text-zinc-400">
        <input type="checkbox" checked={withContent} onChange={(e) => setWithContent(e.target.checked)} />{t('ldWithContent')}
      </label>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" onClick={doExport} disabled={!sum?.total} className={`${btn} disabled:opacity-40`}><Download size={14} />{t('ldExport')}</button>
        <button type="button" onClick={() => void doClear('icerik')} disabled={!sum?.icerik} className={`${dangerBtn} disabled:opacity-40`}><Eraser size={14} />{t('ldClearContent')}</button>
        <button type="button" onClick={() => void doClear('hepsi')} disabled={!sum?.total} className={`${dangerBtn} disabled:opacity-40`}><Trash2 size={14} />{t('ldClearAll')}</button>
      </div>
      {msg && <p aria-live="polite" className="mt-2 text-[12px] text-emerald-400 break-words">{msg}</p>}
      {dialog}
    </section>
  );
};
