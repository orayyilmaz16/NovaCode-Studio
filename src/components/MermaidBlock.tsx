import React, { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import { t } from '../i18n/uiText';
import '../i18n/uiTextTheme'; // pvDiagram* metinleri
import { diagramFileBase, downloadBlob, svgToPng } from '../services/diagramExport';

// Mermaid diyagramı (```mermaid kod çiti). Kütüphane yalnız ilk diyagramda tembel indirilir (açılış yoluna girmez).
// Güvenlik: securityLevel 'strict' + htmlLabels kapalı (etiketler SVG metni; foreignObject yok); çıktı SVG DOMPurify'dan geçer ve <img data:> içinde çizilir,
// yani içindeki hiçbir betik/bağlantı çalışmaz (SVG önizlemesiyle aynı model). Veri cihazdan çıkmaz; ağ isteği yok.
type MermaidApi = typeof import('mermaid').default;
let api: Promise<MermaidApi> | null = null;
let chain: Promise<unknown> = Promise.resolve();
let seq = 0;

const loadMermaid = (): Promise<MermaidApi> => {
  api ??= import('mermaid').then((m) => {
    // htmlLabels tip tanımında yok ama çalışma zamanında okunur: etiketler SVG <text> olsun (foreignObject yok)
    const cfg = { startOnLoad: false, securityLevel: 'strict', theme: 'dark', htmlLabels: false, flowchart: { htmlLabels: false }, fontFamily: 'ui-sans-serif, system-ui, sans-serif' };
    m.default.initialize(cfg as Parameters<typeof m.default.initialize>[0]);
    return m.default;
  });
  return api;
};

// Çizimler sırayla yapılır (mermaid geçici DOM kullanır; paralel çağrılar birbirini bozabilir).
const renderSvg = (code: string): Promise<string> => {
  const run = chain.then(async () => {
    const mermaid = await loadMermaid();
    const { svg } = await mermaid.render(`nv-mmd-${++seq}`, code);
    return DOMPurify.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } });
  });
  chain = run.catch(() => undefined);
  return run;
};

export const MermaidBlock: React.FC<{ code: string }> = ({ code }) => {
  const [state, setState] = useState<{ src?: string; svg?: string; error?: string }>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    setState({});
    const timer = window.setTimeout(() => {
      renderSvg(code).then(
        (svg) => alive && setState({ svg, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` }),
        (e: unknown) => alive && setState({ error: String((e as Error)?.message ?? e).split('\n')[0].slice(0, 200) })
      );
    }, 300); // yazarken her tuşta çizilmesin
    return () => { alive = false; window.clearTimeout(timer); };
  }, [code]);

  if (state.error) {
    return (
      <div className="my-2 p-2 rounded border border-amber-500/40 bg-amber-500/10 text-[11.5px] text-amber-200">
        {t('pvDiagramFail')}: {state.error}
        <pre className="mt-1 text-[11px] font-mono text-zinc-300 overflow-x-auto">{code}</pre>
      </div>
    );
  }
  if (!state.src) return <div className="my-2 text-[11.5px] text-zinc-500">{t('pvDiagramLoading')}</div>;
  const base = diagramFileBase(code);
  const btn = 'px-1.5 h-5 rounded border border-zinc-700 text-[10.5px] text-zinc-400 hover:text-zinc-100 hover:border-zinc-500 disabled:opacity-40';
  return (
    <div className="group/mmd relative my-2">
      <img alt="Mermaid" src={state.src} className="max-w-full bg-zinc-900/60 rounded border border-zinc-800 p-2" />
      <span className="absolute top-1 end-1 hidden group-hover/mmd:flex group-focus-within/mmd:flex gap-1">
        <button type="button" className={btn} aria-label={t('pvDiagramSaveSvg')} title={t('pvDiagramSaveSvg')} onClick={() => state.svg && downloadBlob(new Blob([state.svg], { type: 'image/svg+xml' }), `${base}.svg`)}>SVG</button>
        <button type="button" className={btn} disabled={busy} aria-label={t('pvDiagramSavePng')} title={t('pvDiagramSavePng')}
          onClick={() => { if (!state.svg) return; setBusy(true); void svgToPng(state.svg).then((b) => downloadBlob(b, `${base}.png`)).catch(() => undefined).finally(() => setBusy(false)); }}>PNG</button>
      </span>
    </div>
  );
};
