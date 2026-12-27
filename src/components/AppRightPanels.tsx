import type { Dispatch } from 'react';
import type { SetStateAction } from 'react';
import { ResizeHandle, clamp } from './ResizeHandle';
import { t } from '../i18n/uiText';
import { LazyPanel } from './ErrorBoundary';
import { lazy } from 'react';

const Preview = lazy(() => import('./Preview').then((m) => ({ default: m.Preview })));
const AIAssistant = lazy(() => import('./AIAssistant').then((m) => ({ default: m.AIAssistant })));

export interface AppRightPanelsProps {
  showLanding: boolean;
  showRightPanel: "preview" | "ai" | null;
  canPreview: boolean;
  compactRight: boolean;
  setShowRightPanel: Dispatch<SetStateAction<"preview" | "ai" | null>>;
  setPreviewWidth: Dispatch<SetStateAction<number>>;
  previewWidth: number;
  activeView: { name: string; path: string | undefined; language: string | undefined; content: string; } | null;
  currentRootPath: string | null;
  previewLive: { path: string | undefined; content: string; }[];
  localUrl: string | null;
  previewReq: { url: string; n: number; } | null;
  openFileAt: (path: string, line?: number | undefined) => Promise<void>;
  setAiWidth: Dispatch<SetStateAction<number>>;
  aiWidth: number;
  openSettingsAt: (target: string) => void;
  handleOpenFolderDialog: () => Promise<void>;
  handleOpenRecent: (folderPath: string) => Promise<void>;
  setShowRemote: Dispatch<SetStateAction<boolean>>;
  handleOpenWsl: (distro: string) => Promise<void>;
}

/** App.tsx'ten ayrıldı (davranış aynı): sunumsal blok; durum App'te kalır. */
export function AppRightPanels({ showLanding, showRightPanel, canPreview, compactRight, setShowRightPanel, setPreviewWidth, previewWidth, activeView, currentRootPath, previewLive, localUrl, previewReq, openFileAt, setAiWidth, aiWidth, openSettingsAt, handleOpenFolderDialog, handleOpenRecent, setShowRemote, handleOpenWsl }: AppRightPanelsProps) {
  return (
    <>
        {!showLanding && showRightPanel === 'preview' && canPreview && (
          <>
          {compactRight && <div className="absolute inset-0 z-20 bg-black/30 animate-fade-in" onClick={() => setShowRightPanel(null)} aria-hidden />}
          <div className={compactRight ? 'absolute right-[var(--frame)] top-[var(--frame)] bottom-0 z-30 flex max-w-[calc(100%-var(--frame))]' : 'contents'}>
            <ResizeHandle direction="horizontal" title={t('tbPreview')} onResize={(d) => setPreviewWidth((w) => clamp(w - d, 320, 1200))} />
            <div style={{ width: compactRight ? `min(${previewWidth}px, calc(100vw - 56px))` : `min(${previewWidth}px, 50vw)` }} className="animate-side-panel h-full rounded-[var(--frame-r)] float-card border border-nv-border bg-nv-side overflow-hidden shrink-0 min-w-0">
              <LazyPanel><Preview
                file={activeView}
                rootPath={currentRootPath}
                live={previewLive}
                localUrl={localUrl}
                openRequest={previewReq}
                onClose={() => setShowRightPanel(null)}
                onOpenFile={(p) => void openFileAt(p)}
              /></LazyPanel>
            </div>
          </div>
          </>
        )}

        {!showLanding && showRightPanel === 'ai' && (
          <>
          {compactRight && <div className="absolute inset-0 z-20 bg-black/30 animate-fade-in" onClick={() => setShowRightPanel(null)} aria-hidden />}
          <div className={compactRight ? 'absolute right-[var(--frame)] top-[var(--frame)] bottom-0 z-30 flex max-w-[calc(100%-var(--frame))]' : 'contents'}>
          <ResizeHandle direction="horizontal" title={t('aiTitle')} onResize={(d) => setAiWidth((w) => clamp(w - d, 300, 720))} />
          <div style={{ width: compactRight ? `min(${aiWidth}px, calc(100vw - 56px))` : `min(${aiWidth}px, 40vw)` }} className="animate-side-panel h-full rounded-[var(--frame-r)] float-card border border-nv-border overflow-hidden shrink-0 min-w-0">
            <LazyPanel>
            <AIAssistant
              activeFile={activeView}
              hasWorkspace={!!currentRootPath}
              rootPath={currentRootPath}
              onOpenFile={(p) => void openFileAt(p)}
              onOpenSettings={() => openSettingsAt('ai')}
              onPickFolder={handleOpenFolderDialog}
              onOpenRecent={(p) => void handleOpenRecent(p)}
              onOpenRemote={() => setShowRemote(true)}
              onOpenWsl={(d) => void handleOpenWsl(d)}
            />
            </LazyPanel>
          </div>
          </div>
          </>
        )}
    </>
  );
}
