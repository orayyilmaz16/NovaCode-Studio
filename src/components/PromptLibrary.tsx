import { useEffect, useRef, useState } from 'react';
import { BookMarked, Download, FolderInput, Pencil, Trash2, Upload } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAiTools';
import '../i18n/uiTextAiChat';
import { useConfirm } from './ConfirmDialog';
import { COMMAND_ERR_KEY, writeCommand, type CommandItem } from '../services/commandFile';
import { FolderCommands } from './FolderCommands';
import { dropHistory, loadHistory, pushVersion, storeHistory, versionsOf, type PromptHistory } from '../services/promptHistory';
import '../i18n/uiTextAiPreview';
import {
  exportPrompts, importPrompts, newPromptId, removePrompt, setPrompts, slugName, upsertPrompt, usePrompts, MAX_TEXT, type PromptError,
} from '../services/promptLibrary';

// Kayıtlı istem şablonları: sohbet başlığındaki düğmeden açılan küçük pencere. Şablonlar yalnız bu cihazda tutulur (promptLibrary.ts);
// giriş kutusuna "/ad" yazınca çağrılır. Dışa/içe aktarma kullanıcının kendi dosyasıyla yapılır, ağa bir şey gitmez.
const ERR: Record<PromptError, TextKey> = { name: 'axErrName', reserved: 'axErrReserved', text: 'axErrText', dup: 'axErrDup', limit: 'axErrLimit' };
const field = 'w-full rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12.5px] px-2';

interface Props {
  /** Giriş kutusundaki metin: "Girişten al" bunu şablon gövdesi olarak önerir. */
  input: string;
  /** Seçilen şablonun komutunu ("/ad ") giriş kutusuna yazar. */
  onUse: (insert: string) => void;
  btnClass: string;
  /** Açık çalışma klasörü var mı: "klasöre yaz" düğmesi yalnız o zaman etkindir. */
  hasWorkspace?: boolean;
}

