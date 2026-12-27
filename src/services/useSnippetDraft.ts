import { useCallback, useEffect, useState } from 'react';
import { SNIPPET_DRAFT_EVENT, type SnippetEntry } from './snippetFromSelection';

export type Draft = { name: string; entry: SnippetEntry } | null;

/** Düzenleyiciden gelen "seçimi snippet'e dönüştür" isteğini dinler: taslağı saklar ve `open` ile Snippet penceresini açtırır. */
export function useSnippetDraft(open: () => void): { draft: Draft; clear: () => void } {
  const [draft, setDraft] = useState<Draft>(null);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<Draft>).detail;
      if (d && typeof d.name === 'string' && d.entry) { setDraft(d); open(); }
    };
    window.addEventListener(SNIPPET_DRAFT_EVENT, on);
    return () => window.removeEventListener(SNIPPET_DRAFT_EVENT, on);
  }, [open]);
  const clear = useCallback(() => setDraft(null), []);
  return { draft, clear };
}
