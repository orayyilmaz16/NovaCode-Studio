import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Logo } from './Logo';
import { t } from '../i18n/uiText';
import { formatBytes, useUpdate } from '../services/updateService';

// Tam pencere güncelleme ekranı: kullanıcı "İndir ve güncelle"ye basınca indirme + kurulum hazırlığı boyunca görünür.
// Açılış ekranıyla aynı dil (nv-side zemin, logo, ince çubuk); arkada soluk bir editör iskeleti. Yüzde, boyut, hız ve kalan süre ana süreçten gelir.
// Arka plan indirmesinde (kullanıcı başlatmadı) görünmez; indirme sırasında "Arka planda sürdür" ile kapatılır, kurulum başlayınca kapatılamaz.
const SKEL = [62, 44, 71, 30, 55, 80, 38, 66, 48, 58, 34, 74];

function eta(u: { transferred: number; total: number; speed: number }): string {
  if (!u.speed || !u.total || u.transferred >= u.total) return '';
  const s = Math.max(1, Math.round((u.total - u.transferred) / u.speed));
  return s >= 90 ? t('updEtaMin').replace('{n}', String(Math.round(s / 60))) : t('updEtaSec').replace('{n}', String(s));
}

export const UpdateScreen: React.FC = () => {
  const u = useUpdate();
  const [hidden, setHidden] = useState(false);
  const installing = u.status === 'installing';
  const active = u.foreground && (u.status === 'downloading' || installing);
  useEffect(() => { if (!active) setHidden(false); }, [active]);
  if (!active || (hidden && !installing)) return null;

  const pct = installing ? 100 : Math.max(0, Math.min(100, u.percent));
  const known = u.total > 0;
  const steps = [
    { label: t('updStepDownload'), done: installing || pct >= 100, on: !installing && pct < 100 },
    { label: t('updStepVerify'), done: installing, on: !installing && pct >= 100 },
    { label: t('updStepInstall'), done: false, on: installing }
  ];
  const left = !installing && known ? eta(u) : '';

  return (
    <div role="alertdialog" aria-live="polite" aria-label={t('updScrTitle')} className="fixed inset-0 z-[260] flex flex-col items-center justify-center bg-nv-side text-white select-none animate-fade-in">
      <div aria-hidden className="absolute inset-0 flex opacity-[0.07] pointer-events-none">
        <div className="w-14 border-e border-zinc-500 py-4 flex flex-col items-center gap-3">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="size-6 rounded-md bg-zinc-400 upd-skel" style={{ animationDelay: `calc(var(--stagger) * ${i})` }} />)}
        </div>
        <div className="w-56 border-e border-zinc-500 p-4 space-y-2.5">
          {SKEL.slice(0, 9).map((w, i) => <div key={i} className="h-2.5 rounded bg-zinc-400 upd-skel" style={{ width: `${w}%`, animationDelay: `calc(var(--stagger) * ${i})` }} />)}
        </div>
        <div className="flex-1 p-8 space-y-3">
          {SKEL.map((w, i) => <div key={i} className="h-3 rounded bg-zinc-400 upd-skel" style={{ width: `${w}%`, marginInlineStart: `${(i % 3) * 28}px`, animationDelay: `calc(var(--stagger) * ${i})` }} />)}
        </div>
      </div>

      <div className="relative z-10 w-[min(440px,88vw)] flex flex-col items-center">
        <Logo size={72} animated shadow />
        <h1 className="mt-5 text-lg font-light tracking-[0.18em] uppercase text-zinc-200">{t(u.downgrade ? 'updScrTitleBack' : 'updScrTitle')}</h1>
        <p className="mt-1 text-[12.5px] text-zinc-400 font-mono">v{u.current} → v{u.latest}</p>

        <ul className="mt-7 w-full space-y-2.5">
          {steps.map((s, i) => (
            <li key={i} className={`flex items-center gap-2.5 text-[13px] transition-colors duration-(--dur-slow) ${s.done ? 'text-zinc-400' : s.on ? 'text-zinc-100' : 'text-zinc-600'}`}>
              {s.done ? <CheckCircle2 size={16} className="text-emerald-400 shrink-0" /> : s.on ? <Loader2 size={16} className="animate-spin text-indigo-300 shrink-0" /> : <span className="size-4 rounded-full border border-zinc-700 shrink-0" />}
              <span className="min-w-0 wrap-break-word">{s.label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 w-full">
          <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
            <div className="upd-bar h-full rounded-full bg-indigo-400 transition-[width] duration-(--dur-slow) ease-(--ease-out-soft)" style={{ width: `${known || installing ? pct : 3}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 text-[11.5px] text-zinc-400 font-mono">
            <span className="text-zinc-200 text-[13px]">{known || installing ? `%${pct}` : t('updPreparing')}</span>
            <span className="text-end">
              {known ? `${formatBytes(installing ? u.total : u.transferred)} / ${formatBytes(u.total)}` : ''}
              {!installing && u.speed ? ` · ${formatBytes(u.speed)}/s` : ''}
              {left ? ` · ${left}` : ''}
            </span>
          </div>
        </div>

        <p className="mt-6 text-[11.5px] text-zinc-500 text-center leading-snug">{t('updScrNote')}</p>
        {!installing && <button className="mt-4 h-8 px-3 rounded-md text-[12.5px] bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200 motion-press" onClick={() => setHidden(true)}>{t('updScrBackground')}</button>}
      </div>
    </div>
  );
};
