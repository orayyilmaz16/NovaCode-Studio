// Ayarlar: yalnız varsayılandan FARKLI olanları dışa aktarma ve aynı biçimdeki dosyayı mevcut ayarların üzerine uygulama.
// Gizlilik: kimlik/rıza/sunucu ayarları (analitik rızası, ortak düzenleme adresi ve açık/kapalı durumu, kişisel profil metni), anahtar/token
// adlı ayarlar ve değeri gizli bilgiye benzeyen metin ayarları ASLA yazılmaz (sayısı rapora girer). İçe aktarmada aynı yasak liste yok sayılır:
// rıza ve kimlik ayarları dosyadan gelemez (KVKK). Dosya kullanıcının kendi diskine iner, ağa gitmez. Test: scripts/tests/settings-diff.test.cjs.
import { SCHEMA, DEFAULTS, sanitizeValue, type SettingDef, type SettingValue, type SettingsValues } from './settings';
import { hasSecret } from './secretScan';

/** Dışa aktarılmayan ve içe aktarılmayan ayarlar (rıza + kimlik + sunucu). */
export const NEVER_PORTABLE: ReadonlySet<string> = new Set(['analyticsEnabled', 'collabEnabled', 'collabShowName', 'collabUrl', 'aiPersonaProfile']);
const SECRET_ID = /token|secret|passw|api[_-]?key|credential|auth/i;
export const DIFF_KIND = 'settings-diff';

/** Bu ayar dosyaya yazılabilir mi (kimlik/rıza/gizli adı değil; metin değeri gizli bilgiye benzemiyor)? */
export function portable(def: Pick<SettingDef, 'id' | 'type'>, value: SettingValue): boolean {
  if (NEVER_PORTABLE.has(def.id) || SECRET_ID.test(def.id)) return false;
  if (def.type === 'text' && typeof value === 'string' && hasSecret(value)) return false;
  return true;
}

export interface DiffExport { json: string; count: number; skipped: number }

/** Varsayılandan farklı ve taşınabilir ayarlar JSON olarak; `skipped` = farklı olduğu hâlde gizlilik nedeniyle dışarıda bırakılanlar. */
export function exportDiff(values: SettingsValues, defaults: SettingsValues = DEFAULTS, schema: readonly SettingDef[] = SCHEMA, blocked?: (id: string) => boolean): DiffExport {
  const out: Record<string, SettingValue> = {};
  let skipped = 0;
  for (const d of schema) {
    const v = values[d.id];
    if (v === undefined || v === defaults[d.id]) continue;
    if (!portable(d, v) || blocked?.(d.id)) { skipped++; continue; }
    out[d.id] = v;
  }
  return { json: JSON.stringify({ app: 'novacode-studio', kind: DIFF_KIND, version: 1, values: out }, null, 2), count: Object.keys(out).length, skipped };
}

/** Metin bir "yalnız fark" dosyası mı (içe aktarmada hangi yolun izleneceğini seçer)? */
export function isDiffFile(text: string): boolean {
  try { const j = JSON.parse(String(text ?? '').replace(/^\uFEFF/, '')); return !!j && typeof j === 'object' && (j as { kind?: unknown }).kind === DIFF_KIND; } catch { return false; }
}

/**
 * Fark dosyasını mevcut ayarların üzerine uygular: yalnız şemada olan ve taşınabilir kimlikler alınır, değerler şemaya göre
 * doğrulanır (geçersiz değer atlanır), dosyada olmayan ayarlara dokunulmaz. Geçersiz dosya null.
 */
export function applyDiff(text: string, base: SettingsValues, schema: readonly SettingDef[] = SCHEMA, blocked?: (id: string) => boolean): SettingsValues | null {
  let j: unknown;
  try { j = JSON.parse(String(text ?? '').replace(/^\uFEFF/, '')); } catch { return null; }
  if (!j || typeof j !== 'object' || (j as { kind?: unknown }).kind !== DIFF_KIND) return null;
  const src = (j as { values?: unknown }).values;
  if (!src || typeof src !== 'object' || Array.isArray(src)) return null;
  const rec = src as Record<string, unknown>;
  const out: SettingsValues = { ...base };
  for (const d of schema) {
    if (!Object.prototype.hasOwnProperty.call(rec, d.id) || NEVER_PORTABLE.has(d.id) || SECRET_ID.test(d.id) || blocked?.(d.id)) continue;
    const v = sanitizeValue(d, rec[d.id]);
    if (d.type === 'text' && typeof v === 'string' && hasSecret(v)) continue;
    out[d.id] = v;
  }
  return out;
}
