import { UserRound } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextTheme';
import { useGithubAuth } from '../services/useGithubAuth';
import { firstName } from '../services/githubName';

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
