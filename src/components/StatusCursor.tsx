import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Braces, Check, Settings2, TriangleAlert, XCircle } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import { prettierParserFor } from '../services/formatter';
import { goToLine, runEditorAction, getEol, setEol } from '../services/editorBridge';
import { useProblems } from '../services/problems';
import { useCursor } from '../services/cursorStore';
import { useFormatSnapshot } from '../services/formatStatus';
import { useSettingValue, useSettingsActions } from '../services/SettingsContext';
import { useCompletionState } from '../services/aiCompletion';
import { useLsp } from '../services/lspStore';
import { languageFromName } from '../services/lang';
import { CompletionIcon } from './CompletionIcon';
import { timeAgo } from '../services/timeAgo';
import { relativeToRoot } from '../services/blame';

// Durum çubuğunun sık değişen parçaları kendi aboneliğini taşır: imleç/tanı/LSP değişince yalnız bu küçük bileşenler çizilir,
// 1600 satırlık App değil (P-02).

export const StatusProblems = React.memo(function StatusProblems({ onOpen }: { onOpen: () => void }) {
  const problems = useProblems();
  return (
    <button className="status-item" onClick={onOpen} title={t('prbTip').replace('{e}', String(problems.errors)).replace('{w}', String(problems.warnings))} aria-label={t('prbTab')}>
      <XCircle size={12} className={problems.errors ? 'text-rose-400' : ''} />
      <span>{problems.errors}</span>
      <TriangleAlert size={12} className={problems.warnings ? 'text-amber-300' : ''} />
      <span>{problems.warnings}</span>
    </button>
  );
});

export const StatusCursor = React.memo(function StatusCursor({ onOpen }: { onOpen: () => void }) {
  const cursor = useCursor();
  if (!cursor) return null;
  return (
    <button className="status-item" onClick={onOpen} title={`${t('cmdGoToLine')} (Ctrl+G)`}>
      {t('scmLnCol').replace('{l}', String(cursor.line)).replace('{c}', String(cursor.col))}
      {cursor.selected > 0 && <span className="text-zinc-500">{t('scmSelected').replace('{n}', String(cursor.selected))}</span>}
    </button>
  );
});

// Satır blame (GitLens benzeri, yalnız imlecin satırı): "Ad, 3 gün önce · özet". Yerel `git blame` çıktısıdır, hiçbir yere gönderilmez.
// İmleç satırı değişince 350 ms sonra sorulur; eski yanıt yeni satırı ezmez. Tıklayınca kısa karma panoya kopyalanır.
export const StatusBlame = React.memo(function StatusBlame({ repo, filePath }: { repo: string; filePath: string }) {
  const cursor = useCursor();
  const line = cursor?.line ?? 0;
  const [info, setInfo] = useState<{ hash?: string; author?: string; ts?: number; summary?: string; uncommitted?: boolean } | null>(null);
  useEffect(() => {
    const api = window.electronAPI;
    const rel = relativeToRoot(repo, filePath);
    if (!api?.gitBlameLine || !rel || !line) { setInfo(null); return; }
    let live = true;
    const id = window.setTimeout(() => {
      api.gitBlameLine(repo, rel, line).then((r) => { if (live) setInfo(r.success && !r.none && (r.hash || r.uncommitted) ? r : null); }, () => { if (live) setInfo(null); });
    }, 350);
    return () => { live = false; window.clearTimeout(id); };
  }, [repo, filePath, line]);
  if (!info) return null;
  if (info.uncommitted) return <span className="status-item hidden @xl:inline-flex text-zinc-500">{t('scmBlameNew')}</span>;
  const label = `${info.author ?? ''}, ${timeAgo(info.ts)}`;
  const tip = t('scmBlameTip').replace('{h}', info.hash ?? '').replace('{a}', info.author ?? '').replace('{d}', info.ts ? new Date(info.ts).toLocaleString() : '-').replace('{s}', info.summary ?? '');
  return (
    <button className="status-item hidden @xl:inline-flex text-zinc-500 max-w-[22rem] truncate" title={tip} aria-label={tip} onClick={() => { try { void navigator.clipboard.writeText(info.hash ?? ''); } catch { /* pano kapalı */ } }}>
      {label}{info.summary ? ` · ${info.summary}` : ''}
    </button>
  );
});

