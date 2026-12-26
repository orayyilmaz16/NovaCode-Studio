import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { NEXT_EDIT_KEY, NEXT_EDIT_MODEL_KEY } from '../services/nextEditMonaco';

// Sonraki düzenleme tahmini (G32) anahtarı: Ayarlar > Yapay zekâ. Varsayılan kapalı; model yok, veri cihazdan çıkmaz.
export const NextEditPanel: React.FC = () => {
  const [on, setOn] = useState(() => { try { return localStorage.getItem(NEXT_EDIT_KEY) === '1'; } catch { return false; } });
  const toggle = (v: boolean) => { setOn(v); try { localStorage.setItem(NEXT_EDIT_KEY, v ? '1' : '0'); } catch { /* yazılamadı */ } };
  const [mdl, setMdl] = useState(() => { try { return localStorage.getItem(NEXT_EDIT_MODEL_KEY) === '1'; } catch { return false; } });
  const toggleModel = (v: boolean) => { setMdl(v); try { localStorage.setItem(NEXT_EDIT_MODEL_KEY, v ? '1' : '0'); } catch { /* yazılamadı */ } };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="ne-title" data-next-edit>
      <h3 id="ne-title" className="text-[13px] text-zinc-100">{t('neTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('neDesc')}</p>
      <label className="mt-2 flex items-center gap-2 text-[12px] text-zinc-300"><input type="checkbox" checked={on} onChange={(e) => toggle(e.target.checked)} />{t('neToggle')}</label>
      <label className="mt-1 flex items-center gap-2 text-[12px] text-zinc-300"><input type="checkbox" checked={mdl} disabled={!on} onChange={(e) => toggleModel(e.target.checked)} />{t('neModel')}</label>
    </section>
  );
};
