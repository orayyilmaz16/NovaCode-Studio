import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { diffLines } from '../services/lineDiff';

// Ajan kontrol noktaları (G2): bir ajan turunun yazmalarını adım adım geri alma. Fark gösterilir; ajandan sonra kullanıcının değiştirdiği dosya varsayılan SEÇİLMEZ;
// geri yükleme onay ister, şimdiki içerik önce yerel geçmişe alınır (ana süreç). Veri yalnız bellekte.
type Step = { turn: number; files: string[] };
type Item = { rel: string; action: 'restore' | 'delete'; skipped: boolean; userChanged: boolean; same: boolean; before: string | null; current: string | null };
const btn = 'h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11.5px] motion-press disabled:opacity-40';

export const CheckpointBar: React.FC<{ runId: string }> = ({ runId }) => {
  const api = window.electronAPI?.ai;
  const { confirm, dialog } = useConfirm();
  const [steps, setSteps] = useState<Step[]>([]);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<{ turn: number; items: Item[]; pick: Set<string> } | null>(null);
  const [msg, setMsg] = useState('');
  const load = () => { void api?.cpList?.(runId).then((s) => setSteps(Array.isArray(s) ? s : [])).catch(() => {}); };
  useEffect(load, [api, runId]);
  if (!api?.cpPlan || !api.cpApply || !steps.length) return msg ? <p role="status" className="mx-3 mt-1 text-[11.5px] text-zinc-400">{msg}</p> : null;
  const back = async (turn: number) => {
    setMsg('');
    const items = await api.cpPlan!(runId, turn);
    if (!items.length) { setSel(null); setMsg(t('cpNone')); load(); return; }
    setSel({ turn, items, pick: new Set(items.filter((i) => !i.userChanged && !i.skipped && !i.same).map((i) => i.rel)) });
  };
  const apply = async () => {
    if (!sel || !sel.pick.size || !(await confirm(t('cpConfirm')))) return;
    const r = await api.cpApply!({ runId, turn: sel.turn, files: [...sel.pick], confirmed: true });
    setSel(null);
    setMsg(r.success ? t('cpDone').replace('{n}', String(r.restored?.length ?? 0)) : t('cpFailed'));
    load();
  };
  const stat = (i: Item) => { const d = diffLines(i.current ?? '', i.before ?? ''); return t('cpDiff').replace('{a}', String(d.added.length + d.modified.length)).replace('{d}', String(d.deletedAt.length)); };
  return (
    <div data-checkpoints className="mx-3 mt-1 text-[11.5px]">
      <button type="button" className="text-zinc-400 hover:text-zinc-100 underline underline-offset-2" aria-expanded={open} onClick={() => setOpen(!open)}>{t('cpShow').replace('{n}', String(steps.length))}</button>
      {open && (
        <div className="mt-1 rounded border border-zinc-800 p-2">
          <p className="text-zinc-500">{t('cpHelp')}</p>
          <ul className="mt-1 space-y-1">{steps.map((s, i) => (
            <li key={s.turn} className="flex items-center gap-2"><span className="text-zinc-300">{t('cpStep').replace('{i}', String(i + 1)).replace('{n}', String(s.files.length))}</span><button type="button" className={btn} onClick={() => void back(s.turn)}>{t('cpBack')}</button></li>
          ))}</ul>
          {sel && (
            <div className="mt-2">
              <ul className="space-y-1" dir="ltr">{sel.items.map((i) => (
                <li key={i.rel}>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" className="mt-0.5" disabled={i.skipped || i.same} checked={sel.pick.has(i.rel)} onChange={(e) => { const p = new Set(sel.pick); if (e.target.checked) p.add(i.rel); else p.delete(i.rel); setSel({ ...sel, pick: p }); }} />
                    <span><span className="font-mono text-zinc-200">{i.rel}</span>{' '}<span className={i.userChanged ? 'text-amber-300' : 'text-zinc-500'}>{i.skipped ? t('cpSkipped') : i.same ? t('cpSame') : i.userChanged ? t('cpUserChanged') : i.action === 'delete' ? t('cpDelete') : stat(i)}</span></span>
                  </label>
                </li>
              ))}</ul>
              <button type="button" className={`${btn} mt-2`} disabled={!sel.pick.size} onClick={() => void apply()}>{t('cpApply')}</button>
            </div>
          )}
        </div>
      )}
      {msg && <p role="status" className="mt-1 text-zinc-400">{msg}</p>}
      {dialog}
    </div>
  );
};
