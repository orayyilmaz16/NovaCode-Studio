// Sürüklenebilir panel boyutları (kenar çubuğu, terminal, önizleme, AI paneli) ve tarayıcıda saklanmaları.
// App.tsx'ten ayrıldı (21.12.2026); davranış aynı: aynı anahtarlar, aynı varsayılanlar, değişince yazılır.
import { useEffect, useState } from 'react';
import { loadStoredNumber, saveStoredNumber } from '../components/ResizeHandle';

export const PANEL_SIZE_KEYS = {
  sidebarWidth: ['nova.sidebarWidth', 256],
  terminalHeight: ['nova.terminalHeight', 208],
  previewWidth: ['nova.previewWidth', 560],
  aiWidth: ['nova.aiWidth', 380],
} as const;

const usePersisted = (key: string, fallback: number) => {
  const [v, setV] = useState(() => loadStoredNumber(key, fallback));
  useEffect(() => { saveStoredNumber(key, v); }, [key, v]);
  return [v, setV] as const;
};

export function usePanelSizes() {
  const [sidebarWidth, setSidebarWidth] = usePersisted(...PANEL_SIZE_KEYS.sidebarWidth);
  const [terminalHeight, setTerminalHeight] = usePersisted(...PANEL_SIZE_KEYS.terminalHeight);
  const [previewWidth, setPreviewWidth] = usePersisted(...PANEL_SIZE_KEYS.previewWidth);
  const [aiWidth, setAiWidth] = usePersisted(...PANEL_SIZE_KEYS.aiWidth);
  return { sidebarWidth, setSidebarWidth, terminalHeight, setTerminalHeight, previewWidth, setPreviewWidth, aiWidth, setAiWidth };
}