// Satır sonu (LF/CRLF): imleç her değiştiğinde yeniden okunur (ucuz), tıklayınca öteki türe çevirir (geri alınabilir).
export const StatusEol = React.memo(function StatusEol() {
  useCursor();
  const [, bump] = useState(0); // çevirme imleci oynatmaz; göstergeyi elle tazele
  const eol = getEol();
  if (!eol) return null;
  const other = eol === 'LF' ? 'CRLF' : 'LF';
  return (
    <button className="status-item hidden @lg:inline-flex" onClick={() => { if (setEol(other)) bump((n) => n + 1); }} title={t('scmEolTip').replace('{k}', other)} aria-label={t('scmEolTip').replace('{k}', other)}>
      {eol}
    </button>
  );
});

export const StatusCompletion = React.memo(function StatusCompletion({ onOpenMenu }: { onOpenMenu: (anchor: { x: number; y: number }) => void }) {
  const compState = useCompletionState();
  return (
    <button
      className="status-item"
      title={compState === 'busy' ? t('aiCompBusy') : compState === 'unavailable' ? t('aiCompUnavailable') : t('aiCompReady')}
      aria-label={t('set_aiCompletion')}
      aria-haspopup="dialog"
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onOpenMenu({ x: r.left + r.width / 2, y: r.top }); }}
    >
      <CompletionIcon size={12} off={compState === 'off'} className={compState === 'off' ? 'text-zinc-500' : compState === 'busy' ? 'text-indigo-400 animate-pulse' : compState === 'unavailable' ? 'text-rose-400' : 'text-indigo-300'} />
    </button>
  );
});

export const StatusLsp = React.memo(function StatusLsp({ fileName }: { fileName: string }) {
  const lspMap = useLsp();
  const e = lspMap[languageFromName(fileName)];
  if (!e) return null;
  const tip = e.state === 'ready' ? t('lspReady').replace('{n}', e.name)
    : e.state === 'starting' ? t('lspStarting').replace('{n}', e.name)
      : e.state === 'missing' ? t('lspMissing').replace('{n}', e.name).replace('{h}', e.hint ?? '')
        : t('lspError').replace('{n}', e.name);
  return (
    <span className="status-item" title={tip}>
      <span className={`size-1.5 rounded-full ${e.state === 'ready' ? 'bg-emerald-400' : e.state === 'starting' ? 'bg-amber-400 animate-pulse' : e.state === 'missing' ? 'bg-zinc-500' : 'bg-rose-400'}`} />
      <span className="hidden @md:inline">{e.name}</span>
    </span>
  );
});

/**
 * Biçimlendirici göstergesi: dosya türü Prettier ile biçimlendirilebiliyorsa görünür.
 * Simge duruma göre canlanır (kapalı / biçimlendiriyor / bitti / hata); üzerine gelince (ya da odaklanınca) küçük panel açılır:
 * kayıtta biçimlendirmeyi aç-kapa, şimdi biçimlendir, ayarlara git. Tıklamak belgeyi biçimlendirir.
 */
