import React, { useState } from 'react';
import { PopupMenu, type MenuItem } from './Menu';
import { t } from '../i18n/uiText';
import '../i18n/uiTextEditor';
import { useCursor } from '../services/cursorStore';
import { getIndent, setIndent, detectIndent, convertIndent } from '../services/editorBridge';
import { INDENT_SIZES, indentLabel } from '../services/indentTools';

/**
 * Durum çubuğu girinti göstergesi: belgenin gerçek girintisini ("Boşluklar: 4" / "Sekme boyutu: 4") gösterir.
 * Tıklayınca (ya da Enter/Boşluk) menü açılır: boşluk/sekme, genişlik (2/3/4/8), metni boşluğa/sekmeye çevir, dosyadan algıla.
 * Editör yoksa (ör. fark görünümü) ayar değerini düz metin olarak gösterir.
 */
export const StatusIndent = React.memo(function StatusIndent({ fallbackSize }: { fallbackSize: number }) {
  useCursor(); // belge/imleç değişince yeniden oku (ucuz); girinti değişimi aşağıda elle tazelenir
  const [, bump] = useState(0);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const info = getIndent();
  if (!info) return <span className="status-item hidden @lg:inline-flex">{indentLabel({ insertSpaces: true, tabSize: fallbackSize })}</span>;
  const apply = (fn: () => unknown) => () => { fn(); bump((n) => n + 1); };
  const sizeItem = (n: number): MenuItem => ({ label: t('edxIndWidth').replace('{n}', String(n)), checked: info.tabSize === n, onClick: apply(() => setIndent({ tabSize: n })) });
  const items: MenuItem[] = [
    { label: t('edxIndUseSpaces'), checked: info.insertSpaces, onClick: apply(() => setIndent({ insertSpaces: true })) },
    { label: t('edxIndUseTabs'), checked: !info.insertSpaces, onClick: apply(() => setIndent({ insertSpaces: false })) },
    { separator: true },
    ...INDENT_SIZES.map(sizeItem),
    { separator: true },
    { label: t('edxIndToSpaces'), onClick: apply(() => convertIndent('spaces')) },
    { label: t('edxIndToTabs'), onClick: apply(() => convertIndent('tabs')) },
    { label: t('edxIndDetect'), onClick: apply(() => detectIndent(info)) },
  ];
  const label = indentLabel(info);
  return (
    <>
      <button
        className="status-item hidden @lg:inline-flex"
        aria-haspopup="menu"
        aria-expanded={!!menu}
        title={t('edxIndTip').replace('{k}', label)}
        aria-label={t('edxIndTip').replace('{k}', label)}
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu({ x: r.left, y: r.top - 8 - items.length * 28 }); }}
      >
        {label}
      </button>
      {menu && <PopupMenu x={menu.x} y={Math.max(4, menu.y)} items={items} onClose={() => setMenu(null)} />}
    </>
  );
});
