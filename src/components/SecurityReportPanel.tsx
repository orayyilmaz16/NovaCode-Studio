import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { buildSecurityReport } from '../services/securityReport';

// Ayarlar > Hakkında: kopyalanabilir güvenlik tanı raporu (GV9). Yol/kimlik yok; yalnız yerelde üretilir.
export const SecurityReportPanel: React.FC = () => {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const api = window.electronAPI?.securityInfo;
  if (!api) return null;
  const make = async () => {
    const info = await api().catch(() => null);
    if (!info) { setMsg(t('secRepFail')); return; }
    const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') ?? '';
    setText(buildSecurityReport(info, csp)); setMsg('');
  };
  const copy = async () => { try { await navigator.clipboard.writeText(text); setMsg(t('secRepCopied')); } catch { setMsg(t('secRepFail')); } };
  return (
    <section className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="secrep-title">
      <h3 id="secrep-title" className="text-[13px] text-zinc-100">{t('secRepTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('secRepDesc')}</p>
      <div className="mt-2.5 flex gap-2">
        <button type="button" onClick={() => void make()} className="h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press">{t('secRepMake')}</button>
        {text && <button type="button" onClick={() => void copy()} className="h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press">{t('secRepCopy')}</button>}
      </div>
      {text && <pre className="mt-2 p-2 rounded bg-nv-input text-[11.5px] text-zinc-300 whitespace-pre-wrap break-words max-h-64 overflow-y-auto" data-sec-report>{text}</pre>}
      {msg && <p aria-live="polite" className="mt-2 text-[12px] text-zinc-400">{msg}</p>}
    </section>
  );
};
