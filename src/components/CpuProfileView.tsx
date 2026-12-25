import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewExtra';
import { CPU_MAX_CHARS, fnKey, parseCpuProfile, shortWhere, type Profile } from '../services/cpuProfile';

// CPU profil yorumlayıcı (SALT OKUNUR, G53): .cpuprofile yerelde okunur ve ayrıştırılır; model/ağ yok. Sonuç düz metin (HTML basılmaz).
type St = { phase: 'load' } | { phase: 'err'; msg: string } | { phase: 'ok'; p: Profile };
const HINT = { hot: 'cpuHintHot', gc: 'cpuHintGc', idle: 'cpuHintIdle', dep: 'cpuHintDep', wide: 'cpuHintWide' } as const;

export const CpuProfileView: React.FC<{ file: string; name: string }> = ({ file, name }) => {
  const [st, setSt] = useState<St>({ phase: 'load' });
  useEffect(() => {
    let live = true;
    void (async () => {
      const r = await window.electronAPI?.readFile(file, { maxBytes: CPU_MAX_CHARS }).catch(() => null);
      if (!live) return;
      if (typeof r !== 'string') return setSt({ phase: 'err', msg: t('cpuErrRead') });
      const p = parseCpuProfile(r);
      setSt(p ? { phase: 'ok', p } : { phase: 'err', msg: t('cpuErrFormat') });
    })();
    return () => { live = false; };
  }, [file]);
  if (st.phase === 'load') return <div className="h-full flex items-center justify-center text-[12.5px] text-zinc-500" aria-busy="true">…</div>;
  if (st.phase === 'err') return <div className="h-full flex items-center justify-center p-6 text-[12.5px] text-zinc-400"><p role="alert">{st.msg}</p></div>;
  const { p } = st;
  const ms = (x: number) => (x >= 1000 ? `${(x / 1000).toFixed(2)} s` : `${x.toFixed(1)} ms`);
  return (
    <div className="h-full overflow-auto text-[12.5px]" data-cpu-profile>
      <div className="px-3 py-2 border-b border-nv-border text-[11px] text-zinc-500" dir="ltr">{name} · {t('cpuInfo').replace('{ms}', ms(p.durationMs)).replace('{n}', String(p.samples))}</div>
      {p.hints.length > 0 && (
        <ul className="px-3 py-2 space-y-1 text-amber-200/90" role="status">{p.hints.map((h) => <li key={h}>• {t(HINT[h as keyof typeof HINT])}</li>)}</ul>
      )}
      {p.truncated && <p className="px-3 py-1 text-amber-300" role="status">{t('cpuTruncated')}</p>}
      <h3 className="px-3 pt-2 text-[11px] uppercase tracking-wide text-zinc-500">{t('cpuTop')}</h3>
      <table className="mx-3 my-2 text-[12px] font-mono border-collapse" dir="ltr">
        <thead><tr>{['cpuColFn', 'cpuColSelf', 'cpuColPct', 'cpuColTotal', 'cpuColWhere'].map((k) => <th key={k} className="text-start px-2 py-1 border-b border-nv-border text-zinc-300 whitespace-nowrap">{t(k as 'cpuColFn')}</th>)}</tr></thead>
        <tbody>{p.top.map((f) => (
          <tr key={fnKey(f)}>
            <td className="px-2 py-0.5 border-b border-nv-border/50 text-zinc-200">{f.name}</td>
            <td className="px-2 py-0.5 border-b border-nv-border/50 text-end">{ms(f.self)}</td>
            <td className="px-2 py-0.5 border-b border-nv-border/50 text-end">%{p.selfPct[fnKey(f)]}</td>
            <td className="px-2 py-0.5 border-b border-nv-border/50 text-end">{ms(f.total)}</td>
            <td className="px-2 py-0.5 border-b border-nv-border/50 text-zinc-500 whitespace-nowrap">{shortWhere(f)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
};
