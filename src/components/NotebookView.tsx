import React, { useCallback, useEffect, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { ArrowDown, ArrowUp, Copy, Eraser, FastForward, FileCode, FileDown, FileText, Play, Save, RotateCcw, Square, Trash2 } from 'lucide-react';
import { Markdown } from './Markdown';
import { addFlushHandler } from '../services/editorBridge';
import { t } from '../i18n/uiText';
import '../i18n/uiTextNotebook';
import '../i18n/uiTextDataTools';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewTools';
import { cellOutputsText, notebookToHtml, notebookToMarkdown } from '../services/viewerTools';
import {
  parseNotebook, serializeNotebook, sourceOf, notebookToPython, formatDuration, setSource, insertCell, deleteCell, moveCell, setCellType, setOutputs, clearOutputs, clearCellOutputs, duplicateCell, shownOutputs,
  type Notebook, type NbOutput,
} from '../services/notebook';

// Jupyter defteri (.ipynb) görünümü. İçerik dosya metnidir: her düzenleme serileştirilip onChange ile editör hattına verilir,
// kaydetme/kirli işareti/otomatik kayıt normal dosyalarla aynıdır. Çalıştırma ana süreçteki çekirdekle (electron/dev/notebook-kernel.cjs).
// Çıktılar güvenli gösterilir (yalnız metin ve png/jpeg; html/javascript çizilmez).
interface Props { initial: string; onChange: (text: string) => void; /** Dosya adı (dışa aktarmada varsayılan ad). */ name?: string }

const errText = (code: string) => {
  const k = `nbErr_${code}`;
  const s = t(k as never);
  return s === k ? code : s;
};

export const NotebookView: React.FC<Props> = ({ initial, onChange, name = '' }) => {
  const parsed = useRef(parseNotebook(initial)).current;
  const [nb, setNb] = useState<Notebook | null>(parsed.nb ?? null);
  const [editing, setEditing] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  // Hücre yürütme süresi (yalnız bu oturumda, bellekte; dosyaya yazılmaz): bitenler ms olarak, çalışan hücre canlı sayaçla
  const [took, setTook] = useState<Record<string, number>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => { if (startedAt === null) return; const id = window.setInterval(() => setTick((n) => n + 1), 200); return () => window.clearInterval(id); }, [startedAt]);
  const nbRef = useRef(nb);
  const stopRef = useRef(false);
  nbRef.current = nb;

  // Serileştirme 250 ms bekler (büyük defterde her tuşta JSON üretilmez); kaydetmeden önce ve kapanırken hemen boşaltılır.
  const timer = useRef<number | undefined>(undefined);
  const dirty = useRef(false);
  const lastText = useRef(initial); // en son bildirilen/yüklenen metin: ondan farklı metin dışarıdan (diskten) gelmiştir
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    if (!dirty.current || !nbRef.current) return;
    dirty.current = false;
    lastText.current = serializeNotebook(nbRef.current);
    onChangeRef.current(lastText.current);
  }, []);
  const commit = useCallback((next: Notebook) => {
    nbRef.current = next;
    setNb(next);
    dirty.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 250);
  }, [flush]);

  // Dosya diskte dışarıdan değişince (git, başka araç) ve burada bekleyen düzenleme yoksa defter yeniden yüklenir.
  useEffect(() => {
    if (initial === lastText.current || dirty.current) return;
    lastText.current = initial;
    const p = parseNotebook(initial);
    if (p.nb) { nbRef.current = p.nb; setNb(p.nb); setEditing(new Set()); }
  }, [initial]);

  useEffect(() => {
    const off = addFlushHandler(flush);
    return () => { flush(); off(); stopRef.current = true; };
  }, [flush]);

  if (!nb) return <div className="p-6 text-[12.5px] text-zinc-400">{parsed.error === 'too-large' ? t('nbTooLarge') : parsed.error === 'version' ? t('nbOldVersion') : t('nbInvalid')}</div>;

  const api = window.electronAPI?.notebook;
  const runCell = async (i: number): Promise<boolean> => {
    const cur = nbRef.current;
    const c = cur?.cells[i];
    if (!api || !cur || !c || c.cell_type !== 'code') return true;
    setBusy(i);
    setMsg('');
    const t0 = performance.now();
    setStartedAt(t0);
    const res = await api.run(sourceOf(c));
    setBusy(null);
    setStartedAt(null);
    if (!res.ok) { setMsg(errText(res.error)); return false; }
    setTook((m) => ({ ...m, [String(c.id ?? i)]: performance.now() - t0 }));
    if (nbRef.current) commit(setOutputs(nbRef.current, i, res.outputs as NbOutput[], res.count));
    return !res.outputs.some((o: unknown) => (o as NbOutput).output_type === 'error');
  };
  const units = { ms: t('vwUnitMs'), s: t('vwUnitSec'), m: t('vwUnitMin') };
  const exportPy = async () => {
    const cur = nbRef.current;
    if (!api?.exportPy || !cur) return;
    const r = await api.exportPy(name || 'defter', notebookToPython(cur, name));
    setMsg(r.ok ? t('vwNbExported') : r.error === 'cancelled' ? '' : t('vwNbExportFail'));
  };
  // Markdown / HTML / hücre çıktısı: metin renderer'da üretilir, kayıt yolu yalnız ana sürecin kayıt diyaloğundan gelir. HTML tüm metni kaçışlar ve ayrıca dompurify'dan geçer.
  const exportDoc = async (kind: 'md' | 'html' | 'txt', cellIdx?: number) => {
    const cur = nbRef.current;
    if (!api?.exportDoc || !cur) return;
    let text = '';
    if (kind === 'md') text = notebookToMarkdown(cur, name);
    else if (kind === 'html') {
      const body = DOMPurify.sanitize(notebookToHtml(cur, name), { USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'script', 'form', 'iframe', 'object', 'embed'], ALLOWED_URI_REGEXP: /^data:image\/(?:png|jpeg);base64,/i });
      text = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>${(name || 'notebook').replace(/[<>&"]/g, '')}</title><style>body{font:14px/1.5 sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem}pre{white-space:pre-wrap;background:#f4f4f5;padding:.5rem;border-radius:4px}.out{background:#fff;border-left:3px solid #a1a1aa}.err{color:#b91c1c}img{max-width:100%}</style></head><body>${body}</body></html>`;
    } else text = cellOutputsText(cur, cellIdx ?? -1);
    if (!text.trim()) return;
    const r = await api.exportDoc(name ? (kind === 'txt' ? `${name}-${(cellIdx ?? 0) + 1}` : name) : 'defter', text, kind);
    setMsg(r.ok ? t('vtNbDocSaved') : r.error === 'cancelled' ? '' : t('vtNbDocFail'));
  };
  const runAll = async (from = 0) => {
    stopRef.current = false;
    for (let i = from; i < (nbRef.current?.cells.length ?? 0); i++) {
      if (stopRef.current) break;
      if (nbRef.current?.cells[i].cell_type !== 'code') continue;
      if (!(await runCell(i))) break;
    }
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-3 text-[12.5px]">
      <div className="sticky top-0 z-10 -mx-4 -mt-3 px-4 py-2 mb-2 flex flex-wrap items-center gap-2 bg-nv-editor border-b border-nv-border">
        <button className="icon-btn" onClick={() => void runAll(0)} title={t('nbRunAll')} aria-label={t('nbRunAll')}><Play size={14} /></button>
        <button className="icon-btn" onClick={() => { stopRef.current = true; void api?.stop(); }} title={t('nbStopKernel')} aria-label={t('nbStopKernel')}><Square size={13} /></button>
        <button className="icon-btn" onClick={() => { void api?.restart(); setMsg(''); }} title={t('nbRestart')} aria-label={t('nbRestart')}><RotateCcw size={13} /></button>
        <button className="text-zinc-400 hover:text-zinc-100 px-1" onClick={() => commit(clearOutputs(nb))}>{t('nbClearOutputs')}</button>
        <button className="icon-btn" onClick={() => void exportPy()} title={t('vwNbExportPy')} aria-label={t('vwNbExportPy')}><FileDown size={14} /></button>
        <button className="icon-btn" onClick={() => void exportDoc('md')} title={t('vtNbExportMd')} aria-label={t('vtNbExportMd')}><FileText size={14} /></button>
        <button className="icon-btn" onClick={() => void exportDoc('html')} title={t('vtNbExportHtml')} aria-label={t('vtNbExportHtml')}><FileCode size={14} /></button>
        <span className="text-[11px] text-zinc-500 truncate" title={t('nbOnlyPython')}>{t('nbOnlyPython')}</span>
      </div>
      {msg && <div className="mb-2 p-2 rounded border border-amber-500/40 bg-amber-500/10 text-amber-200">{msg}</div>}
      {nb.cells.map((c, i) => {
        const src = sourceOf(c);
        const isCode = c.cell_type === 'code';
        const shown = isCode ? shownOutputs(c.outputs) : [];
        return (
          <div key={c.id ?? i} className="group mb-3 rounded border border-nv-border bg-nv-side">
            <div className="flex items-start gap-2 p-2">
              <div className="w-10 shrink-0 text-right font-mono text-[11px] text-zinc-500 pt-1">{isCode ? `[${busy === i ? '*' : c.execution_count ?? ' '}]` : ''}</div>
              <div className="flex-1 min-w-0">
                {isCode || editing.has(i) || c.cell_type === 'raw' ? (
                  <textarea
                    value={src}
                    aria-label={isCode ? t('nbCellCode') : t('nbCellText')}
                    spellCheck={false}
                    rows={Math.min(30, Math.max(2, src.split('\n').length))}
                    onChange={(e) => commit(setSource(nb, i, e.target.value))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.ctrlKey || e.shiftKey)) { e.preventDefault(); if (isCode) void runCell(i); else setEditing((s) => { const n = new Set(s); n.delete(i); return n; }); }
                      else if (e.key === 'Tab' && !e.shiftKey) {
                        e.preventDefault();
                        const el = e.currentTarget; const a = el.selectionStart; const b = el.selectionEnd;
                        commit(setSource(nb, i, src.slice(0, a) + '    ' + src.slice(b)));
                        requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = a + 4; });
                      }
                    }}
                    className="w-full resize-none bg-nv-editor border border-nv-border rounded p-2 font-mono text-[12px] leading-snug text-zinc-100 outline-none focus:border-zinc-500"
                  />
                ) : (
                  <div onDoubleClick={() => setEditing((s) => new Set(s).add(i))} title={t('nbEditHint')} className="min-h-[1.5rem] cursor-text">
                    {src.trim() ? <Markdown source={src} /> : <span className="text-zinc-600">{t('nbEditHint')}</span>}
                  </div>
                )}
                {shown.map((o, k) => o.kind === 'image'
                  ? <img key={k} alt={t('nbOutputImage')} src={o.src} className="mt-2 max-w-full bg-white rounded" />
                  : <pre key={k} className={`mt-2 p-2 rounded bg-nv-editor overflow-x-auto font-mono text-[11.5px] whitespace-pre-wrap break-words ${o.err ? 'text-red-300' : 'text-zinc-200'}`}>{o.text}</pre>)}
                {busy === i && <div className="mt-1 text-[11px] text-zinc-500" data-tick={tick}>{t('nbRunning')}{startedAt !== null ? ` · ${formatDuration(performance.now() - startedAt, units)}` : ''}</div>}
                {busy !== i && isCode && took[String(c.id ?? i)] !== undefined && <div className="mt-1 text-[11px] text-zinc-500">{t('vwNbTook').replace('{d}', formatDuration(took[String(c.id ?? i)], units))}</div>}
              </div>
              <div className="shrink-0 flex flex-col gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100">
                {isCode && <button className="icon-btn" onClick={() => void runCell(i)} title={t('nbRun')} aria-label={t('nbRun')}><Play size={13} /></button>}
                {isCode && <button className="icon-btn" onClick={() => void runAll(i)} title={t('dtNbRunBelow')} aria-label={t('dtNbRunBelow')}><FastForward size={13} /></button>}
                {isCode && <button className="icon-btn" onClick={() => void exportDoc('txt', i)} disabled={!shown.some((o) => o.kind === 'text')} title={t('vtNbSaveOutput')} aria-label={t('vtNbSaveOutput')}><Save size={13} /></button>}
                {isCode && <button className="icon-btn" onClick={() => commit(clearCellOutputs(nb, i))} disabled={!(c.outputs?.length)} title={t('dtNbClearCell')} aria-label={t('dtNbClearCell')}><Eraser size={13} /></button>}
                <button className="icon-btn" onClick={() => { setEditing(new Set()); commit(duplicateCell(nb, i)); }} title={t('dtNbDuplicate')} aria-label={t('dtNbDuplicate')}><Copy size={13} /></button>
                <button className="icon-btn" onClick={() => commit(moveCell(nb, i, -1))} title={t('nbMoveUp')} aria-label={t('nbMoveUp')}><ArrowUp size={13} /></button>
                <button className="icon-btn" onClick={() => commit(moveCell(nb, i, 1))} title={t('nbMoveDown')} aria-label={t('nbMoveDown')}><ArrowDown size={13} /></button>
                <button className="icon-btn" onClick={() => commit(setCellType(nb, i, isCode ? 'markdown' : 'code'))} title={isCode ? t('nbToText') : t('nbToCode')} aria-label={isCode ? t('nbToText') : t('nbToCode')}><span className="text-[10px] font-mono">{isCode ? 'M' : '{}'}</span></button>
                <button className="icon-btn" onClick={() => { setEditing(new Set()); commit(deleteCell(nb, i)); }} title={t('nbDelete')} aria-label={t('nbDelete')}><Trash2 size={13} /></button>
              </div>
            </div>
            <div className="flex gap-2 px-2 pb-1 opacity-0 group-hover:opacity-100 text-[11px] text-zinc-500">
              <button className="hover:text-zinc-200" onClick={() => commit(insertCell(nb, i + 1, 'code'))}>{t('nbAddCode')}</button>
              <button className="hover:text-zinc-200" onClick={() => commit(insertCell(nb, i + 1, 'markdown'))}>{t('nbAddText')}</button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
