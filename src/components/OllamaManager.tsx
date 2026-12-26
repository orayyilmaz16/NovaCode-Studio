import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, RefreshCw, Trash2, X } from 'lucide-react';
import { t, getUiLang } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { formatBytes, toPullState, validModelName, type PullState } from '../services/ollamaModels';
import { ModelComparePanel } from './ModelComparePanel';
import { RECOMMENDED, fit, isInstalled, toMemory } from '../services/ollamaAdvice';

// Ayarlar > Yapay zekâ: yerel Ollama'daki modelleri listele, çek (ilerleme çubuğu), sil. Yalnız bu bilgisayardaki Ollama (127.0.0.1): adres ana süreçte sabit.
// Çekme ve silme her zaman onaylıdır. Hiçbir içerik gönderilmez; indirmeyi Ollama yapar (internet kotası/disk kullanır, açıklama metinde).
type Model = { name: string; size: number; modified: string; params: string };
const btn = 'flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-40 disabled:hover:bg-zinc-800';
const icon = 'size-7 rounded flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-nv-hover motion-press disabled:opacity-40';

export const OllamaManager: React.FC = () => {
  const { confirm, dialog } = useConfirm();
  const api = window.electronAPI?.ai;
  const [models, setModels] = useState<Model[] | null>(null);
  const [down, setDown] = useState(false);
  const [name, setName] = useState('');
  const [pull, setPull] = useState<PullState | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const pulling = useRef(false);
  const [mem, setMem] = useState<{ totalGB: number; freeGB: number } | null>(null);
  useEffect(() => { void window.electronAPI?.ai?.systemMemory?.().then((r) => setMem(toMemory(r))).catch(() => setMem(null)); }, []);

  const refresh = useCallback(async () => {
    if (!api?.ollamaList) return;
    const r = await api.ollamaList();
    setDown(!r.success);
    setModels(r.success ? r.models : []);
  }, [api]);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => api?.onOllamaPull?.((ev) => { const s = toPullState(ev); if (s && pulling.current) setPull(s); }), [api]);

  if (!api?.ollamaList) return null;
  const nameOk = validModelName(name.trim());

  const start = async () => {
    const n = name.trim();
    if (!validModelName(n)) { setMsg({ ok: false, text: t('aipOllBadName') }); return; }
    if (pulling.current) { setMsg({ ok: false, text: t('aipOllBusy') }); return; }
    if (!(await confirm(t('aipOllPullConfirm').replace('{name}', n)))) return;
    pulling.current = true;
    setMsg(null);
    setPull({ name: n, status: '', percent: null, done: false });
    const r = await api.ollamaPull({ name: n, confirmed: true });
    pulling.current = false;
    setPull(null);
    if (r.success) { setMsg({ ok: true, text: t('aipOllDone').replace('{name}', n) }); setName(''); }
    else setMsg({ ok: false, text: r.error === 'busy' ? t('aipOllBusy') : r.error === 'bad-name' ? t('aipOllBadName') : r.error === 'aborted' ? '' : t('aipOllFail') });
    void refresh();
  };
  const remove = async (n: string) => {
    if (!(await confirm(t('aipOllDeleteConfirm').replace('{name}', n), { danger: true }))) return;
    const r = await api.ollamaDelete({ name: n, confirmed: true });
    setMsg(r.success ? { ok: true, text: t('aipOllDeleted').replace('{name}', n) } : { ok: false, text: t('aipOllFail') });
    void refresh();
  };

  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="oll-title">
      <div className="flex items-center gap-2">
        <h3 id="oll-title" className="flex-1 text-[13px] text-zinc-100">{t('aipOllTitle')}</h3>
        <button type="button" onClick={() => void refresh()} className={icon} title={t('aipOllRefresh')} aria-label={t('aipOllRefresh')}><RefreshCw size={13} /></button>
      </div>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('aipOllDesc')}</p>
      {down ? <p className="mt-2 text-[12px] text-amber-300">{t('aipOllDown')}</p> : models && models.length === 0 ? <p className="mt-2 text-[12px] text-zinc-500">{t('aipOllEmpty')}</p> : (
        <ul className="mt-2 divide-y divide-nv-border/60 max-w-[560px]">
          {(models ?? []).map((m) => (
            <li key={m.name} className="flex items-center gap-2 py-1.5 text-[12.5px]">
              <span className="min-w-0 flex-1 truncate font-mono text-zinc-200" title={m.name}>{m.name}</span>
              <span className="shrink-0 text-[11.5px] text-zinc-500">{[m.params, formatBytes(m.size, getUiLang())].filter(Boolean).join(' · ')}</span>
              <button type="button" onClick={() => void remove(m.name)} disabled={!!pull} className={`${icon} hover:text-rose-300`} title={t('aipOllDelete')} aria-label={`${t('aipOllDelete')}: ${m.name}`}><Trash2 size={13} /></button>
            </li>
          ))}
        </ul>
      )}
      {!down && (
        <div className="mt-3 max-w-[560px]" data-ollama-recommended>
          <h4 className="text-[12px] text-zinc-300">{t('aipOllRecTitle')}</h4>
          {mem && <p className="text-[11.5px] text-zinc-500">{t('aipOllRecMem').replace('{total}', String(mem.totalGB)).replace('{free}', String(mem.freeGB))}</p>}
          <ul className="mt-1 divide-y divide-nv-border/60">
            {RECOMMENDED.map((r) => {
              const f = fit(r.gb, mem?.totalGB ?? null, mem?.freeGB ?? null);
              const inst = isInstalled(r.name, (models ?? []).map((m) => m.name));
              return (
                <li key={r.name} className="flex items-center gap-2 py-1 text-[12px]">
                  <span className="min-w-0 flex-1 truncate font-mono text-zinc-200" title={r.name}>{r.name}</span>
                  <span className="shrink-0 text-zinc-500">{t(({ complete: 'aipOllRoleComplete', chat: 'aipOllRoleChat', agent: 'aipOllRoleAgent' } as const)[r.role])} · ≈{r.gb} GB</span>
                  <span className={`shrink-0 ${f === 'ok' ? 'text-emerald-400' : f === 'unknown' ? 'text-zinc-500' : 'text-amber-300'}`}>{t(({ ok: 'aipOllFitOk', tight: 'aipOllFitTight', low: 'aipOllFitLow', unknown: 'aipOllFitUnknown' } as const)[f])}</span>
                  {inst ? <span className="shrink-0 text-zinc-500">{t('aipOllInstalled')}</span> : <button type="button" disabled={!!pull} onClick={() => { setName(r.name); setMsg(null); }} className="shrink-0 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40">{t('aipOllUse')}</button>}
                </li>
              );
            })}
          </ul>
          <p className="mt-1 text-[11px] text-zinc-500">{t('aipOllRecNote')}</p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2 max-w-[560px]">
        <input value={name} onChange={(e) => { setName(e.target.value); setMsg(null); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void start(); } }} maxLength={130} spellCheck={false} dir="ltr" disabled={!!pull}
          placeholder={t('aipOllNamePh')} aria-label={t('aipOllNamePh')} className="h-8 min-w-0 flex-1 basis-56 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12.5px] px-2 font-mono" />
        <button type="button" onClick={() => void start()} disabled={!nameOk || !!pull || down} className={btn}><Download size={14} />{t('aipOllPull')}</button>
      </div>
      {pull && (
        <div className="mt-2.5 max-w-[560px]">
          <div className="flex items-center gap-2 text-[12px] text-zinc-300">
            <span className="min-w-0 flex-1 truncate">{t('aipOllProgress').replace('{name}', pull.name).replace('{status}', pull.status).replace('{percent}', pull.percent === null ? '' : `${pull.percent}%`)}</span>
            <button type="button" onClick={() => void api.ollamaPullCancel()} className={icon} title={t('aipOllCancel')} aria-label={t('aipOllCancel')}><X size={13} /></button>
          </div>
          <div role="progressbar" aria-label={pull.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pull.percent ?? undefined} className="mt-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div className="h-full bg-indigo-500" style={{ width: `${pull.percent ?? 0}%` }} />
          </div>
        </div>
      )}
      {!down && (models ?? []).length >= 2 && <ModelComparePanel models={(models ?? []).map((m) => m.name)} />}
      {msg && msg.text && <p aria-live="polite" className={`mt-2 text-[12px] break-words ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{msg.text}</p>}
      {dialog}
    </section>
  );
};
