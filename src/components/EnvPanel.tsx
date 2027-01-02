import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { buildEnvReport, type EnvInfo } from '../services/envReport';

// Ayarlar > Hakkında: ortam kontrolü (PR7). Node/Git/Python sürümleri, kopyalanabilir tanı; yalnız bu cihazda ölçülür, yol içermez.
export const EnvPanel: React.FC = () => {
  const [info, setInfo] = useState<EnvInfo | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const api = window.electronAPI?.envCheck;
    if (!api) return;
    let alive = true;
    void api().then((r) => { if (alive && r) setInfo(r); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  if (!info) return null;
  const copy = () => { void navigator.clipboard?.writeText(buildEnvReport(info)).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }).catch(() => undefined); };
  return (
    <section className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="env-title">
      <div className="flex items-center gap-2">
        <h3 id="env-title" className="text-[13px] text-zinc-100">{t('envTitle')}</h3>
        <button type="button" onClick={copy} className="ms-auto h-6 px-2 rounded text-[11px] bg-zinc-800 hover:bg-zinc-700 text-zinc-200">{copied ? t('envCopied') : t('envCopy')}</button>
      </div>
      <ul className="mt-2 text-[12px] text-zinc-400 space-y-0.5" dir="ltr">
        {info.items.map((i) => <li key={i.key}>{i.key}: {i.version ?? <span className="text-amber-300">{t('envMissing')}</span>}</li>)}
      </ul>
      <p className="mt-2 text-[11.5px] text-zinc-500 leading-snug">{t('envNote')}</p>
    </section>
  );
};
