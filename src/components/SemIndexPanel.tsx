import React, { useCallback, useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';

// Yerel anlamsal kod dizini (G18): Ayarlar > Yapay zekâ. Kurma açık onay ister (içerik yalnız yerel Ollama'ya gider); dizin yalnızca vektör olarak .nova-cache içinde.
type St = { ready: boolean; files: number; chunks: number; model: string; truncated: boolean; building: boolean; done: number; total: number; error: string };
const btn = 'h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-40';
export const SEM_AUTO_KEY = 'nova.semAuto';
const ERR: Record<string, string> = { 'no-model': 'siNoModel', 'not-local': 'siNotLocal' };

export const SemIndexPanel: React.FC = () => {
  const api = window.electronAPI?.ai;
  const { confirm, dialog } = useConfirm();
  const [st, setSt] = useState<St | null>(null);
  const [auto, setAuto] = useState(() => { try { return localStorage.getItem(SEM_AUTO_KEY) === '1'; } catch { return false; } });
  const toggleAuto = (v: boolean) => { setAuto(v); try { localStorage.setItem(SEM_AUTO_KEY, v ? '1' : '0'); } catch { /* yazılamadı */ } };
  const load = useCallback(async () => { try { setSt((await api?.semStatus?.()) as St ?? null); } catch { setSt(null); } }, [api]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (!st?.building) return; const id = window.setInterval(() => void load(), 1000); return () => window.clearInterval(id); }, [st?.building, load]);
  if (!api?.semBuild) return null;
  const build = async () => { if (!(await confirm(t('siConfirm')))) return; await api.semBuild!({ confirmed: true }); await load(); };
  const clear = async () => { await api.semClear?.(); await load(); };
  const cancel = async () => { await api.semCancel?.(); await load(); };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="si-title" data-sem-index>
      <h3 id="si-title" className="text-[13px] text-zinc-100">{t('siTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('siDesc')}</p>
      <p className="mt-2 text-[12px] text-zinc-300" role="status">
        {st?.building ? t('siBusy').replace('{done}', String(st.done)).replace('{total}', String(st.total)) : st?.ready ? t('siStatus').replace('{files}', String(st.files)).replace('{chunks}', String(st.chunks)).replace('{model}', st.model) : t('siNone')}
        {st?.ready && st.truncated && !st.building ? ` · ${t('siTruncated')}` : ''}
      </p>
      {st && !st.building && st.error && st.error !== 'aborted' && <p className="mt-1 text-[12px] text-amber-300">{t((ERR[st.error] ?? 'siFailed') as Parameters<typeof t>[0])}</p>}
      <label className="mt-2 flex items-center gap-2 text-[12px] text-zinc-300"><input type="checkbox" checked={auto} onChange={(e) => toggleAuto(e.target.checked)} />{t('siAuto')}</label>
      <div className="mt-2 flex gap-2">
        {st?.building ? <button type="button" className={btn} onClick={() => void cancel()}>{t('siCancel')}</button> : <button type="button" className={btn} onClick={() => void build()}>{t('siBuild')}</button>}
        {st?.ready && !st.building && <button type="button" className={btn} onClick={() => void clear()}>{t('siClear')}</button>}
      </div>
      {dialog}
    </section>
  );
};
