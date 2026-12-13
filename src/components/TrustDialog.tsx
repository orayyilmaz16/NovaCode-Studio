import React, { useEffect } from 'react';
import { Check, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextTheme'; // güven ve rıza metinleri (gecikmeli yüklenen ek sözlük)
import { closeTrustPrompt, grantTrust, openTrustPrompt, useTrust } from '../services/trustService';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);

// Kısıtlı modda nelerin açık, nelerin kapalı olduğu (pencere ve Ayarlar → Güven aynı listeyi kullanır).
const ACCESS_ON = ['trCapEdit', 'trCapGitRead', 'trCapChat'];
const ACCESS_OFF = ['trCapLsp', 'trCapDebug', 'trCapTasks', 'trCapGitWrite', 'trCapAgentAuto'];
export const TrustAccess: React.FC<{ trusted?: boolean }> = ({ trusted = false }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
    <div>
      <div className="text-zinc-300 mb-1">{tx('trAccessOn')}</div>
      <ul className="space-y-0.5" aria-label={tx('trAccessOn')}>
        {ACCESS_ON.map((k) => <li key={k} className="flex items-center gap-1.5 text-zinc-400"><Check size={12} className="text-emerald-400 shrink-0" />{tx(k)}</li>)}
      </ul>
    </div>
    <div>
      <div className="text-zinc-300 mb-1">{tx('trAccessOff')}</div>
      <ul className="space-y-0.5" aria-label={tx('trAccessOff')}>
        {ACCESS_OFF.map((k) => (
          <li key={k} className="flex items-center gap-1.5 text-zinc-400">
            {trusted ? <Check size={12} className="text-emerald-400 shrink-0" /> : <Lock size={12} className="text-zinc-500 shrink-0" />}{tx(k)}
          </li>
        ))}
      </ul>
    </div>
  </div>
);

// İlk açılışta güven penceresi. Varsayılan (odak, Enter) "Kısıtlı modda aç": güvenli seçim. Seçim hatırlanır;
// sonra durum çubuğu rozeti ya da Ayarlar → Güven'den değiştirilir.
export const TrustDialog: React.FC = () => {
  const { root, trusted, prompt } = useTrust();
  const open = prompt && !trusted;

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') closeTrustPrompt(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open]);

  if (!open) return null;
  const name = root.split(/[\\/]/).filter(Boolean).pop() || root;
  const btn = 'h-8 px-3 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 whitespace-nowrap motion-press';
  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 px-4">
      <div role="alertdialog" aria-modal="true" aria-label={tx('trTitle')} className="animate-menu w-[min(560px,94vw)] max-h-[82vh] flex flex-col rounded-xl border border-nv-border bg-nv-side overflow-hidden">
        <div className="flex items-start gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="size-10 rounded-xl bg-nv-active flex items-center justify-center shrink-0"><ShieldAlert size={20} className="text-amber-300" /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-medium text-zinc-100">{tx('trTitle')}</h2>
            <p className="mt-1 text-[12.5px] font-mono text-zinc-300 break-all" title={root}>{name}</p>
            <p className="mt-2 text-[12.5px] text-zinc-400 leading-relaxed">{tx('trBody')}</p>
            <div className="mt-3"><TrustAccess /></div>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2 px-4 py-3 border-t border-nv-border shrink-0">
          <button className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`} onClick={() => void grantTrust()} data-trust="grant"><ShieldCheck size={14} />{tx('trTrust')}</button>
          <button className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white`} onClick={closeTrustPrompt} autoFocus data-trust="restricted">
            <Lock size={14} />{tx('trRestrictedBtn')}
            <span className="ml-1 text-[10.5px] px-1.5 py-0.5 rounded-full bg-white/15">{tx('trSafeTag')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// Durum çubuğu rozeti: yalnız kısıtlı modda görünür; tıklayınca güven penceresi açılır.
export const TrustBadge: React.FC = () => {
  const { root, trusted } = useTrust();
  if (!root || trusted) return null;
  return (
    <button className="status-item text-amber-300" onClick={openTrustPrompt} title={tx('trBadgeTip')} aria-label={tx('trBadgeTip')}>
      <ShieldAlert size={12} />
      <span>{tx('trBadge')}</span>
    </button>
  );
};
