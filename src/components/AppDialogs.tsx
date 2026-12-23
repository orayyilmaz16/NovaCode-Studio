import React, { useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextComp';
import { useFocusTrap } from '../services/useFocusTrap';
import { bulkReady, planBulkRename, type BulkRow } from '../services/bulkRename';

export type UnsavedChoice = 'save' | 'discard' | 'cancel';

interface ShellProps {
  title: string;
  onEscape: () => void;
  children: React.ReactNode;
  actions: React.ReactNode;
}

// Düz yüzey, tek kenarlık; gölge yok. Katman: Ayarlar (150) üstünde.
const Shell: React.FC<ShellProps> = ({ title, onEscape, children, actions }) => {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onEscape);
  return (
    <div className="app-no-drag fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4 animate-editor-in">
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="animate-dialog w-[min(440px,100%)] rounded-xl border border-nv-border bg-nv-editor p-5 text-zinc-300"
      >
        <h2 className="mb-2 text-[15px] font-medium text-zinc-100">{title}</h2>
        <div className="mb-5 text-[13px] leading-relaxed text-zinc-400">{children}</div>
        <div className="flex flex-wrap justify-end gap-2">{actions}</div>
      </div>
    </div>
  );
};

/** Toplu yeniden adlandırma: desen + canlı önizleme; hata varsa Uygula kapalı. Uygulama çağıranda (tek tek renameItem). */
export const BulkRenameDialog: React.FC<{ names: string[]; siblings: string[]; onApply: (rows: BulkRow[]) => void; onCancel: () => void }> = ({ names, siblings, onApply, onCancel }) => {
  const [pattern, setPattern] = useState('{ad}_{n:2}{ext}');
  const rows = planBulkRename(names, pattern, siblings);
  const ready = bulkReady(rows);
  const errText = (e: BulkRow['error']) => e === 'empty' ? t('bulkErrEmpty') : e === 'invalid' ? t('bulkErrInvalid') : e === 'duplicate' ? t('bulkErrDuplicate') : e === 'exists' ? t('bulkErrExists') : '';
  return (
    <Shell title={t('expBulkRename')} onEscape={onCancel} actions={
      <>
        <button className="btn-ghost" onClick={onCancel}>{t('appCancel')}</button>
        <button className="btn-primary" disabled={!ready} onClick={() => onApply(rows.filter((r) => !r.error))}>{t('bulkApply')}</button>
      </>
    }>
      <label className="block text-[12px] text-zinc-400 mb-1" htmlFor="bulk-pattern">{t('bulkPattern')}</label>
      <input id="bulk-pattern" data-autofocus value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false}
        onKeyDown={(e) => { if (e.key === 'Enter' && ready) onApply(rows.filter((r) => !r.error)); }}
        className="w-full rounded-md border border-nv-border bg-nv-input px-2 h-8 font-mono text-[12.5px] text-zinc-100 outline-none focus:border-indigo-500" />
      <p className="mt-1 text-[11.5px] text-zinc-500">{t('bulkHelp')}</p>
      <ul className="mt-2 max-h-40 overflow-y-auto font-mono text-[12px]" aria-live="polite">
        {rows.slice(0, 12).map((r) => (
          <li key={r.from} className="flex gap-2 truncate">
            <span className="truncate text-zinc-500">{r.from}</span><span className="text-zinc-600">→</span>
            <span className={`truncate ${r.error && r.error !== 'same' ? 'text-rose-400' : 'text-zinc-200'}`}>{r.to || '—'}</span>
            {r.error && r.error !== 'same' && <span className="shrink-0 text-rose-400">{errText(r.error)}</span>}
          </li>
        ))}
        {rows.length > 12 && <li className="text-zinc-500">… +{rows.length - 12}</li>}
      </ul>
    </Shell>
  );
};

/** Kaydedilmemiş değişiklik onayı: Kaydet / Kaydetme / İptal. */
export const UnsavedDialog: React.FC<{ names: string[]; hasUntitled: boolean; onChoose: (c: UnsavedChoice) => void }> = ({ names, hasUntitled, onChoose }) => (
  <Shell title={t('appUnsavedTitle')} onEscape={() => onChoose('cancel')} actions={
    <>
      <button className="btn-ghost" onClick={() => onChoose('cancel')}>{t('appCancel')}</button>
      <button className="btn-ghost" onClick={() => onChoose('discard')}>{t('appDontSave')}</button>
      <button data-autofocus className="btn-primary" onClick={() => onChoose('save')}>{t('appSaveBtn')}</button>
    </>
  }>
    <p>{names.length === 1 ? t('appUnsavedOne').replace('{n}', names[0]) : t('appUnsavedMany').replace('{n}', String(names.length))}</p>
    {names.length > 1 && (
      <ul className="mt-2 max-h-28 overflow-y-auto font-mono text-[12px] text-zinc-300">
        {names.slice(0, 8).map((n, i) => <li key={`${n}-${i}`} className="truncate">{n}</li>)}
        {names.length > 8 && <li className="text-zinc-500">…</li>}
      </ul>
    )}
    {hasUntitled && <p className="mt-2 text-[12px] text-zinc-500">{t('appUntitledNote')}</p>}
  </Shell>
);

/** Anonim kullanım istatistiği rızası (varsayılan: paylaşma). Kapatmak/Esc = paylaşma. Gönderilecek yükün tam örneği gösterilir. */
export const AnalyticsConsentDialog: React.FC<{ onAllow: () => void; onDecline: () => void }> = ({ onAllow, onDecline }) => (
  <Shell title={t('analyticsTitle')} onEscape={onDecline} actions={
    <>
      <button data-autofocus className="btn-ghost" onClick={onDecline}>{t('analyticsDecline')}</button>
      <button className="btn-primary" onClick={onAllow}>{t('analyticsAllow')}</button>
    </>
  }>
    <p>{t('analyticsWhat')}</p>
    <pre dir="ltr" className="my-2 overflow-x-auto rounded-md border border-nv-border px-2 py-1.5 font-mono text-[11.5px] text-zinc-300">{'{"app":"1.9.3","os":"win","lang":"tr","counts":{"panel_git":3,"lang_python":5,"file_save":12}}'}</pre>
    <p>{t('analyticsNever')}</p>
    <p className="mt-2 text-[12px] text-zinc-500">{t('analyticsRevoke')}</p>
  </Shell>
);

/** Açılışta önceki oturumu geri yükleme önerisi (kullanıcı onayı olmadan hiçbir klasör/dosya açılmaz). */
export const RestoreSessionDialog: React.FC<{ tabs: number; unsaved: number; onRestore: () => void; onDismiss: () => void }> = ({ tabs, unsaved, onRestore, onDismiss }) => (
  <Shell title={t('appRestoreTitle')} onEscape={onDismiss} actions={
    <>
      <button className="btn-ghost" onClick={onDismiss}>{t('appRestoreDismiss')}</button>
      <button data-autofocus className="btn-primary" onClick={onRestore}>{t('appRestoreBtn')}</button>
    </>
  }>
    <p>{t('appRestoreBody').replace('{n}', String(tabs)).replace('{m}', String(unsaved))}</p>
  </Shell>
);
