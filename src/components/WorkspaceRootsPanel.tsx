import React, { useCallback, useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';

// Çoklu klasör çalışma alanı (G69): Ayarlar > Güven. Klasörü ana süreç seçtirir (yol göndermeyiz); ekleme açık onayla; güvenilmeyen klasör için ayrıca güven onayı gerekir.
type Roots = { primary: string; extras: { path: string; name: string; trusted: boolean }[] };
const btn = 'h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11.5px] motion-press disabled:opacity-40';
const REASON = (r?: string) => t('wrErr').replace('{e}', r || '?');

export const WorkspaceRootsPanel: React.FC = () => {
  const api = typeof window === 'undefined' ? undefined : window.electronAPI?.workspaceRoots;
  const { confirm, dialog } = useConfirm();
  const [roots, setRoots] = useState<Roots | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => { void api?.list().then(setRoots).catch(() => {}); }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!api) return null;
  const add = async () => {
    setMsg('');
    const p = await api.pick();
    if (!p.ok) { if (p.error !== 'canceled') setMsg(REASON(p.error)); return; }
    if (!(await confirm(t('wrConfirm').replace('{p}', p.path || '')))) return;
    let trust = false;
    if (!p.trusted) { if (!(await confirm(t('wrTrustAsk')))) return; trust = true; }
    const r = await api.add({ confirmed: true, trust });
    setMsg(r.ok ? '' : REASON(r.reason || r.error)); load();
  };
  const importList = async () => {
    setMsg('');
    const r = await api.importFile();
    if (!r.ok) { setMsg(t('wrNoFile')); return; }
    const okList = (r.folders || []).filter((f) => f.ok);
    if (!okList.length) { setMsg(REASON((r.folders || [])[0]?.reason)); return; }
    if (!(await confirm(t('wrImportAsk').replace('{list}', okList.map((f) => f.path + (f.trusted ? '' : '  ⚠')).join('\n'))))) return;
    const a = await api.importApply({ confirmed: true, trust: okList.some((f) => !f.trusted) });
    setMsg(t('wrImported').replace('{n}', String(a.added ?? 0))); load();
  };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="wr-title" data-workspace-roots>
      <h3 id="wr-title" className="text-[13px] text-zinc-100">{t('wrTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('wrDesc')}</p>
      {roots?.primary && <p dir="ltr" className="mt-2 text-[11.5px] text-zinc-400 font-mono truncate" title={roots.primary}>● {roots.primary}</p>}
      {roots && roots.extras.length === 0 && <p className="mt-1 text-[11.5px] text-zinc-500">{t('wrNone')}</p>}
      <ul className="mt-1 space-y-1">{(roots?.extras ?? []).map((e) => (
        <li key={e.path} className="flex items-center gap-2 text-[12px]">
          <span dir="ltr" className="font-mono text-zinc-300 truncate" title={e.path}>+ {e.path}</span>
          <button type="button" className={btn} onClick={() => { void api.remove({ path: e.path }).then(load); }}>{t('wrRemove')}</button>
        </li>))}</ul>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className={btn} disabled={!roots?.primary} onClick={() => void add()}>{t('wrAdd')}</button>
        <button type="button" className={btn} disabled={!roots?.primary || !roots.extras.length} onClick={() => { void api.exportFile().then((r) => setMsg(r.ok ? t('wrExported') : REASON(r.error))); }}>{t('wrExport')}</button>
        <button type="button" className={btn} disabled={!roots?.primary} onClick={() => void importList()}>{t('wrImport')}</button>
      </div>
      {msg && <p role="status" className="mt-2 text-[12px] text-amber-300">{msg}</p>}
      {dialog}
    </section>
  );
};
