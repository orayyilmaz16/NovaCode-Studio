import React from 'react';
import { PopupMenu, type MenuItem } from './Menu';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextComp';
import '../i18n/uiTextEditor';
import '../i18n/uiTextWorkflow';
import { COMPARE_DISK_EVENT } from '../services/compareDisk';
import { closeTargets, tabPathText, type CloseMode } from '../services/tabMenu';
import { isPinned, togglePinned, pinnedFirst } from '../services/pinnedTabs';
import { flushEditorChanges } from '../services/editorBridge';
import type { FileItem } from '../types';
import type { GroupId } from '../services/splitLayout';

export interface TabMenuState { file: FileItem; x: number; y: number }

interface Props {
  menu: TabMenuState;
  /** Bu gruptaki açık sekmeler (menü kendi görünür sırasına göre hesaplar). */
  openFiles: FileItem[];
  rootPath?: string | null;
  group: GroupId;
  onCloseTab: (id: string) => void;
  onDropTab?: (id: string, from: GroupId, to: GroupId | 'new-right' | 'new-down') => void;
  onClose: () => void;
}

/** Sekme bağlam menüsü (sağ tık, Menü tuşu ya da Shift+F10): kapatma çeşitleri, yol kopyalama, sabitleme, sağa bölme. */
export const TabContextMenu: React.FC<Props> = ({ menu, openFiles, rootPath, group, onCloseTab, onDropTab, onClose }) => {
  const { file } = menu;
  const ordered = pinnedFirst(openFiles);
  const pin = isPinned(file);
  const targets = (mode: CloseMode) => closeTargets(ordered, file.id, mode, isPinned);
  const closeMany = (mode: CloseMode) => () => {
    flushEditorChanges(); // bekleyen yazımlar işlensin; kaydedilmemiş sekmeler yine de atlanır
    for (const id of targets(mode)) onCloseTab(id);
  };
  const copy = (kind: 'abs' | 'rel') => () => {
    const text = tabPathText(file, rootPath, kind);
    if (text) void navigator.clipboard.writeText(text).catch(() => undefined);
  };
  const bulk = (label: string, mode: CloseMode): MenuItem => ({ label, onClick: closeMany(mode), disabled: targets(mode).length === 0, hint: t('edxNoClosable') });
  const items: MenuItem[] = [
    { label: t('closeTab'), shortcut: 'Ctrl+W', onClick: () => onCloseTab(file.id), disabled: pin },
    bulk(t('edxCloseOthers'), 'others'),
    bulk(t('edxCloseRight'), 'right'),
    bulk(t('edxCloseSaved'), 'saved'),
    { separator: true },
    { label: t('expCopyPath'), onClick: copy('abs'), disabled: !tabPathText(file, rootPath, 'abs') },
    { label: t('expCopyRelPath'), onClick: copy('rel'), disabled: !tabPathText(file, rootPath, 'rel') },
    { label: t('expReveal'), onClick: () => { if (file.path) void window.electronAPI?.revealInFolder(file.path); }, disabled: !file.path || !!file.diff },
    { label: t('wfCompareDisk'), onClick: () => window.dispatchEvent(new CustomEvent(COMPARE_DISK_EVENT, { detail: { id: file.id } })), disabled: !file.path || !!file.diff || !file.isModified, hint: t('wfCompareDiskSame').replace('{n}', file.name) },
    { separator: true },
    { label: pin ? t('edUnpinTab') : t('edPinTab'), onClick: () => { togglePinned(file); } },
    ...(onDropTab ? [{ label: t('cmdSplitRight'), onClick: () => onDropTab(file.id, group, 'new-right') }] : []),
  ];
  return <PopupMenu x={menu.x} y={menu.y} items={items} onClose={onClose} />;
};
