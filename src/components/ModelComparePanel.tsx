import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { compareModels, cleanQuestion, lineDiff, COMPARE_MAX_QUESTION, type CompareSide } from '../services/modelCompare';

// Yanıt karşılaştırma (G42): Ayarlar > Yapay zekâ. İki kurulu modele aynı soru sırayla sorulur; yan yana gösterilir. Hiçbir şey kaydedilmez/uygulanmaz.
const sel = 'h-8 min-w-0 flex-1 rounded bg-nv-input border border-zinc-700 text-zinc-100 text-[12px] px-2';

export const ModelComparePanel: React.FC<{ models: string[] }> = ({ models }) => {
  const [q, setQ] = useState('');
  const [a, setA] = useState(models[0] ?? '');
  const [b, setB] = useState(models[1] ?? models[0] ?? '');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ a: CompareSide; b: CompareSide } | null>(null);
  const [copied, setCopied] = useState('');
  const ready = !!cleanQuestion(q) && !!a && !!b && a !== b && !busy;
  const run = async () => { setBusy(true); setRes(null); setCopied(''); setRes(await compareModels(q, a, b)); setBusy(false); };
  const copy = async (side: 'a' | 'b', text: string) => { try { await navigator.clipboard.writeText(text); setCopied(side); } catch { /* pano kapalı */ } };
  const d = res && res.a.ok && res.b.ok ? lineDiff(res.a.text, res.b.text) : null;
  return (
    <div className="mt-4 max-w-[560px]" data-model-compare>
      <h4 className="text-[12px] text-zinc-300">{t('mcTitle')}</h4>
      <textarea value={q} onChange={(e) => setQ(e.target.value)} maxLength={COMPARE_MAX_QUESTION} rows={3} aria-label={t('mcQuestion')} placeholder={t('mcQuestion')} className="mt-1 w-full rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12px] p-2" />
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <select value={a} onChange={(e) => setA(e.target.value)} aria-label={t('mcModelA')} className={sel}>{models.map((m) => <option key={m}>{m}</option>)}</select>
        <select value={b} onChange={(e) => setB(e.target.value)} aria-label={t('mcModelB')} className={sel}>{models.map((m) => <option key={m}>{m}</option>)}</select>
        <button type="button" onClick={() => void run()} disabled={!ready} className="h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] disabled:opacity-40">{busy ? t('mcBusy') : t('mcRun')}</button>
      </div>
      {res && (
        <div className="mt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(['a', 'b'] as const).map((k) => { const s = res[k]; return (
              <div key={k} className="rounded border border-zinc-800 p-2 min-w-0" dir="auto">
                <div className="font-mono text-[11px] text-zinc-400 truncate" title={s.model}>{k.toUpperCase()} · {s.model}</div>
                {s.ok ? <><pre className="mt-1 whitespace-pre-wrap break-words text-[12px] text-zinc-200 font-sans">{s.text}</pre>
                  <button type="button" onClick={() => void copy(k, s.text)} className="mt-1 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px]">{copied === k ? t('mcCopied') : t('mcCopy')}</button></>
                  : <p role="status" className="mt-1 text-[12px] text-amber-300">{t('mcFailed')}</p>}
              </div>); })}
          </div>
          {d && <p className="mt-1.5 text-[11px] text-zinc-500">{t('mcSimilar').replace('{p}', String(d.similarity)).replace('{a}', String(d.onlyA.length)).replace('{b}', String(d.onlyB.length))}</p>}
        </div>
      )}
      <p className="mt-1.5 text-[11px] text-zinc-500">{t('mcNote')}</p>
    </div>
  );
};
