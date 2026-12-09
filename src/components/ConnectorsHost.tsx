import { lazy, Suspense, useEffect, useState } from 'react';

const ConnectorsWindow = lazy(() => import('./ConnectorsWindow'));

/** `nova:connectors` olayıyla bağlayıcılar/eklentiler penceresini açar (Agent Window'dan bağımsız modal); ilk kullanımda yüklenir. */
export function ConnectorsHost() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener('nova:connectors', h);
    return () => window.removeEventListener('nova:connectors', h);
  }, []);
  if (!open) return null;
  return <Suspense fallback={null}><ConnectorsWindow onClose={() => setOpen(false)} /></Suspense>;
}
