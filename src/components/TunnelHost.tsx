import { lazy, Suspense, useEffect, useState } from 'react';

const TunnelDialog = lazy(() => import('./TunnelDialog').then((m) => ({ default: m.TunnelDialog })));

/** Konum menüsü ve Uzak menüsü `nova:tunnel` olayıyla SSH port tüneli penceresini açar; pencere ilk kullanımda yüklenir (paket küçük kalır). */
export function TunnelHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener('nova:tunnel', h);
    return () => window.removeEventListener('nova:tunnel', h);
  }, []);
  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <TunnelDialog onClose={() => setOpen(false)} onOpenSsh={() => window.dispatchEvent(new Event('nova:open-remote'))} />
    </Suspense>
  );
}
