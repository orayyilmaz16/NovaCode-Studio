// Panel yerleşim kararları (saf): App.tsx'ten taşındı, davranış aynı. Durum yazımı (set…) ve yan etkiler (alışkanlık sayımı, git yenileme)
// çağıran tarafta kalır; burada yalnız "ne olmalı" hesaplanır, böylece `scripts/tests/panel-layout.test.cjs` arayüz olmadan sınar.
export type SidebarTab = 'files' | 'search' | 'git' | 'extensions' | 'debug' | 'mcp';
export type RightPanel = 'preview' | 'ai' | null;

export interface SidebarPick {
  tab: SidebarTab;
  visible: boolean;
  /** Karşılama/ayarlar yüzeylerinden çıkılsın mı (yeni sekme açılırken). */
  leaveSurfaces: boolean;
  recordHabit: boolean;
  refreshGit: boolean;
}

/**
 * Etkinlik çubuğu: etkin ve açık sekmeye tekrar basmak kenar çubuğunu kapatır (VS Code davranışı).
 * `force` (kısayol/akıllı karşılama): sekme zaten açıksa kapatmaz ve git durumunu burada yenilemez (çağıran ayrıca yapar).
 */
export function pickSidebarTab(cur: { tab: SidebarTab; visible: boolean }, tab: SidebarTab, force = false): SidebarPick {
  if (!force && cur.tab === tab && cur.visible) return { tab: cur.tab, visible: false, leaveSurfaces: false, recordHabit: false, refreshGit: false };
  return { tab, visible: true, leaveSurfaces: true, recordHabit: tab !== 'files', refreshGit: !force && tab === 'git' };
}

export interface ZenSnap { sidebar: boolean; terminal: boolean; right: RightPanel }

/** Zen modu: girişte mevcut düzen saklanır ve her şey gizlenir; çıkışta saklanan düzen geri gelir (saklı yoksa değişiklik yok). */
export function zenToggle(zen: boolean, cur: ZenSnap, snap: ZenSnap | null): { zen: boolean; snap: ZenSnap | null; apply: ZenSnap } {
  if (!zen) return { zen: true, snap: { ...cur }, apply: { sidebar: false, terminal: false, right: null } };
  return { zen: false, snap: null, apply: snap ?? cur };
}

/** Ajan açılırken (ayrı pencere ya da satır içi) satır içi YZ paneli kapanır; önizleme olduğu gibi kalır. */
export const closeInlineAi = (p: RightPanel): RightPanel => (p === 'ai' ? null : p);

export type AiToggle = 'focus-agent' | 'close' | 'open';
/** YZ düğmesi: ayrı ajan penceresi açıksa ona odaklan (sohbet deposu tek pencerede), açıksa kapat, kapalıysa aç. */
export function aiToggleAction(agentWinOpen: boolean, aiOpen: boolean): AiToggle {
  if (agentWinOpen) return 'focus-agent';
  return aiOpen ? 'close' : 'open';
}

export interface DockInput {
  compactLeft: boolean; vw: number; activityBarVisible: boolean; sidebarShown: boolean; sidebarWidth: number;
  rightPanel: RightPanel; previewWidth: number; aiWidth: number;
}
/** Sağ panel editöre en az 300 px bırakıyorsa yanına dizilir; bırakmıyorsa üstüne biner (true). */
export function isRightPanelOverlay(d: DockInput): boolean {
  const rightW = d.rightPanel === 'preview' ? d.previewWidth : d.aiWidth;
  const need = (d.activityBarVisible ? 56 : 0) + (d.sidebarShown && !d.compactLeft ? d.sidebarWidth + 10 : 0) + Math.min(rightW, Math.round(d.vw * 0.4)) + 300 + 24;
  return d.compactLeft || d.vw < need;
}
