import React, { useEffect, useId, useRef, useState } from 'react';
import { Puzzle, ShieldAlert, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextExtSandbox';
import '../i18n/uiTextExtSig';
import '../i18n/uiTextExtApi';
import { formatFingerprint } from '../services/extSignature';
import { clearExtNotice, closeExtConsent, closeExtTemplate, useExtSandboxState } from '../services/extSandboxStore';
import { useFocusTrap } from '../services/useFocusTrap';
import { useConfirm } from './ConfirmDialog';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);
const PERM_KEY: Record<string, string> = { 'workspace.read': 'esbPermRead', 'workspace.search': 'esbPermSearch', 'agent.tool': 'esbPermAgentTool' };
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,39}$/; // extSandboxPolicy.ts ile aynı (ana süreç yine doğrular)

// Eklenti şablonu: ad sor → uygulama içi onay (useConfirm) → ana süreç yazar (var olanın üzerine yazmaz). Metin düz metin.
function TemplateDialog() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [name, setName] = useState('my-extension');
  const [kind, setKind] = useState<'hello' | 'active-file' | 'search'>('hello');
  const [busy, setBusy] = useState(false);
  const { confirm, dialog, pending } = useConfirm();
  const valid = NAME_RE.test(name);
  useFocusTrap(ref, !pending, closeExtTemplate);
  const create = async () => {
    if (!valid || busy) return;
    setBusy(true);
    try {
      if (!(await confirm(tx('esbTplConfirm').replace(/\{name\}/g, name)))) return;
      const m = await import('../services/extSandboxRuntime');
      const r = await m.createExtTemplate(name, kind);
      if (r !== 'exists') closeExtTemplate(); // ad çakışırsa pencere açık kalır: başka ad denenir
    } finally { setBusy(false); }
  };
  const btn = 'h-8 px-3 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 whitespace-nowrap motion-press';
  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget && !pending) closeExtTemplate(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} data-ext-template className="animate-menu w-[min(440px,94vw)] rounded-xl border border-nv-border bg-nv-side p-4">
        <h2 id={`${id}-t`} className="text-[14px] font-medium text-zinc-100">{tx('esbTplTitle')}</h2>
        <label htmlFor={`${id}-n`} className="mt-3 block text-[12px] text-zinc-300">{tx('esbTplName')}</label>
        <input id={`${id}-n`} data-autofocus data-ext-template-name value={name} onChange={(e) => setName(e.target.value.slice(0, 60))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void create(); } }}
          dir="ltr" spellCheck={false} autoComplete="off" aria-invalid={!valid} aria-describedby={`${id}-h`}
          className="mt-1 w-full h-8 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12.5px] font-mono px-2" />
        <p id={`${id}-h`} className={`mt-1 text-[11.5px] break-words ${valid ? 'text-zinc-400' : 'text-amber-300'}`}>{valid ? tx('esbTplHint') : tx('esbTplBad')}</p>
        <label htmlFor={`${id}-k`} className="mt-3 block text-[12px] text-zinc-300">{tx('esbTplKind')}</label>
        <select id={`${id}-k`} data-ext-template-kind value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}
          className="mt-1 w-full h-8 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12.5px] px-2">
          <option value="hello">{tx('esbTplKindHello')}</option>
          <option value="active-file">{tx('esbTplKindFile')}</option>
          <option value="search">{tx('esbTplKindSearch')}</option>
        </select>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className={`${btn} border border-nv-border text-zinc-200 hover:bg-nv-hover`} onClick={closeExtTemplate}>{tx('esbDeny')}</button>
          <button type="button" disabled={!valid || busy} className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50`} onClick={() => void create()} data-ext-template-create>{tx('esbTplCreate')}</button>
        </div>
      </div>
      {dialog}
    </div>
  );
}

// Yerel eklenti onayı (eklenti adı + sürüm + izinler + kod özeti) ve eklenti iletileri. Onay YALNIZ bu pencerenin "Etkinleştir" düğmesiyle verilir;
// yönetici/otomatik onay yok. Metin düz metin olarak çizilir (React metni, HTML yok). Varsayılan odak: "Vazgeç" (güvenli seçim).
export const ExtSandboxUi: React.FC = () => {
  const { consent, notice, template } = useExtSandboxState();

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(clearExtNotice, notice.action ? 12000 : 6000); // eylem düğmesi olan bildirim biraz daha uzun kalır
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
      {template && <TemplateDialog />}
      {notice && (
        <div role="status" aria-live="polite" data-ext-notice className="fixed bottom-4 start-1/2 z-[250] w-[min(440px,calc(100%-1.5rem))] -translate-x-1/2 rtl:translate-x-1/2">
          <div className="animate-menu flex items-start gap-2.5 rounded-xl border border-nv-border bg-nv-side px-3 py-2.5 shadow-[var(--float-shadow)]">
            <Puzzle size={14} className="mt-0.5 shrink-0 text-zinc-400" />
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] text-zinc-100 break-words whitespace-pre-wrap">{notice.text}</p>
              {notice.action && <button type="button" onClick={notice.action.run} data-ext-notice-action className="mt-1.5 max-w-full text-start text-[12px] text-indigo-300 hover:text-indigo-200 underline underline-offset-2 break-words motion-press">{notice.action.label}</button>}
            </div>
            <button type="button" onClick={clearExtNotice} aria-label={tx('esbClose')} title={tx('esbClose')} className="size-6 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={13} /></button>
          </div>
        </div>
      )}
    </>
  );
};
