// Dosya işlemleri: ağacı yenile, oluştur, taşı/yeniden adlandır (açık sekmeleri yeni yola çevirir), çoğalt, sil.
// App.tsx'ten çıkarıldı (22.12.2026); davranış birebir aynı, durum App.tsx'te kalır. Kural: docs/brain/actions/explorer.md
import { useEffect, useRef, useState } from 'react';
import { useEvent } from './useEvent';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { FileItem } from '../types';
import { t } from '../i18n/uiText';
import { languageFromName } from './lang';
import { normPath } from './problems';
import { buildTargetPath, createOnDisk, deleteOnDisk } from './fileOps';
import { createFileMoves } from './useFileMoves';
import { baseName, planUndo, pushUndo, type UndoEntry } from './fileUndo';
import { dropNested, duplicateName, findItem, getAllFiles } from './fileTreeUtils';
import { remapPath } from './appHelpers';
import { COMPARE_DISK_EVENT, compareDiskId, planDiskCompare } from './compareDisk';
import { announce } from './announcer';
import '../i18n/uiTextWorkflow';
import { askConfirm } from './confirmBridge';

interface FileOperationsDeps {
  currentRootPath: string | null;
  files: FileItem[];
  setFiles: Dispatch<SetStateAction<FileItem[]>>;
  setOpenFiles: Dispatch<SetStateAction<FileItem[]>>;
  setActiveFileId: Dispatch<SetStateAction<string | null>>;
  openFilesRef: MutableRefObject<FileItem[]>;
  liveContent: MutableRefObject<Map<string, string>>;
  loadTree: (root: string) => Promise<unknown>;
  refreshGitStatus: () => unknown;
  addLog: (type: 'info' | 'log' | 'warn' | 'error', text: string) => void;
  handleSelectFile: (f: FileItem) => unknown;
  closeTabsNow: (ids: string[], remember?: boolean) => void;
  /** Etkin sekme: "Diskle karşılaştır" komutu (palet) kimlik vermezse bu kullanılır. */
  activeFileId?: string | null;
}

