import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, LogOut, UserRound, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextTheme';
import { useFocusTrap } from '../services/useFocusTrap';
import { useGithubAuth } from '../services/useGithubAuth';
import { firstName } from '../services/githubName';
import { GithubAccount } from './GithubAccount';

const fmtDate = (iso?: string) => { const d = iso ? new Date(iso) : null; return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ''; };

/** Üst çubuk düğmesi: GitHub profil fotoğrafı (bağlı değilse kişi simgesi) + yalnız ilk ad; tıklayınca ayrı profil penceresi açılır. */
export function GithubProfileButton({ onOpen, className = '' }: { onOpen: () => void; className?: string }) {
  const { auth, ready, available } = useGithubAuth();
  if (!available || !ready) return null;
  const p = auth.connected ? auth.profile : null;
  const name = firstName(p);
  return (
    <button type="button" onClick={onOpen} title={p ? t('agentWinProfile') : t('ghConnect')} aria-label={p ? `${t('agentWinProfile')}${name ? `: ${name}` : ''}` : t('ghConnect')}
      className={`app-no-drag shrink-0 h-8 max-w-[10rem] flex items-center gap-1.5 rounded-full ps-1 ${name ? 'pe-2.5' : 'pe-1'} text-[12.5px] text-zinc-300 hover:bg-white/[0.08] hover:text-zinc-100 motion-press ${className}`}>
      {p?.avatarUrl
        ? <img src={p.avatarUrl} alt="" width={24} height={24} className="size-6 shrink-0 rounded-full border border-white/15 object-cover" referrerPolicy="no-referrer" draggable={false} />
        : <span className="size-6 shrink-0 rounded-full bg-white/[0.08] flex items-center justify-center text-zinc-400"><UserRound size={14} /></span>}
      {name && <span className="truncate min-w-0 hidden @xl:inline">{name}</span>}
    </button>
  );
}

const Stat = ({ n, label }: { n?: number; label: string }) => (
  <div className="flex-1 min-w-0 rounded-lg bg-white/[0.04] px-2 py-2 text-center">
    <div className="text-[16px] leading-none font-medium text-zinc-100 tabular-nums">{n ?? 0}</div>
    <div className="mt-1 truncate text-[11px] text-zinc-500">{label}</div>
  </div>
);

