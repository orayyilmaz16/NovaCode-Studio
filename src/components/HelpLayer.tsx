import React, { Suspense, lazy, useEffect, useRef, useSyncExternalStore } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextHelp'; // yardım metinleri (gecikmeli sözlük)
import { announce, diffAnnouncement, getLive, subscribeLive, takeSaved, type TabSnap } from '../services/announcer';
import { closeShortcutSheet, sheetMode, subscribeSheet } from '../services/shortcutSheet';
import type { FileItem } from '../types';
import { ConfirmHost } from './ConfirmHost';

const ShortcutSheet = lazy(() => import('./ShortcutSheet'));
const KeybindingsEditor = lazy(() => import('./KeybindingsEditor').then((m) => ({ default: m.KeybindingsEditor })));

// Yardım katmanı (App'e tek satır): görünmeyen canlı bölgeler (ekran okuyucu duyuruları) + kısayol hızlı başvurusu penceresi.
// Duyurular: etkin sekme değişince ve kaydedilince; saf karar mantığı services/announcer.ts'te. Kural: docs/brain/actions/shortcuts.md
const LiveRegion: React.FC<{ p: 'polite' | 'assertive' }> = ({ p }) => {
  const live = useSyncExternalStore(subscribeLive, () => getLive(p), () => getLive(p));
  return <div className="sr-only" aria-live={p} aria-atomic="true" role="status">{live.text}</div>;
};

export const HelpLayer: React.FC<{ openFiles: FileItem[]; activeFileId: string | null }> = ({ openFiles, activeFileId }) => {
  const mode = useSyncExternalStore(subscribeSheet, sheetMode, sheetMode);
  const prev = useRef<TabSnap | null>(null);
  const active = openFiles.find((f) => f.id === activeFileId);
  const snap: TabSnap = { activeId: active ? active.id : null, activeName: active?.name ?? '', activeModified: !!active?.isModified, count: openFiles.length };
  useEffect(() => {
    const a = diffAnnouncement(prev.current, snap, takeSaved);
    prev.current = snap;
    if (a) announce(t(a.key).replace('{name}', a.name ?? ''));
  }); // her çizimde ucuz karşılaştırma; yalnız fark varsa duyurur

  return (
    <>
      <LiveRegion p="polite" />
      <LiveRegion p="assertive" />
      <ConfirmHost />
      {mode && (
        <Suspense fallback={null}>
          {mode === 'sheet' ? <ShortcutSheet /> : <KeybindingsEditor onClose={closeShortcutSheet} />}
        </Suspense>
      )}
    </>
  );
};

export default HelpLayer;
