import { useEffect, useState } from 'react';
import { useSettingValue } from './SettingsContext';
import { useEvent } from './useEvent';
import { useAgentWindowEffects } from './useAppEffects';


/** App'in ajan penceresine verdiği işlemler; kancadan sonra tanımlanan işlevler için tembel (olay anında) okunur. */
export type AgentWindowHandlers<W, S, R> = {
  applyWorkspace: (w: W) => void;
  openFileAt: (path: string) => Promise<unknown> | void;
  openSettingsAt: (target: string) => void;
  pickSidebarForce: (id: S) => void;
  setShowLanding: (v: boolean) => void;
  setShowRemote: (v: boolean) => void;
  setShowSettings: (v: boolean) => void;
  setShowRightPanel: (v: R) => void;
};

/**
 * Ayrı Ajanlar penceresi (Electron): görev çubuğunda kendi öğesi. Açıkken sohbet orada akar; ana pencerede yan panel/yüzen pencere açılmaz.
 * Pencereden gelen istekleri (dosya aç, ayar, MCP, uzak klasör, çalışma alanı, yerleştir) ana pencerede uygular.
 * App.tsx'ten taşındı (G1, 31.12.2026): davranış aynı.
 */
export function useAgentWindowBridge<W, S, R>(aiButtonVisible: boolean, getHandlers: () => AgentWindowHandlers<W, S, R>) {
  const [agentWinOpen, setAgentWinOpen] = useState(false);
  // Agent Window düğmesi klasör açık olmasa da görünür (yalnız ayardan kapatılabilir)
  const agentWinButton = useSettingValue('agentWinButton') !== false;
  const agentWinPrewarm = useSettingValue('agentWinPrewarm') !== false;
  const agentWinOnTop = useSettingValue('agentWinAlwaysOnTop') === true;
  const agentButtonVisible = aiButtonVisible && agentWinButton;
  useAgentWindowEffects(agentWinPrewarm, agentWinOnTop, setAgentWinOpen);
  // Ajan penceresinde uzak klasör açıldı: ana süreçteki etkin bağlantıdan çalışma alanı ana pencerede de kurulur
  const adoptRemoteFromAgent = useEvent(async () => {
    const api = window.electronAPI;
    try {
      const st = await api?.ssh?.status();
      const act = st?.active;
      if (!api || !act?.root) return;
      const host = st?.hosts?.find((h: { id: string }) => h.id === act.hostId);
      const tree = await api.readDirectory(act.root);
      getHandlers().applyWorkspace({ rootPath: act.root, rootName: act.root.split('/').filter(Boolean).pop() ?? '/', trusted: true, remote: { hostId: act.hostId, name: host?.name ?? '' }, tree } as W);
    } catch { /* bağlantı arada düştüyse çalışma alanı değişmez */ }
  });
  const onAgentRequest = useEvent((kind: string, data?: unknown) => {
    const h = getHandlers();
    if (kind === 'open-file' && typeof data === 'string') void h.openFileAt(data);
    else if (kind === 'open-settings') h.openSettingsAt('ai');
    else if (kind === 'open-mcp') h.pickSidebarForce('mcp' as S);
    else if (kind === 'open-remote') { h.setShowLanding(false); h.setShowRemote(true); }
    else if (kind === 'remote-opened') void adoptRemoteFromAgent();
    else if (kind === 'workspace-opened' && data && typeof data === 'object') { h.setShowLanding(false); h.applyWorkspace(data as W); }
    else if (kind === 'dock') { h.setShowLanding(false); h.setShowSettings(false); h.setShowRightPanel('ai' as R); }
  });
  useEffect(() => window.electronAPI?.agentWin?.onRequest(onAgentRequest), [onAgentRequest]);
  return { agentWinOpen, agentButtonVisible };
}