export const StatusFormatter = React.memo(function StatusFormatter({ fileName, onOpenSettings }: { fileName: string; onOpenSettings: () => void }) {
  const { state, detail } = useFormatSnapshot();
  const on = useSettingValue('formatOnSave') === true;
  const { set } = useSettingsActions();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ left: number; bottom: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const open = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const r = btnRef.current?.getBoundingClientRect();
      if (r) setPos({ left: Math.max(8, Math.min(r.left, window.innerWidth - 248)), bottom: window.innerHeight - r.top + 6 });
    }, 140); // --hover-delay: ikincil bilgi gecikmeli gelir, ana eylem (tıklama) gecikmesiz
  }, []);
  const close = useCallback(() => { clearTimeout(timer.current); timer.current = setTimeout(() => setPos(null), 160); }, []);
  const keep = useCallback(() => clearTimeout(timer.current), []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!pos) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPos(null); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [pos]);

  if (!prettierParserFor(fileName)) return null;
  const view = state === 'idle' && !on ? 'off' : state;
  // Tam metin (ipucu/ekran okuyucu) ve durum çubuğunda görünen kısa metin: tetiklenince ne olduğu hemen okunur
  const errLine = view === 'error' && detail.reason === 'syntax' ? detail.line : undefined;
  const label = view === 'busy' ? t('stFmtBusy')
    : view === 'done' ? (detail.lines ? t('stFmtDoneN').replace('{n}', String(detail.lines)) : t('stFmtDone'))
    : view === 'clean' ? t('stFmtClean')
    : view === 'error' ? (errLine ? t('stFmtErrLine').replace('{n}', String(errLine)) : detail.reason === 'timeout' ? t('stFmtTimeout') : t('stFmtError'))
    : view === 'off' ? t('stFmtOff') : t('stFormatter');
  const shown = view === 'idle' || view === 'off' ? null : view === 'error' && !errLine ? (detail.reason === 'timeout' ? t('stFmtTimeout') : t('stFmtErrShort')) : label;
  return (
    <>
      <button
        ref={btnRef} type="button" className="status-item fmt-btn" data-state={view}
        aria-label={label} aria-haspopup="true" aria-expanded={pos !== null}
        onClick={() => { setPos(null); if (errLine) goToLine(errLine); else runEditorAction('editor.action.formatDocument'); }}
        onMouseEnter={open} onMouseLeave={close} onFocus={open} onBlur={close}
      >
        <span className="fmt-ico" aria-hidden="true">
          <Braces size={12} className="fmt-i-idle" />
          <Check size={12} className="fmt-i-done" />
          <TriangleAlert size={12} className="fmt-i-err" />
          <span className="fmt-slash" />
        </span>
        {shown
          ? <span key={view} className="fmt-label max-w-[28ch] truncate">{shown}</span>
          : <span className="hidden @md:inline">Prettier</span>}
        <span className="sr-only" role="status" aria-live="polite">{shown ? label : ''}</span>
      </button>
      {pos && createPortal(
        <div
          role="group" aria-label="Prettier" onMouseEnter={keep} onMouseLeave={close}
          className="app-no-drag fixed z-[160] w-60 rounded-[var(--r-lg)] border border-nv-border bg-nv-side p-1.5 text-[12px] text-zinc-300 float-card"
          style={{ left: pos.left, bottom: pos.bottom }}
        >
          <div className="px-2 pb-1 pt-0.5 text-[11px] text-zinc-500">{label}</div>
          <div className="flex items-center justify-between gap-3 rounded-[var(--r-md)] px-2 py-1.5">
            <span id="fmt-on-label">{t('set_formatOnSave')}</span>
            <button
              type="button" role="switch" aria-checked={on} aria-labelledby="fmt-on-label" onClick={() => set('formatOnSave', !on)}
              className={`fmt-switch relative h-4 w-7 shrink-0 rounded-full ${on ? 'bg-indigo-500' : 'bg-zinc-600'}`}
            >
              <span className="absolute start-0.5 top-0.5 size-3 rounded-full bg-white" />
            </button>
          </div>
          <button type="button" className="flex w-full items-center gap-2 rounded-[var(--r-md)] px-2 py-1.5 text-start hover:bg-[var(--active-overlay)]" onClick={() => { setPos(null); runEditorAction('editor.action.formatDocument'); }}>
            <Braces size={12} />{t('stFmtNow')}
          </button>
          <button type="button" className="flex w-full items-center gap-2 rounded-[var(--r-md)] px-2 py-1.5 text-start hover:bg-[var(--active-overlay)]" onClick={() => { setPos(null); onOpenSettings(); }}>
            <Settings2 size={12} />{t('stFmtSettings')}
          </button>
        </div>,
        document.body
      )}
    </>
  );
});
