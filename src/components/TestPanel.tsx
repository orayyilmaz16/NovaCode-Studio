import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, CheckCircle2, CircleMinus, CircleX, Eye, FlaskConical, FolderOpen, LoaderCircle, Play, RotateCw, Square, TriangleAlert } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import type { Task } from '../services/tasks';
import { countLive, failureSnippet, finalSummary, liveTests, stripAnsi } from '../services/testParse';
import { cancelTestRun, clearTestRun, loadTestTasks, setTestWatch, startTestRun, useTestRun } from '../services/testRunStore';
import { buildTestContext } from '../services/debugAi';
import { AiExplain } from './AiExplain';
import { CoverageGaps } from './CoverageGaps';
import { askAssistant } from '../services/aiBridge';
import { MAX_FIX_ATTEMPTS, buildFixPrompt, failSignature, fixLimiter, testFilesOf } from '../services/testFix';

// Alt panel "Test" sekmesi: test betiğini ana süreçte çalıştırır (terminale yazılmaz) ve çıktıyı gerçek zamanlı gösterir:
// test satırları, sayaçlar, ilerleme, süre, başarısız test ayrıntısı. Durdur / yeniden çalıştır / kaydedince yeniden çalıştır.
// Kod veya çıktı dışarı gönderilmez; yapay zekâ açıklaması yalnız yerel modele gider.
interface Props {
  root: string | null;
  clearKey: number;
  onOpenFolder?: () => void;
}

const fmtSec = (ms: number) => { const s = ms / 1000; return `${s < 10 ? s.toFixed(2) : s.toFixed(1)} s`; };

