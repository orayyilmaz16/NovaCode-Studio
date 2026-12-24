import { lazy, Suspense, useEffect, useState } from 'react';
import type { FileItem } from '../types';
import type { SftpRequest } from './SftpTransfers';
import type { Lost } from './RemoteReconnect';

const TunnelDialog = lazy(() => import('./TunnelDialog').then((m) => ({ default: m.TunnelDialog })));
const SftpTransfers = lazy(() => import('./SftpTransfers').then((m) => ({ default: m.SftpTransfers })));
const RemoteReconnect = lazy(() => import('./RemoteReconnect').then((m) => ({ default: m.RemoteReconnect })));

type OpenResult = { rootPath: string; rootName: string; trusted?: boolean; remote?: { hostId: string; name: string }; tree: FileItem[] };

/**
 * Uzak çalışma alanı yan pencereleri tek yerde (ilk kullanımda yüklenir, paket küçük kalır):
 * `nova:tunnel` = SSH port tüneli, `nova:sftp` = SFTP aktarımı (ilerleme + iptal), `nova:ssh-lost` = otomatik yeniden bağlanma.
 * onOpened verilmezse (Ajan penceresi) yeniden bağlanma devre dışıdır: uzak klasörü uygulayacak çalışma alanı yoktur.
 */
export function TunnelHost({ onOpened, onOpenRemote }: { onOpened?: (r: OpenResult) => void; onOpenRemote?: () => void } = {}) {
  const [open, setOpen] = useState(false);
  const [sftp, setSftp] = useState<SftpRequest | null>(null);
  const [lostSeen, setLostSeen] = useState<Lost | null>(null);
  useEffect(() => {
    const h = () => setOpen(true);
    const s = (e: Event) => setSftp((e as CustomEvent<SftpRequest>).detail ?? { mode: 'panel' });
    const l = (e: Event) => setLostSeen((cur) => cur ?? (e as CustomEvent<Lost>).detail ?? null);
    window.addEventListener('nova:tunnel', h);
    window.addEventListener('nova:sftp', s);
    if (onOpened) window.addEventListener('nova:ssh-lost', l);
    return () => { window.removeEventListener('nova:tunnel', h); window.removeEventListener('nova:sftp', s); window.removeEventListener('nova:ssh-lost', l); };
  }, [onOpened]);
  return (
    <>
      {open && <Suspense fallback={null}><TunnelDialog onClose={() => setOpen(false)} onOpenSsh={() => (onOpenRemote ? onOpenRemote() : window.dispatchEvent(new Event('nova:open-remote')))} /></Suspense>}
      {sftp && <Suspense fallback={null}><SftpTransfers request={sftp} onClose={() => setSftp(null)} /></Suspense>}
      {onOpened && lostSeen && <Suspense fallback={null}><RemoteReconnect onOpened={onOpened} onOpenRemote={onOpenRemote} initial={lostSeen} /></Suspense>}
    </>
  );
}
