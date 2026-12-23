import React, { useRef, useState } from 'react';
import { ListChecks } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextGitExtras';
import { PopupMenu, type MenuItem } from './Menu';
import { applyCommitType, COMMIT_TYPES, detectCommitType, insertTemplate, type CommitType } from '../services/commitType';

/**
 * Commit kutusunda "tür ve şablon" menüsü: Conventional Commits türünü ilk satıra uygular (varsa değiştirir) ve depodaki `commit.template`
 * dosyasını ekler. Şablon yalnız yerel dosyadan okunur (ana süreç: yol depo/ev klasörü içinde, 16 KB sınırı); hiçbir yere gönderilmez.
 */
interface Props {
  repo: string;
  message: string;
  disabled?: boolean;
  onChange: (next: string) => void;
}

const TYPE_KEY = {
  feat: 'gxTypeFeat', fix: 'gxTypeFix', docs: 'gxTypeDocs', style: 'gxTypeStyle', refactor: 'gxTypeRefactor', perf: 'gxTypePerf',
  test: 'gxTypeTest', build: 'gxTypeBuild', ci: 'gxTypeCi', chore: 'gxTypeChore', revert: 'gxTypeRevert'
} as const satisfies Record<CommitType, string>;

export const CommitTemplateButton: React.FC<Props> = ({ repo, message, disabled, onChange }) => {
  const btn = useRef<HTMLButtonElement>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; template: string | null } | null>(null);

  const openMenu = async () => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    let template = '';
    try { template = (await window.electronAPI?.gitCommitTemplate?.(repo))?.template ?? ''; } catch { /* şablon okunamadı: yalnız türler */ }
    setMenu({ x: Math.max(4, r.right - 300), y: r.bottom + 4, template });
  };

  const current = detectCommitType(message);
  const items: MenuItem[] = menu ? [
    ...COMMIT_TYPES.map((type): MenuItem => ({ label: t(TYPE_KEY[type]), checked: current === type, onClick: () => onChange(applyCommitType(message, type)) })),
    { separator: true },
    { label: t('gxTemplateProject'), disabled: !menu.template, hint: menu.template ? undefined : t('gxTemplateNone'), onClick: () => onChange(insertTemplate(message, menu.template ?? '')) }
  ] : [];

  return (
    <>
      <button ref={btn} type="button" disabled={disabled} title={t('gxTemplate')} aria-label={t('gxTemplate')} aria-haspopup="menu" aria-expanded={!!menu}
        onClick={() => void openMenu()}
        className="p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 motion-press disabled:opacity-40 disabled:hover:bg-transparent">
        <ListChecks size={14} />
      </button>
      {menu && <PopupMenu x={menu.x} y={menu.y} items={items} onClose={() => setMenu(null)} />}
    </>
  );
};

export default CommitTemplateButton;
