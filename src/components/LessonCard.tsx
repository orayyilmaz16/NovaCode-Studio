import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { useConfirm } from './ConfirmDialog';
import { suggestLessons } from '../services/lessons';
import type { ChatMsg } from '../services/aiClient';

// Başarısız oturumdan ders (G9): öneri düzenlenebilir; proje hafızasına yalnız onayla eklenir (ai:appendLesson).
type St = { p: 'idle' } | { p: 'busy' } | { p: 'edit'; text: string } | { p: 'msg'; ok: boolean; text: string };

export const LessonCard: React.FC<{ messages: ChatMsg[] }> = ({ messages }) => {
  const { confirm, dialog } = useConfirm();
  const [st, setSt] = useState<St>({ p: 'idle' });
  const api = window.electronAPI?.ai;
  const ask = async () => { setSt({ p: 'busy' }); const r = await suggestLessons(messages); setSt(r ? { p: 'edit', text: r } : { p: 'msg', ok: false, text: t('lsFailed') }); };
  const add = async (text: string) => {
    if (!api?.appendLesson || !text.trim() || !(await confirm(t('lsConfirm')))) return;
    const r = await api.appendLesson({ text, confirmed: true });
    setSt({ p: 'msg', ok: !!r.success, text: r.success ? t('lsAdded').replace('{file}', r.file ?? '') : t(r.error === 'too-big' ? 'lsTooBig' : 'lsAddFailed') });
  };
  return (
    <div data-lesson-card className="mx-3 mt-2 text-[11.5px]">
      {st.p === 'idle' && <button type="button" onClick={() => void ask()} className="text-zinc-400 hover:text-zinc-100 underline underline-offset-2">{t('lsAsk')}</button>}
      {st.p === 'busy' && <span className="text-zinc-500">{t('lsBusy')}</span>}
      {st.p === 'msg' && <p role="status" className={st.ok ? 'text-emerald-400' : 'text-amber-300'}>{st.text}</p>}
      {st.p === 'edit' && (
        <div className="rounded border border-zinc-800 p-2">
          <label className="text-zinc-400" htmlFor="lesson-text">{t('lsTitle')}</label>
          <textarea id="lesson-text" value={st.text} onChange={(e) => setSt({ p: 'edit', text: e.target.value })} maxLength={1200} rows={5} className="mt-1 w-full rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 p-1.5" />
          <div className="mt-1 flex gap-2">
            <button type="button" onClick={() => void add(st.text)} disabled={!st.text.trim() || !api?.appendLesson} className="h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40">{t('lsAdd')}</button>
            <button type="button" onClick={() => setSt({ p: 'idle' })} className="h-6 px-2 rounded text-zinc-400 hover:text-zinc-100">{t('lsClose')}</button>
          </div>
          <p className="mt-1 text-[11px] text-zinc-500">{t('lsNote')}</p>
        </div>
      )}
      {dialog}
    </div>
  );
};
