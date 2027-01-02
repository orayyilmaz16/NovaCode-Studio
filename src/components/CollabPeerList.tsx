import { useEffect, useRef, useState } from 'react';
import { Crosshair, Eye, Pencil, UserX, Users, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextRemoteIo';
import '../i18n/uiTextViewExtra';
import '../i18n/uiTextCollabInvite';
import { COLLAB_COLORS, type CollabPeer } from '../services/collabRoom';
import { MAX_ALIAS, readPeerPrefs, writePeerPref } from '../services/collabPeers';
import { onRadioKeyDown, radioTab } from '../services/radioNav';

interface Props {
  peers: CollabPeer[];
  /** Katılımcıların bulunduğu (bağlı olunan odanın) dosya adı: "Bu dosyada" satırı. */
  fileName?: string;
  /** Katılımcının imlecine kaydırır; imleç yoksa false döner. */
  onGoto: (id: number) => boolean;
  /** İmleç takibi: seçili katılımcıyı sürekli izler (null = kapalı). */
  following: number | null;
  onFollow: (id: number | null) => void;
  /** Yerel tercih değişti: imleç etiketleri/renkler yeniden çizilir. */
  onPrefs: () => void;
  /** Owner daveti varsa: katılımcıyı at (yetkiyi sunucu denetler). */
  canKick?: boolean;
  onKick?: (id: number) => void;
}

/**
 * Ortak düzenleme katılımcı listesi: "imlecine git", imleç takibi, YEREL takma ad ve renk tercihi.
 * Takma ad/renk yalnız bu bilgisayarda saklanır (localStorage); sunucuya ve diğer katılımcılara gitmez (collabPeers.ts).
 */
export function CollabPeerList({ peers, fileName, onGoto, following, onFollow, onPrefs, canKick, onKick }: Props) {
  const [kickAsk, setKickAsk] = useState<number | null>(null); // atma için ikinci tık onayı
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<string | null>(null); // düzenlenen katılımcının GitHub adı
  const [alias, setAlias] = useState('');
  const [color, setColor] = useState<number | undefined>(undefined);
  const [msg, setMsg] = useState('');
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key, true); };
  }, [open]);

  const startEdit = (p: CollabPeer) => { const cur = readPeerPrefs()[p.login.toLowerCase()]; setEdit(p.login); setAlias(cur?.alias ?? ''); setColor(cur?.color); };
  const save = (login: string, reset = false) => { writePeerPref(login, reset ? {} : { alias, color }); setEdit(null); onPrefs(); };
  const go = (p: CollabPeer) => setMsg(onGoto(p.id) ? '' : t('rioCpNoCursor').replace('{n}', p.name));

  return (
    <div ref={box} className="relative hidden @md:block">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="true" title={t('rioCpTitle')} aria-label={`${t('rioCpTitle')} (${peers.length})`} className="icon-btn">
        <Users size={15} />
        <span className="tabular-nums text-[11px] ms-0.5">{peers.length}</span>
      </button>
      {open && (
        <div role="group" aria-label={t('rioCpTitle')} className="animate-dialog absolute end-0 top-full mt-1 z-[120] w-[min(320px,92vw)] rounded-[var(--r-lg)] border border-nv-border bg-nv-side float-card p-2 text-zinc-300">
          <div className="flex items-center gap-2 px-1 pb-1">
            <span className="flex-1 text-[12px] font-medium text-zinc-100">{t('rioCpTitle')}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('rioClose')} className="size-6 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={13} /></button>
          </div>
          <ul className="grid gap-1 max-h-64 overflow-y-auto">
            {peers.map((p) => (
              <li key={p.id} className="rounded-md bg-zinc-800/50 px-2 py-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="size-2.5 rounded-full shrink-0" style={{ background: p.color }} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate text-[12px] text-zinc-100" dir="ltr">{p.name}{p.aliased && p.login ? <span className="text-zinc-500"> ({p.login})</span> : null}</span>
                  {p.role && p.role !== 'rw' && <span className="shrink-0 rounded px-1 text-[10px] text-zinc-300 bg-zinc-700/70">{t(p.role === 'r' ? 'edCollabReadOnly' : 'ciRoleOwner')}</span>}
                  {canKick && onKick && p.role !== 'owner' && (
                    <button type="button" onClick={() => { if (kickAsk === p.id) { onKick(p.id); setKickAsk(null); } else setKickAsk(p.id); }} onBlur={() => setKickAsk((k) => (k === p.id ? null : k))} title={kickAsk === p.id ? t('ciKickAsk').replace('{n}', p.name) : t('ciKick')} aria-label={`${kickAsk === p.id ? t('ciKickAsk').replace('{n}', p.name) : t('ciKick')}`} className={`h-6 px-1 flex items-center gap-1 rounded text-[11px] ${kickAsk === p.id ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:bg-white/10 hover:text-zinc-100'}`}><UserX size={13} />{kickAsk === p.id ? t('ciKickSure') : null}</button>
                  )}
                  <button type="button" onClick={() => go(p)} title={t('rioCpGoto')} aria-label={`${t('rioCpGoto')}: ${p.name}`} className="size-6 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><Crosshair size={13} /></button>
                  <button type="button" onClick={() => onFollow(following === p.id ? null : p.id)} aria-pressed={following === p.id} title={following === p.id ? t('rioCpUnfollow') : t('rioCpFollow')} aria-label={`${following === p.id ? t('rioCpUnfollow') : t('rioCpFollow')}: ${p.name}`} className={`size-6 flex items-center justify-center rounded hover:bg-white/10 motion-press ${following === p.id ? 'text-indigo-300' : 'text-zinc-400 hover:text-zinc-100'}`}><Eye size={13} /></button>
                  {p.login && <button type="button" onClick={() => (edit === p.login ? setEdit(null) : startEdit(p))} aria-expanded={edit === p.login} title={t('rioCpEdit')} aria-label={`${t('rioCpEdit')}: ${p.name}`} className="size-6 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><Pencil size={12} /></button>}
                </div>
                {fileName && <div className="ps-[18px] text-[11px] text-zinc-500 truncate" dir="ltr">{t('vxPeerHere').replace('{f}', fileName)}</div>}
                {edit === p.login && p.login && (
                  <form className="mt-2 grid gap-2" onSubmit={(e) => { e.preventDefault(); save(p.login); }}>
                    <label className="grid gap-1 text-[11px] text-zinc-500">{t('rioCpAlias')}
                      <input value={alias} onChange={(e) => setAlias(e.target.value.slice(0, MAX_ALIAS))} maxLength={MAX_ALIAS} placeholder={p.login} dir="ltr" spellCheck={false} data-autofocus className="h-7 rounded bg-nv-input px-2 text-[12px] text-zinc-100 outline-none border border-transparent focus:border-indigo-500" />
                    </label>
                    <div role="radiogroup" aria-label={t('rioCpColor')} onKeyDown={onRadioKeyDown} className="flex items-center gap-1.5">
                      {COLLAB_COLORS.map((c, i) => (
                        <button key={c} type="button" role="radio" aria-checked={color === i} tabIndex={radioTab(i, color ?? -1)} aria-label={`${t('rioCpColor')} ${i + 1}`} onClick={() => setColor(color === i ? undefined : i)} className={`size-5 rounded-full motion-press ${color === i ? 'ring-2 ring-zinc-100' : ''}`} style={{ background: c }} />
                      ))}
                    </div>
                    <p className="text-[11px] leading-snug text-zinc-500">{t('rioCpLocalNote')}</p>
                    <div className="flex items-center gap-2">
                      <button type="submit" className="motion-press h-7 px-3 rounded-md text-[12px] bg-indigo-600 hover:bg-indigo-500 text-white">{t('rioCpSave')}</button>
                      <button type="button" onClick={() => save(p.login, true)} className="motion-press h-7 px-3 rounded-md text-[12px] bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200">{t('rioCpReset')}</button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-1.5 px-1 text-[11px] text-zinc-500" role="status">{msg}</p>
          <p className="px-1 text-[11px] leading-snug text-zinc-500">{t('vxPresenceNote')}</p>
        </div>
      )}
    </div>
  );
}
