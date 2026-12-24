import React, { useState } from 'react';
import { ChevronRight, File as FileIcon, Folder } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextEditor';
import { crumbDirPath, crumbEntries, crumbTitle } from '../services/breadcrumbPath';
import { runEditorAction } from '../services/editorBridge';
import { PopupMenu, type MenuItem } from './Menu';

// Gezinti izi: her bölüm bir düğmedir. Klasör bölümü → içeriği menüde (klasöre girilir, dosya açılır); son bölüm (dosya) → Monaco "simgeye git".
// Yalnız yerel çalışma klasörü altında klasör menüsü vardır (uzak/ssh ve çalışma klasörü dışı bölümler düz metindir). Okuma fs:readDir (ana süreçte yol doğrulamalı).
interface Props { crumbs: string[]; rootPath?: string | null; underRoot: boolean; ariaLabel: string; onOpenPath?: (p: string) => void }
interface Pop { x: number; y: number; dir: string; items: MenuItem[] }

export const BreadcrumbBar: React.FC<Props> = ({ crumbs, rootPath, underRoot, ariaLabel, onOpenPath }) => {
  const [pop, setPop] = useState<Pop | null>(null);
  const api = window.electronAPI;

  const openDir = async (dir: string, x: number, y: number) => {
    let items;
    try { items = await api?.readDirectory(dir, { shallow: true }); } catch { items = undefined; }
    if (!items) { setPop(null); return; }
    const { entries, more } = crumbEntries(items, dir);
    const rows: MenuItem[] = entries.map((e) => ({
      label: e.name,
      icon: e.type === 'folder' ? <Folder size={13} className="text-zinc-500" /> : <FileIcon size={13} className="text-zinc-500" />,
      onClick: () => { if (e.type === 'folder') void openDir(e.path, x, y); else onOpenPath?.(e.path); }
    }));
    if (!rows.length) rows.push({ label: t('bcEmpty'), disabled: true });
    if (more > 0) rows.push({ label: t('bcMore').replace('{n}', String(more)), disabled: true });
    setPop({ x, y, dir, items: rows });
  };

  return (
    <div className="flex items-center gap-0.5 h-[22px] shrink-0 px-3 text-[12px] text-zinc-500 bg-nv-editor select-none overflow-hidden whitespace-nowrap" aria-label={ariaLabel} data-breadcrumbs>
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1;
        const dir = crumbDirPath(rootPath, crumbs, i, underRoot);
        const clickable = last ? true : !!dir && !!api?.readDirectory;
        return (
          <React.Fragment key={crumbs.slice(0, i + 1).join('/')}>
            {i > 0 && <ChevronRight size={12} className="shrink-0 text-zinc-600 rtl:rotate-180" />}
            {clickable ? (
              <button
                type="button"
                data-crumb={i}
                title={last ? t('bcSymbols') : t('bcFolder').replace('{name}', c)}
                aria-label={last ? `${c}: ${t('bcSymbols')}` : t('bcFolder').replace('{name}', c)}
                aria-haspopup="menu"
                className={`px-1 rounded hover:bg-nv-hover hover:text-zinc-100 ${last ? 'text-zinc-300' : ''}`}
                onClick={(e) => {
                  const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                  if (last) runEditorAction('editor.action.quickOutline');
                  else if (dir) void openDir(dir, r.left, r.bottom + 2);
                }}
              >{c}</button>
            ) : (
              <span className={`px-1 ${last ? 'text-zinc-300' : ''}`} title={crumbTitle(crumbs, i)}>{c}</span>
            )}
          </React.Fragment>
        );
      })}
      {pop && <PopupMenu x={pop.x} y={pop.y} items={pop.items} onClose={() => setPop(null)} />}
    </div>
  );
};
