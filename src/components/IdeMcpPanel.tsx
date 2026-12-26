import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';

// NovaCode'u yerel MCP sunucusu olarak sun (G60): Ayarlar > Yapay zekâ. Varsayılan kapalı; açmak onay ister; yalnız loopback + belirteç + salt okunur.
type S = { enabled: boolean; url: string; token: string };
const btn = 'h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-40';

export const IdeMcpPanel: React.FC = () => {
  const api = window.electronAPI?.ai;
  const { confirm, dialog } = useConfirm();
  const [s, setS] = useState<S>({ enabled: false, url: '', token: '' });
  const [msg, setMsg] = useState('');
  useEffect(() => { void api?.ideMcpStatus?.().then(setS).catch(() => {}); }, [api]);
  if (!api?.ideMcpSet) return null;
  const toggle = async () => {
    setMsg('');
    if (!s.enabled && !(await confirm(t('imConfirm')))) return;
    const r = await api.ideMcpSet!({ enabled: !s.enabled, confirmed: !s.enabled });
    if (!r.success) { setMsg(t('imFailed')); return; }
    setS({ enabled: !!r.enabled, url: r.url || '', token: r.token || '' });
  };
  const copy = async () => { try { await navigator.clipboard.writeText(s.token); setMsg(t('imCopied')); } catch { /* panoya yazılamadı */ } };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="im-title" data-ide-mcp>
      <h3 id="im-title" className="text-[13px] text-zinc-100">{t('imTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('imDesc')}</p>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" className={btn} onClick={() => void toggle()}>{s.enabled ? t('imDisable') : t('imEnable')}</button>
        {s.enabled && <button type="button" className={btn} onClick={() => void copy()}>{t('imCopy')}</button>}
        {msg && <span role="status" className="text-[12px] text-zinc-400">{msg}</span>}
      </div>
      {s.enabled && <p className="mt-2 text-[11.5px] text-zinc-400 font-mono break-all" dir="ltr">{t('imUrl')}: {s.url}<br />{t('imToken')}: {s.token.slice(0, 6)}…</p>}
      {dialog}
    </section>
  );
};
