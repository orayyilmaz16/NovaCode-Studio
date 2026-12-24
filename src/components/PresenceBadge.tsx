import React, { useSyncExternalStore } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewExtra';
import { getPresence, peerNames, peersAt, subscribePresence, type PresencePeer } from '../services/collabPresence';

/** Gezgin satırı rozeti: bu dosyada olan katılımcıların renkli noktaları (en çok 3 + sayı). Salt gösterim; veri yalnız oturum içi awareness'tan gelir. */
export const PresenceBadge: React.FC<{ peers: readonly PresencePeer[] }> = ({ peers }) => {
  if (!peers.length) return null;
  const names = peerNames(peers);
  const label = t('vxPresenceIn').replace('{names}', names);
  return (
    <span className="flex items-center gap-0.5 shrink-0" title={label} data-presence={peers.length}>
      {peers.slice(0, 3).map((p, i) => <span key={i} className="size-2 rounded-full" style={{ background: p.color }} aria-hidden="true" />)}
      {peers.length > 3 && <span className="text-[10px] leading-none text-zinc-400" aria-hidden="true">+{peers.length - 3}</span>}
      <span className="sr-only">{label}</span>
    </span>
  );
};

/** FileTree için: katılımcı değişince yeniden çizen, yola göre arama yapan kanca. */
export function useFilePresence(): (path: string | undefined) => readonly PresencePeer[] {
  const snap = useSyncExternalStore(subscribePresence, getPresence, getPresence);
  return (path) => peersAt(snap, path);
}