export const TestPanel: React.FC<Props> = ({ root, clearKey, onOpenFolder }) => {
  const run = useTestRun();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [view, setView] = useState<'results' | 'log'>('results');
  const [now, setNow] = useState(() => Date.now());
  const [openFail, setOpenFail] = useState<string | null>(null);
  const [fixBlocked, setFixBlocked] = useState(false);
  const logRef = useRef<HTMLPreElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    if (!root) { setTasks([]); return; }
    let alive = true;
    void loadTestTasks(root).then((r) => { if (alive) setTasks(r); }).catch(() => { if (alive) setTasks([]); });
    return () => { alive = false; };
  }, [root]);

  useEffect(() => {
    if (run.phase !== 'running') return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [run.phase]);

  useEffect(() => { if (clearKey > 0) clearTestRun(); }, [clearKey]);

  const running = run.phase === 'running';
  const text = useMemo(() => stripAnsi(run.raw), [run.raw]);
  const tests = useMemo(() => (run.phase === 'idle' ? [] : liveTests(text)), [text, run.phase]);
  const live = useMemo(() => countLive(tests), [tests]);
  const summary = useMemo(() => (run.phase === 'done' && run.exit ? finalSummary(text, run.exit.code) : null), [text, run]);

  // Canlı çıktı sonda kalır; kullanıcı yukarı kaydırınca bırakılır
  useEffect(() => {
    const el = logRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [run.raw, view]);

  const passed = summary ? summary.passed : live.passed;
  const failed = summary ? summary.failed : live.failed;
  const skipped = summary ? summary.skipped : live.skipped;
  const total = Math.max(summary?.total ?? 0, passed + failed + skipped, 1);
  const pct = (n: number) => `${(n / total) * 100}%`;
  const elapsed = running ? now - run.startedAt : run.exit?.ms ?? 0;
  const cancelled = !!run.exit?.cancelled;
  const crashed = !!summary?.crashed && !cancelled;
  const ok = !!summary && !cancelled && !crashed && failed === 0;
  const failNames = summary ? (summary.failures.length ? summary.failures : tests.filter((x) => x.status === 'fail').map((x) => x.name)) : tests.filter((x) => x.status === 'fail').map((x) => x.name);
  const failedRunner = summary && summary.runner !== 'generic' ? summary.runner : null; // HD3: çalıştırıcı bilinmiyorsa düğme yok
  useEffect(() => { if (summary && failNames.length === 0) { setFixBlocked(false); fixLimiter.reset(); } }, [summary, failNames.length]); // testler geçince deneme sayacı sıfırlanır

  if (!root) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-500 font-sans text-[13px]">
        <FlaskConical size={20} className="opacity-60" />
        <span>{t('pnlTestNeedFolder')}</span>
        {onOpenFolder && (
          <button onClick={onOpenFolder} className="flex items-center gap-1.5 h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] transition-colors">
            <FolderOpen size={13} />{t('openFolder')}
          </button>
        )}
      </div>
    );
  }

  const chip = (on: boolean) => `shrink-0 inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[12px] motion-press transition-colors ${on ? 'bg-indigo-500/20 text-indigo-200' : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.1]'}`;

  return (
    <div className="absolute inset-0 flex flex-col font-sans" dir="ltr">
      <div className="flex items-center gap-1.5 px-3 h-11 shrink-0 overflow-x-auto [scrollbar-width:none]">
        {tasks === null ? null : tasks.length === 0 ? (
          <span className="text-[12px] text-zinc-500 truncate">{t('pnlTestNoScripts')}</span>
        ) : (
          tasks.map((task) => (
            <button
              key={`${task.source}:${task.label}`}
              onClick={() => void startTestRun(task.label, task.command)}
              disabled={running}
              title={task.command}
              className={`${chip(run.label === task.label && running)} disabled:opacity-50`}
            >
              {run.label === task.label && running ? <LoaderCircle size={12} className="animate-spin" /> : <Play size={11} className="fill-current text-emerald-400" />}
              <span className="font-mono">{task.label.replace(/^npm run /, '')}</span>
            </button>
          ))
        )}
        <div className="flex-1" />
        {!running && failNames.length > 0 && summary && (
          <button
            onClick={() => {
              // Onarım döngüsü (G48): deneme sınırı (aynı testler 3 denemede düzelmediyse durur, tekrar basınca zorlar), ilgili test dosyaları,
              // aynı testi yeniden çalıştırma komutu. Ajan dosyaları düzenlerken testler izleme kipiyle kendiliğinden yeniden koşar.
              const sig = failSignature(failNames);
              let a = fixLimiter.attempt(sig);
              if (!a.allowed) {
                if (!fixBlocked) { setFixBlocked(true); return; }
                a = fixLimiter.force(sig);
              }
              setFixBlocked(false);
              if (!run.watch) setTestWatch(true);
              askAssistant(buildFixPrompt({ instruction: t('pnlTestFixPrompt'), rerun: t('pnlTestFixRerun'), filesLabel: t('pnlTestFixFiles'), attemptLabel: t('pnlTestFixAttempt') }, buildTestContext(text, summary, run.label), run.command, testFilesOf(text), a.n, a.max), 'agent');
            }}
            className={chip(false)}
          ><Bot size={12} className="text-indigo-300" />{t('pnlTestFixAi')}</button>
        )}
        {fixBlocked && !running && (
          <span role="status" data-fix-limit className="text-[11px] text-amber-300 truncate" title={t('pnlTestFixLimit').replace('{n}', String(MAX_FIX_ATTEMPTS))}>{t('pnlTestFixLimit').replace('{n}', String(MAX_FIX_ATTEMPTS))}</span>
        )}
        {running ? (
          <button onClick={cancelTestRun} className={chip(false)}><Square size={11} className="fill-current text-rose-400" />{t('pnlTestStop')}</button>
        ) : run.label ? (
          <button onClick={() => void startTestRun(run.label, run.command)} className={chip(false)}><RotateCw size={12} />{t('pnlTestRerun')}</button>
        ) : null}
        {!running && summary && failNames.length > 0 && failedRunner && (
          <button onClick={() => void startTestRun(run.label, run.command, { runner: failedRunner, names: failNames })} title={t('pnlTestRerunFailedTip')} className={chip(false)}><RotateCw size={12} className="text-rose-300" />{t('pnlTestRerunFailed')}</button>
        )}
        <button onClick={() => setTestWatch(!run.watch)} aria-pressed={run.watch} title={t('pnlTestWatch')} className={chip(run.watch)}>
          <Eye size={12} /><span className="hidden sm:inline">{t('pnlTestWatch')}</span>
        </button>
        <div className="inline-flex shrink-0 rounded-full bg-white/[0.06] p-0.5 text-[11.5px]" role="tablist">
          {(['results', 'log'] as const).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}
              className={`h-6 px-2.5 rounded-full transition-colors duration-(--dur-fast) ${view === v ? 'bg-white/[0.14] text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}>
              {v === 'results' ? t('pnlTestViewResults') : t('pnlTestViewLog')}
            </button>
          ))}
        </div>
      </div>

      {run.errorKey && (
        <div className="mx-4 mb-2 flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-1.5 text-[12px] text-amber-200">
          <TriangleAlert size={13} className="shrink-0" />{t(run.errorKey)}
        </div>
      )}

      {run.phase === 'idle' ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center text-zinc-500 text-[12.5px] px-6">
          <FlaskConical size={22} className="opacity-60" />
          <span className="max-w-[420px] leading-snug">{t('pnlTestWaiting')}</span>
        </div>
      ) : (
        <>
          {/* Durum şeridi: sonuç, sayaçlar, süre, ilerleme */}
          <div key={run.runId} className="px-4 pb-2 shrink-0 animate-fade-in">
            <div className="flex items-center gap-2.5 min-w-0">
              {running ? <LoaderCircle size={18} className="animate-spin text-indigo-300 shrink-0" />
                : cancelled ? <CircleMinus size={18} className="text-zinc-400 shrink-0" />
                : ok ? <CheckCircle2 size={18} className="text-emerald-400 shrink-0" /> : <CircleX size={18} className="text-rose-400 shrink-0" />}
              <div className="min-w-0 leading-tight">
                <div className={`text-[13px] font-semibold truncate ${running ? 'text-zinc-200' : cancelled ? 'text-zinc-300' : ok ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {running ? t('pnlTestRunning') : cancelled ? t('pnlTestCancelled') : crashed ? t('pnlTestCrashed').replace('{c}', String(run.exit?.code ?? '')) : ok ? t('pnlTestAllPassed') : t('pnlTestSomeFailed')}
                </div>
                <div className="text-[11px] text-zinc-500 font-mono truncate">{run.command || run.label}</div>
              </div>
              <div className="flex-1" />
              <div className="flex items-center gap-3 text-[12px] tabular-nums shrink-0">
                <span className="text-emerald-300">{passed} <span className="text-zinc-500">{t('pnlTestPassed')}</span></span>
                <span className="text-rose-300">{failed} <span className="text-zinc-500">{t('pnlTestFailed')}</span></span>
                {skipped > 0 && <span className="text-zinc-300">{skipped} <span className="text-zinc-500">{t('pnlTestSkipped')}</span></span>}
                <span className="text-zinc-400">{fmtSec(elapsed)}</span>
              </div>
            </div>
            <div className="mt-2 h-1.5 rounded-full overflow-hidden bg-white/[0.08] flex" aria-hidden>
              <div className="h-full bg-emerald-500 transition-[width] duration-(--dur-base)" style={{ width: pct(passed) }} />
              <div className="h-full bg-rose-500 transition-[width] duration-(--dur-base)" style={{ width: pct(failed) }} />
              <div className="h-full bg-zinc-500 transition-[width] duration-(--dur-base)" style={{ width: pct(skipped) }} />
              {running && <div className="h-full flex-1 bg-indigo-400/30 animate-pulse" />}
            </div>
            {run.truncated && <div className="mt-1.5 text-[11px] text-zinc-500">{t('pnlTestTruncated')}</div>}
          </div>

          {view === 'log' ? (
            <pre
              key="log"
              ref={logRef}
              onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}
              className="animate-pane-in flex-1 min-h-0 overflow-auto px-4 pb-3 font-mono text-[12px] leading-[1.5] text-zinc-300 whitespace-pre-wrap break-words"
            >{text}</pre>
          ) : (
            <div key="results" className="animate-pane-in flex-1 min-h-0 overflow-y-auto px-4 pb-4">
              {tests.length === 0 ? (
                <div className="text-zinc-500 text-[12px] py-2">{t('pnlTestNoLines')}</div>
              ) : (
                <ul className="rounded-lg bg-white/[0.03] divide-y divide-white/[0.04] overflow-hidden">
                  {tests.map((x) => (
                    <li key={x.name} className="animate-tab-in">
                      <button
                        onClick={() => x.status === 'fail' && setOpenFail(openFail === x.name ? null : x.name)}
                        className={`w-full flex items-start gap-2 px-2.5 py-1.5 text-start text-[12px] transition-colors duration-(--dur-fast) ${x.status === 'fail' ? 'text-rose-200 hover:bg-rose-500/[0.07] cursor-pointer' : 'cursor-default'} ${x.status === 'pass' ? 'text-zinc-300' : x.status === 'skip' ? 'text-zinc-500' : ''}`}
                      >
                        {x.status === 'pass' ? <CheckCircle2 size={12} className="shrink-0 mt-[3px] text-emerald-400" />
                          : x.status === 'fail' ? <CircleX size={12} className="shrink-0 mt-[3px] text-rose-400" />
                          : <CircleMinus size={12} className="shrink-0 mt-[3px] text-zinc-500" />}
                        <span className="break-words min-w-0">{x.name}</span>
                      </button>
                      {x.status === 'fail' && openFail === x.name && (
                        <pre className="mx-2.5 mb-2 rounded bg-black/30 p-2 font-mono text-[11.5px] leading-snug text-rose-100/90 whitespace-pre-wrap break-words animate-fade-in">{failureSnippet(text, x.name) || '—'}</pre>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {!running && failNames.length > 0 && summary && (
                <AiExplain
                  kind="test"
                  className="mt-3"
                  enabled
                  getContext={() => buildTestContext(text, summary, run.label)}
                />
              )}
            </div>
          )}
        </>
      )}
      {root && <CoverageGaps root={root} />}
    </div>
  );
};
