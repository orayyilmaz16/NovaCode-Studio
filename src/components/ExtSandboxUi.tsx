import React, { useEffect } from 'react';
import { Puzzle, ShieldAlert, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextExtSandbox';
import '../i18n/uiTextExtSig';
import { formatFingerprint } from '../services/extSignature';
import { clearExtNotice, closeExtConsent, useExtSandboxState } from '../services/extSandboxStore';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);
const PERM_KEY: Record<string, string> = { 'workspace.read': 'esbPermRead' };

// Yerel eklenti onayı (eklenti adı + sürüm + izinler + kod özeti) ve eklenti iletileri. Onay YALNIZ bu pencerenin "Etkinleştir" düğmesiyle verilir;
// yönetici/otomatik onay yok. Metin düz metin olarak çizilir (React metni, HTML yok). Varsayılan odak: "Vazgeç" (güvenli seçim).
export const ExtSandboxUi: React.FC = () => {
  const { consent, notice } = useExtSandboxState();

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(clearExtNotice, 6000);
    return () => window.clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    if (!consent) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') closeExtConsent(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [consent]);

  const btn = 'h-8 px-3 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 whitespace-nowrap motion-press';
  return (
    <>
      {consent && (
        <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 px-4">
          <div role="alertdialog" aria-modal="true" aria-label={tx('esbTitle')} data-ext-consent className="animate-menu w-[min(520px,94vw)] max-h-[82vh] flex flex-col rounded-xl border border-nv-border bg-nv-side overflow-hidden">
            <div className="flex items-start gap-3 p-4 min-h-0 overflow-y-auto">
              <div className="size-10 rounded-xl bg-nv-active flex items-center justify-center shrink-0"><ShieldAlert size={20} className="text-amber-300" /></div>
              <div className="min-w-0 flex-1">
                <h2 className="text-[14px] font-medium text-zinc-100">{tx('esbTitle')}</h2>
                <p className="mt-1 text-[12.5px] text-zinc-200 break-words">{tx('esbBody').replace('{name}', consent.name).replace('{version}', consent.version)}</p>
                <p className="mt-1 text-[11.5px] text-amber-300">{tx('esbSource')}</p>
                {consent.sig?.state === 'signed' ? (
                  <div className="mt-3 text-[12px]" data-ext-sig="signed">
                    <div className="text-zinc-300">{tx('esbSigSigned').replace('{publisher}', consent.sig.publisher ?? '')}</div>
                    <div className="mt-1 text-zinc-400">{tx('esbSigFingerprint')}:</div>
                    <div className="font-mono text-[11.5px] text-zinc-200 break-all" dir="ltr" data-ext-fingerprint>{formatFingerprint(consent.sig.keyId)}</div>
                    {consent.sig.keyChanged
                      ? <p className="mt-1 text-amber-300 leading-relaxed" data-ext-key-changed>{tx('esbSigKeyChanged')}</p>
                      : <p className="mt-1 text-zinc-400 leading-relaxed">{tx(consent.sig.firstSeen ? 'esbSigFirst' : 'esbSigKnown')}</p>}
                    <p className="mt-1 text-zinc-400 leading-relaxed">{tx('esbSigNote')}</p>
                  </div>
                ) : (
                  <div className="mt-3 text-[12px]" data-ext-sig="dev">
                    <div className="text-zinc-300">{tx('esbSigDev')}</div>
                    <p className="mt-1 text-zinc-400 leading-relaxed">{tx('esbSigDevNote')}</p>
                  </div>
                )}
                <div className="mt-3 text-[12px]">
                  <div className="text-zinc-300 mb-1">{tx('esbPermsTitle')}</div>
                  {consent.permissions.length === 0
                    ? <p className="text-zinc-400">{tx('esbPermNone')}</p>
                    : <ul className="space-y-0.5 text-zinc-400" aria-label={tx('esbPermsTitle')}>{consent.permissions.map((p) => <li key={p} data-ext-perm={p}>{PERM_KEY[p] ? tx(PERM_KEY[p]) : p}</li>)}</ul>}
                </div>
                <p className="mt-3 text-[11px] text-zinc-500 break-all"><span>{tx('esbDigest')}: </span><span className="font-mono" data-ext-digest>{consent.digest.slice(0, 16)}…</span></p>
                <p className="mt-2 text-[12px] text-zinc-400 leading-relaxed">{tx('esbWarn')}</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 px-4 py-3 border-t border-nv-border shrink-0">
              <button className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`} onClick={() => void import('../services/extSandboxRuntime').then((m) => m.approveExtension(consent.dir, consent.digest, consent.sig?.state === 'signed' ? consent.sig.keyId : undefined))} data-ext-consent-allow>{tx('esbAllow')}</button>
              <button className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white`} onClick={closeExtConsent} autoFocus data-ext-consent-deny>{tx('esbDeny')}</button>
            </div>
          </div>
        </div>
      )}
      {notice && (
        <div role="status" aria-live="polite" data-ext-notice className="fixed bottom-4 start-1/2 z-[250] w-[min(440px,calc(100%-1.5rem))] -translate-x-1/2 rtl:translate-x-1/2">
          <div className="animate-menu flex items-start gap-2.5 rounded-xl border border-nv-border bg-nv-side px-3 py-2.5 shadow-[var(--float-shadow)]">
            <Puzzle size={14} className="mt-0.5 shrink-0 text-zinc-400" />
            <p className="min-w-0 flex-1 text-[12.5px] text-zinc-100 break-words whitespace-pre-wrap">{notice.text}</p>
            <button type="button" onClick={clearExtNotice} aria-label={tx('esbClose')} title={tx('esbClose')} className="size-6 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={13} /></button>
          </div>
        </div>
      )}
    </>
  );
};
