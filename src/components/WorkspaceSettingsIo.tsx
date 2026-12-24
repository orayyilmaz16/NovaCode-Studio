import React, { useState } from 'react';
import { FolderUp, FolderDown } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { useSettingsActions, useSettingsGetter } from '../services/SettingsContext';
import { useTrust } from '../services/trustService';
import { exportWorkspaceSettings, parseWorkspaceSettings, WS_ERR_KEY, type WsError } from '../services/workspaceSettings';
import { DIFF_KIND } from '../services/settingsDiff';

// Ayarlar > Hakkında: değiştirilen ayarları açık klasöre `.nova/settings.json` olarak yaz / klasördeki dosyayı (onayla) uygula.
// Dosyayı ana süreç yazar/okur (yalnız güvenilen klasör); rıza/kimlik/sunucu/anahtar/komut ayarları ne yazılır ne uygulanır (workspaceSettings.ts).
// Uygulama her zaman onaylıdır ve yalnız gerçekten değişecek ayarları içerir. Veri cihazdan çıkmaz.
const btn = 'flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-40 disabled:hover:bg-zinc-800';

export const WorkspaceSettingsIo: React.FC = () => {
  const { confirm, dialog } = useConfirm();
  const { importJson } = useSettingsActions();
  const values = useSettingsGetter();
  const { root, trusted } = useTrust();
  const api = window.electronAPI?.ai;
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fail = (e: string) => setMsg({ ok: false, text: t(WS_ERR_KEY[(e in WS_ERR_KEY ? e : 'unavailable') as WsError]) });
  const ready = !!api?.wsSettingsWrite && !!root && trusted;
  const why = !api?.wsSettingsWrite ? '' : !root ? t('aipWsNeedFolder') : !trusted ? t('aipWsNeedTrust') : '';

  const write = async () => {
    if (!api || busy) return;
    const r = exportWorkspaceSettings(values());
    if (!r.count) { setMsg({ ok: false, text: t('aipWsNone') }); return; }
    setBusy(true);
    try {
      let res = await api.wsSettingsWrite({ text: r.json });
      if (!res.success && res.error === 'exists') {
        if (!(await confirm(t('aipWsOverwrite')))) return;
        res = await api.wsSettingsWrite({ text: r.json, overwrite: true });
      }
      if (!res.success) { fail(res.error); return; }
      setMsg({ ok: true, text: t('aipWsWritten').replace('{n}', String(r.count)).replace('{path}', res.rel) + (r.skipped ? ` ${t('aipWsSkipped').replace('{s}', String(r.skipped))}` : '') });
    } finally { setBusy(false); }
  };

  const apply = async () => {
    if (!api || busy) return;
    setBusy(true);
    try {
      const res = await api.wsSettingsRead();
      if (!res.success) { fail(res.error); return; }
      if (!res.exists) { setMsg({ ok: false, text: t('aipWsMissing') }); return; }
      const base = values();
      const parsed = parseWorkspaceSettings(res.text, base);
      if (!parsed || !parsed.applied) { setMsg({ ok: false, text: t('aipWsBad') }); return; }
      if (!(await confirm(t('aipWsApplyConfirm').replace('{n}', String(parsed.applied))))) return;
      // Yalnız gerçekten değişen (ve izinli) ayarlar yeniden fark dosyasına konur: importJson ek süzgeç uygulamaz, süzgeç burada yapıldı
      const changed: Record<string, unknown> = {};
      for (const k of Object.keys(parsed.merged)) if (parsed.merged[k] !== base[k]) changed[k] = parsed.merged[k];
      const ok = importJson(JSON.stringify({ app: 'novacode-studio', kind: DIFF_KIND, version: 1, values: changed }));
      setMsg(ok ? { ok: true, text: t('aipWsApplied').replace('{n}', String(parsed.applied)) } : { ok: false, text: t('aipWsBad') });
    } finally { setBusy(false); }
  };

  return (
    <section className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="ws-set-title">
      <h3 id="ws-set-title" className="text-[13px] text-zinc-100">{t('aipWsTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('aipWsDesc')}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" disabled={!ready || busy} onClick={() => void write()} className={btn}><FolderUp size={14} />{t('aipWsWrite')}</button>
        <button type="button" disabled={!ready || busy} onClick={() => void apply()} className={btn}><FolderDown size={14} />{t('aipWsApply')}</button>
      </div>
      {why && <p className="mt-2 text-[12px] text-zinc-500">{why}</p>}
      {msg && <p aria-live="polite" className={`mt-2 text-[12px] break-words ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{msg.text}</p>}
      {dialog}
    </section>
  );
};
