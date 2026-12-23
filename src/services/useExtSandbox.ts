// App köprüsü: `extSandbox` ayarı, çalışma klasörü, güven ve uzak durumu değişince eklenti çalışma ortamını eşitler.
// Ayar KAPALIYKEN çalışma zamanı modülü hiç yüklenmez (yalnız ana sürece "kapalı" bilgisi gider; protokol işleyicisi kayıtlı olmaz).
import { useEffect, useRef } from 'react';
import { useExtSandboxState, type ExtCommandItem } from './extSandboxStore';

export interface UseExtSandboxOpts {
  enabled: boolean;
  root: string;
  trusted: boolean;
  remote: boolean;
  getActive: () => { path: string; text: string } | null;
}

/** Eklenti komutlarını döndürür (komut paletine eklenir); ayar kapalıyken boş liste. */
export function useExtSandbox(o: UseExtSandboxOpts): ExtCommandItem[] {
  const getRef = useRef(o.getActive);
  getRef.current = o.getActive;
  const hadRuntime = useRef(false);
  useEffect(() => {
    if (!window.electronAPI?.extSandbox) return;
    const opts = { enabled: o.enabled, root: o.root, trusted: o.trusted, remote: o.remote, getActive: () => getRef.current() };
    if (!o.enabled && !hadRuntime.current) { void window.electronAPI.extSandbox.enable(false); return; }
    hadRuntime.current = true;
    let cancelled = false;
    void import('./extSandboxRuntime').then((m) => { if (!cancelled) void m.syncExtSandbox(opts); });
    return () => { cancelled = true; };
  }, [o.enabled, o.root, o.trusted, o.remote]);
  return useExtSandboxState().commands;
}
