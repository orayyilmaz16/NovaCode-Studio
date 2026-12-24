import React, { useState, useSyncExternalStore } from 'react';
import { Check, Save, Trash2 } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { useResolvedMode, useSettingValue, useSettingsActions } from '../services/SettingsContext';
import { getCustomPalette, getCustomPaletteVersion, listCustomSlots, setCustomPalette, subscribeCustomPalette } from '../services/palettes';
import { currentSeed, slugThemeName } from '../services/themeIo';

// Ayarlar > Görünüm: tema galerisi. En çok 5 özel tema yuvası (yalnız bu cihazda, localStorage); her yuva tek tıkla uygulanır, geçerli tema yuvaya
// kaydedilir, yuva onaylı silinir. Tema içe aktarma (ThemeIo) da ilk boş yuvaya yazar. Hiçbir tema cihazdan çıkmaz.
const btn = 'flex items-center gap-1 h-7 px-2 rounded text-[11.5px] motion-press disabled:opacity-40';

export const ThemeGallery: React.FC = () => {
  useSyncExternalStore(subscribeCustomPalette, getCustomPaletteVersion);
  const { set } = useSettingsActions();
  const { confirm, dialog } = useConfirm();
  const colorTheme = String(useSettingValue('colorTheme'));
  const mode = useResolvedMode();
  const [name, setName] = useState('');
  const [msg, setMsg] = useState<string>('');
  const slots = listCustomSlots();
  const label = (n: number, nm: string) => nm || t('aipThSlot').replace('{n}', String(n));

  const save = async (id: string, n: number) => {
    const seed = currentSeed(colorTheme, mode, getCustomPalette(colorTheme));
    const had = getCustomPalette(id);
    const nm = slugThemeName(name) || slots[n - 1].name || t('aipThSlot').replace('{n}', String(n));
    if (had && !(await confirm(t('aipThOverwrite').replace('{name}', label(n, slots[n - 1].name))))) return;
    if (setCustomPalette(seed, id, nm)) setMsg(t('aipThSaved').replace('{name}', nm).replace('{slot}', t('aipThSlot').replace('{n}', String(n))));
  };
  const remove = async (id: string, n: number) => {
    const nm = label(n, slots[n - 1].name);
    if (!(await confirm(t('aipThDeleteConfirm').replace('{name}', nm), { danger: true }))) return;
    if (colorTheme === id) set('colorTheme', 'auto'); // silinen etkin tema: varsayılana dön
    setCustomPalette(null, id);
    setMsg('');
  };

  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="th-gal-title">
      <h3 id="th-gal-title" className="text-[13px] text-zinc-100">{t('aipThTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('aipThDesc')}</p>
      <label className="mt-2.5 flex items-center gap-2 text-[12px] text-zinc-400">
        <span className="shrink-0">{t('aipThName')}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={32} spellCheck={false} className="h-7 min-w-0 w-56 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12.5px] px-2" />
      </label>
      <ul className="mt-3 grid grid-cols-2 @lg:grid-cols-3 gap-2" role="list">
        {slots.map((s, i) => {
          const n = i + 1;
          const on = colorTheme === s.id && !!s.palette;
          const p = s.palette;
          return (
            <li key={s.id} className={`rounded-[var(--r-md)] border p-1.5 ${on ? 'border-indigo-500' : 'border-nv-border'}`}>
              <div className="relative flex h-11 overflow-hidden rounded-[var(--r-sm)] border border-black/10" style={p ? { background: p.editor } : undefined} aria-hidden="true">
                {p ? (
                  <>
                    <div className="w-3.5 shrink-0" style={{ background: p.side }} />
                    <div className="flex flex-col justify-center gap-1 px-2 flex-1">
                      <span className="h-1 w-3/5 rounded-full" style={{ background: `#${p.tokens.keyword}` }} />
                      <span className="h-1 w-4/5 rounded-full" style={{ background: `#${p.tokens.string}` }} />
                      <span className="h-1 w-2/5 rounded-full" style={{ background: `#${p.tokens.fn}` }} />
                    </div>
                  </>
                ) : <div className="flex-1 flex items-center justify-center bg-zinc-900 text-[11px] text-zinc-600">{t('aipThEmpty')}</div>}
                {on && <span className="absolute top-1 end-1 size-4 rounded-full bg-indigo-500 flex items-center justify-center"><Check size={11} className="text-white" strokeWidth={3} /></span>}
              </div>
              <div className="mt-1.5 px-0.5 text-[12px] truncate text-zinc-300" title={label(n, s.name)}>{p ? label(n, s.name) : t('aipThSlot').replace('{n}', String(n))}{on ? ` · ${t('aipThActive')}` : ''}</div>
              <div className="mt-1 flex flex-wrap items-center gap-1">
                {p && <button type="button" disabled={on} onClick={() => { set('colorTheme', s.id); setMsg(''); }} className={`${btn} bg-zinc-800 hover:bg-zinc-700 text-zinc-200`}>{t('aipThUse')}</button>}
                <button type="button" onClick={() => void save(s.id, n)} title={t('aipThSave')} aria-label={`${t('aipThSave')}: ${t('aipThSlot').replace('{n}', String(n))}`} className={`${btn} text-zinc-400 hover:text-zinc-100 hover:bg-nv-hover`}><Save size={12} /></button>
                {p && <button type="button" onClick={() => void remove(s.id, n)} title={t('aipThDelete')} aria-label={`${t('aipThDelete')}: ${label(n, s.name)}`} className={`${btn} text-zinc-400 hover:text-rose-300 hover:bg-nv-hover`}><Trash2 size={12} /></button>}
              </div>
            </li>
          );
        })}
      </ul>
      {msg && <p aria-live="polite" className="mt-2 text-[12px] text-emerald-400 break-words">{msg}</p>}
      {dialog}
    </section>
  );
};