export function PromptLibrary({ input, onUse, btnClass, hasWorkspace }: Props) {
  const list = usePrompts();
  const { confirm, dialog, pending } = useConfirm();
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>();
  const [hist, setHist] = useState<PromptHistory>(() => loadHistory());
  const [folderEdit, setFolderEdit] = useState<string | null>(null); // klasördeki komut düzenleniyor (ad sabit)
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!pending && box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !pending) { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [open, pending]);

  const clear = () => { setEditId(undefined); setFolderEdit(null); setName(''); setText(''); };
  const save = () => {
    if (folderEdit) { void saveFolderEdit(); return; }
    const r = upsertPrompt(list, { id: editId, name, text }, Date.now(), newPromptId);
    if (!r.ok) { setMsg({ ok: false, text: t(ERR[r.error]) }); return; }
    const prev = editId ? list.find((x) => x.id === editId) : undefined;
    if (prev && prev.text !== r.item.text) { const h = pushVersion(loadHistory(), prev.id, prev.text, Date.now()); storeHistory(h); setHist(h); } // eski sürüm saklanır (G78)
    setPrompts(r.list);
    setMsg(null);
    clear();
  };
  // Klasördeki komutu güncelle: aynı yazıcı (güvenilen klasör, ad/metin doğrulaması, gizli değer reddi, atomik yazma); var olan dosya için onay sorulur
  const saveFolderEdit = async () => {
    if (!folderEdit) return;
    const r = await writeCommand(window.electronAPI?.ai, folderEdit, text, () => confirm(t('aixOverwrite').replace('{name}', folderEdit)));
    if (r.ok) { setMsg({ ok: true, text: t('aipCmdSaved').replace('{path}', r.rel) }); clear(); }
    else if (r.error !== 'cancelled') setMsg({ ok: false, text: t(COMMAND_ERR_KEY[r.error]) });
  };
  const editFolder = (it: CommandItem) => { setEditId(undefined); setFolderEdit(it.name); setName(it.name); setText(it.text); setMsg(null); };
  const edit = (id: string) => {
    const p = list.find((x) => x.id === id);
    if (!p) return;
    setFolderEdit(null); setEditId(p.id); setName(p.name); setText(p.text); setMsg(null);
  };
  const del = async (id: string, n: string) => {
    if (!(await confirm(t('axDeleteConfirm').replace('{name}', n), { danger: true }))) return;
    setPrompts(removePrompt(list, id));
    { const h = dropHistory(loadHistory(), id); storeHistory(h); setHist(h); } // silinen şablonun geçmişi de silinir
    if (editId === id) clear();
  };
  // Şablonu çalışma klasörüne .nova/commands/<ad>.md olarak yazar (ana süreç doğrular; var olan dosya için onay sorulur)
  const toFolder = async (p: { name: string; text: string }) => {
    const r = await writeCommand(window.electronAPI?.ai, p.name, p.text, () => confirm(t('aixOverwrite').replace('{name}', p.name)));
    if (r.ok) setMsg({ ok: true, text: t('aixToFolderDone').replace('{path}', r.rel) });
    else if (r.error !== 'cancelled') setMsg({ ok: false, text: t(COMMAND_ERR_KEY[r.error]) });
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportPrompts(list)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'nova-prompts.json'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 512 * 1024) { setMsg({ ok: false, text: t('axImportBad') }); return; }
    const r = importPrompts(await f.text(), list, Date.now(), newPromptId);
    if (!r) { setMsg({ ok: false, text: t('axImportBad') }); return; }
    setPrompts(r.list);
    setMsg({ ok: true, text: t('axImported').replace('{n}', String(r.added)).replace('{s}', String(r.skipped)) });
  };

  return (
    <div ref={box} className="relative shrink-0">
      <button type="button" className={btnClass} onClick={() => setOpen((o) => !o)} aria-haspopup="dialog" aria-expanded={open} title={t('axPrompts')} aria-label={t('axPrompts')}><BookMarked size={15} /></button>
      {open && (
        <div role="dialog" aria-label={t('axPrompts')} className="aw-pop float-card absolute end-0 top-full mt-1.5 z-50 w-80 max-w-[85vw] rounded-[var(--r-lg)] border border-nv-border bg-nv-side p-3 space-y-2.5 text-[12.5px]">
          <div className="flex items-center gap-1">
            <span className="flex-1 font-medium text-zinc-100">{t('axPrompts')}</span>
            <button type="button" onClick={download} disabled={!list.length} title={t('axExport')} aria-label={t('axExport')} className="size-6 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 disabled:opacity-40 motion-press"><Download size={13} /></button>
            <button type="button" onClick={() => fileRef.current?.click()} title={t('axImport')} aria-label={t('axImport')} className="size-6 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 motion-press"><Upload size={13} /></button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
          </div>

          {list.length === 0 ? (
            <p className="text-zinc-500 leading-relaxed">{t('axEmpty')}</p>
          ) : (
            <ul className="max-h-44 overflow-y-auto -mx-1">
              {list.map((p) => (
                <li key={p.id} className="group flex items-center gap-1 px-1 rounded hover:bg-nv-hover">
                  <button type="button" onClick={() => { onUse(`/${p.name} `); setOpen(false); }} className="flex-1 min-w-0 text-start py-1" title={p.text.slice(0, 300)}>
                    <span className="block font-mono text-indigo-300 truncate">/{p.name}</span>
                    <span className="block text-[11.5px] text-zinc-500 truncate">{p.text.replace(/\s+/g, ' ')}</span>
                  </button>
                  <button type="button" onClick={() => void toFolder(p)} disabled={!hasWorkspace} title={`${t('aixToFolder')}: ${p.name}`} aria-label={`${t('aixToFolder')}: ${p.name}`} className="size-6 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 disabled:opacity-40 motion-press"><FolderInput size={12} /></button>
                  <button type="button" onClick={() => edit(p.id)} title={t('axEdit')} aria-label={`${t('axEdit')}: ${p.name}`} className="size-6 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 motion-press"><Pencil size={12} /></button>
                  <button type="button" onClick={() => void del(p.id, p.name)} title={t('axDelete')} aria-label={`${t('axDelete')}: ${p.name}`} className="size-6 rounded flex items-center justify-center text-zinc-500 hover:text-rose-300 motion-press"><Trash2 size={12} /></button>
                </li>
              ))}
            </ul>
          )}

          <FolderCommands hasWorkspace={!!hasWorkspace} confirm={confirm} onEdit={editFolder} onMessage={setMsg} />

          <div className="space-y-1.5 border-t border-nv-border pt-2.5">
            {folderEdit && <div className="text-[11.5px] text-indigo-300 font-mono">{t('aipCmdEditing').replace('{name}', folderEdit)}</div>}
            <input value={name} readOnly={!!folderEdit} onChange={(e) => { setName(e.target.value); setMsg(null); }} maxLength={64} spellCheck={false} placeholder={t('axName')} aria-label={t('axName')} className={`${field} h-7`} />
            {name.trim() && slugName(name) !== name.trim() && <div className="text-[11px] text-zinc-500 font-mono">/{slugName(name) || '…'}</div>}
            <textarea value={text} onChange={(e) => { setText(e.target.value); setMsg(null); }} maxLength={MAX_TEXT} rows={4} spellCheck={false} placeholder={t('axBody')} aria-label={t('axBody')} className={`${field} py-1.5 resize-y min-h-16 max-h-48 leading-snug`} />
            {editId && versionsOf(hist, editId).length > 0 && (
              <details data-prompt-history className="text-[11.5px] text-zinc-400">
                <summary className="cursor-pointer select-none">{t('aipHistory')} ({versionsOf(hist, editId).length})</summary>
                <ul className="mt-1 space-y-0.5">
                  {versionsOf(hist, editId).map((v) => (
                    <li key={v.at}><button type="button" onClick={() => { setText(v.text); setMsg(null); }} title={`${t('aipRestore')}\n\n${v.text.slice(0, 300)}`} className="w-full text-start truncate hover:text-zinc-200"><span className="text-zinc-500">{new Date(v.at).toLocaleString()} · </span>{v.text.replace(/\s+/g, ' ').slice(0, 60)}</button></li>
                  ))}
                </ul>
              </details>
            )}
            <p className="text-[11px] text-zinc-500 leading-snug">{t('axVars')}</p>
            <p className="text-[11px] text-zinc-500 leading-snug">{t('aixVarsParams')}</p>
            <p className="text-[11px] text-zinc-500 leading-snug">{t('aipVarsTypes')}</p>
            {msg && <p className={`text-[11.5px] ${msg.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{msg.text}</p>}
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={save} className="h-7 px-2.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px]">{folderEdit ? t('aipCmdSaveEdit') : editId ? t('axUpdate') : t('axSave')}</button>
              {input.trim() && !text && <button type="button" onClick={() => setText(input.trim().slice(0, MAX_TEXT))} className="h-7 px-2 rounded border border-nv-border text-[12px] text-zinc-300 hover:bg-nv-hover">{t('axFromInput')}</button>}
              {(editId || folderEdit || name || text) && <button type="button" onClick={() => { clear(); setMsg(null); }} className="h-7 px-2 rounded text-[12px] text-zinc-400 hover:text-zinc-200">{t('axCancel')}</button>}
            </div>
          </div>
        </div>
      )}
      {dialog}
    </div>
  );
}
