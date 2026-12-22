// Panel eylemleri: ajan/YZ paneli, tam ekran, Zen modu ve etkinlik çubuğu seçimi. App.tsx'ten çıkarıldı (22.12.2026);
// davranış birebir aynı, yalnız yer değiştirdi. Durum App.tsx'te (usePanelState) kalır, kanca onu parametre olarak alır.
// Kural: docs/brain/actions/performance.md
import { useRef } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { pickSidebarTab, zenToggle, closeInlineAi, aiToggleAction, type SidebarTab, type ZenSnap } from './panelLayout';
import { recordHabit } from './habits';
import { track } from './analytics';

type RightPanel = Parameters<typeof closeInlineAi>[0];

interface PanelActionsDeps {
  agentOpen: boolean; setAgentOpen: Dispatch<SetStateAction<boolean>>;
  agentWinOpen: boolean; aiOpen: boolean;
  showRightPanel: RightPanel; setShowRightPanel: Dispatch<SetStateAction<RightPanel>>;
  setShowLanding: (v: boolean) => void; setShowSettings: (v: boolean) => void;
  zen: boolean; setZen: (v: boolean) => void; zenSnap: MutableRefObject<ZenSnap | null>;
  sidebarVisible: boolean; setSidebarVisible: (v: boolean) => void;
  showBottomTerminal: boolean; setShowBottomTerminal: (v: boolean) => void;
  activeSidebarTab: SidebarTab; setActiveSidebarTab: (t: SidebarTab) => void;
  refreshGitStatus: () => unknown;
}

export function usePanelActions(d: PanelActionsDeps) {
  const { agentOpen, setAgentOpen, agentWinOpen, aiOpen, showRightPanel, setShowRightPanel, setShowLanding, setShowSettings, zen, setZen, zenSnap, sidebarVisible, setSidebarVisible, showBottomTerminal, setShowBottomTerminal, activeSidebarTab, setActiveSidebarTab, refreshGitStatus } = d;
  const toggleAgent = () => {
    const aw = window.electronAPI?.agentWin;
    if (aw) {
      setShowRightPanel(closeInlineAi);
      setAgentOpen(false);
      recordHabit('ai');
      void aw.open();
      return;
    }
    if (agentOpen) { setAgentOpen(false); return; }
    setShowLanding(false);
    setShowSettings(false);
    setShowRightPanel(closeInlineAi);
    setAgentOpen(true);
    recordHabit('ai');
  };
  const toggleAI = () => {
    const act = aiToggleAction(agentWinOpen, aiOpen);
    if (act === 'focus-agent') { void window.electronAPI?.agentWin?.open(); return; } // sohbet deposu tek pencerede akar: ajan penceresine odaklan
    if (act === 'close') { setShowRightPanel(null); return; }
    setShowLanding(false);
    setShowSettings(false);
    setShowRightPanel('ai');
    recordHabit('ai');
    track('panel_ai');
  };

  const toggleFullScreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void document.documentElement.requestFullscreen().catch(() => undefined);
  };
  const toggleZen = () => {
    const d = zenToggle(zen, { sidebar: sidebarVisible, terminal: showBottomTerminal, right: showRightPanel }, zenSnap.current);
    zenSnap.current = d.snap;
    // Çıkışta saklı düzen yoksa mevcut düzene dokunulmaz (apply = mevcut)
    setSidebarVisible(d.apply.sidebar); setShowBottomTerminal(d.apply.terminal); setShowRightPanel(d.apply.right);
    setZen(d.zen);
  };
  const zenToggleRef = useRef(toggleZen);
  zenToggleRef.current = toggleZen;
  const zenActiveRef = useRef(zen);
  zenActiveRef.current = zen;

  // Etkinlik çubuğu: etkin sekmeye tekrar basmak kenar çubuğunu kapatır (VS Code davranışı)
  const applySidebarPick = (d: ReturnType<typeof pickSidebarTab>) => {
    if (d.leaveSurfaces) { setShowLanding(false); setShowSettings(false); setActiveSidebarTab(d.tab); }
    setSidebarVisible(d.visible);
    if (d.recordHabit && d.tab !== 'files') recordHabit(d.tab);
    if (d.refreshGit) refreshGitStatus();
  };
  const pickSidebar = (tab: SidebarTab) => applySidebarPick(pickSidebarTab({ tab: activeSidebarTab, visible: sidebarVisible }, tab));

  // Kısayoldan açılışta (ör. Ctrl+Shift+F) sekme zaten açıksa kapatmaz
  const pickSidebarForce = (tab: SidebarTab) => applySidebarPick(pickSidebarTab({ tab: activeSidebarTab, visible: sidebarVisible }, tab, true));
  return { toggleAgent, toggleAI, toggleFullScreen, toggleZen, zenToggleRef, zenActiveRef, applySidebarPick, pickSidebar, pickSidebarForce };
}
