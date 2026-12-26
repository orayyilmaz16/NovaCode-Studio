import React, { useCallback, useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';

// Paralel ajan oturumları (G26): Ayarlar > Yapay zekâ. Anahtar (yerel) ajan görevlerini ayrı git çalışma ağacında çalıştırır; liste: farkı gör, birleştir, geri al, at.
// Birleştir/geri al/at açık onay ister (ana süreç `confirmed === true` doğrular).
export const AGENT_WORKTREE_KEY = 'nova.agentWorktree';
export const AGENT_DELEGATE_KEY = 'nova.agentDelegate'; // alt görev devri (G27): 0 kapalı, 1–4 eşzamanlı alt ajan sınırı
type Item = { id: string; label: string; branch: string; state: string; files: number; createdAt: number; repo: string };
const btn = 'h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11.5px] motion-press disabled:opacity-40';
const SKEY: Record<string, string> = { running: 'wtSRunning', ready: 'wtSReady', empty: 'wtSEmpty', merged: 'wtSMerged' };
const ERRKEY: Record<string, string> = { 'merge-conflict': 'wtConflict', 'main-dirty': 'wtMainDirty', 'main-busy': 'wtMainDirty', 'head-moved': 'wtMainDirty' };

export const AgentWorktreePanel: React.FC = () => {
  const api = window.electronAPI?.ai;
  const { confirm, dialog } = useConfirm();
  const [on, setOn] = useState(() => { try { return localStorage.getItem(AGENT_WORKTREE_KEY) === '1'; } catch { return false; } });
  const [dg, setDg] = useState(() => { try { const n = Number(localStorage.getItem(AGENT_DELEGATE_KEY)); return n >= 1 && n <= 4 ? Math.round(n) : 0; } catch { return 0; } });
  const [items, setItems] = useState<Item[]>([]);
  const [diff, setDiff] = useState<{ id: string; text: string } | null>(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => { void api?.wtList?.().then((l) => setItems(Array.isArray(l) ? l : [])).catch(() => {}); }, [api]);
  useEffect(() => { load(); const id = window.setInterval(load, 4000); return () => window.clearInterval(id); }, [load]);
  if (!api?.wtList) return null;
  const toggle = (v: boolean) => { setOn(v); try { localStorage.setItem(AGENT_WORKTREE_KEY, v ? '1' : '0'); } catch { /* yazılamadı */ } };
  const setDelegate = (n: number) => { setDg(n); try { localStorage.setItem(AGENT_DELEGATE_KEY, String(n)); } catch { /* yazılamadı */ } };
  const show = async (id: string) => { const r = await api.wtPreview!(id); setDiff({ id, text: r.ok ? `${r.stat ?? ''}\n${r.diff ?? ''}` : t('wtFailedAct') }); };
  const act = async (id: string, action: 'merge' | 'undo' | 'discard') => {
    if (!(await confirm(t(action === 'merge' ? 'wtConfirmMerge' : action === 'undo' ? 'wtConfirmUndo' : 'wtConfirmDiscard')))) return;
    const r = await api.wtAct!({ id, action, confirmed: true });
    setMsg(r.ok ? t('wtOk') : t((ERRKEY[r.error ?? ''] ?? 'wtFailedAct') as Parameters<typeof t>[0]));
    setDiff(null); load();
  };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="wt-title" data-agent-worktree>
      <h3 id="wt-title" className="text-[13px] text-zinc-100">{t('wtTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('wtDesc')}</p>
      <label className="mt-2 flex items-center gap-2 text-[12px] text-zinc-300"><input type="checkbox" checked={on} onChange={(e) => toggle(e.target.checked)} />{t('wtToggle')}</label>
      <h3 className="mt-5 text-[13px] text-zinc-100">{t('dgTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('dgDesc')}</p>
      <select aria-label={t('dgTitle')} value={dg} onChange={(e) => setDelegate(Number(e.target.value))} className="mt-2 h-8 rounded bg-zinc-900 border border-nv-border px-2 text-[12px] text-zinc-200">
        <option value={0}>{t('dgOff')}</option>
        {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{t('dgN').replace('{n}', String(n))}</option>)}
      </select>
      {items.length === 0 ? <p className="mt-2 text-[11.5px] text-zinc-500">{t('wtEmpty')}</p> : (
        <ul className="mt-2 space-y-1.5">{items.map((i) => (
          <li key={i.id} className="text-[12px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-zinc-200 truncate max-w-[240px]" title={i.label}>{i.label || i.branch}</span>
              <span className="text-zinc-500">{t('wtState').replace('{s}', t((SKEY[i.state] ?? 'wtSOther') as Parameters<typeof t>[0])).replace('{n}', String(i.files))}</span>
              {i.state === 'ready' && <><button type="button" className={btn} onClick={() => void show(i.id)}>{t('wtDiff')}</button><button type="button" className={btn} onClick={() => void act(i.id, 'merge')}>{t('wtMerge')}</button></>}
              {i.state === 'merged' && <button type="button" className={btn} onClick={() => void act(i.id, 'undo')}>{t('wtUndo')}</button>}
              {i.state !== 'running' && <button type="button" className={btn} onClick={() => void act(i.id, 'discard')}>{t('wtDiscard')}</button>}
            </div>
            {diff?.id === i.id && <pre dir="ltr" className="mt-1 max-h-56 overflow-auto rounded bg-zinc-900 p-2 text-[11px] text-zinc-300 whitespace-pre-wrap break-words">{diff.text}</pre>}
          </li>
        ))}</ul>
      )}
      {msg && <p role="status" className="mt-2 text-[12px] text-zinc-400">{msg}</p>}
      {dialog}
    </section>
  );
};
