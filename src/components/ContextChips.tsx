import React, { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiChat';
import { appendMention, suggestFiles, type Why } from '../services/contextSuggest';
import { loadRecent } from '../services/recentFiles';
import { relativeToRoot } from '../services/blame';

// Akıllı bağlam seçici çipleri (G21): yazdığın soruya göre önerilen dosyalar; basınca girişe @yol yazılır (otomatik ekleme yok, içerik gönderilmez).
const WHY: Record<Why, 'ctxWhyImport' | 'ctxWhyName' | 'ctxWhyRecent'> = { import: 'ctxWhyImport', name: 'ctxWhyName', recent: 'ctxWhyRecent' };

export const ContextChips: React.FC<{ input: string; rootPath?: string | null; hasWorkspace: boolean; activeFile?: { path?: string; content?: string } | null; onAdd: (next: string) => void }> = ({ input, rootPath, hasWorkspace, activeFile, onAdd }) => {
  const [files, setFiles] = useState<string[]>([]);
  const want = hasWorkspace && !!rootPath && input.trim().length >= 6 && !/^[/@]/.test(input.trim());
  useEffect(() => {
    if (!want || files.length) return;
    let live = true;
    void window.electronAPI?.search?.files().then((r) => { if (live) setFiles((r.files || []).slice(0, 5000)); }).catch(() => { /* öneri yok */ });
    return () => { live = false; };
  }, [want, files.length, rootPath]);
  const list = useMemo(() => {
    if (!want || !files.length || !rootPath) return [];
    const recent = loadRecent().map((p) => relativeToRoot(rootPath, p)).filter((x): x is string => !!x);
    const activeRel = activeFile?.path ? relativeToRoot(rootPath, activeFile.path) ?? undefined : undefined;
    return suggestFiles({ question: input, activeRel, activeCode: activeFile?.content, files, recent });
  }, [want, files, rootPath, input, activeFile?.path, activeFile?.content]);
  if (!list.length) return null;
  return (
    <div data-context-chips className="flex flex-wrap items-center gap-1 px-2 pt-1.5 text-[11px]" aria-label={t('ctxSuggestTitle')}>
      <span className="text-zinc-500">{t('ctxSuggestTitle')}</span>
      {list.map((s) => (
        <button key={s.path} type="button" onClick={() => onAdd(appendMention(input, s.path))} title={`${s.path} · ${t(WHY[s.why])}`} className="inline-flex items-center gap-1 max-w-[180px] h-5 px-1.5 rounded border border-zinc-700 text-zinc-300 hover:bg-white/[0.06]" dir="ltr">
          <Plus size={10} className="shrink-0" /><span className="truncate">{s.path.split('/').pop()}</span>
        </button>
      ))}
    </div>
  );
};
