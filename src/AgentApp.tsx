import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AgentWindow } from './components/AgentWindow';
import { AIAssistant } from './components/AIAssistant';

import { t } from './i18n/uiText';
import { TunnelHost } from './components/TunnelHost';
import { ConnectorsHost } from './components/ConnectorsHost';
import { McpUndoToast } from './components/McpUndoToast';
import './i18n/uiTextAgentWin';
import type { FileItem, GitStatus } from './types';

const NO_GIT: GitStatus = { isRepo: false, changes: [] };
// MCP soru/form penceresi (${input:…} belirteç istemi, elicitation): olaylar görünür ajan penceresine gider, bu yüzden burada da bağlı olmalı
const McpAskDialog = lazy(() => import('./components/McpAskDialog').then((m) => ({ default: m.McpAskDialog })));

/**
 * Ayrı "Agent Window" penceresinin kökü (?window=agent). Ana pencereyle aynı paket, aynı yerel depolama (sohbetler, ayarlar, eklentiler);
 * çalışma klasörü ana süreçten okunur. Dosya açma, ayarlar ve yan panele alma istekleri ana pencereye iletilir (beyaz listeli kanal).
 */
export default function AgentApp() {
  const aw = window.electronAPI?.agentWin;
  const api = window.electronAPI;
  const [ready, setReady] = useState(false);
  const [root, setRoot] = useState('');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [git, setGit] = useState<GitStatus>(NO_GIT);

  useEffect(() => { document.title = t('agentWinName'); }, [ready]);

  // İlk çizim yalnız klasör yoluna bağlı (tek hızlı IPC); dosya ağacı ve git durumu arkadan gelir. Eski yanıt yenisini ezmez.
  const seq = useRef(0);
  const refresh = useCallback(async () => {
    const id = ++seq.current;
    try {
      const ctx = aw ? await aw.context() : { root: '' };
      if (id !== seq.current) return;
      setRoot(ctx.root);
      setReady(true);
      if (!ctx.root || !api) { setFiles([]); setGit(NO_GIT); return; }
      const [tree, st] = await Promise.all([api.readDirectory(ctx.root).catch(() => [] as FileItem[]), api.getGitStatus(ctx.root).catch(() => NO_GIT)]);
      if (id !== seq.current) return;
      setFiles(tree);
      setGit(st);
    } catch { setReady(true); /* ana süreç yanıt vermedi: boş görünüm */ }
  }, [aw, api]);

  // Klasör ana pencerede değişebilir: pencere her odaklandığında veya (ön ısıtmalı gizli pencere) görünür olduğunda yenilenir
  useEffect(() => {
    void refresh();
    const h = () => void refresh();
    const v = () => { if (document.visibilityState === 'visible') void refresh(); };
    window.addEventListener('focus', h);
    window.addEventListener('nova:aw-workspace', h); // GitHub deposu klonlanıp açılınca klasör/dosya listesi yenilenir
    document.addEventListener('visibilitychange', v);
    const offGit = api?.onGitChanged?.(() => void refresh());
    return () => { offGit?.(); window.removeEventListener('focus', h); window.removeEventListener('nova:aw-workspace', h); document.removeEventListener('visibilitychange', v); };
  }, [refresh, api]);

  const rootName = root.split(/[\\/]/).filter(Boolean).pop() ?? '';
  if (!ready) return <div className="fixed inset-0 bg-nv-side" aria-busy="true" aria-label={t('agentWinName')} />;

  return (
    <>
    <AgentWindow
      standalone
      hasWorkspace={!!root}
      onClose={() => void api?.windowControls?.close()}
      onDock={() => void aw?.toMain('dock')}
      onOpenSettings={() => void aw?.toMain('open-settings')}
      onRemoteOpened={() => { void aw?.toMain('remote-opened'); void refresh(); }}
      onGitChanged={() => void refresh()}
      git={git}
      rootName={rootName}
      rootPath={root}
      changes={git.files ?? []}
      files={files}
      onOpenFile={(p) => void aw?.toMain('open-file', p)}
    >
      <AIAssistant
        llm
        preferAgent
        activeFile={null}
        hasWorkspace={!!root}
        rootPath={root}
        onOpenFile={(p) => window.dispatchEvent(new CustomEvent('nova:aw-view', { detail: p }))}
        onOpenSettings={() => void aw?.toMain('open-settings')}
        onPickFolder={() => void aw?.pickFolder().then((r) => { if (r && !('error' in r)) void refresh(); })}
        onOpenRecent={(p) => void aw?.openRecent(p).then((r) => { if (!('error' in r)) void refresh(); })}
        onOpenRemote={() => window.dispatchEvent(new Event('nova:open-remote'))}
        onOpenWsl={(d) => void api?.wsl?.pickFolder(d).then((r) => { if (r && !('error' in r)) void refresh(); })}
        onOpenRepo={api?.github?.repoBrowse ? async (full) => { window.dispatchEvent(new CustomEvent('nova:aw-repo', { detail: full })); return null; } : undefined}
        onConnectGithub={() => window.dispatchEvent(new Event('nova:open-github-profile'))}
      />
    </AgentWindow>
    <TunnelHost />
    <ConnectorsHost />
    <Suspense fallback={null}><McpAskDialog /></Suspense>
    <McpUndoToast />
    </>
  );
}
