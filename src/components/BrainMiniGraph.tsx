import React, { useMemo } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextBrain';
import { miniGraph, type BrainNote } from '../services/brainNotes';

// Proje beyni gezgini: bir notun derinlik 1 bağlantı grafiği (salt okunur SVG, en çok 40 düğüm). Yalnız bellekteki not metinlerinden hesaplanır; ağ yok.
const SIZE = 220;
const FILL: Record<string, string> = { self: '#6362ff', out: '#34d399', in: '#f59e0b', both: '#a78bfa' };

export const BrainMiniGraph: React.FC<{ center: BrainNote; index: BrainNote[]; raw: Map<string, string>; byPath: Map<string, BrainNote>; onOpen: (n: BrainNote) => void }> = ({ center, index, raw, byPath, onOpen }) => {
  const g = useMemo(() => miniGraph(center, index, raw, 40, SIZE), [center, index, raw]);
  if (g.nodes.length < 2) return null;
  const at = new Map(g.nodes.map((n) => [n.path, n]));
  return (
    <div dir="ltr" className="mt-4 border-t border-nv-border pt-3">
      <h3 className="mb-1 text-[12px] font-medium text-zinc-400">{t('brGraph')}</h3>
      <svg role="group" aria-label={t('brGraph')} viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-[260px] w-[260px] max-w-full">
        {g.edges.map((e, i) => { const a = at.get(e.from)!, b = at.get(e.to)!; return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" className="text-zinc-600" strokeWidth={0.8} />; })}
        {g.nodes.map((n) => {
          const note = byPath.get(n.path);
          return (
            <g key={n.path} role={n.kind === 'self' || !note ? undefined : 'button'} tabIndex={n.kind === 'self' || !note ? undefined : 0} aria-label={n.label}
              onClick={() => { if (note && n.kind !== 'self') onOpen(note); }}
              onKeyDown={(ev) => { if (note && n.kind !== 'self' && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); onOpen(note); } }}
              className={n.kind === 'self' ? '' : 'cursor-pointer'}>
              <circle cx={n.x} cy={n.y} r={n.kind === 'self' ? 7 : 4.5} fill={FILL[n.kind]} />
              <text x={n.x} y={n.y + (n.kind === 'self' ? 17 : 12)} textAnchor="middle" fontSize={6.5} className="fill-zinc-300">{n.label.length > 16 ? n.label.slice(0, 15) + '…' : n.label}</text>
              <title>{n.label}</title>
            </g>
          );
        })}
      </svg>
      {g.omitted > 0 && <p className="text-[11px] text-zinc-500">+{g.omitted} {t('brGraphMore')}</p>}
    </div>
  );
};
