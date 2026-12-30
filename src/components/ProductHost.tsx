import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bug, Sparkles, X } from 'lucide-react';
import { getUiLang, t } from '../i18n/uiText';
import '../i18n/uiTextProduct';
import { WhatsNew } from './WhatsNew';
import { useFocusTrap } from '../services/useFocusTrap';
import { useSettingValue, useSettingsActions, useSettingsGetter } from '../services/SettingsContext';
import { WHATS_NEW_EVENT, clearPending, isNewPending, loadNotes, noteLaunch, readPending, type WhatsNewEntry, type WhatsNewPending } from '../services/whatsNew';
import { REPORT_ISSUE_EVENT, buildIssueUrl, collectIssueInfo, fitCrash, openIssueDraft, type IssueInfo } from '../services/reportIssue';

// Ürün/bakım köprüsü (App.tsx'e mantık eklememek için tek bileşende): "Yenilikler" rozeti + penceresi ve "Sorun bildir" onay penceresi.
// Pencereler yalnız kullanıcı isteğiyle (menü, palet, rozet) açılır; güncelleme sonrası zorla açılmaz. Ayrıntı: docs/brain/actions/updates.md
const CHANNEL_KEY = { stable: 'riChStable', beta: 'riChBeta', web: 'riChWeb', dev: 'riChDev' } as const;

const ReportIssueDialog: React.FC<{ info: IssueInfo; onClose: () => void }> = ({ info, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  const rows: [string, string][] = [[t('riVersion'), info.version || 'dev'], [t('riOs'), info.os], [t('riChannel'), t(CHANNEL_KEY[info.channel])]];
  return createPortal(
    <div className="fixed inset-0 z-[215] flex items-center justify-center bg-black/50 px-4" onMouseDown={onClose}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="ri-title" onMouseDown={(e) => e.stopPropagation()} className="animate-menu w-[min(480px,94vw)] flex flex-col rounded-xl border border-nv-border bg-nv-side shadow-[var(--float-shadow)]">
        <div className="flex items-center justify-between gap-3 ps-4 pe-2 h-11 border-b border-nv-border shrink-0">
          <h2 id="ri-title" className="text-[13px] font-semibold text-zinc-100 flex items-center gap-1.5"><Bug size={14} className="text-indigo-300" />{t('riTitle')}</h2>
          <button className="size-8 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-nv-hover motion-press" onClick={onClose} aria-label={t('riClose')}><X size={16} /></button>
        </div>
        <div className="p-4 text-[12.5px] text-zinc-300 leading-relaxed space-y-3">
          <p>{t('riIntro')}</p>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1.5">{t('riWhat')}</div>
            <dl className="rounded-lg border border-nv-border divide-y divide-nv-border">
              {rows.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 px-3 h-8">
                  <dt className="text-zinc-400">{k}</dt>
                  <dd className="font-mono text-zinc-200" dir="ltr">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          {fitCrash(info) && (
            <div>
              <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1.5">{t('riCrashWhat')}</div>
              <pre dir="ltr" tabIndex={0} aria-label={t('riCrashWhat')} className="max-h-40 overflow-auto rounded-lg border border-nv-border p-2.5 text-[11px] leading-snug text-zinc-300 whitespace-pre-wrap break-words select-text">{fitCrash(info)}</pre>
            </div>
          )}
          <p className="text-zinc-400">{fitCrash(info) ? t('riCrashNote') : t('riNever')}</p>
          <p className="text-zinc-400">{t('riPublic')}</p>
        </div>
        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-nv-border">
          <button className="btn-ghost" onClick={onClose}>{t('riCancel')}</button>
          <button className="btn-primary" data-autofocus onClick={() => { openIssueDraft(buildIssueUrl(info)); onClose(); }}>{t('riOpen')}</button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const ProductHost: React.FC<{ onAllNotes: () => void }> = ({ onAllNotes }) => {
  const enabled = useSettingValue('whatsNewOnUpdate') !== false;
  const getSettings = useSettingsGetter();
  const { set: setSetting } = useSettingsActions();
  const [pending, setPending] = useState<WhatsNewPending | null>(null);
  const [win, setWin] = useState<null | { from: string; to: string; entries: WhatsNewEntry[] }>(null);
  const [issue, setIssue] = useState<IssueInfo | null>(null);
  const freshRef = useRef(false); // bu açılışta yeni güncelleme bulundu: pencere bir kez kendiliğinden açılır

  // Açılışta (yalnız masaüstü): son görülen sürümü güncelle, güncelleme varsa rozeti beklet. Pencere açılmaz.
  useEffect(() => {
    if (!window.electronAPI || typeof __APP_VERSION__ !== 'string') return;
    try {
      const before = readPending(localStorage);
      const after = noteLaunch(localStorage, __APP_VERSION__, getSettings().whatsNewOnUpdate !== false);
      if (isNewPending(before, after)) freshRef.current = true; // çift çalışmada (geliştirme kipi) ikinci çağrı bayrağı silmesin
      setPending(after);
    } catch { /* depo yok: rozet atlanır */ }
  }, []);
  useEffect(() => { if (!enabled) setPending(null); }, [enabled]);

  const openNotes = useCallback(() => {
    if (typeof __APP_VERSION__ !== 'string') return;
    const cur = __APP_VERSION__;
    let p: WhatsNewPending | null = null;
    try { p = readPending(localStorage); clearPending(localStorage); } catch { /* yok say */ }
    setPending(null);
    void loadNotes(p?.from ?? '0.0.0', cur, getUiLang()).then((entries) => setWin({ from: p?.from ?? entries[entries.length - 1]?.version ?? cur, to: cur, entries }));
  }, []);

  // Güncellemeden sonraki ilk açılışta pencere bir kez açılır (rozet de kalır); açılış ekranı bitsin diye kısa gecikme
  useEffect(() => {
    if (!pending || !freshRef.current) return;
    const id = window.setTimeout(() => { freshRef.current = false; openNotes(); }, 1800);
    return () => window.clearTimeout(id);
  }, [pending, openNotes]);

  useEffect(() => {
    const a = () => openNotes();
    const b = (e: Event) => { const crash = (e as CustomEvent<{ crash?: string }>).detail?.crash; setIssue({ ...collectIssueInfo(), ...(crash ? { crash } : {}) }); };
    window.addEventListener(WHATS_NEW_EVENT, a);
    window.addEventListener(REPORT_ISSUE_EVENT, b);
    return () => { window.removeEventListener(WHATS_NEW_EVENT, a); window.removeEventListener(REPORT_ISSUE_EVENT, b); };
  }, [openNotes]);

  const tip = pending ? t('pdBadgeTip').replace('{v}', pending.to) : '';
  return (
    <>
      {pending && (
        <span className="flex items-center h-full">
          <button className="status-item" onClick={openNotes} title={tip} aria-label={tip}>
            <Sparkles size={12} className="text-indigo-300" />
            <span>{t('wnTab')}</span>
          </button>
          <button className="status-item px-1" onClick={() => { try { clearPending(localStorage); } catch { /* yok say */ } setPending(null); }} title={t('pdBadgeDismiss')} aria-label={t('pdBadgeDismiss')}><X size={11} /></button>
        </span>
      )}
      {win && createPortal(
        <WhatsNew from={win.from} to={win.to} entries={win.entries} showNext={enabled} onToggleShow={(v) => setSetting('whatsNewOnUpdate', v)} onAll={() => { setWin(null); onAllNotes(); }} onClose={() => setWin(null)} />,
        document.body
      )}
      {issue && <ReportIssueDialog info={issue} onClose={() => setIssue(null)} />}
    </>
  );
};
