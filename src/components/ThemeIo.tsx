import React, { useRef, useState } from 'react';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { Download, Pencil, RotateCcw, Upload } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAiChat';
import '../i18n/uiTextAiTools'; // axCancel
import { useResolvedMode, useSettingValue, useSettingsActions } from '../services/SettingsContext';
import { getCustomPalette, setCustomPalette, firstFreeSlot, getCustomName, listCustomSlots, CUSTOM_PALETTE_ID, type PaletteSeed } from '../services/palettes';
import { SURFACE_KEYS, THEME_MAX_BYTES, TOKEN_KEYS_UI, checkPalette, colorContrast, currentSeed, exportTheme, parseTheme, setPaletteColor, themeFileName, type PaletteColorKey, type ThemeError } from '../services/themeIo';

// Ayarlar > Görünüm: temayı JSON dosyasına dışa aktar, dosyadan içe aktar. İçe aktarılan tema ÖNCE uygulanmadan önizlenir
// (küçük sahte editör, temanın gerçek renkleriyle); doğrulamadan geçerse "Özel tema olarak uygula" ile saklanır ve seçilir.
// Bozuk/uygunsuz dosya güvenle reddedilir, uygulamaya dokunmaz. Her şey cihaz içindedir (themeIo.ts).
const ERR: Record<ThemeError, TextKey> = { json: 'thErrJson', kind: 'thErrKind', size: 'thErrSize', name: 'thErrName', color: 'thErrColor', mode: 'thErrMode', contrast: 'thErrContrast' };
const btn = 'flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press';

const MockEditor: React.FC<{ p: PaletteSeed; label: string }> = ({ p, label }) => {
  const k = p.tokens;
  const c = (hex: string) => ({ color: `#${hex}` });
  return (
    <div role="img" aria-label={label} className="flex h-[104px] overflow-hidden rounded-[var(--r-md)] border border-black/10 font-mono text-[11px] leading-[1.5]" style={{ background: p.editor, color: p.fg }}>
      <div className="w-9 shrink-0" style={{ background: p.side }} />
      <div className="min-w-0 flex-1 overflow-hidden whitespace-pre px-2.5 py-1.5">
        <div style={c(k.comment)}>{'// greet'}</div>
        <div><span style={c(k.keyword)}>function</span> <span style={c(k.fn)}>greet</span>(<span style={c(k.variable)}>name</span>: <span style={c(k.type)}>string</span>) {'{'}</div>
        <div>{'  '}<span style={c(k.keyword)}>return</span> <span style={c(k.string)}>{'"Hello, "'}</span> + <span style={c(k.variable)}>name</span> + <span style={c(k.number)}>42</span>;</div>
        <div>{'}'}<span className="ms-0.5 inline-block h-[1.1em] w-[2px] align-middle" style={{ background: p.accent }} /></div>
      </div>
    </div>
  );
};

