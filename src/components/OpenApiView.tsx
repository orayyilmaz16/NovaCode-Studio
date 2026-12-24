import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Download, FileText } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewTools';
import { announce } from '../services/announcer';
import { downloadBlob } from '../services/diagramExport';
import { copyViewerText } from '../services/viewerClipboard';
import { filterOps, groupByTag, parseSpec, summarize, toHttpBlock, toHttpFile, type OpInfo, type YamlLoad } from '../services/openapiSpec';
import { JsonTreeView } from './JsonTreeView';
import { Notice } from './CsvView';

// OpenAPI/Swagger önizleme (SALT OKUNUR, yerel): işlemler etiketlere göre, süzgeç, işlem başına ve toplu `.http` kopyalama/indirme.
// Ağ isteği yapılmaz; belge yalnız bu cihazda ayrıştırılır (YAML için js-yaml, JSON_SCHEMA: tarih/özel etiket yok). Kural: docs/brain/actions/preview.md
export const OpenApiView: React.FC<{ text: string; name: string; onClose: () => void }> = ({ text, name, onClose }) => {
  const [load, setLoad] = useState<YamlLoad | null | undefined>(undefined); // undefined = yükleniyor
  const isJson = /\.json$/i.test(name);
  useEffect(() => {
    if (isJson) { setLoad(null); return; }
    let live = true;
    void import('js-yaml').then((m) => { if (live) setLoad(() => (s: string) => m.load(s, { schema: m.JSON_SCHEMA })); });
    return () => { live = false; };
  }, [isJson]);
  const parsed = useMemo(() => (load === undefined ? null : parseSpec(text, load)), [text, load]);
  const sum = useMemo(() => (parsed && parsed.ok ? summarize(parsed.spec) : null), [parsed]);
  const [q, setQ] = useState('');
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const shown = useMemo(() => (sum ? filterOps(sum.ops, q) : []), [sum, q]);
  const groups = useMemo(() => groupByTag(shown), [shown]);

  if (!parsed) return <div className="h-full" aria-busy="true" />;
  if (!parsed.ok) {
    if (parsed.error === 'not-openapi' && isJson) return <JsonTreeView text={text} name={name} onClose={onClose} />;
    return <Notice msg={t(parsed.error === 'too-large' ? 'oaErrTooLarge' : parsed.error === 'parse' ? 'oaErrParse' : 'oaErrNot')} onClose={onClose} />;
  }
  const spec = parsed.spec;
  const copy = async (ops: OpInfo[], file: boolean) => {
    const body = file ? toHttpFile(spec, ops) : toHttpBlock(spec, ops[0]);
    announce((await copyViewerText(body)) ? t('oaCopied').replace('{n}', String(ops.length)) : t('vtCopyFail'));
  };
  const toggle = (tag: string) => setClosed((s) => { const n = new Set(s); if (n.has(tag)) n.delete(tag); else n.add(tag); return n; });
  const base = name.replace(/\.[^.]+$/, '') || 'api';

  return (
    <div className="h-full flex flex-col text-[12.5px]" data-openapi-view>
      <div className="flex flex-wrap items-center gap-2 px-2 py-1.5 border-b border-nv-border">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('oaFilter')} aria-label={t('oaFilter')} spellCheck={false} className="h-7 w-64 px-2 rounded bg-nv-input text-[12px] text-zinc-200 outline-none" />
        <button className="icon-btn" disabled={!shown.length} onClick={() => void copy(shown, true)} title={t('oaCopyAll')} aria-label={t('oaCopyAll')}><Copy size={14} /></button>
        <button className="icon-btn" disabled={!shown.length} onClick={() => downloadBlob(new Blob([toHttpFile(spec, shown)], { type: 'text/plain;charset=utf-8' }), `${base}.http`)} title={t('oaSaveAll')} aria-label={t('oaSaveAll')}><Download size={14} /></button>
        <span className="ms-auto text-[11px] text-zinc-500" aria-live="polite">{t('oaOps').replace('{n}', String(shown.length)).replace('{m}', String(sum!.schemaCount))}</span>
        <span className="text-[11px] text-zinc-500">{t('vwReadOnly')}</span>
        <button className="icon-btn" onClick={onClose} title={t('vwBackToText')} aria-label={t('vwBackToText')}><FileText size={14} /></button>
      </div>
      <div className="flex-1 min-h-0 overflow-auto p-3">
        <h2 className="text-[15px] font-semibold text-zinc-100 break-words">{sum!.title || name} <span className="text-[12px] font-normal text-zinc-500" dir="ltr">v{sum!.version} · OAS {sum!.oas}</span></h2>
        {sum!.description && <p className="mt-1 text-zinc-400 break-words">{sum!.description}</p>}
        {sum!.servers.length > 0 && <p className="mt-1 text-[11.5px] text-zinc-500 font-mono break-all" dir="ltr">{sum!.servers.join('  ·  ')}</p>}
        <p className="mt-1 text-[11px] text-zinc-500">{t('oaNote')}{sum!.truncated ? ` ${t('oaTruncated')}` : ''}</p>
        {!shown.length && <p className="mt-4 text-zinc-500">{t('oaNoOps')}</p>}
        {groups.map((g) => {
          const key = g.tag || '\u0000';
          const open = !closed.has(key);
          return (
            <div key={key} className="mt-3">
              <button type="button" aria-expanded={open} onClick={() => toggle(key)} className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-300 hover:text-zinc-100">
                {open ? <ChevronDown size={14} /> : <ChevronRight size={14} className="rtl:rotate-180" />}{g.tag || t('oaUntagged')} <span className="text-zinc-500 font-normal">({g.ops.length})</span>
              </button>
              {open && (
                <ul className="mt-1 divide-y divide-nv-border border border-nv-border rounded-md">
                  {g.ops.map((o) => (
                    <li key={o.key} className="group flex items-center gap-2 px-2 h-8">
                      <span className="w-14 shrink-0 font-mono text-[11px] text-indigo-300" dir="ltr">{o.method}</span>
                      <span className={`font-mono truncate ${o.deprecated ? 'line-through text-zinc-500' : 'text-zinc-200'}`} dir="ltr" title={o.path}>{o.path}</span>
                      {o.deprecated && <span className="text-[10px] text-zinc-500 shrink-0">{t('oaDeprecated')}</span>}
                      <span className="text-zinc-500 truncate flex-1 min-w-0">{o.summary}</span>
                      <button type="button" className="icon-btn opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100" onClick={() => void copy([o], false)} title={t('oaCopyHttp')} aria-label={`${t('oaCopyHttp')}: ${o.method} ${o.path}`}><Copy size={13} /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
