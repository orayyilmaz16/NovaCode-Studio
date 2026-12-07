import { useCallback, useEffect, useState } from 'react';
import { AgentWindow } from './components/AgentWindow';
import { AIAssistant } from './components/AIAssistant';
import { t } from './i18n/uiText';
import './i18n/uiTextAgentWin';
import type { FileItem, GitStatus } from './types';

const NO_GIT: GitStatus = { isRepo: false, changes: [] };

/**
 * Ayrı "NovaCode Agents" penceresinin kökü (?window=agent). Ana pencereyle aynı paket, aynı yerel depolama (sohbetler, ayarlar, eklentiler);
 * çalışma klasörü ana süreçten okunur. Dosya açma, ayarlar ve yan panele alma istekleri ana pencereye iletilir (beyaz listeli kanal).
 */
export default function AgentApp() {
  const aw = window.electronAPI?.agentWin;
  const api = window.electronAPI;
  const [ready, setReady] = useState(false);
  const [root, setRoot] = useState('');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [git, setGit] = useState<GitStatus>(NO_GIT);

  useEffect(() => { document.title = 'NovaCode Agents'; }, []);

  const refresh = useCallback(async () => {
    try {
      const ctx = aw ? await aw.context() : { root: '' };
      setRoot(ctx.root);
      if (!ctx.root || !api) { setFiles([]); setGit(NO_GIT); return; }
      const [tree, st] = await Promise.all([api.readDirectory(ctx.root).catch(() => [] as FileItem[]), api.getGitStatus(ctx.root).catch(() => NO_GIT)]);
      setFiles(tree);
      setGit(st);
    } catch { /* ana süreç yanıt vermedi: boş görünüm */ } finally { setReady(true); }
  }, [aw, api]);

  // Klasör ana pencerede değişebilir: pencereye her dönüşte yenilenir
  useEffect(() => {
    void refresh();
    const h = () => void refresh();
    window.addEventListener('focus', h);
    return () => window.removeEventListener('focus', h);
  }, [refresh]);

  const rootName = root.split(/[\/]/).filter(Boolean).pop() ?? '';
  if (!ready) return <div className="fixed inset-0 bg-nv-side" aria-busy="true" aria-label={t('agentWinBrand')} />;

  return (
    <AgentWindow
      standalone
      hasWorkspace={!!root}
      onClose={() => void api?.windowControls?.close()}
      onDock={() => void aw?.toMain('dock')}
      onOpenMcp={() => void aw?.toMain('open-mcp')}
      onOpenSettings={() => void aw?.toMain('open-settings')}
      rootName={rootName}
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
        onOpenFile={(p) => void aw?.toMain('open-file', p)}
        onOpenSettings={() => void aw?.toMain('open-settings')}
      />
    </AgentWindow>
  );
}
