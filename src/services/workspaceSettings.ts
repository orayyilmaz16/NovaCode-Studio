// Çalışma alanı ayarı (<klasör>/.nova/settings.json): "yalnız değişenler" biçimini klasöre yazma ve klasörden okuyup uygulama (renderer tarafı).
// Güvenlik: dosyayı klonlanmış bir depo da taşıyabilir; bu yüzden OKUMA tarafı şemadan doğrular (settingsDiff.applyDiff: bilinmeyen kimlik atılır, değer
// şemaya göre temizlenir) ve ek olarak kimlik/rıza/sunucu/anahtar adlı ayarları, komut çalıştıran ayarları (çalıştırma komutları, kabuk, ajan özerkliği,
// komut izni), yapay zekâ talimat metinlerini (istem enjeksiyonu) ve eklenti/güncelleme ayarlarını HİÇ yazmaz ve HİÇ uygulamaz. Uygulama her zaman
// kullanıcı onayıyla ve yalnız güvenilen klasörde yapılır. Veri yerel diskte kalır. Test: scripts/tests/workspace-settings.test.cjs.
import { SCHEMA, DEFAULTS, type SettingsValues } from './settings';
import { applyDiff, exportDiff, isDiffFile, type DiffExport } from './settingsDiff';

/** Çalışma alanı dosyasında asla bulunmayacak ayar kimlikleri (kimlik/rıza/sunucu/anahtar adları ayrıca settingsDiff.ts'te engellenir). */
export const WS_BLOCKED = /^(runCommand|defaultShell|aiAllowCommands|aiAgentAutonomy|aiPersona|aiAskInstructions|aiAgentInstructions|collab|analytics|update|ext|whatsNewOnUpdate)/;
export const isWorkspaceBlocked = (id: string): boolean => WS_BLOCKED.test(id);

/** Varsayılandan farklı ve çalışma alanına yazılabilir ayarlar; `skipped` = farklı olup gizlilik/güvenlik nedeniyle dışarıda kalanlar. */
export function exportWorkspaceSettings(values: SettingsValues): DiffExport {
  return exportDiff(values, DEFAULTS, SCHEMA, isWorkspaceBlocked);
}

/** Dosya metnini mevcut ayarların üzerine uygular. Geçersizse null; `applied` = gerçekten değişen ayar sayısı. */
export function parseWorkspaceSettings(text: string, base: SettingsValues): { merged: SettingsValues; applied: number } | null {
  if (!isDiffFile(text)) return null;
  const merged = applyDiff(text, base, SCHEMA, isWorkspaceBlocked);
  if (!merged) return null;
  let applied = 0;
  for (const d of SCHEMA) if (merged[d.id] !== base[d.id]) applied++;
  return { merged, applied };
}

export type WsError = 'no-workspace' | 'untrusted' | 'bad-text' | 'bad-dir' | 'bad-target' | 'exists' | 'write-failed' | 'read-failed' | 'unavailable';
/** Hata kodu → metin anahtarı (uiTextAiPreview). */
export const WS_ERR_KEY = {
  'no-workspace': 'aipWsNeedFolder', untrusted: 'aipWsNeedTrust', 'bad-text': 'aipWsBad', 'bad-dir': 'aipWsFail', 'bad-target': 'aipWsFail',
  exists: 'aipWsFail', 'write-failed': 'aipWsFail', 'read-failed': 'aipWsFail', unavailable: 'aipWsFail',
} as const satisfies Record<WsError, string>;