export const ThemeIo: React.FC = () => {
  const { set } = useSettingsActions();
  const { confirm, dialog } = useConfirm();
  const [slot, setSlot] = useState<string>(CUSTOM_PALETTE_ID);
  const colorTheme = useSettingValue('colorTheme');
  const mode = useResolvedMode();
  const fileRef = useRef<HTMLInputElement>(null);
  const [cand, setCand] = useState<{ name: string; palette: PaletteSeed; weak: number; weakAccent: boolean; edit?: boolean; base?: PaletteSeed } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const doExport = () => {
    const seed = currentSeed(colorTheme, mode, getCustomPalette(String(colorTheme)));
    const name = typeof colorTheme === 'string' && colorTheme !== 'auto' ? colorTheme : 'nova';
    const url = URL.createObjectURL(new Blob([exportTheme(name, seed)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = themeFileName(name); a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMsg({ ok: true, text: t('thExported') });
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setCand(null);
    if (f.size > THEME_MAX_BYTES) { setMsg({ ok: false, text: t('thErrSize') }); return; }
    const r = parseTheme(await f.text());
    if (!r.ok) { setMsg({ ok: false, text: r.error === 'contrast' ? t('thErrContrast').replace('{ratio}', (r.ratio ?? 0).toFixed(1)) : t(ERR[r.error]) }); return; }
    setMsg(null);
    setSlot(firstFreeSlot() ?? CUSTOM_PALETTE_ID); // ilk boş yuva; hepsi doluysa yuva 1 (üzerine yazma onaylanır)
    setCand({ name: r.name, palette: r.palette, weak: r.warnings.weakTokens.length, weakAccent: r.warnings.weakAccent });
  };
  // Canlı düzenleyici: etkin temadan başlar, her renk değişiminde önizleme ve kontrast yeniden hesaplanır; kaydetmek ayrı, onaylı adım
  const startEdit = () => {
    const seed = currentSeed(colorTheme, mode, getCustomPalette(String(colorTheme)));
    setMsg(null);
    setSlot(firstFreeSlot() ?? CUSTOM_PALETTE_ID);
    setCand({ name: getCustomName(String(colorTheme)) || t('pal_custom'), palette: seed, weak: 0, weakAccent: false, edit: true, base: seed });
  };
  const setColor = (key: PaletteColorKey, hex: string) => setCand((c) => { const np = c && c.edit ? setPaletteColor(c.palette, key, hex) : null; return np ? { ...c!, palette: np } : c; });
  const live = cand?.edit ? checkPalette(cand.palette) : null;
  const apply = async () => {
    if (!cand) return;
    if (cand.edit && (!live || !live.ok || !cand.name.trim())) return;
    const old = getCustomName(slot) || (getCustomPalette(slot) ? slot : '');
    if (old && !(await confirm(t('aipThOverwrite').replace('{name}', getCustomName(slot) || t('pal_custom'))))) return;
    if (!setCustomPalette(cand.palette, slot, cand.name)) { setMsg({ ok: false, text: t('thErrColor') }); return; }
    set('colorTheme', slot);
    setCand(null);
    setMsg({ ok: true, text: t('thApplied') });
  };

  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="th-io-title">
      <h3 id="th-io-title" className="text-[13px] text-zinc-100">{t('thIoTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('thIoDesc')}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        <button type="button" onClick={doExport} className={btn}><Download size={14} />{t('thExport')}</button>
        <button type="button" onClick={() => fileRef.current?.click()} className={btn}><Upload size={14} />{t('thImport')}</button>
        <button type="button" onClick={startEdit} className={btn} data-theme-edit><Pencil size={14} />{t('thEdit')}</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      {msg && <p aria-live="polite" className={`mt-2 text-[12px] ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{msg.text}</p>}
      {cand && (
        <div className="mt-3 max-w-[460px] space-y-2">
          <div className="text-[11px] uppercase tracking-wider text-zinc-500">{t('thPreview')}: <span className="normal-case tracking-normal text-zinc-300">{cand.name}</span></div>
          <MockEditor p={cand.palette} label={t('thPreviewLabel').replace('{name}', cand.name)} />
          {cand.edit && (
            <div className="space-y-2" data-theme-editor>
              <p className="text-[11.5px] text-zinc-500 leading-snug">{t('thEditHint')}</p>
              <label className="flex items-center gap-2 text-[12px] text-zinc-400">
                <span>{t('thEditName')}</span>
                <input value={cand.name} maxLength={32} onChange={(e) => setCand((c) => (c ? { ...c, name: e.target.value.replace(/[\u0000-\u001f\u007f]/g, '') } : c))} className="h-7 flex-1 rounded bg-nv-input border border-zinc-700 px-2 text-zinc-100 text-[12px] outline-none focus:border-indigo-500" />
              </label>
              <div className="grid grid-cols-1 gap-y-1">
                {([...SURFACE_KEYS, ...TOKEN_KEYS_UI] as PaletteColorKey[]).map((k) => {
                  const val = (SURFACE_KEYS as readonly string[]).includes(k) ? (cand.palette as unknown as Record<string, string>)[k] : `#${(cand.palette.tokens as Record<string, string>)[k]}`;
                  const ratio = colorContrast(cand.palette, k);
                  const low = k === 'fg' ? ratio < 4.5 : (k === 'accent' || (TOKEN_KEYS_UI as readonly string[]).includes(k)) && ratio < 3;
                  const name = t(`thc${k[0].toUpperCase()}${k.slice(1)}` as TextKey);
                  return (
                    <label key={k} className="flex items-center gap-2 text-[12px] text-zinc-300">
                      <input type="color" value={val} onChange={(e) => setColor(k, e.target.value)} aria-label={name} data-theme-color={k} className="size-6 shrink-0 cursor-pointer rounded border border-zinc-700 bg-transparent p-0" />
                      <span className="flex-1">{name}</span>
                      <span className="font-mono text-[11px] text-zinc-500" dir="ltr">{val}</span>
                      <span className={`w-14 text-end font-mono text-[11px] ${low ? 'text-amber-300' : 'text-zinc-500'}`} dir="ltr">{ratio.toFixed(1)}:1</span>
                    </label>
                  );
                })}
              </div>
              {live && !live.ok && <p aria-live="polite" className="text-[11.5px] text-rose-400 leading-snug">{live.error === 'contrast' ? t('thErrContrast').replace('{ratio}', (live.ratio ?? 0).toFixed(1)) : t('thErrMode')}</p>}
              {live && live.ok && (live.warnings.weakTokens.length > 0 || live.warnings.weakAccent) && <p className="text-[11.5px] text-amber-300 leading-snug">{t('thWarnWeak').replace('{n}', String(live.warnings.weakTokens.length + (live.warnings.weakAccent ? 1 : 0)))}</p>}
              <button type="button" onClick={() => setCand((c) => (c && c.base ? { ...c, palette: c.base } : c))} className="flex items-center gap-1.5 h-7 px-2 rounded text-[12px] text-zinc-400 hover:text-zinc-200"><RotateCcw size={12} />{t('thEditResetBtn')}</button>
            </div>
          )}
          {!cand.edit && (cand.weak > 0 || cand.weakAccent) && <p className="text-[11.5px] text-amber-300 leading-snug">{t('thWarnWeak').replace('{n}', String(cand.weak + (cand.weakAccent ? 1 : 0)))}</p>}
          <label className="flex items-center gap-2 text-[12px] text-zinc-400">
            <span>{t('aipThImportTo')}</span>
            <select value={slot} onChange={(e) => setSlot(e.target.value)} className="h-7 rounded bg-nv-input border border-zinc-700 text-zinc-100 text-[12px] px-1.5">
              {listCustomSlots().map((s, i) => <option key={s.id} value={s.id}>{t('aipThSlot').replace('{n}', String(i + 1))}{s.palette ? ` · ${s.name || t('pal_custom')}` : ` · ${t('aipThEmpty')}`}</option>)}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" onClick={() => void apply()} disabled={!!cand.edit && (!live || !live.ok || !cand.name.trim())} className="h-8 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] motion-press disabled:opacity-50">{cand.edit ? t('thEditSave') : t('thApply')}</button>
            <button type="button" onClick={() => setCand(null)} className="h-8 px-3 rounded text-[12px] text-zinc-400 hover:text-zinc-200">{t('axCancel')}</button>
          </div>
        </div>
      )}
      {dialog}
    </section>
  );
};
