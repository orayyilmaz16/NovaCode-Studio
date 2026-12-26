// Kısayol hızlı başvurusu (salt okunur, aranabilir): etkin tuşlar (varsayılan + kullanıcı özelleştirmesi) ve sabit tuşlar gruplanır.
// Saf mantık (React/DOM yok; test Vite SSR ile yükler). Açık/kapalı durumu küçük bir dış depodadır: kısayol işleyicisi,
// menü ve palet App durumuna dokunmadan açar. Veri yalnız bu cihazda; kişisel veri yok. Kural: docs/brain/actions/shortcuts.md
import { COMMANDS, formatCombo, type Bindings, type Overrides } from './keybindings';
import type { TextKey } from '../i18n/uiText';

export type SheetGroupId = 'files' | 'nav' | 'view' | 'edit' | 'run' | 'help';
export const SHEET_GROUPS: { id: SheetGroupId; titleKey: TextKey }[] = [
  { id: 'files', titleKey: 'shGroupFiles' },
  { id: 'nav', titleKey: 'shGroupNav' },
  { id: 'view', titleKey: 'shGroupView' },
  { id: 'edit', titleKey: 'shGroupEdit' },
  { id: 'run', titleKey: 'shGroupRun' },
  { id: 'help', titleKey: 'shGroupHelp' },
];

/** Her komut kimliği tek grupta; yeni komut eklenince buraya da yazılır (test eksikleri yakalar). Editör komutları (scope 'editor') otomatik 'edit'. */
export const GROUP_OF: Record<string, SheetGroupId> = {
  save: 'files', newFile: 'files', openFolder: 'files', openFiles: 'files', closeTab: 'files', reopenTab: 'files', nextTab: 'files', prevTab: 'files', quickOpen: 'files', symbolSearch: 'files',
  commandPalette: 'nav', goLine: 'nav', findInFiles: 'nav', splitRight: 'nav', splitDown: 'nav', focusOtherGroup: 'nav', closeSplit: 'nav', changedNext: 'nav', changedPrev: 'nav',
  extensions: 'view', ai: 'view', problems: 'view', sidebar: 'view', terminal: 'view', settings: 'view', quit: 'view',
  run: 'run',
  keybindings: 'help', shortcutSheet: 'help',
};

/** Sabit (değiştirilemez) tuşlar: etiket anahtarı mevcut sözlüklerden gelir. */
export const FIXED_ROWS: { id: string; combo: string; labelKey: TextKey; group: SheetGroupId }[] = [
  { id: 'fixPalette', combo: 'F1', labelKey: 'cpTitle', group: 'nav' },
  { id: 'fixEsc', combo: 'Escape', labelKey: 'shFixEsc', group: 'help' },
  { id: 'fixRun', combo: 'F5', labelKey: 'mnRun', group: 'run' },
  { id: 'fixStop', combo: 'Shift+F5', labelKey: 'dbgStop', group: 'run' },
  { id: 'fixOver', combo: 'F10', labelKey: 'dbgStepOver', group: 'run' },
  { id: 'fixInto', combo: 'F11', labelKey: 'dbgStepInto', group: 'run' },
  { id: 'fixOut', combo: 'Shift+F11', labelKey: 'dbgStepOut', group: 'run' },
];

export interface SheetRow { id: string; label: string; combo: string | null; custom: boolean; fixed: boolean }
export interface SheetGroup { id: SheetGroupId; titleKey: TextKey; rows: SheetRow[] }

const stripHint = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '');

/** Gruplara ayrılmış satırlar; `q` ad ya da tuşa göre süzer (büyük/küçük harf ve "ctrl shift p" gibi boşluklu yazım fark etmez). Boş gruplar atılır. */
export function buildSheet(bindings: Bindings, overrides: Overrides, label: (k: TextKey) => string, q = ''): SheetGroup[] {
  const needle = q.trim().toLowerCase();
  const squash = (s: string) => s.toLowerCase().replace(/[\s+]/g, '');
  const match = (r: SheetRow) => !needle || r.label.toLowerCase().includes(needle) || (!!r.combo && (squash(formatCombo(r.combo)).includes(squash(needle)) || squash(r.combo).includes(squash(needle))));
  const out: SheetGroup[] = SHEET_GROUPS.map((g) => ({ ...g, rows: [] as SheetRow[] }));
  const by = new Map(out.map((g) => [g.id, g]));
  for (const c of COMMANDS) {
    const gid: SheetGroupId = c.scope === 'editor' ? 'edit' : GROUP_OF[c.id] ?? 'help';
    const row: SheetRow = { id: c.id, label: stripHint(label(c.labelKey)), combo: bindings[c.id] ?? null, custom: c.id in overrides, fixed: false };
    if (match(row)) by.get(gid)!.rows.push(row);
  }
  for (const f of FIXED_ROWS) {
    const row: SheetRow = { id: f.id, label: stripHint(label(f.labelKey)), combo: f.combo, custom: false, fixed: true };
    if (match(row)) by.get(f.group)!.rows.push(row);
  }
  return out.filter((g) => g.rows.length > 0);
}

export const countRows = (groups: SheetGroup[]) => groups.reduce((n, g) => n + g.rows.length, 0);

// ---- Açık/kapalı durumu (dış depo; useSyncExternalStore ile okunur)
export type SheetMode = null | 'sheet' | 'editor';
let mode: SheetMode = null;
const listeners = new Set<() => void>();
const set = (m: SheetMode) => { if (m !== mode) { mode = m; listeners.forEach((l) => l()); } };
export const sheetMode = (): SheetMode => mode;
export const subscribeSheet = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const openShortcutSheet = () => set('sheet');
export const openShortcutEditor = () => set('editor');
export const closeShortcutSheet = () => set(null);
export const toggleShortcutSheet = () => set(mode ? null : 'sheet');
