import React, { useRef, useState } from 'react';
import { Copy, FileText, Loader2, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextAi';
import { aiErrorKey } from '../services/aiCommitButton';

// PR taslağı (G54): dalın ana dala göre farkından başlık + açıklama (yerel Ollama). YAYINLANMAZ: yalnız düzenlenir ve panoya kopyalanır;
// PR'ı kullanıcı kendisi açar. Metin düz metindir (HTML basılmaz).
export const PrDraft: React.FC<{ repo: string; disabled?: boolean }> = ({ repo, disabled }) => {
  const api = typeof window !== 'undefined' ? window.electronAPI?.ai : undefined;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [note, setNote] = useState('');
  const seq = useRef(0);
  if (!api?.prDraft) return null;

  const run = async () => {
    const my = ++seq.current;
    setOpen(true); setBusy(true); setNote('');
    try {
      const r = await api.prDraft!(repo);
      if (my !== seq.current) return;
      if (r.success) { setTitle(r.title ?? ''); setBody(r.body ?? ''); }
      else if (r.error === 'no-changes') setNote(t('prdNoChanges'));
      else if (r.error !== 'aborted') setNote(t(aiErrorKey(r.error)));
    } catch { if (my === seq.current) setNote(t('scmAiFail')); }
    finally { if (my === seq.current) setBusy(false); }
  };
  const close = () => { seq.current++; void api.prDraftCancel?.(); setOpen(false); setBusy(false); };
  const copy = (text: string) => { void navigator.clipboard?.writeText(text).then(() => setNote(t('prdCopied'))); };

  if (!open) {
    return <button type="button" data-pr-draft disabled={disabled} onClick={() => void run()} className="inline-flex items-center gap-1 self-start text-[11px] text-zinc-400 hover:text-zinc-100 disabled:opacity-50"><FileText size={12} />{t('prdOpen')}</button>;
  }
  return (
    <div className="rounded-md border border-white/[0.08] bg-white/[0.03] p-2 space-y-1.5" data-pr-draft-card>
      <div className="flex items-center gap-1.5 text-[11px] text-zinc-300">
        {busy ? <Loader2 size={12} className="animate-spin" /> : <FileText size={12} />}
        <span className="min-w-0 truncate">{busy ? t('prdBusy') : t('prdOpen')}</span>
        <button type="button" onClick={close} aria-label={t('cakClose')} className="ms-auto size-5 grid place-items-center rounded text-zinc-400 hover:bg-white/[0.08]"><X size={12} /></button>
      </div>
      {!busy && (title || body) && (
        <>
          <div className="flex gap-1">
            <input value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} aria-label={t('prdTitle')} className="min-w-0 flex-1 h-7 px-2 rounded-md bg-white/[0.05] text-[12px] text-zinc-100 outline-none" />
            <button type="button" onClick={() => copy(title)} title={t('prdCopy')} aria-label={t('prdCopy')} className="size-7 grid place-items-center rounded-md text-zinc-400 hover:bg-white/10"><Copy size={12} /></button>
          </div>
          <div className="flex gap-1">
            <textarea value={body} maxLength={4000} onChange={(e) => setBody(e.target.value)} aria-label={t('prdBody')} className="min-w-0 flex-1 h-40 px-2 py-1.5 rounded-md bg-white/[0.05] text-[12px] text-zinc-100 outline-none resize-y font-sans" />
            <button type="button" onClick={() => copy(body)} title={t('prdCopy')} aria-label={t('prdCopy')} className="size-7 grid place-items-center rounded-md text-zinc-400 hover:bg-white/10"><Copy size={12} /></button>
          </div>
          <p className="text-[10.5px] leading-snug text-zinc-500">{t('prdNote')}</p>
        </>
      )}
      {note && <p role="status" className="text-[11px] text-zinc-400">{note}</p>}
    </div>
  );
};
