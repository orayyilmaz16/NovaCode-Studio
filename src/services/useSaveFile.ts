// Kaydetme ve otomatik kayıt: handleSaveFile (biçimlendir, kırp, yaz, sürüm tutarlılığı) ve gecikmeli/odak kaybında kayıt zamanlayıcıları.
// App.tsx'ten çıkarıldı (22.12.2026); davranış birebir aynı, durum App.tsx'te kalır. Kural: docs/brain/actions/performance.md
import { useEffect, useRef } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { FileItem } from '../types';
import { t } from '../i18n/uiText';
import { track } from './analytics';
import { recordHabit } from './habits';
import { flushEditorChanges, formatActiveDocument } from './editorBridge';
import { invalidateFormatOnly } from './gitFormatOnly';
import { findItem } from './fileTreeUtils';
import { isBinaryViewName, setNodeContent } from './appHelpers';
import { useSettingsEffect } from './SettingsContext';
import { noteSaved } from './announcer';
import { resolveEditorConfig, type EditorConfigProps } from './editorConfig';

/** .editorconfig okuması: yoksa ya da okunamazsa null (ana süreç yol doğrulaması geçerli). */
const readTextOrNull = async (p: string): Promise<string | null> => {
  const r = await window.electronAPI?.readFile?.(p, { maxBytes: 65536, optional: true });
  return typeof r === 'string' ? r : null;
};

// Ayar anahtar grupları (P-13): modül düzeyinde sabit; useSettingsEffect bu dizilere göre yeniden kurulur.
const AUTOSAVE_KEYS = ['autoSave', 'autoSaveDelay'] as const;
const AUTOSAVE_MODE_KEYS = ['autoSave'] as const;

interface SaveFileDeps {
  files: FileItem[];
  setFiles: Dispatch<SetStateAction<FileItem[]>>;
  setOpenFiles: Dispatch<SetStateAction<FileItem[]>>;
  openFiles: FileItem[];
  liveTick: number;
  activeFileId: string | null;
  openFilesRef: MutableRefObject<FileItem[]>;
  liveContent: MutableRefObject<Map<string, string>>;
  recentSaves: MutableRefObject<Map<string, number>>;
  handleSaveFileRef: MutableRefObject<(f: FileItem, manual?: boolean, formatToo?: boolean) => Promise<boolean>>;
  getContent: (f: { id: string; content?: string }) => string;
  getSettings: () => Record<string, unknown>;
  addLog: (type: 'info' | 'log' | 'warn' | 'error', text: string) => void;
  /** Sonradan tanımlanan işlev: değer olarak değil işlev olarak geçer (tanım sırası). */
  refreshGit: () => void;
}

