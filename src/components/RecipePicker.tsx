import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { askAssistant } from '../services/aiBridge';

// Toplu yeniden düzenleme tarifleri (G35): arama panelinin "Değiştir" alanını doldurur (yerleşik + .nova/recipes). Tarif hiçbir şey uygulamaz;
// değişiklik mevcut satır satır önizleme + seçim akışından geçer. `prompt` tarifleri yalnız tıklanınca ajana gider (ajan her yazmada onay ister).
export interface RecipeSearch { query: string; replacement: string; regex: boolean; caseSensitive: boolean; wholeWord: boolean; include: string; exclude: string }
type Recipe = { id: string; source: 'builtin' | 'file'; kind: 'search' | 'prompt' | 'structural'; name?: string; description?: string; search?: RecipeSearch; prompt?: string; structural?: { pattern: string; replacement: string } };
const BUILTIN_NAME: Record<string, string> = { 'builtin:trailing-ws': 'rcWs', 'builtin:var-to-const': 'rcVar', 'builtin:callback-to-async': 'rcCb' };

export const RecipePicker: React.FC<{ onFill: (s: RecipeSearch) => void; onStructural?: (s: { pattern: string; replacement: string }) => void }> = ({ onFill, onStructural }) => {
  const api = window.electronAPI?.search;
  const [list, setList] = useState<Recipe[]>([]);
  const [errors, setErrors] = useState(0);
  const [note, setNote] = useState('');
  useEffect(() => { void api?.recipes?.().then((r) => { setList(Array.isArray(r?.recipes) ? r.recipes : []); setErrors(Number(r?.errors) || 0); }).catch(() => {}); }, [api]);
  if (!api?.recipes || !list.length) return null;
  const label = (r: Recipe) => (r.source === 'builtin' ? t(BUILTIN_NAME[r.id] as Parameters<typeof t>[0]) : r.name || r.id) + (r.kind === 'prompt' && r.source === 'file' ? ' (agent)' : '');
  const pick = (id: string) => {
    setNote('');
    const r = list.find((x) => x.id === id);
    if (!r) return;
    if (r.kind === 'search' && r.search) { onFill(r.search); setNote(t('rcSearchHint')); }
    else if (r.kind === 'structural' && r.structural && onStructural) { onStructural(r.structural); setNote(t('rcStructHint')); }
    else if (r.kind === 'prompt' && r.prompt) { askAssistant(r.prompt, 'agent'); setNote(t('rcAgentNote')); }
  };
  return (
    <div data-recipes className="flex flex-col gap-1 min-w-0">
      <select aria-label={t('rcLabel')} defaultValue="" onChange={(e) => { pick(e.target.value); e.target.value = ''; }} className="h-7 rounded bg-transparent border border-nv-border text-[12px] text-zinc-300 px-1 min-w-0">
        <option value="" disabled>{t('rcChoose')}</option>
        {list.map((r) => <option key={r.id} value={r.id} title={r.description || ''}>{r.kind === 'prompt' ? `${t('rcAgent')} · ` : r.kind === 'structural' ? `${t('rcStruct')} · ` : ''}{label(r)}</option>)}
      </select>
      {errors > 0 && <p className="text-[11px] text-amber-300">{t('rcErrors').replace('{n}', String(errors))}</p>}
      {note && <p role="status" className="text-[11px] text-zinc-400">{note}</p>}
    </div>
  );
};
