// Panel açık/kapalı bayrakları (kenar çubuğu sekmesi, sağ panel, ajan penceresi, terminal, zen).
// App.tsx'ten ayrıldı (21.12.2026); davranış aynı: aynı başlangıç değerleri, ajan penceresi ile AI paneli birlikte açık kalmaz.
import { useEffect, useState } from 'react';
import type { SidebarTab } from './panelLayout';

export function usePanelState() {
  const [activeSidebarTab, setActiveSidebarTab] = useState<SidebarTab>('files');
  // Önizleme varsayılan olarak kapalı; yalnız HTML dosyasında düğmesi görünür.
  const [showRightPanel, setShowRightPanel] = useState<'preview' | 'ai' | null>(null);
  // Ajan penceresi: yan panelle aynı sohbet deposunu paylaştığı için ikisi birlikte açık kalmaz
  const [agentOpen, setAgentOpen] = useState(false);
  useEffect(() => { if (showRightPanel === 'ai') setAgentOpen(false); }, [showRightPanel]);
  const [showBottomTerminal, setShowBottomTerminal] = useState(false);
  const [terminalMaximized, setTerminalMaximized] = useState(false);
  // Zen modu: çubukları geçici gizler (kalıcı ayarı değiştirmez; yeniden açılışta kapalı başlar)
  const [zen, setZen] = useState(false);
  // telefonda kapalı başlar (üstüne biner)
  const [sidebarVisible, setSidebarVisible] = useState(() => window.innerWidth >= 760);
  return {
    activeSidebarTab, setActiveSidebarTab, showRightPanel, setShowRightPanel, agentOpen, setAgentOpen,
    showBottomTerminal, setShowBottomTerminal, terminalMaximized, setTerminalMaximized, zen, setZen, sidebarVisible, setSidebarVisible,
  };
}
