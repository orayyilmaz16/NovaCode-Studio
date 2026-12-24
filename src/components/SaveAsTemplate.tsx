import { useEffect, useRef, useState } from 'react';
import { BookmarkPlus } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAiTools';
import '../i18n/uiTextAiChat';
import { getPrompts, MAX_TEXT, newPromptId, setPrompts, suggestName, upsertPrompt, type PromptError } from '../services/promptLibrary';
import { useConfirm } from './ConfirmDialog';
import { COMMAND_ERR_KEY, writeCommand } from '../services/commandFile';
import { detectSecret } from '../services/secretScan';

// Bir kullanıcı iletisinden şablon: iletideki metin ad ve düzenlenebilir gövdeyle bu cihaza kaydedilir ya da çalışma klasörüne
// .nova/commands/<ad>.md olarak yazılır (ana süreç yazar). Metinde anahtar/parola/belirteç izi varsa uyarılır: cihazdaki kayıt ikinci
// onayla yapılır, klasöre yazma kapalıdır (dosya Git'e girebilir). Veri ağa gitmez.
const ERR: Record<PromptError, TextKey> = { name: 'axErrName', reserved: 'axErrReserved', text: 'axErrText', dup: 'axErrDup', limit: 'axErrLimit' };
const field = 'w-full rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12.5px] px-2';

interface Props { text: string; hasWorkspace: boolean; btnClass?: string }

export function SaveAsTemplate({ text, hasWorkspace, btnClass = '' }: Props) {
  const [open, setOpen] = useState(false);
  const { confirm, dialog, pending } = useConfirm();
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [ack, setAck] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const box = useRef<HTMLSpanElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const secret = open ? detectSecret(body) : null;

  const show = () => { setName(suggestName(text)); setBody(text.slice(0, MAX_TEXT)); setAck(false); setMsg(null); setOpen(true); };
  useEffect(() => { if (open) nameRef.current?.focus(); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!pending && box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !pending) { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [open, pending]);

  const saveLocal = () => {
    if (secret && !ack) { setAck(true); return; } // ilk tık uyarıyı vurgular, ikinci tık kaydeder
    const r = upsertPrompt(getPrompts(), { name, text: body }, Date.now(), newPromptId);
    if (!r.ok) { setMsg({ ok: false, text: t(ERR[r.error]) }); return; }
    setPrompts(r.list);
    setMsg({ ok: true, text: t('aixSavedLocal').replace('{name}', r.item.name) });
  };
  const saveFile = async () => {
    const r = await writeCommand(window.electronAPI?.ai, name, body, () => confirm(t('aixOverwrite').replace('{name}', name)));
    if (r.ok) { setMsg({ ok: true, text: t('aixToFolderDone').replace('{path}', r.rel) }); return; }
    if (r.error !== 'cancelled') setMsg({ ok: false, text: t(COMMAND_ERR_KEY[r.error]) });
  };

  return (
    <span ref={box} className="contents">
      <button type="button" onClick={() => (open ? setOpen(false) : show())} aria-haspopup="dialog" aria-expanded={open} title={t('aixSaveTpl')} aria-label={t('aixSaveTpl')}
        className={`w-5 h-4 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 opacity-0 group-hover/msg:opacity-100 focus:opacity-100 transition-opacity ${btnClass}`}><BookmarkPlus size={11} /></button>
      {open && (
        <div role="dialog" aria-label={t('aixSaveTpl')} className="aw-pop float-card absolute inset-x-0 top-full mt-1 z-30 rounded-[var(--r-lg)] border border-nv-border bg-nv-side p-3 space-y-2 text-[12.5px] text-start">
          <div className="font-medium text-zinc-100">{t('aixSaveTpl')}</div>
          <input ref={nameRef} value={name} onChange={(e) => { setName(e.target.value); setMsg(null); }} maxLength={64} spellCheck={false} placeholder={t('axName')} aria-label={t('axName')} className={`${field} h-7`} />
          <textarea value={body} onChange={(e) => { setBody(e.target.value); setMsg(null); setAck(false); }} maxLength={MAX_TEXT} rows={4} spellCheck={false} aria-label={t('axBody')} className={`${field} py-1.5 resize-y min-h-16 max-h-48 leading-snug`} />
          <p className="text-[11px] text-zinc-500 leading-snug">{t('aixVarsParams')}</p>
          {secret && <p className={`text-[11.5px] leading-snug ${ack ? 'text-rose-300 font-medium' : 'text-amber-300'}`}>{t('aixSecretWarn')}</p>}
          {msg && <p className={`text-[11.5px] ${msg.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{msg.text}</p>}
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={saveLocal} className="h-7 px-2.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px]">{secret && ack ? t('aixSaveAnyway') : t('axSave')}</button>
            <button type="button" onClick={() => void saveFile()} disabled={!hasWorkspace || !!secret} title={!hasWorkspace ? t('aixCmdNoWs') : secret ? t('aixCmdSecret') : '.nova/commands'} className="h-7 px-2 rounded border border-nv-border text-[12px] text-zinc-300 hover:bg-nv-hover disabled:opacity-40">{t('aixToFolder')}</button>
            <button type="button" onClick={() => setOpen(false)} className="h-7 px-2 rounded text-[12px] text-zinc-400 hover:text-zinc-200">{t('axCancel')}</button>
          </div>
        </div>
      )}
      {dialog}
    </span>
  );
}
