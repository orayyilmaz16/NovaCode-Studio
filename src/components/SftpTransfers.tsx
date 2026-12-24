import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownToLine, ArrowUpFromLine, FolderUp, RotateCw, Upload, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextRemoteIo';
import '../i18n/uiTextRemoteXfer';
import { useFocusTrap } from '../services/useFocusTrap';
import { announce } from '../services/announcer';
import { applyTransferEvent, canCancel, canResume, folderCounts, percent, sizeText, transferErrKey } from '../services/sftpTransfer';
import type { SshTransfer } from '../types';

export type SftpRequest = { mode: 'panel' | 'upload' | 'download' | 'downloadFolder'; path?: string };
type Reply = { success: boolean; error?: string; skipped?: { name: string; error: string }[] | { links: number; special: number; secret: number; name: number } };

/**
 * SFTP aktarım penceresi: ilerleme çubuğu + iptal. Yükleme/indirme ana süreçte akışlı yürür (ssh-transfer.cjs);
 * yerel dosya yolu yalnız ana sürecin diyaloğundan gelir. Dosyalar yalnız bu bilgisayar ile seçilen sunucu arasında (şifreli SSH) gider.
 */
export function SftpTransfers({ request, onClose }: { request: SftpRequest; onClose: () => void }) {
  const api = window.electronAPI?.ssh;
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<SshTransfer[]>([]);
  const [note, setNote] = useState('');
  const [root, setRoot] = useState<string | null>(null);
  useFocusTrap(ref, true, onClose);

  useEffect(() => {
    if (!api) return;
    void api.transferList().then((r) => { if (r.success && r.items) setItems((cur) => r.items!.reduce(applyTransferEvent, cur)); }).catch(() => undefined);
    void api.status().then((s) => setRoot(s.active ? s.active.root : null)).catch(() => undefined);
    return api.onEvent((ev) => {
      if (ev.type !== 'transfer') return;
      setItems((cur) => applyTransferEvent(cur, ev));
      if (ev.state === 'done') announce(t('rioXferDone').replace('{n}', ev.name));
      else if (ev.state === 'error') announce(t('rioXferFailed').replace('{n}', ev.name), 'assertive');
      else if (ev.state === 'interrupted') announce(`${ev.name}: ${t('rxfStInterrupted')}`, 'assertive');
    });
  }, [api]);

  const report = useCallback((r: Reply) => {
    if (r.error === 'cancelled') { setNote(''); return; }
    const parts: string[] = [];
    if (!r.success && r.error) parts.push(t(transferErrKey(r.error)));
    if (Array.isArray(r.skipped)) for (const s of r.skipped) parts.push(`${s.name}: ${t(transferErrKey(s.error))}`);
    else if (r.skipped) { const n = r.skipped.links + r.skipped.special + r.skipped.secret + r.skipped.name; if (n > 0) parts.push(t('rxfSkipped').replace('{n}', String(n))); }
    setNote(parts.join(' · '));
  }, []);
  const upload = useCallback(async (dir?: string) => {
    const d = dir || root;
    if (!api || !d) { setNote(t('rioNeedSession')); return; }
    report(await api.transferUpload(d).catch(() => ({ success: false, error: 'transfer-failed' })));
  }, [api, root, report]);
  const uploadFolder = useCallback(async (dir?: string) => {
    const d = dir || root;
    if (!api || !d) { setNote(t('rioNeedSession')); return; }
    report(await api.transferUploadFolder(d).catch(() => ({ success: false, error: 'transfer-failed' })));
  }, [api, root, report]);
  const download = useCallback(async (p: string) => { if (api) report(await api.transferDownload(p).catch(() => ({ success: false, error: 'transfer-failed' }))); }, [api, report]);
  const downloadFolder = useCallback(async (p: string) => { if (api) report(await api.transferDownloadFolder(p).catch(() => ({ success: false, error: 'transfer-failed' }))); }, [api, report]);
  const resume = useCallback(async (id: string) => { if (api) report(await api.transferResume(id).catch(() => ({ success: false, error: 'transfer-failed' }))); }, [api, report]);
  // Sürükle-bırak: yollar preload'da çıkarılır; ana süreç yerel onay penceresi açar (renderer yol göremez/uyduramaz)
  const [over, setOver] = useState(false);
  const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer.types).includes('Files');
  const onDrop = useCallback(async (e: DragEvent) => {
    e.preventDefault(); setOver(false);
    if (!api || !root) { setNote(t('rioNeedSession')); return; }
    if (!e.dataTransfer.files.length) return;
    report(await api.transferDrop(request.mode === 'upload' && request.path ? request.path : root, e.dataTransfer.files).catch(() => ({ success: false, error: 'transfer-failed' })));
  }, [api, root, request, report]);

  // Gezgin bağlam menüsünden gelen istek bir kez otomatik başlar
  const started = useRef(false);
  useEffect(() => {
    if (started.current || !api) return;
    if (request.mode === 'download' && request.path) { started.current = true; void download(request.path); }
    else if (request.mode === 'downloadFolder' && request.path) { started.current = true; void downloadFolder(request.path); }
    else if (request.mode === 'upload' && request.path) { started.current = true; void upload(request.path); }
  }, [api, request, upload, download, downloadFolder]);

  const state = (x: SshTransfer) => (x.state === 'interrupted' ? t('rxfStInterrupted') : x.state === 'running' ? t(x.dir === 'up' ? 'rioXferUp' : 'rioXferDown') : x.state === 'done' ? t('rioStDone') : x.state === 'cancelled' ? t('rioStCancelled') : t('rioStFailed'));

  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 p-3" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="sf-title" className="animate-dialog w-[min(480px,100%)] max-h-full overflow-y-auto rounded-xl border border-nv-border bg-nv-editor p-4 text-zinc-300 float-card">
        <div className="flex items-center gap-2">
          <Upload size={15} className="shrink-0 text-indigo-300" />
          <h2 id="sf-title" className="flex-1 min-w-0 truncate text-[14px] font-medium text-zinc-100">{t('rioXferTitle')}</h2>
          <button type="button" onClick={onClose} aria-label={t('rioClose')} title={t('rioClose')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={14} /></button>
        </div>
        <p className="mt-1 text-[11.5px] leading-snug text-zinc-500">{t('rioXferNote')}</p>
        <div className="mt-3 flex items-center gap-2">
          <button type="button" onClick={() => void upload()} disabled={!root} className="motion-press h-8 px-3 rounded-md text-[12.5px] flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50"><ArrowUpFromLine size={13} />{t('rioUpload')}</button>
          <button type="button" onClick={() => void uploadFolder()} disabled={!root} className="motion-press h-8 px-3 rounded-md text-[12.5px] flex items-center gap-1.5 bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50"><FolderUp size={13} />{t('rxfUploadFolder')}</button>
          {!root && <span className="text-[11.5px] text-zinc-500">{t('rioNeedSession')}</span>}
        </div>
        <div
          role="group" aria-label={t('rxfDropLabel')} data-testid="sftp-drop"
          onDragOver={(e) => { if (hasFiles(e)) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)} onDrop={(e) => void onDrop(e)}
          className={`mt-2 rounded-md border border-dashed px-3 py-2.5 text-center text-[11.5px] leading-snug ${over ? 'border-indigo-400 text-zinc-200' : 'border-nv-border text-zinc-500'}`}
        >{t('rxfDropHint')}</div>
        {note && <p className="mt-2 text-[11.5px] text-amber-300" role="status">{note}</p>}
        <ul className="mt-3 grid gap-1.5" aria-label={t('rioXferTitle')}>
          {items.length === 0 && <li className="text-[12px] text-zinc-600">{t('rioXferEmpty')}</li>}
          {[...items].reverse().map((x) => (
            <li key={x.id} className="rounded-md bg-zinc-800/50 px-2.5 py-2 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                {x.dir === 'up' ? <ArrowUpFromLine size={12} className="shrink-0 text-zinc-500" /> : <ArrowDownToLine size={12} className="shrink-0 text-zinc-500" />}
                <span className="min-w-0 flex-1 truncate text-[12px] text-zinc-100" dir="ltr" title={x.name}>{x.name}</span>
                <span className="shrink-0 text-[11px] text-zinc-500">{state(x)}</span>
                {canResume(x) && <button type="button" onClick={() => void resume(x.id)} className="motion-press h-6 px-2 rounded text-[11px] flex items-center gap-1 bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200"><RotateCw size={11} />{t('rxfResume')}</button>}
                {canCancel(x) && <button type="button" onClick={() => void api?.transferCancel(x.id)} className="motion-press h-6 px-2 rounded text-[11px] bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200">{t('rioCancel')}</button>}
              </div>
              <div className="mt-1.5 h-1 rounded-full bg-zinc-700 overflow-hidden" role="progressbar" aria-label={x.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent(x)} aria-valuetext={`${percent(x)}%`}>
                <div className={`h-full ${x.state === 'error' ? 'bg-rose-400' : 'bg-indigo-400'}`} style={{ width: `${percent(x)}%` }} />
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-500" dir="ltr">
                <span>{sizeText(x.done)} / {sizeText(x.total)}{folderCounts(x) ? ` · ${t('rxfFolderCount').replace('{a}', String(folderCounts(x)!.a)).replace('{b}', String(folderCounts(x)!.b))}` : ''}</span>
                <span>{percent(x)}%</span>
              </div>
              {x.state === 'error' && x.error && <p className="mt-1 text-[11px] text-rose-300">{t(transferErrKey(x.error))}</p>}
            </li>
          ))}
        </ul>
      </div>
    </div>,
    document.body,
  );
}
