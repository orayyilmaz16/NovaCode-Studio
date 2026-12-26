import React, { useCallback, useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { DEVCONTAINER_PATH, devImageTag, readDevContainer } from '../services/devContainer';

// Geliştirme kapsayıcısı + ajan (G75): Ayarlar > Yapay zekâ. Başlatma tam docker komutu gösterilip onaylanır (ana süreç `confirmed` + güvenilir klasör ister).
// "Ağı kapat" kapsayıcıyı --network none ile başlatır (G14 ağsız kafes). Ana süreç yolu kendisi bilir; arayüz yol göndermez.
type St = { running: boolean; docker: boolean; image?: string; network?: boolean };
const join = (root: string, rel: string) => root.replace(/[\\/]+$/, '') + (root.includes('\\') ? '\\' : '/') + rel.replace(/\//g, root.includes('\\') ? '\\' : '/');
const btn = 'h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11.5px] motion-press disabled:opacity-40';

export const AGENT_NONET_STRICT_KEY = 'nova.agentNoNetStrict'; // katı ağ yok (G14)
export const AGENT_NONET_KEY = 'nova.agentNoNet'; // ağ yok kipi (G14)
export const AgentContainerPanel: React.FC = () => {
  const api = window.electronAPI;
  const { confirm, dialog } = useConfirm();
  const [st, setSt] = useState<St | null>(null);
  const [noNet, setNoNet] = useState(false);
  const [msg, setMsg] = useState('');
  const [cage, setCage] = useState(() => { try { return localStorage.getItem(AGENT_NONET_KEY) === '1'; } catch { return false; } });
  const load = useCallback(() => { void api?.ai?.ctrStatus?.().then((s) => setSt(s)).catch(() => {}); }, [api]);
  useEffect(() => { load(); }, [load]);
  if (!api?.ai?.ctrStatus) return null;
  const start = async () => {
    setMsg('');
    const root = (await api.trust?.status?.().catch(() => null))?.root || '';
    const text = root ? await api.readFile(join(root, DEVCONTAINER_PATH), { maxBytes: 64 * 1024, optional: true }).catch(() => null) : null;
    const cfg = typeof text === 'string' ? readDevContainer(text) : null;
    if (!cfg || 'error' in cfg) { setMsg(t('ctNoConfig')); return; }
    const req = cfg.build ? { image: devImageTag(root), local: true, network: !noNet } : { image: cfg.image, local: false, network: !noNet };
    const plan = await api.ai!.ctrStart!(req);
    if (plan.error !== 'not-confirmed' || !plan.cmd) { setMsg(t('ctErr').replace('{e}', plan.error || '?')); return; }
    if (!(await confirm(t('ctConfirm').replace('{cmd}', plan.cmd)))) return;
    const r = await api.ai!.ctrStart!({ ...req, confirmed: true });
    setMsg(r.ok ? '' : r.error === 'no-docker' ? t('ctNoDocker') : t('ctErr').replace('{e}', r.error || '?'));
    load();
  };
  const [strict, setStrict] = useState(() => { try { return localStorage.getItem(AGENT_NONET_STRICT_KEY) === '1'; } catch { return false; } });
  const toggleStrict = (v: boolean) => { setStrict(v); try { localStorage.setItem(AGENT_NONET_STRICT_KEY, v ? '1' : '0'); } catch { /* yazılamadı */ } };
  const toggleCage = (v: boolean) => { setCage(v); try { localStorage.setItem(AGENT_NONET_KEY, v ? '1' : '0'); } catch { /* yazılamadı */ } };
  const stop = async () => { await api.ai!.ctrStop!(); load(); };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="ct-title" data-agent-container>
      <h3 id="ct-title" className="text-[13px] text-zinc-100">{t('ctTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('ctDesc')}</p>
      <p role="status" className="mt-2 text-[12px] text-zinc-300">{st?.running ? t('ctRunning').replace('{image}', st.image || '').replace('{net}', st.network === false ? t('ctNetOff') : '') : t('ctStopped')}</p>
      {st && !st.docker && !st.running && <p className="mt-1 text-[11.5px] text-zinc-500">{t('ctNoDocker')}</p>}
      {!st?.running && <label className="mt-2 flex items-center gap-2 text-[12px] text-zinc-300"><input type="checkbox" checked={noNet} onChange={(e) => setNoNet(e.target.checked)} />{t('ctNoNet')}</label>}
      <div className="mt-2 flex gap-2">
        {st?.running ? <button type="button" className={btn} onClick={() => void stop()}>{t('ctStop')}</button> : <button type="button" className={btn} disabled={!st?.docker} onClick={() => void start()}>{t('ctStart')}</button>}
      </div>
      <h3 className="mt-5 text-[13px] text-zinc-100">{t('nnTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('nnDesc')}</p>
      <label className="mt-2 flex items-center gap-2 text-[12px] text-zinc-300"><input type="checkbox" checked={cage} onChange={(e) => toggleCage(e.target.checked)} />{t('nnToggle')}</label>
      <label className="mt-1 flex items-center gap-2 text-[12px] text-zinc-300"><input type="checkbox" checked={strict} onChange={(e) => toggleStrict(e.target.checked)} />{t('ctStrict')}</label>
      {msg && <p role="status" className="mt-2 text-[12px] text-amber-300">{msg}</p>}
      {dialog}
    </section>
  );
};
