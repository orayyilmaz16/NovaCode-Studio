// Bölünmüş görünüm ve sekme grupları: bölme aç/kapat, gruba odaklan, sekmeyi gruptan kapat/seç/sürükleyip bırak.
// App.tsx'ten çıkarıldı (22.12.2026); davranış birebir aynı, durum App.tsx'te kalır. Karar mantığı splitLayout.ts'te.
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { FileItem } from '../types';
import { isPinned } from './pinnedTabs';
import { splitInto, moveToGroup, removeFromGroup, selectInGroup, focusGroup, neighborIn, otherGroup, activeOf, type SplitDir, type SplitState, type GroupId } from './splitLayout';

interface TabGroupDeps {
  splitRef: MutableRefObject<SplitState | null>;
  openFilesRef: MutableRefObject<FileItem[]>;
  closeNextHint: MutableRefObject<string | null>;
  activeFileId: string | null;
  setSplitRaw: Dispatch<SetStateAction<SplitState | null>>;
  setActiveFileId: Dispatch<SetStateAction<string | null>>;
  /** Sonradan tanımlanan işlev: değer olarak değil işlev olarak geçer (tanım sırası). */
  closeTab: (id: string) => Promise<void>;
}

export function useTabGroups(d: TabGroupDeps) {
  const { splitRef, openFilesRef, closeNextHint, activeFileId, setSplitRaw, setActiveFileId, closeTab } = d;
  const doSplit = (dir: SplitDir) => {
    const next = splitInto(splitRef.current, openFilesRef.current.map((f) => f.id), activeFileId, dir);
    if (!next || next === splitRef.current) return;
    setSplitRaw(next);
    setActiveFileId(activeOf(next, next.focus));
  };
  const closeSplitView = () => setSplitRaw(null);
  const focusGroupId = (g: GroupId) => {
    const s0 = splitRef.current;
    if (!s0 || s0.focus === g) return;
    setSplitRaw(focusGroup(s0, g));
    const id = activeOf(s0, g);
    if (id) setActiveFileId(id);
  };
  const focusOtherGroup = () => { const s0 = splitRef.current; if (s0) focusGroupId(otherGroup(s0.focus)); };
  /** Sekmeyi bir gruptan kapatır: dosya öteki grupta da açıksa yalnız bu gruptan çıkar, değilse normal kapatma (kirli onayı dahil). */
  const closeInGroup = (id: string, g: GroupId) => {
    const f = openFilesRef.current.find((x) => x.id === id);
    if (f && isPinned(f)) return; // sabitlenmiş sekme Ctrl+W ile kapanmaz (önce sabitlemeyi kaldır)
    const s0 = splitRef.current;
    if (!s0) { void closeTab(id); return; }
    const here = g === 'a' ? s0.a : s0.b;
    const there = g === 'a' ? s0.b : s0.a;
    if (there.includes(id)) {
      const next = removeFromGroup(s0, id, g);
      setSplitRaw(next);
      if (s0.focus === g && activeFileId === id) { const n = activeOf(next, g); if (n) setActiveFileId(n); }
      return;
    }
    closeNextHint.current = neighborIn(here, id);
    void closeTab(id).finally(() => { closeNextHint.current = null; });
  };
  const selectInGroupTab = (id: string, g: GroupId) => {
    const s0 = splitRef.current;
    if (s0) setSplitRaw(selectInGroup(s0, g, id));
    setActiveFileId(id);
  };
  const dropTab = (id: string, from: GroupId, to: GroupId | 'new-right' | 'new-down') => {
    const s0 = splitRef.current;
    const pool = openFilesRef.current.map((f) => f.id);
    if (!pool.includes(id)) return;
    if (to === 'new-right' || to === 'new-down') {
      if (s0) return;
      const base = splitInto(null, pool, id, to === 'new-right' ? 'row' : 'col');
      if (!base) return;
      setSplitRaw(pool.length > 1 ? removeFromGroup(base, id, 'a') : base);
      setActiveFileId(id);
      return;
    }
    if (!s0) return;
    setSplitRaw(moveToGroup(s0, id, from, to));
    setActiveFileId(id);
  };
  return { doSplit, closeSplitView, focusGroupId, focusOtherGroup, closeInGroup, selectInGroupTab, dropTab };
}