export function useSaveFile(d: SaveFileDeps) {
  const { files, setFiles, setOpenFiles, openFiles, liveTick, activeFileId, openFilesRef, liveContent, recentSaves, handleSaveFileRef, getContent, getSettings, addLog, refreshGit } = d;
  // manual=false: otomatik kayıt/çalıştırma öncesi kayıt; yazarken biçimlendirme yapılmaz (yalnız Ctrl+S, menü, düğme, palet)
  const handleSaveFile = async (file: FileItem, manual = true, formatToo = manual): Promise<boolean> => {
    if (file.diff) return true; // fark sekmesi salt okunur
    if (file.largeView) return true; // büyük dosya görünümü salt okunur: içerik yüklenmediği için asla yazılmaz (boş içerik diski ezmesin)
    if (isBinaryViewName(file.name)) return true; // SQLite/görsel görüntüleyici salt okunur: dosya asla yeniden yazılmaz
    if (manual) { track('file_save'); recordHabit('save'); }
    flushEditorChanges();
    const cur = openFilesRef.current.find((f) => f.id === file.id) ?? file;
    let content = getContent(cur);
    // Kayıtta biçimlendir (Ctrl+S, menü, düğme, pencere odağı kaybı): yalnız etkin sekme (düzenleyici o dosyayı tutar), makul boyutta dosyalar.
    // Diskte olmayan/adsız dosyalarda da çalışır. Aynı metin zaten biçimlendirildiyse tekrar çalışmaz; bozulduysa (metin değiştiyse) sonraki kayıtta yeniden denenir.
    // Sözdizimi hatası/zaman aşımında dosya olduğu gibi kaydedilir. Yazarken çalışan zamanlı otomatik kayıt biçimlendirmez (imleç altındaki metin kaymasın).
    if (formatToo && getSettings().formatOnSave === true && cur.id === activeFileId && content.length <= 1_000_000) {
      const formatted = await formatActiveDocument();
      if (formatted !== null) content = formatted;
    }
    if (cur.path && window.electronAPI?.writeFile) {
      const edited = content; // dönüşümlerden önceki, editördeki sürüm
      // Ayarlara göre kayıt dönüşümleri
      // Proje .editorconfig dosyası varsa ayarın önüne geçer (ED3)
      const ec = await resolveEditorConfig(cur.path, readTextOrNull).catch(() => ({} as EditorConfigProps));
      if (ec.trimTrailingWhitespace ?? (getSettings().trimTrailingWhitespace === true)) content = content.replace(/[ \t]+$/gm, '');
      if ((ec.insertFinalNewline ?? (getSettings().insertFinalNewline === true)) && content && !content.endsWith('\n')) content += '\n';
      recentSaves.current.set(cur.id, Date.now());
      const res = await window.electronAPI.writeFile(cur.path, content);
      recentSaves.current.set(cur.id, Date.now());
      if (!res.success) {
        addLog('error', t('appSaveFail').replace('{e}', res.error ?? ''));
        return false;
      }
      // Yazma sürerken kullanıcı yazdıysa yeni yazılanın üzerine dokunma (B-06): yalnız temel sürüm güncellenir
      flushEditorChanges();
      const now = liveContent.current.get(cur.id);
      const typedMeanwhile = now !== undefined && now !== edited;
      if (!typedMeanwhile) liveContent.current.delete(cur.id);
      setOpenFiles((prev) =>
        prev.map((f) => (f.id === cur.id ? { ...f, content, isModified: typedMeanwhile, missing: false, externalChange: false } : f))
      );
      noteSaved(cur.id); // ekran okuyucu "kaydedildi" duyurusu yalnız gerçek kayıtta (geri alma temizlemesinde değil)
      addLog('info', t('appSaved').replace('{n}', cur.name));
      window.dispatchEvent(new Event('nova:file-saved')); // Test paneli "kaydedince yeniden çalıştır" için dinler
      invalidateFormatOnly(); // kayıttan sonra durum hemen yeniden hesaplanır
      refreshGit();
      return true;
    }
    // Diskte olmayan dosya
    if (findItem(files, cur.id)) {
      setFiles((prev) => setNodeContent(prev, cur.id, content));
      liveContent.current.delete(cur.id);
      setOpenFiles((prev) => prev.map((f) => (f.id === cur.id ? { ...f, content, isModified: false } : f)));
      noteSaved(cur.id);
      addLog('info', t('appSavedLocal').replace('{n}', cur.name));
      return true;
    }
    // Adsız dosya: farklı kaydet penceresi olmadığı için bilgisayara indirilir
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = cur.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    liveContent.current.delete(cur.id);
    setOpenFiles((prev) => prev.map((f) => (f.id === cur.id ? { ...f, content, isModified: false } : f)));
    noteSaved(cur.id);
    addLog('info', t('appDownloaded').replace('{n}', cur.name));
    return true;
  };

  handleSaveFileRef.current = handleSaveFile;

  // Otomatik kayıt: gecikmeyle (yazmayı bırakınca) veya pencere odağını kaybedince
  // (diskte değişmiş/silinmiş dosyalar sessizce ezilmez). Zamanlayıcı; dosya/yazma veya autoSave/autoSaveDelay değişince yeniden kurulur.
  // Gecikme kaydırıcısı App'i yeniden çizmeden zamanlayıcıyı günceller (P-13).
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const armAutoSaveRef = useRef<() => void>(() => {});
  armAutoSaveRef.current = () => {
    clearTimeout(autoSaveTimer.current);
    const cfg = getSettings();
    if (String(cfg.autoSave) !== 'afterDelay') return;
    const dirty = openFilesRef.current.filter((f) => f.isModified && f.path && !f.externalChange && !f.missing);
    if (dirty.length === 0) return;
    autoSaveTimer.current = setTimeout(() => dirty.forEach((f) => void handleSaveFileRef.current(f, false)), Number(cfg.autoSaveDelay));
  };
  useEffect(() => { armAutoSaveRef.current(); }, [openFiles, liveTick]);
  useSettingsEffect(AUTOSAVE_KEYS, () => armAutoSaveRef.current());
  useEffect(() => () => clearTimeout(autoSaveTimer.current), []);
  useSettingsEffect(AUTOSAVE_MODE_KEYS, (s) => {
    if (String(s.autoSave) !== 'onFocusChange') return;
    const onBlur = () => openFilesRef.current.filter((f) => f.isModified && f.path && !f.externalChange && !f.missing).forEach((f) => void handleSaveFileRef.current(f, false, true));
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  });
  return { handleSaveFile };
}