/** Ayrı profil ekranı: üstüne gelen modal. Bağlı değilse giriş akışı, bağlıysa profil ayrıntıları. */
export function GithubProfileWindow({ onClose }: { onClose: () => void }) {
  const { auth, refresh } = useGithubAuth();
  const api = window.electronAPI?.github;
  // Takipçi/takip/depo sayıları canlı: pencere açılınca, odaklanınca ve açıkken her dakika GitHub'dan yeniden okunur (ana süreçte 15 sn sınırı var)
  useEffect(() => {
    if (!auth.connected) return;
    void refresh({ live: true });
    const iv = window.setInterval(() => void refresh({ live: true }), 60000);
    const onFocus = () => void refresh({ live: true });
    window.addEventListener('focus', onFocus);
    return () => { window.clearInterval(iv); window.removeEventListener('focus', onFocus); };
  }, [auth.connected, refresh]);
  const [closing, setClosing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const close = useCallback(() => { if (closing) return; setClosing(true); timer.current = window.setTimeout(onClose, 150); }, [closing, onClose]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useFocusTrap(panel, true, close);
  const p = auth.connected ? auth.profile : null;
  const since = fmtDate(p?.createdAt);

  return (
    <div className="lm-backdrop fixed inset-0 z-[210] app-no-drag" data-closing={closing} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="absolute inset-0 bg-black/40" aria-hidden />
      <div ref={panel} role="dialog" aria-modal="true" aria-label={t('agentWinProfile')} onMouseDown={(e) => e.stopPropagation()}
        className="lm-panel float-card absolute left-1/2 -translate-x-1/2 top-12 w-[min(420px,94vw)] max-h-[min(640px,calc(100vh-96px))] flex flex-col rounded-[var(--aw-r-outer)] border border-nv-border bg-[var(--aw-bg)] overflow-hidden text-[13px] text-zinc-200">
        <div className="flex items-center gap-2 h-11 ps-4 pe-2 shrink-0 border-b border-white/[0.08]">
          <UserRound size={16} className="text-indigo-300 shrink-0" />
          <h2 className="text-[13.5px] font-medium text-zinc-100 truncate flex-1">{t('agentWinProfile')}</h2>
          <button type="button" onClick={close} title={t('wcClose')} aria-label={t('wcClose')} className="size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={16} /></button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4">
          {p ? (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center gap-2">
                {p.avatarUrl
                  ? <img src={p.avatarUrl} alt="" width={96} height={96} className="size-24 rounded-full border border-white/15 object-cover" referrerPolicy="no-referrer" draggable={false} />
                  : <span className="size-24 rounded-full bg-white/[0.08] flex items-center justify-center text-zinc-400"><UserRound size={40} /></span>}
                <h3 className="text-[18px] font-medium text-zinc-100 max-w-full truncate">{p.name || p.login}</h3>
                <p className="text-[12.5px] text-zinc-500 max-w-full truncate" dir="ltr">@{p.login}</p>
                {p.bio && <p className="text-[12.5px] leading-relaxed text-zinc-400 break-words max-w-full">{p.bio}</p>}
              </div>
              <div className="flex gap-2">
                <Stat n={p.publicRepos} label={t('agentWinProfileRepos')} />
                <Stat n={p.followers} label={t('agentWinProfileFollowers')} />
                <Stat n={p.following} label={t('agentWinProfileFollowing')} />
              </div>
              <dl className="rounded-lg bg-white/[0.03] divide-y divide-white/[0.06] text-[12.5px]">
                {([
                  [t('agentWinProfileName'), p.name || '—'],
                  [t('agentWinProfileUser'), `@${p.login}`],
                  [t('agentWinProfileEmail'), p.email || t('agentWinProfileHidden')],
                  ...(p.company ? [[t('agentWinProfileCompany'), p.company]] : []),
                  ...(p.location ? [[t('agentWinProfileLocation'), p.location]] : []),
                  ...(p.blog ? [[t('agentWinProfileBlog'), p.blog]] : []),
                ] as [string, string][]).map(([k, v]) => (
                  <div key={k} className="flex items-baseline gap-3 px-3 py-2 min-w-0">
                    <dt className="w-28 shrink-0 text-zinc-500 truncate">{k}</dt>
                    <dd className={`min-w-0 flex-1 truncate text-zinc-200 ${v === t('agentWinProfileHidden') ? 'text-zinc-500' : ''}`} dir="ltr" title={v}>{v}</dd>
                  </div>
                ))}
              </dl>
              {since && <p className="text-[12px] text-zinc-500">{t('agentWinProfileSince').replace('{d}', since)}</p>}
              <div className="flex gap-2">
                <button type="button" onClick={() => void api?.openExternal(`https://github.com/${encodeURIComponent(p.login)}`)} className="flex-1 h-8 inline-flex items-center justify-center gap-1.5 rounded-md bg-indigo-500/20 text-[12.5px] text-indigo-100 hover:bg-indigo-500/30 motion-press"><ExternalLink size={13} />{t('agentWinProfileOpen')}</button>
                <button type="button" onClick={() => void api?.logout()} className="h-8 px-3 inline-flex items-center justify-center gap-1.5 rounded-md text-[12.5px] text-zinc-300 hover:bg-white/[0.08] motion-press"><LogOut size={13} />{t('ghDisconnect')}</button>
              </div>
              <p className="text-[11px] leading-relaxed text-zinc-600">{t('agentWinProfileData')}</p>
            </div>
          ) : <GithubAccount bare />}
        </div>
      </div>
    </div>
  );
}
