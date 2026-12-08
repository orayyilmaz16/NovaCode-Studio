import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { FileItem } from '../types';
import { getMcpServers, subscribeMcp } from './mcpStore';
import { allPlugins, cfgOf, getPluginState, subscribePlugins } from './agentPlugins';
import { getAutomations, subscribeAutomations } from './agentAutomations';
import { useExtensions } from './extensionsService';
import { BUILTIN_TOOLS, EMPTY_SCAN, collectCanvasPaths, scanWorkspace, touchesCustomizations, type ScanResult } from './customizations';

/**
 * Klasördeki özelleştirme dosyalarını canlı tutar: açılışta, dosya izleyici olayında, pencereye dönünce ve elle yenilenince taranır.
 * `enabled` false iken hiçbir okuma/dinleme yapılmaz (son sonuç kalır).
 */
export function useScan(root: string, tree: FileItem[], enabled: boolean) {
  const [scan, setScan] = useState<ScanResult>(EMPTY_SCAN);
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  const timer = useRef(0);
  const treeRef = useRef(tree);
  treeRef.current = tree;
  const run = useCallback(async () => {
    const n = ++seq.current;
    setBusy(true);
    try {
      const r = await scanWorkspace(root, treeRef.current);
      if (n === seq.current) setScan(r);
    } catch { /* tarama hatası arayüzü bozmaz: önceki liste kalır */ } finally {
      if (n === seq.current) setBusy(false);
    }
  }, [root]);
  const soon = useCallback((ms: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => void run(), ms); }, [run]);
  const canvasKey = useMemo(() => collectCanvasPaths(tree).join('|'), [tree]);
  useEffect(() => { if (enabled) soon(0); }, [enabled, soon, canvasKey]);
  useEffect(() => {
    if (!enabled) return;
    const off = window.electronAPI?.onFileChanged?.((d) => { if (touchesCustomizations(d.changed)) soon(200); });
    const onFocus = () => soon(100);
    const onVisible = () => { if (document.visibilityState === 'visible') soon(100); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => { off?.(); window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onVisible); window.clearTimeout(timer.current); seq.current++; };
  }, [enabled, soon]);
  return { scan, busy, refresh: () => void run() };
}

/** Her özelleştirme türünün anlık sayısı (dosyalar tarama sonucundan, MCP/eklenti/otomasyon/uzantı depolarından canlı). */
export function useCustomCounts(scan: ScanResult) {
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const plugins = useSyncExternalStore(subscribePlugins, getPluginState, getPluginState);
  const autos = useSyncExternalStore(subscribeAutomations, getAutomations, getAutomations);
  const { installed } = useExtensions();
  const ofKind = (k: string) => scan.files.filter((f) => f.kind === k).length;
  return {
    overview: 0, agents: ofKind('agents'), skills: ofKind('skills'), commands: ofKind('commands'), instructions: ofKind('instructions'),
    hooks: scan.hooks.length,
    tools: BUILTIN_TOOLS.length + servers.reduce((n, s) => n + s.tools.length, 0),
    mcp: servers.length,
    plugins: allPlugins(plugins).filter((p) => cfgOf(plugins, p.id).enabled).length,
    extensions: installed.length,
    canvases: scan.canvases.length,
    automations: autos.list.length,
  };
}