export function useFileOperations(d: FileOperationsDeps) {
  const { currentRootPath, files, setFiles, setOpenFiles, setActiveFileId, openFilesRef, liveContent, loadTree, refreshGitStatus, addLog, handleSelectFile, closeTabsNow } = d;
  const activeIdRef = useRef(d.activeFileId ?? null);
  activeIdRef.current = d.activeFileId ?? null;
  const refreshTree = async () => {
    if (currentRootPath && window.electronAPI) {
      await loadTree(currentRootPath);
      refreshGitStatus();
    }
  };

  const handleCreateFile = async (name: string, isFolder: boolean, parentDir?: string) => {
    if (currentRootPath && window.electronAPI) {
      const api = window.electronAPI;
      // Geri al yalnız gerçekten yeni oluşan öğeyi kaydeder: fs:createFile var olan dosyaya dokunmadan başarı döner, onu çöpe atmamak için önceden bakılır
      const parent = parentDir || currentRootPath;
      const existed = await api.readDirectory(parent).then((l) => l.some((x) => x.name.toLowerCase() === name.split(/[\\/]/)[0].toLowerCase()), () => true);
      const made = await createOnDisk({
        api, rootPath: currentRootPath, parentDir, name, isFolder, addLog, t, refreshTree,
        openCreated: async (targetPath) => {
          const created = getAllFiles(await api.readDirectory(currentRootPath)).find((f) => f.path === targetPath);
          if (created) void handleSelectFile(created);
        },
      });
      if (made && !existed) record({ kind: 'create', to: buildTargetPath(parent, name) });
      return;
    }

    // Mock fallback
    const newItem: FileItem = {
      id: Date.now().toString(),
      name,
      type: isFolder ? 'folder' : 'file',
      language: languageFromName(name),
      content: isFolder ? undefined : `// ${name}\n`,
      children: isFolder ? [] : undefined,
      isOpen: true
    };

    setFiles((prev) => [...prev, newItem]);
    if (!isFolder) {
      setOpenFiles((prev) => [...prev, newItem]);
      setActiveFileId(newItem.id);
    }
  };

  /** Açık sekmeleri (ve bellekteki düzenlemeleri) taşınan/yeniden adlandırılan yola çevirir (B-10: ayırıcıdan bağımsız eşleşme). */
  const remapTabs = (from: string, to: string, newName?: string) => {
    for (const f of openFilesRef.current) {
      if (!f.path) continue;
      const np = remapPath(f.path, from, to);
      if (np === f.path) continue;
      const live = liveContent.current.get(f.id);
      if (live !== undefined) { liveContent.current.set(np, live); liveContent.current.delete(f.id); }
    }
    setOpenFiles((prev) =>
      prev.map((f) => {
        if (!f.path) return f;
        const np = remapPath(f.path, from, to);
        return np === f.path ? f : { ...f, id: np, path: np, name: normPath(np) === normPath(to) && newName ? newName : f.name };
      })
    );
    setActiveFileId((cur) => {
      const f = cur ? openFilesRef.current.find((x) => x.id === cur) : undefined;
      return f?.path ? remapPath(f.path, from, to) : cur;
    });
  };

  // Geri al: son işlemler bellekte (oturum boyunca, çalışma klasörü değişince sıfırlanır); kalıcı kayıt ya da dışarı gönderim yok
  const undoRef = useRef<UndoEntry[]>([]);
  const [undoCount, setUndoCount] = useState(0);
  // Uzak (ssh://) oluşturma/kopya geri alınamaz (sunucuda çöp kutusu yok, kalıcı silme sessizce yapılmaz): kaydedilmez. Taşıma/yeniden adlandırma uzakta da geri alınır.
  const record = (e: UndoEntry) => { if ((e.kind === 'copy' || e.kind === 'create') && e.to.startsWith('ssh://')) return; undoRef.current = pushUndo(undoRef.current, e); setUndoCount(undoRef.current.length); };
  useEffect(() => { undoRef.current = []; setUndoCount(0); }, [currentRootPath]);

  const { handleRename, handleMove } = createFileMoves({ addLog, remapTabs, refreshTree, record });

  const handleDeleteFile = async (id: string) => {
    const file = openFilesRef.current.find(f => f.id === id) || findItem(files, id);
    if (file?.path && window.electronAPI?.deleteItem) {
      const api = window.electronAPI;
      await deleteOnDisk({
        api: { deleteItem: api.deleteItem }, file: { name: file.name, path: file.path }, openFiles: openFilesRef.current,
        confirm: (m) => askConfirm(m, { danger: true }), addLog, t,
        // kaydedilmemiş düzenleme silinen dosyaya ait olduğundan sorulmaz
        closeTabs: (ids) => closeTabsNow(ids, false),
        reloadTree: async () => { if (currentRootPath) await loadTree(currentRootPath); },
        refreshGit: refreshGitStatus,
      });
      return;
    }

    const deleteRecursive = (items: FileItem[]): FileItem[] => {
      return items
        .filter((item) => item.id !== id)
        .map((item) => {
          if (item.children) {
            return { ...item, children: deleteRecursive(item.children) };
          }
          return item;
        });
    };
    setFiles((prev) => deleteRecursive(prev));
    closeTabsNow([id], false);
  };
  /** Öğeyi verilen klasöre kopyalar (ad çakışırsa "ad copy.uzantı"), ağacı yeniler ve dosyaysa yeni kopyayı açar. */
  const copyInto = async (item: FileItem, parent: string) => {
    const api = window.electronAPI;
    if (!item.path || !api?.copyItem) return;
    const sep = (parent.includes('\\') || item.path.includes('\\')) ? '\\' : '/';
    try {
      const siblings = (await api.readDirectory(parent)).map((x) => x.name);
      const isFolder = item.type === 'folder';
      const name = siblings.some((n) => n.toLowerCase() === item.name.toLowerCase()) ? duplicateName(item.name, siblings, isFolder) : item.name;
      const dest = `${parent.replace(/[\\/]+$/, '')}${sep}${name}`;
      const res = await api.copyItem(item.path, dest);
      if (!res.success) { addLog('error', t('expDuplicateFail').replace('{e}', res.error ?? item.name)); return; }
      record({ kind: 'copy', to: dest });
      addLog('info', t('expDuplicateDone').replace('{n}', name));
      await refreshTree();
      if (!isFolder) {
        const created = getAllFiles(await api.readDirectory(currentRootPath ?? parent)).find((f) => f.path === dest);
        if (created) void handleSelectFile(created);
      }
    } catch (e) {
      addLog('error', t('expDuplicateFail').replace('{e}', e instanceof Error ? e.message : item.name));
    }
  };

  /** Çoğalt: öğeyi aynı klasörde kopyalar. */
  const handleDuplicate = async (item: FileItem) => {
    if (!item.path) return;
    const cut = Math.max(item.path.lastIndexOf('/'), item.path.lastIndexOf('\\'));
    await copyInto(item, item.path.slice(0, cut));
  };

  /** Yapıştır: kopyalanan öğeleri hedef klasöre kopyalar, kesilenleri taşır (aynı klasöre kesip yapıştırmak bir şey yapmaz). */
  const handlePaste = async (srcs: FileItem[], mode: 'copy' | 'cut', targetDir: string) => {
    if (!targetDir) return;
    for (const src of dropNested(srcs)) { // sırayla: ad çakışması ve ağaç yenileme yarışmasın
      if (!src.path) continue;
      if (mode === 'cut') {
        const cut = Math.max(src.path.lastIndexOf('/'), src.path.lastIndexOf('\\'));
        if (normPath(src.path.slice(0, cut)) === normPath(targetDir)) continue;
        await handleMove(src.path, targetDir);
        continue;
      }
      await copyInto(src, targetDir);
    }
  };

  /** İçeri aktar: ana sürecin yerel seçicisiyle seçilen dosya/klasörler hedef klasöre kopyalanır; her biri Geri al yığınına yazılır (çöp kutusuna). */
  const handleImport = async (targetDir: string) => {
    const api = window.electronAPI;
    if (!api?.importFiles || !targetDir) return;
    const r = await api.importFiles(targetDir);
    if (!r.success) { addLog('error', t('expImportFail').replace('{e}', r.error ?? '')); return; }
    const copied = r.copied ?? [];
    if (copied.length) {
      for (const to of copied) record({ kind: 'copy', to });
      await refreshTree();
    }
    if (copied.length || r.skipped) addLog(r.skipped ? 'warn' : 'info', t('expImportDone').replace('{n}', String(copied.length)).replace('{s}', String(r.skipped ?? 0)));
  };

  /** Zip'le: seçili öğeler aynı klasörde <ad>.zip olur (var olan ezilmez); Geri al yığınına 'create' olarak yazılır. */
  const handleZip = async (paths: string[]) => {
    const api = window.electronAPI;
    if (!api?.zipItems || !paths.length) return;
    const r = await api.zipItems(paths);
    if (!r.success || !r.path) { addLog('error', t('expZipFail').replace('{e}', r.error ?? '')); return; }
    record({ kind: 'create', to: r.path });
    await refreshTree();
    addLog(r.skipped ? 'warn' : 'info', t('expZipDone').replace('{n}', String(r.count ?? 0)).replace('{s}', String(r.skipped ?? 0)));
  };

  /** Zip'i çıkar: arşivin yanında <ad> klasörüne açılır (var olan ezilmez); zip-slip, bomba ve şifreli arşiv ana süreçte reddedilir. */
  const handleUnzip = async (zipPath: string) => {
    const api = window.electronAPI;
    if (!api?.unzip || !zipPath) return;
    const r = await api.unzip(zipPath);
    if (!r.success || !r.path) { addLog('error', t('expUnzipFail').replace('{e}', r.error ?? '')); return; }
    record({ kind: 'create', to: r.path });
    await refreshTree();
    addLog(r.skipped ? 'warn' : 'info', t('expUnzipDone').replace('{n}', String(r.files ?? 0)).replace('{s}', String(r.skipped ?? 0)));
  };

  /** İki dosyayı karşılaştırır (git dışı): yan yana fark sekmesi açar. Açıkta kaydedilmemiş düzenleme varsa disk yerine o içerik kullanılır. */
  const handleCompare = async (a: FileItem, b: FileItem) => {
    const api = window.electronAPI;
    if (!api || !a.path || !b.path || a.path === b.path) return;
    const read = async (f: FileItem): Promise<{ text: string; note?: 'binary' | 'tooLarge' }> => {
      const live = liveContent.current.get(f.id);
      if (live !== undefined) return { text: live };
      const r = await api.readFile(f.path!);
      if (typeof r === 'string') return { text: r };
      return { text: '', note: r.error === 'binary-file' ? 'binary' : 'tooLarge' };
    };
    try {
      const [ra, rb] = await Promise.all([read(a), read(b)]);
      const note = ra.note ?? rb.note;
      setOpenFiles((prev) => {
        const item: FileItem = {
          id: `diff:compare:${a.path}|${b.path}`,
          name: t('expCompareTitle').replace('{a}', a.name).replace('{b}', b.name),
          type: 'file',
          language: languageFromName(b.name),
          diff: { original: ra.text, modified: rb.text, filePath: b.path!, note },
        };
        return prev.some((f) => f.id === item.id) ? prev.map((f) => (f.id === item.id ? item : f)) : [...prev, item];
      });
      setActiveFileId(`diff:compare:${a.path}|${b.path}`);
    } catch (err) {
      addLog('error', err instanceof Error ? err.message : String(err));
    }
  };

  /** Kaydedilmemiş içerik ↔ diskteki dosya: yan yana fark sekmesi (git gerekmez). Fark yoksa sekme açılmaz, duyurulur. */
  const handleCompareDisk = async (id?: string | null) => {
    const api = window.electronAPI;
    const f = openFilesRef.current.find((x) => x.id === (id ?? activeIdRef.current));
    if (!api || !f || !f.path || f.diff || f.type !== 'file') return;
    const r = await api.readFile(f.path).catch(() => null);
    if (typeof r !== 'string') { addLog('warn', t('wfCompareDiskFail').replace('{n}', f.name)); return; }
    const live = liveContent.current.get(f.id) ?? f.content ?? r;
    const plan = planDiskCompare(r, live);
    if (plan.kind === 'same') { announce(t('wfCompareDiskSame').replace('{n}', f.name)); addLog('info', t('wfCompareDiskSame').replace('{n}', f.name)); return; }
    const did = compareDiskId(f.path);
    const item: FileItem = { id: did, name: t('wfCompareDiskTitle').replace('{n}', f.name), type: 'file', language: languageFromName(f.name), diff: { original: plan.original, modified: plan.modified, filePath: f.path } };
    setOpenFiles((prev) => (prev.some((x) => x.id === did) ? prev.map((x) => (x.id === did ? item : x)) : [...prev, item]));
    setActiveFileId(did);
  };
  const compareDiskRef = useRef(handleCompareDisk);
  compareDiskRef.current = handleCompareDisk;
  useEffect(() => {
    const on = (e: Event) => { void compareDiskRef.current((e as CustomEvent<{ id?: string } | undefined>).detail?.id); };
    window.addEventListener(COMPARE_DISK_EVENT, on);
    return () => window.removeEventListener(COMPARE_DISK_EVENT, on);
  }, []);

  /** Özellikler: boyut, tarih, (klasörse) öğe sayısı çıktı paneline yazılır; yalnız salt okunur üst veri. */
  const handleProperties = async (item: FileItem) => {
    const api = window.electronAPI;
    if (!api || !item.path) return;
    const r = await api.statItem(item.path);
    if (!r.success) { addLog('error', r.error ?? item.name); return; }
    const size = r.size ?? 0;
    const human = size < 1024 ? `${size} B` : size < 1048576 ? `${(size / 1024).toFixed(1)} KB` : `${(size / 1048576).toFixed(1)} MB`;
    const date = r.mtimeMs ? new Date(r.mtimeMs).toLocaleString() : '-';
    const key = r.isDir ? 'expPropsFolder' : 'expPropsFile';
    addLog('info', t(key).replace('{name}', item.name).replace('{size}', human).replace('{date}', date).replace('{n}', String(r.entries ?? 0)));
  };

  /** Son işlemi geri alır: taşıma/yeniden adlandırma geri taşınır (hedef doluysa ana süreç reddeder), kopya çöp kutusuna gider (kalıcı silme yok). */
  const handleUndo = async () => {
    const entry = undoRef.current[undoRef.current.length - 1];
    const api = window.electronAPI;
    if (!entry || !api) return;
    undoRef.current = undoRef.current.slice(0, -1);
    setUndoCount(undoRef.current.length);
    const plan = planUndo(entry);
    const name = baseName(entry.to);
    try {
      if (plan.op === 'rename') {
        const res = await api.renameItem(plan.from, plan.to);
        if (!res.success) { addLog('error', t('expUndoFail').replace('{e}', res.error ?? name)); return; }
        remapTabs(plan.from, plan.to, baseName(plan.to));
      } else {
        const res = await api.deleteItem(plan.path); // varsayılan: çöp kutusu; başarısızsa kalıcı silmeye düşülmez
        if (!res.success) { addLog('error', t('expUndoFail').replace('{e}', res.error ?? name)); return; }
        closeTabsNow([plan.path], false);
      }
      await refreshTree();
      addLog('info', t('expUndone').replace('{a}', name));
    } catch (e) {
      addLog('error', t('expUndoFail').replace('{e}', e instanceof Error ? e.message : name));
    }
  };

  // Gezgin için kararlı (useEvent) sürümler: FileTree memo'lu, her render'da yeni işlev almasın
  const eImport = useEvent((dir: string) => void handleImport(dir));
  const eZip = useEvent((paths: string[]) => void handleZip(paths));
  const eUnzip = useEvent((p: string) => void handleUnzip(p));
  return { refreshTree, handleCreateFile, remapTabs, handleRename, handleMove, handleDeleteFile, handleDuplicate, handlePaste, handleUndo, handleProperties, handleCompare, eImport, eZip, eUnzip, undoCount };
}
