import React, { useCallback, useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { askAssistant } from '../services/aiBridge';

// Ajan değerlendirmeleri (G76): Ayarlar > Yapay zekâ. Tanımlar çalışma klasöründeki .nova/evals/*.json; ajanı bu panel başlatmaz, istemi sohbete gönderir.
// Komut kontrolleri yalnız onayla ve yalnız güvenli komut listesinden çalışır (ana süreç).
type Ev = { name: string; prompt: string; checks: { type: string; command: string }[] };
type Res = { label: string; status: 'pass' | 'fail' | 'skipped'; detail: string }[];
const btn = 'h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-40';
const TONE = { pass: 'text-emerald-400', fail: 'text-rose-400', skipped: 'text-zinc-500' } as const;
const KEY = { pass: 'evPass', fail: 'evFail', skipped: 'evSkipped' } as const;

export const EvalPanel: React.FC = () => {
  const api = window.electronAPI?.ai;
  const { confirm, dialog } = useConfirm();
  const [evals, setEvals] = useState<Ev[] | null>(null);
  const [errors, setErrors] = useState(0);
  const [noRoot, setNoRoot] = useState(false);
  const [res, setRes] = useState<Record<string, Res>>({});
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => {
    try { const r = await api?.evalList?.(); setNoRoot(!!r && !r.success); setEvals(r?.success ? r.evals : []); setErrors(r?.errors.length ?? 0); } catch { setEvals([]); }
  }, [api]);
  useEffect(() => { void load(); }, [load]);
  if (!api?.evalList) return null;
  const verify = async (ev: Ev) => {
    const cmds = ev.checks.filter((c) => c.type === 'command').map((c) => `• ${c.command}`);
    const ok = cmds.length ? await confirm(t('evConfirmCmd').replace('{cmds}', cmds.join('\n'))) : false;
    setBusy(ev.name);
    try { const r = await api.evalCheck!({ name: ev.name, confirmedCommands: ok }); if (r.success && r.results) setRes((o) => ({ ...o, [ev.name]: r.results! })); } finally { setBusy(''); }
  };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="ev-title" data-eval-panel>
      <div className="flex items-center gap-2"><h3 id="ev-title" className="flex-1 text-[13px] text-zinc-100">{t('evTitle')}</h3><button type="button" className={btn} onClick={() => void load()}>{t('evRefresh')}</button></div>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('evDesc')}</p>
      {noRoot ? <p className="mt-2 text-[12px] text-zinc-500">{t('evNoRoot')}</p> : evals && evals.length === 0 ? <p className="mt-2 text-[12px] text-zinc-500">{t('evNone')}</p> : (
        <ul className="mt-2 space-y-2 max-w-[560px]">{(evals ?? []).map((ev) => { const r = res[ev.name]; const pass = r ? r.filter((x) => x.status === 'pass').length : 0; return (
          <li key={ev.name} className="rounded border border-zinc-800 p-2">
            <div className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-[12.5px] text-zinc-200" title={ev.name}>{ev.name}</span>
              <button type="button" className={btn} onClick={() => askAssistant(ev.prompt, 'agent')}>{t('evSend')}</button>
              <button type="button" className={btn} disabled={busy === ev.name} onClick={() => void verify(ev)}>{t('evVerify')}</button></div>
            {r && <div className="mt-1.5"><p role="status" className="text-[11.5px] text-zinc-300">{t('evSummary').replace('{pass}', String(pass)).replace('{total}', String(r.length))}</p>
              <ul className="mt-1 text-[11.5px]" dir="ltr">{r.map((x, i) => <li key={i} className="flex gap-2"><span className={`shrink-0 ${TONE[x.status]}`}>{t(KEY[x.status])}</span><span className="truncate text-zinc-400" title={x.label}>{x.label}{x.detail ? ` — ${x.detail}` : ''}</span></li>)}</ul></div>}
          </li>); })}</ul>
      )}
      {errors > 0 && <p className="mt-2 text-[11.5px] text-amber-300">{t('evInvalid').replace('{n}', String(errors))}</p>}
      {dialog}
    </section>
  );
};
