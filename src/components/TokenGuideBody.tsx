import React from 'react';
import { ExternalLink, TriangleAlert } from 'lucide-react';
import { t, getUiLang } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import { fillSteps, tokenGuideFor } from '../services/tokenGuides';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);

/** Belirteç rehberinin gövdesi: hangi anahtar, yol, uyarı, adımlar, izinler, "Sayfayı aç". Soru penceresi ve bağlayıcı ayrıntısında ortak. */
export const TokenGuideBody: React.FC<{ server: string }> = ({ server }) => {
  const guide = tokenGuideFor(server);
  const lang = getUiLang();
  const steps = fillSteps(guide.steps[lang] ?? guide.steps.en, { name: guide.name, label: guide.label, where: guide.where });
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
        <span className="text-zinc-500">{tx('mcpGuideWhich')}:</span>
        <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-indigo-100 break-words" dir="ltr">{guide.label}</span>
      </div>
      {guide.where && <p className="text-[11.5px] text-zinc-500 break-words" dir="ltr">{tx('mcpGuideWhere')}: {guide.where}</p>}
      {guide.notThis && <p className="flex items-start gap-1.5 text-[11.5px] leading-snug text-amber-300"><TriangleAlert size={12} className="mt-0.5 shrink-0" />{guide.notThis[lang] ?? guide.notThis.en}</p>}
      <ol className="space-y-1.5">
        {steps.map((s, i) => (
          <li key={i} className="aw-in flex items-start gap-2 text-[12px] leading-snug text-zinc-300" style={{ '--i': i } as React.CSSProperties}>
            <span className="mt-px size-5 shrink-0 rounded-full bg-white/[0.08] text-[11px] text-zinc-200 flex items-center justify-center tabular-nums">{i + 1}</span>
            <span className="min-w-0 break-words">{s}</span>
          </li>
        ))}
      </ol>
      {guide.perms && (
        <div className="rounded-lg bg-black/20 px-2.5 py-2">
          <div className="text-[11px] uppercase tracking-wide text-zinc-500">{tx('mcpGuidePerms')}</div>
          <p className="mt-0.5 text-[11.5px] leading-snug text-zinc-300 break-words">{guide.perms[lang] ?? guide.perms.en}</p>
        </div>
      )}
      {guide.url && (
        <button type="button" onClick={() => void window.electronAPI?.mcp?.openTokenPage(guide.url)} className="min-h-8 max-w-full inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/25 px-3 py-1 text-start text-[12px] text-indigo-100 hover:bg-indigo-500/35 motion-press"><ExternalLink size={12} className="shrink-0" />{tx('mcpGuideOpen')} · {guide.name}</button>
      )}
    </div>
  );
};
