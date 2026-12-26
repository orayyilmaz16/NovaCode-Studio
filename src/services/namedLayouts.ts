// Adlandırılmış düzenler (G67): panel yerleşimi (kenar çubuğu + sekmesi, alt terminal, sağ panel) adla kaydedilir ve komut paletinden geçilir.
// Yalnız bu cihazda (localStorage), yalnız yerleşim bayrakları: dosya yolu/içerik/kişisel veri yok. Hazır düzenler: odak, inceleme, hata ayıklama.
// Sekme grupları ve bölünmüş editör kapsam dışı (bkz. aksiyon notu). Test: named-layouts.test.cjs
import type { RightPanel, SidebarTab } from './panelLayout';

export interface LayoutDef { sidebar: boolean; tab: SidebarTab; terminal: boolean; termMax: boolean; right: RightPanel }
export const LAYOUTS_KEY = 'nova.layouts.v1';
export const MAX_LAYOUTS = 20;
export const MAX_NAME = 30;
export const APPLY_EVENT = 'nova:layout-apply';
export const SAVE_EVENT = 'nova:layout-save';
export const DELETE_EVENT = 'nova:layout-delete';

export const PRESETS: Record<'focus' | 'review' | 'debug', LayoutDef> = {
  focus: { sidebar: false, tab: 'files', terminal: false, termMax: false, right: null },
  review: { sidebar: true, tab: 'git', terminal: false, termMax: false, right: null },
  debug: { sidebar: true, tab: 'debug', terminal: true, termMax: false, right: null },
};

const TABS: readonly string[] = ['files', 'search', 'git', 'extensions', 'debug', 'mcp'];
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);

/** Saklı değeri doğrular; bozuk alanlar güvenli varsayılana düşer. */
export function sanitizeLayout(raw: unknown): LayoutDef | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  return {
    sidebar: bool(o.sidebar, true),
    tab: typeof o.tab === 'string' && TABS.includes(o.tab) ? (o.tab as SidebarTab) : 'files',
    terminal: bool(o.terminal, false),
    termMax: bool(o.termMax, false),
    right: o.right === 'ai' || o.right === 'preview' ? o.right : null,
  };
}

/** Ad: tek satır, kırpılmış, ≤30; boşsa null. */
export const cleanName = (n: unknown): string | null => { const s = typeof n === 'string' ? n.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME) : ''; return s && s !== '__proto__' ? s : null; };

export function loadLayouts(storage: Pick<Storage, 'getItem'> = window.localStorage): Record<string, LayoutDef> {
  const out: Record<string, LayoutDef> = {};
  try {
    const j = JSON.parse(storage.getItem(LAYOUTS_KEY) || '{}');
    if (j && typeof j === 'object' && !Array.isArray(j)) {
      for (const [k, v] of Object.entries(j)) { const n = cleanName(k); const l = sanitizeLayout(v); if (n && l && Object.keys(out).length < MAX_LAYOUTS) out[n] = l; }
    }
  } catch { /* bozuk: boş */ }
  return out;
}

export function saveLayouts(map: Record<string, LayoutDef>, storage: Pick<Storage, 'setItem'> = window.localStorage): void {
  try { storage.setItem(LAYOUTS_KEY, JSON.stringify(map)); } catch { /* dolu/engelli: sessiz */ }
}

/** Boş ilk "Düzen N" adı. */
export function nextName(map: Record<string, LayoutDef>, base = 'Düzen'): string {
  for (let i = 1; i <= MAX_LAYOUTS + 1; i++) { const n = `${base} ${i}`; if (!(n in map)) return n; }
  return `${base} ${MAX_LAYOUTS + 1}`;
}

/** Ekle/güncelle; sınır dolu ve ad yeniyse reddeder (null). */
export function withLayout(map: Record<string, LayoutDef>, name: string, def: LayoutDef): Record<string, LayoutDef> | null {
  if (!(name in map) && Object.keys(map).length >= MAX_LAYOUTS) return null;
  return { ...map, [name]: def };
}

export function withoutLayout(map: Record<string, LayoutDef>, name: string): Record<string, LayoutDef> {
  const { [name]: _gone, ...rest } = map; void _gone; return rest;
}

/** Ad → düzen: hazır düzen anahtarı ('preset:focus') ya da kayıtlı ad. */
export function resolveLayout(key: string, map: Record<string, LayoutDef>): LayoutDef | null {
  if (key.startsWith('preset:')) { const p = key.slice(7); return p === 'focus' || p === 'review' || p === 'debug' ? PRESETS[p] : null; }
  return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : null;
}

export const applyLayout = (key: string) => window.dispatchEvent(new CustomEvent(APPLY_EVENT, { detail: key }));
export const saveCurrentLayout = (name?: string) => window.dispatchEvent(new CustomEvent(SAVE_EVENT, { detail: name ?? '' }));
export const deleteLayout = (name: string) => window.dispatchEvent(new CustomEvent(DELETE_EVENT, { detail: name }));
