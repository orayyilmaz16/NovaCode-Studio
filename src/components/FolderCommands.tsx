import { useCallback, useEffect, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { deleteCommand, type CommandItem } from '../services/commandFile';

// Komut yöneticisi: açık klasördeki .nova/commands/*.md dosyalarını listeler; düzenle (şablon formuna yükler) ve sil (onaylı).
// Dosyaları ana süreç okur/siler (yalnız düz dosyalar; silme yalnız güvenilen klasörde). Veri cihazdan çıkmaz.
interface Props {
  hasWorkspace: boolean;
  confirm: (message: string, opts?: { danger?: boolean }) => Promise<boolean>;
  /** Düzenlemek için seçilen komut ad + metniyle forma yüklenir. */
  onEdit: (item: CommandItem) => void;
  onMessage: (m: { ok: boolean; text: string } | null) => void;
}

export function FolderCommands({ hasWorkspace, confirm, onEdit, onMessage }: Props) {
  const api = window.electronAPI?.ai;
  const [items, setItems] = useState<CommandItem[]>([]);
  const [trusted, setTrusted] = useState(false);
  const load = useCallback(async () => {
    if (!api?.commandList || !hasWorkspace) { setItems([]); return; }
    try { const r = await api.commandList(); setItems(r.items); setTrusted(r.trusted); } catch { setItems([]); }
  }, [api, hasWorkspace]);
  useEffect(() => {
    void load();
    window.addEventListener('nova:commands-changed', load);
    return () => window.removeEventListener('nova:commands-changed', load);
  }, [load]);
  if (!api?.commandList) return null;

  const del = async (it: CommandItem) => {
    const r = await deleteCommand(api, it.name, () => confirm(t('aipCmdDeleteConfirm').replace('{name}', it.name), { danger: true }));
    if (r.ok) onMessage({ ok: true, text: t('aipCmdDeleted').replace('{path}', r.rel) });
    else if (r.error !== 'cancelled') onMessage({ ok: false, text: r.error === 'untrusted' ? t('aipCmdUntrusted') : t('aipCmdFail') });
  };
  const act = 'size-6 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 disabled:opacity-40 motion-press';
  return (
    <div className="border-t border-nv-border pt-2.5" aria-labelledby="fc-title">
      <div id="fc-title" className="font-medium text-zinc-100">{t('aipCmdTitle')}</div>
      {!hasWorkspace ? <p className="mt-1 text-zinc-500 leading-relaxed">{t('aipCmdNoWs')}</p>
        : items.length === 0 ? <p className="mt-1 text-zinc-500 leading-relaxed">{t('aipCmdEmpty')}</p>
          : (
            <>
              {!trusted && <p className="mt-1 text-[11.5px] text-amber-300 leading-snug">{t('aipCmdUntrusted')}</p>}
              <ul className="mt-1 max-h-36 overflow-y-auto -mx-1">
                {items.map((it) => (
                  <li key={it.name} className="flex items-center gap-1 px-1 rounded hover:bg-nv-hover">
                    <div className="flex-1 min-w-0 py-1" title={it.editable ? it.text.slice(0, 300) : t('aipCmdNotEditable')}>
                      <span className="block font-mono text-indigo-300 truncate">/{it.name}</span>
                      <span className="block text-[11.5px] text-zinc-500 truncate">{it.text.replace(/\s+/g, ' ')}</span>
                    </div>
                    <button type="button" disabled={!it.editable || !trusted} onClick={() => onEdit(it)} title={it.editable ? t('axEdit') : t('aipCmdNotEditable')} aria-label={`${t('axEdit')}: ${it.name}`} className={act}><Pencil size={12} /></button>
                    <button type="button" disabled={!trusted} onClick={() => void del(it)} title={t('axDelete')} aria-label={`${t('axDelete')}: ${it.name}`} className={`${act} hover:text-rose-300`}><Trash2 size={12} /></button>
                  </li>
                ))}
              </ul>
            </>
          )}
    </div>
  );
}
