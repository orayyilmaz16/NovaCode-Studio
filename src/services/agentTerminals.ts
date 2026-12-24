import { useCallback, useEffect, useRef, useState } from 'react';
import { dropPty, pushPtyData, tapPty } from './ptyBus';

// Agent Window PTY oturum yönetimi (hook). Bileşen dosyasından ayrıldı: bileşen dosyaları yalnız bileşen dışa aktarırsa Vite Fast Refresh çalışır.

const SHELL_KEY = 'nova.aw.term.shell';
export const MAX_SPLIT = 4;
const MAX_GROUPS = 8;
export const stripAnsi = (s: string) => s.replace(new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, 'g'), '');
export const LOCAL_URL = /https?:\/\/(?:localhost|127\.0\.0\.1):\d{2,5}[^\s'")\]]*/;

export interface TermProfile { id: string; label: string }
export type PaneState = 'starting' | 'running' | 'exited' | 'failed';
export interface Pane { id: string; shell: string; state: PaneState }
export interface Group { gid: string; panes: Pane[]; active: string }

let seq = 0;
const newId = () => `ag-${Date.now().toString(36)}-${(seq++).toString(36)}`;
const readShell = () => { try { return localStorage.getItem(SHELL_KEY) || ''; } catch { return ''; } };

/** Ajan penceresinin PTY oturumları: gruplar (sekmeler), her grupta bölünmüş paneller. Pencere kapanınca hepsi durdurulur. */
export function useAgentTerminals(root: string, settingShell: string, integration = false) {
  const api = typeof window !== 'undefined' ? window.electronAPI?.pty : undefined;
  const [groups, setGroups] = useState<Group[]>([]);
  const [gid, setGid] = useState('');
  const [url, setUrl] = useState('');
  const [profiles, setProfiles] = useState<TermProfile[]>([]);
  const [saved, setSaved] = useState(readShell);
  const groupsRef = useRef<Group[]>([]);
  const ids = useRef(new Set<string>());
  const rootRef = useRef(root);
  rootRef.current = root;
  const integRef = useRef(integration);
  integRef.current = integration; // kabuk entegrasyonu (OSC 133): yalnız bundan sonra açılan oturumlar
  const shell = saved || settingShell || 'powershell';

  const setPane = useCallback((id: string, patch: Partial<Pane>) => {
    groupsRef.current = groupsRef.current.map((g) => (g.panes.some((p) => p.id === id) ? { ...g, panes: g.panes.map((p) => (p.id === id ? { ...p, ...patch } : p)) } : g));
    setGroups(groupsRef.current);
  }, []);

  useEffect(() => {
    if (!api) return;
    void api.profiles?.().then((l: TermProfile[]) => setProfiles(l)).catch(() => undefined);
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const live = ids.current;
    const offD = api.onData(({ id, data }: { id: string; data: string }) => { if (live.has(id)) pushPtyData(id, data); });
    const offX = api.onExit(({ id }: { id: string }) => { if (live.has(id)) setPane(id, { state: 'exited' }); });
    const offT = tapPty((i, d) => { if (!live.has(i)) return; const m = LOCAL_URL.exec(stripAnsi(d)); if (m) setUrl(m[0]); });
    return () => {
      offD?.(); offX?.(); offT();
      for (const i of live) { void api.stop(i); dropPty(i); }
      live.clear();
      groupsRef.current = [];
      setGroups([]);
    };
  }, [api, setPane]);

  const launch = useCallback((p: Pane) => {
    if (!api) return;
    ids.current.add(p.id);
    void (async () => {
      const go = (sh: string) => api.start({ id: p.id, shell: sh, cwd: rootRef.current, cols: 80, rows: 24, ...(integRef.current ? { integration: true } : {}) }).catch(() => ({ success: false }));
      let res = await go(p.shell);
      if (!res.success && p.shell !== 'powershell') res = await go('powershell'); // profil bulunamazsa varsayılan kabuk
      if (ids.current.has(p.id)) setPane(p.id, { state: res.success ? 'running' : 'failed' });
    })();
  }, [api, setPane]);

  const halt = useCallback((id: string) => { if (!api) return; void api.stop(id); dropPty(id); ids.current.delete(id); }, [api]);

  // Yan etkiler (PTY başlatma/durdurma) güncelleyicinin dışında: StrictMode çift çağırsa da tek oturum açılır
  const add = useCallback((sh?: string) => {
    const gs = groupsRef.current;
    if (!api || !rootRef.current || gs.length >= MAX_GROUPS) return;
    const p: Pane = { id: newId(), shell: sh || shell, state: 'starting' };
    const g: Group = { gid: newId(), panes: [p], active: p.id };
    groupsRef.current = [...gs, g];
    launch(p);
    setGroups(groupsRef.current);
    setGid(g.gid);
  }, [api, shell, launch]);

  const split = useCallback(() => {
    const g = groupsRef.current.find((x) => x.gid === gid);
    if (!g || g.panes.length >= MAX_SPLIT) return;
    const cur = g.panes.find((p) => p.id === g.active) ?? g.panes[0];
    const p: Pane = { id: newId(), shell: cur.shell, state: 'starting' };
    launch(p);
    groupsRef.current = groupsRef.current.map((x) => (x.gid === gid ? { ...x, panes: [...x.panes, p], active: p.id } : x));
    setGroups(groupsRef.current);
  }, [gid, launch]);

  const closePane = useCallback((id: string) => {
    halt(id);
    groupsRef.current = groupsRef.current.flatMap((g) => {
      if (!g.panes.some((p) => p.id === id)) return [g];
      const panes = g.panes.filter((p) => p.id !== id);
      return panes.length ? [{ ...g, panes, active: g.active === id ? panes[panes.length - 1].id : g.active }] : [];
    });
    setGroups(groupsRef.current);
  }, [halt]);

  const closeGroup = useCallback((g: string) => {
    groupsRef.current.find((x) => x.gid === g)?.panes.forEach((p) => halt(p.id));
    groupsRef.current = groupsRef.current.filter((x) => x.gid !== g);
    setGroups(groupsRef.current);
  }, [halt]);

  const restart = useCallback((id: string) => {
    const g = groupsRef.current.find((x) => x.panes.some((p) => p.id === id));
    const old = g?.panes.find((p) => p.id === id);
    if (!g || !old) return;
    halt(id);
    const p: Pane = { id: newId(), shell: old.shell, state: 'starting' };
    launch(p);
    groupsRef.current = groupsRef.current.map((x) => (x === g ? { ...x, panes: x.panes.map((y) => (y.id === id ? p : y)), active: x.active === id ? p.id : x.active } : x));
    setGroups(groupsRef.current);
  }, [halt, launch]);

  const focusPane = useCallback((g: string, id: string) => { setGid(g); if (groupsRef.current.find((x) => x.gid === g)?.active === id) return; groupsRef.current = groupsRef.current.map((x) => (x.gid === g ? { ...x, active: id } : x)); setGroups(groupsRef.current); }, []);
  const setDefault = useCallback((id: string) => { setSaved(id); try { localStorage.setItem(SHELL_KEY, id); } catch { /* depolama kapalı */ } }, []);

  // Etkin grup silinince sonuncuya geç
  useEffect(() => { if (groups.length && !groups.some((g) => g.gid === gid)) setGid(groups[groups.length - 1].gid); }, [groups, gid]);

  const labelOf = (id: string) => profiles.find((p) => p.id === id)?.label ?? (id === 'powershell' ? 'PowerShell' : id === 'cmd' ? 'CMD' : id === 'gitbash' ? 'Git Bash' : id.startsWith('ssh:') ? 'SSH' : id);
  return { groups, gid, url, profiles, shell, add, split, closePane, closeGroup, restart, focusPane, setDefault, labelOf, available: !!api };
}

export type AgentTerm = ReturnType<typeof useAgentTerminals>;
