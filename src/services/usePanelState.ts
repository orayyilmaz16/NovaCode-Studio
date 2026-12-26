// Panel açık/kapalı bayrakları (kenar çubuğu sekmesi, sağ panel, ajan penceresi, terminal, zen).
// App.tsx'ten ayrıldı (21.12.2026); davranış aynı: aynı başlangıç değerleri, ajan penceresi ile AI paneli birlikte açık kalmaz.
import { useEffect, useRef, useState } from 'react';
import type { SidebarTab } from './panelLayout';
import { announce } from './announcer';
import { t } from '../i18n/uiText';
import '../i18n/uiTextHelp'; // düzen metinleri (G67)
import { APPLY_EVENT, DELETE_EVENT, SAVE_EVENT, cleanName, loadLayouts, nextName, resolveLayout, saveLayouts, withLayout, withoutLayout } from './namedLayouts';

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
  // Adlandırılmış düzenler (G67): palet komutları olay gönderir; durum burada okunur/yazılır (App.tsx'e dokunmadan)
  const cur = useRef({ sidebar: true, tab: 'files' as SidebarTab, terminal: false, termMax: false, right: null as 'preview' | 'ai' | null });
  cur.current = { sidebar: sidebarVisible, tab: activeSidebarTab, terminal: showBottomTerminal, termMax: terminalMaximized, right: showRightPanel };
  useEffect(() => {
    const onApply = (e: Event) => {
      const key = String((e as CustomEvent).detail ?? '');
      const l = resolveLayout(key, loadLayouts());
      if (!l) return;
      setSidebarVisible(l.sidebar); setActiveSidebarTab(l.tab); setShowBottomTerminal(l.terminal); setTerminalMaximized(l.terminal && l.termMax); setShowRightPanel(l.right);
      announce(t('lyApplied').replace('{name}', key.startsWith('preset:') ? t(({ focus: 'lyFocus', review: 'lyReview', debug: 'lyDebug' } as const)[key.slice(7) as 'focus' | 'review' | 'debug']) : key));
    };
    const onSave = (e: Event) => {
      const map = loadLayouts();
      const name = cleanName((e as CustomEvent).detail) ?? nextName(map);
      const next = withLayout(map, name, { ...cur.current });
      if (!next) { announce(t('lyFull')); return; }
      saveLayouts(next); announce(t('lySaved').replace('{name}', name));
    };
    const onDelete = (e: Event) => {
      const name = cleanName((e as CustomEvent).detail);
      if (!name) return;
      saveLayouts(withoutLayout(loadLayouts(), name)); announce(t('lyDeleted').replace('{name}', name));
    };
    window.addEventListener(APPLY_EVENT, onApply); window.addEventListener(SAVE_EVENT, onSave); window.addEventListener(DELETE_EVENT, onDelete);
    return () => { window.removeEventListener(APPLY_EVENT, onApply); window.removeEventListener(SAVE_EVENT, onSave); window.removeEventListener(DELETE_EVENT, onDelete); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return {
    activeSidebarTab, setActiveSidebarTab, showRightPanel, setShowRightPanel, agentOpen, setAgentOpen,
    showBottomTerminal, setShowBottomTerminal, terminalMaximized, setTerminalMaximized, zen, setZen, sidebarVisible, setSidebarVisible,
  };
}
