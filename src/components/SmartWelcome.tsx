import React, { useMemo } from 'react';
import {
  ChevronRight, Command, Search, Settings, Puzzle, Bug, Plug, Server, Clock, Route, Repeat, Lightbulb, TrendingUp, Sparkles,
  FolderOpen, FilePlus, FileCode2, GitBranch, SquareTerminal, Play, Save, Trash2, Power, ShieldCheck
} from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextHabits'; // akıllı karşılama metinleri (gecikmeli sözlük)
import { habits, suggest, insights, liveSignals, MIN_EVENTS, type HabitAction, type Insight, type WhyKind, type DayPart } from '../services/habits';
import { useHabits } from '../services/useHabits';

// Akıllı karşılama: cihaz içi alışkanlık modeline göre öneri ve bilgi kartları. Kural: docs/brain/actions/smart-welcome.md
// Veri yalnız bu cihazda; kullanıcı tek tıkla kapatır (kayıt silinir) ya da siler.

const ICON: Record<HabitAction, React.ReactNode> = {
  openFolder: <FolderOpen size={18} />, newFile: <FilePlus size={18} />, quickOpen: <FileCode2 size={18} />, palette: <Command size={18} />,
  search: <Search size={18} />, git: <GitBranch size={18} />, ai: <Sparkles size={18} />, terminal: <SquareTerminal size={18} />,
  settings: <Settings size={18} />, extensions: <Puzzle size={18} />, debug: <Bug size={18} />, mcp: <Plug size={18} />,
  remote: <Server size={18} />, run: <Play size={18} />, save: <Save size={18} />,
};
const LABEL: Record<HabitAction, TextKey> = {
  openFolder: 'smActOpenFolder', newFile: 'smActNewFile', quickOpen: 'smActQuickOpen', palette: 'smActPalette', search: 'smActSearch',
  git: 'smActGit', ai: 'smActAi', terminal: 'smActTerminal', settings: 'smActSettings', extensions: 'smActExtensions', debug: 'smActDebug',
  mcp: 'smActMcp', remote: 'smActRemote', run: 'smActRun', save: 'smActSave',
};
const WHY: Record<WhyKind, TextKey> = { start: 'smWhyStart', recent: 'smWhyRecent', next: 'smWhyNext', time: 'smWhyTime' };
const PART: Record<DayPart, TextKey> = { night: 'smPartNight', morning: 'smPartMorning', afternoon: 'smPartAfternoon', evening: 'smPartEvening' };

// Metin değerleri Unicode yalıtımıyla (FSI…PDI) sarılır: sağdan sola dillerde Latin harfli etiket ("Git") tırnak ve noktayı kaydırmasın.
const isolate = (v: string | number) => (typeof v === 'string' ? `\u2068${v}\u2069` : String(v));
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_m, k: string) => (k in v ? isolate(v[k]) : `{${k}}`));
const lbl = (a: HabitAction) => t(LABEL[a]);

function insightText(i: Insight): string {
  switch (i.kind) {
    case 'next': return fill(t('smInNext'), { a: lbl(i.from), b: lbl(i.to), p: i.pct });
    case 'start': return fill(t('smInStart'), { a: lbl(i.to), p: i.pct });
    case 'top': return fill(t('smInTop'), { a: lbl(i.action), n: i.n });
    case 'peak': return fill(t('smInPeak'), { part: t(PART[i.part]), p: i.pct });
    case 'unused': return fill(t('smInUnused'), { a: lbl(i.action) });
  }
}
const insightIcon = (i: Insight) => (i.kind === 'next' || i.kind === 'start' ? <Route size={15} /> : i.kind === 'top' ? <TrendingUp size={15} /> : i.kind === 'peak' ? <Clock size={15} /> : <Lightbulb size={15} />);
const insightAction = (i: Insight): HabitAction | null => (i.kind === 'unused' ? i.action : i.kind === 'next' || i.kind === 'start' ? i.to : i.kind === 'top' ? i.action : null);

const SuggestionCard: React.FC<{ action: HabitAction; why: WhyKind; index: number; onClick: () => void }> = ({ action, why, index, onClick }) => (
  <button
    onClick={onClick}
    style={{ ['--i' as string]: index }}
    className="motion-rise motion-card group flex items-start gap-3 p-3.5 rounded-lg text-start w-full"
  >
    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-nv-active text-indigo-300">{ICON[action]}</span>
    <span className="min-w-0 flex-1">
      <span className="block text-[13px] text-zinc-100">{lbl(action)}</span>
      <span className="block text-[12px] text-zinc-500 leading-relaxed mt-0.5">{t(WHY[why])}</span>
    </span>
    <ChevronRight size={14} className="motion-arrow mt-2.5 text-zinc-500 shrink-0 rtl:rotate-180" />
  </button>
);

