// Komut paleti: satır ve metin dönüştürme komutları (sırala, yinelenenleri sil, harf/biçim dönüştür). Mantık: textTransforms.ts,
// uygulama: editorBridge.transformActive (tek geri alma adımı). Komut etiketleri t() ile her çağrıda okunur (dil değişince güncel kalır).
import type { PaletteCommand } from '../components/CommandPalette';
import { t } from '../i18n/uiText';
import '../i18n/uiTextEditor';
import '../i18n/uiTextWorkflow';
import '../i18n/uiTextEdExplorer';
import { COMPARE_DISK_EVENT } from './compareDisk';
import { CHANGED_NAV_EVENT } from './changedNav';
import { TAB_SETS_EVENT } from './tabSets';
import { transformActive } from './editorBridge';
import type { TransformId } from './textTransforms';

const COMMANDS: ReadonlyArray<readonly [TransformId, Parameters<typeof t>[0]]> = [
  ['sortAsc', 'edxCmdSortAsc'], ['sortDesc', 'edxCmdSortDesc'], ['unique', 'edxCmdUnique'], ['reverse', 'edxCmdReverse'], ['blank', 'edxCmdBlank'],
  ['upper', 'edxCmdUpper'], ['lower', 'edxCmdLower'], ['title', 'edxCmdTitle'],
  ['camel', 'edxCmdCamel'], ['pascal', 'edxCmdPascal'], ['snake', 'edxCmdSnake'], ['kebab', 'edxCmdKebab'], ['constant', 'edxCmdConstant'],
];

export function editorToolCommands(): PaletteCommand[] {
  const compare: PaletteCommand = { id: 'cmp-disk', label: t('wfCompareDisk'), run: () => { window.dispatchEvent(new CustomEvent(COMPARE_DISK_EVENT)); } };
  const tabSets: PaletteCommand = { id: 'tab-sets', label: t('eeTabSets'), run: () => { window.dispatchEvent(new Event(TAB_SETS_EVENT)); } };
  const nav = (id: 'next' | 'prev', key: 'eeNextChanged' | 'eePrevChanged'): PaletteCommand => ({ id: `changed-${id}`, label: t(key), run: () => { window.dispatchEvent(new CustomEvent(CHANGED_NAV_EVENT, { detail: id })); } });
  return [compare, tabSets, nav('next', 'eeNextChanged'), nav('prev', 'eePrevChanged'), ...COMMANDS.map(([id, key]) => ({ id: `xf-${id}`, label: t(key), run: () => { transformActive(id); } }))];
}
