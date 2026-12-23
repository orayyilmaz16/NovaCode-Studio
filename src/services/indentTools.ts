// Girinti göstergesi yardımcıları (saf). Editör bağlantısı: editorBridge.getIndent / setIndent / detectIndent / convertIndent.
import { t } from '../i18n/uiText';
import '../i18n/uiTextEditor';

export interface IndentInfo { insertSpaces: boolean; tabSize: number }

/** Menüde sunulan girinti genişlikleri. */
export const INDENT_SIZES: readonly number[] = [2, 3, 4, 8];

/** Durum çubuğu metni: "Boşluklar: 4" ya da "Sekme boyutu: 4". */
export function indentLabel(i: IndentInfo): string {
  return t(i.insertSpaces ? 'edxIndSpaces' : 'edxIndTabs').replace('{n}', String(i.tabSize));
}