const InfoCard: React.FC<{ icon: React.ReactNode; title: string; desc: string; live: string }> = ({ icon, title, desc, live }) => (
  <div className="rounded-lg border border-nv-border p-3.5 flex flex-col gap-1.5">
    <div className="flex items-center gap-2 text-[13px] text-zinc-100">
      <span className="text-indigo-300 shrink-0">{icon}</span>
      <span className="truncate">{title}</span>
    </div>
    <p className="text-[12px] text-zinc-500 leading-relaxed">{desc}</p>
    <p className="text-[12px] text-indigo-300 mt-auto pt-1 truncate" title={live}>{live}</p>
  </div>
);

const TextButton: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void; disabled?: boolean }> = ({ icon, label, onClick, disabled }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="motion-press inline-flex items-center gap-1.5 h-7 px-2 rounded-md text-[12px] text-zinc-400 hover:text-zinc-200 hover:bg-nv-hover disabled:opacity-40 disabled:pointer-events-none"
  >
    {icon}
    {label}
  </button>
);

export const SmartWelcome: React.FC<{ hasFolder: boolean; onAction: (a: HabitAction) => void }> = ({ hasFolder, onAction }) => {
  const data = useHabits();
  const model = useMemo(() => {
    const now = Date.now();
    return {
      res: suggest(data.events, { now, hasFolder }),
      list: insights(data.events, now, hasFolder).slice(0, 3),
      live: liveSignals(data.events, { now, hasFolder }),
    };
  }, [data, hasFolder]);

  if (!data.enabled) {
    return (
      <section aria-labelledby="sw-title" className="mb-10 flex flex-wrap items-center gap-3 text-[13px] text-zinc-500">
        <h2 id="sw-title" className="sr-only">{t('smTitle')}</h2>
        <ShieldCheck size={15} className="shrink-0" />
        <span className="flex-1 min-w-0">{t('smOffNote')}</span>
        <TextButton icon={<Power size={13} />} label={t('smOn')} onClick={() => habits.setEnabled(true)} />
      </section>
    );
  }

  const { res, list, live } = model;
  const waiting = t('smLiveWait');
  return (
    <section aria-labelledby="sw-title" className="mb-10 space-y-6">
      <div>
        <div className="flex items-start gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <h2 id="sw-title" className="text-[16px] font-normal text-zinc-200">{t('smTitle')}</h2>
            <p className="text-[12px] text-zinc-500 mt-0.5">
              {res.learning ? fill(t('smSubLearning'), { n: Math.min(data.events.length, MIN_EVENTS), m: MIN_EVENTS }) : t('smSubReady')}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <TextButton icon={<Trash2 size={13} />} label={t('smClear')} onClick={() => habits.clear()} disabled={data.events.length === 0} />
            <TextButton icon={<Power size={13} />} label={t('smOff')} onClick={() => habits.setEnabled(false)} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {res.items.map((s, i) => <SuggestionCard key={s.action} action={s.action} why={s.why} index={i} onClick={() => onAction(s.action)} />)}
        </div>
      </div>

      {list.length > 0 && (
        <div>
          <h3 className="text-[13px] text-zinc-300 mb-2">{t('smInsightsTitle')}</h3>
          <ul className="space-y-1.5">
            {list.map((i) => {
              const target = insightAction(i);
              const row = (
                <>
                  <span className="text-indigo-300 shrink-0">{insightIcon(i)}</span>
                  <span className="min-w-0 flex-1 text-start">{insightText(i)}</span>
                  {target && i.kind === 'unused' && <ChevronRight size={13} className="shrink-0 text-zinc-500 rtl:rotate-180" />}
                </>
              );
              return (
                <li key={i.kind}>
                  {i.kind === 'unused' && target ? (
                    <button onClick={() => onAction(target)} className="motion-press flex items-center gap-2.5 w-full min-h-8 px-2 -mx-2 rounded-md text-[13px] text-zinc-300 hover:bg-nv-hover">{row}</button>
                  ) : (
                    <div className="flex items-center gap-2.5 min-h-8 text-[13px] text-zinc-300">{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <h3 className="text-[13px] text-zinc-300 mb-2">{t('smHowTitle')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <InfoCard icon={<Repeat size={15} />} title={t('smAlgoFrecencyTitle')} desc={t('smAlgoFrecencyDesc')} live={live.recent ? fill(t('smLiveTop'), { a: lbl(live.recent) }) : waiting} />
          <InfoCard icon={<Route size={15} />} title={t('smAlgoNextTitle')} desc={t('smAlgoNextDesc')} live={live.next ? fill(t('smLiveNext'), { a: lbl(live.next.to), p: live.next.pct }) : waiting} />
          <InfoCard icon={<Clock size={15} />} title={t('smAlgoTimeTitle')} desc={t('smAlgoTimeDesc')} live={live.time ? fill(t('smLiveTime'), { a: lbl(live.time) }) : waiting} />
        </div>
      </div>

      <p className="flex items-start gap-2 text-[11px] text-zinc-500 leading-relaxed">
        <ShieldCheck size={13} className="shrink-0 mt-px" />
        <span>{t('smPrivacy')}</span>
      </p>
    </section>
  );
};
