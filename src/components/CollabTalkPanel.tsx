import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { MessageSquare, Trash2, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { declareTurkey, getTalk, grantConsent, refreshTalk, revokeConsent, subscribeTalk, talkActions, MAX_CHAT, MAX_COMMENT } from '../services/collabTalk';

// Ortak düzenlemede imleç sohbeti + satır yorumu (F11). Veri geçicidir; yurt dışı sunucuda KULLANICININ açık rızası olmadan hiçbir şey yazılmaz/gösterilmez (collabTalk.ts).
// Gelen metin yalnız metin olarak basılır (HTML yok).
export function CollabTalkPanel() {
  const s = useSyncExternalStore(subscribeTalk, getTalk, getTalk);
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState('');
  const [comment, setComment] = useState('');
  const [msg, setMsg] = useState('');
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', down); document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key, true); };
  }, [open]);
  if (!s.active) return null;
  const act = talkActions();
  const host = s.gate.host;
  const btn = 'motion-press h-7 px-3 rounded-md text-[12px] bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40';
  const inp = 'h-7 min-w-0 flex-1 rounded bg-nv-input px-2 text-[12px] text-zinc-100';
  return (
    <div ref={box} className="relative hidden @md:block">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="true" title={t('tkTitle')} aria-label={t('tkTitle')} className="icon-btn"><MessageSquare size={15} /></button>
      {open && (
        <div role="group" aria-label={t('tkTitle')} className="animate-dialog absolute end-0 top-full mt-1 z-[120] w-[min(340px,92vw)] rounded-[var(--r-lg)] border border-nv-border bg-nv-side float-card p-2 text-zinc-300">
          <div className="flex items-center gap-2 px-1 pb-1">
            <span className="flex-1 text-[12px] font-medium text-zinc-100">{t('tkTitle')}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="×" className="size-6 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={13} /></button>
          </div>
          {!s.gate.allowed ? (
            <div className="grid gap-2 px-1">
              <p className="text-[11.5px] leading-snug text-zinc-400">{t('tkNeedConsent')}</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="motion-press h-7 px-3 rounded-md text-[12px] bg-indigo-600 hover:bg-indigo-500 text-white" onClick={() => { grantConsent(host); refreshTalk(); }}>{t('tkGrant')}</button>
                <button type="button" className={btn} onClick={() => { declareTurkey(host, true); refreshTalk(); }}>{t('tkTurkey')}</button>
              </div>
            </div>
          ) : (
            <div className="grid gap-2 px-1">
              <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); act?.send(chat); setChat(''); }}>
                <input value={chat} onChange={(e) => setChat(e.target.value.slice(0, MAX_CHAT))} maxLength={MAX_CHAT} placeholder={t('tkChatPh')} className={inp} />
                <button type="submit" className={btn} disabled={!chat.trim()}>{t('tkSend')}</button>
              </form>
              <ul className="grid gap-0.5 text-[12px]" aria-live="polite">
                {s.chats.length === 0 ? <li className="text-zinc-500">{t('tkNoChats')}</li> : s.chats.map((c) => <li key={c.id} className="truncate" dir="auto"><span className="text-zinc-400" dir="ltr">{c.name}: </span>{c.text}</li>)}
              </ul>
              <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); const added = !!act?.comment(comment); setMsg(added ? '' : t('tkFailed')); if (added) setComment(''); }}>
                <input value={comment} onChange={(e) => setComment(e.target.value.slice(0, MAX_COMMENT))} maxLength={MAX_COMMENT} placeholder={t('tkCommentPh')} className={inp} />
                <button type="submit" className={btn} disabled={!comment.trim()}>{t('tkAddComment')}</button>
              </form>
              {msg && <p role="status" className="text-[11px] text-amber-300">{msg}</p>}
              <ul className="grid gap-1 max-h-48 overflow-y-auto">
                {s.comments.length === 0 ? <li className="text-[12px] text-zinc-500">{t('tkNoComments')}</li> : s.comments.map((c) => (
                  <li key={c.id} className="rounded-md bg-zinc-800/50 px-2 py-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                      <button type="button" className="hover:text-zinc-200" onClick={() => act?.goto(c.line)}>{t('tkLine').replace('{n}', String(c.line))}</button>
                      <span dir="ltr">· {c.by}</span>
                      {c.by === s.me && <button type="button" className="ms-auto size-5 flex items-center justify-center rounded hover:bg-white/10" title={t('tkDelete')} aria-label={t('tkDelete')} onClick={() => act?.remove(c.id)}><Trash2 size={11} /></button>}
                    </div>
                    <p className="text-[12px] text-zinc-200 break-words" dir="auto">{c.text}</p>
                  </li>))}
              </ul>
              <p className="text-[11px] leading-snug text-zinc-500">{t('tkEphemeral')}</p>
              {s.gate.reason !== 'local' && <button type="button" className={`${btn} justify-self-start`} onClick={() => { revokeConsent(host); declareTurkey(host, false); refreshTalk(); }}>{t('tkRevoke')}</button>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
