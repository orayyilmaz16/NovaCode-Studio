// App.tsx'ten ayrılan bağımsız yan etkiler (davranış aynı). Her kanca kendi bağımlılıklarını parametre olarak alır.
import { useEffect } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { registerFormatSettings } from './editorBridge';
import { useSettingValue } from './SettingsContext';
import type { SettingsValues } from './settings';
import type { FileItem, GitStatus } from '../types';

/** Kod çalıştırma: yalnız JS, sandbox'lı gizli iframe; çıktı addLog ile terminal paneline düşer. */
export const runSandboxed = (code: string, addLog: (level: 'log' | 'info' | 'warn' | 'error', text: string) => void) => {
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.style.display = 'none';
  const done = () => { window.removeEventListener('message', onMsg); frame.remove(); };
  const onMsg = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow || !e.data || e.data.nova !== 2) return;
    addLog(e.data.level === 'error' ? 'error' : e.data.level === 'warn' ? 'warn' : e.data.level === 'info' ? 'info' : 'log', String(e.data.text).slice(0, 2000));
  };
  window.addEventListener('message', onMsg);
  const src = JSON.stringify(code).replace(/</g, '\\u003c');
  frame.srcdoc = `<script>var send=function(l,a){parent.postMessage({nova:2,level:l,text:[].slice.call(a).map(function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*')};['log','info','warn','error'].forEach(function(l){console[l]=function(){send(l,arguments)}});try{(0,eval)(${src})}catch(e){send('error',[e&&e.message||e])}<\/script>`;
  document.body.appendChild(frame);
  window.setTimeout(done, 8000);
};

/** Prettier ayarlarını editorBridge'e kaydeder (proje .prettierrc varsa o önceliklidir). */
export function useFormatSettings(getSettings: () => SettingsValues) {
// Biçimlendirme ayarları (Prettier): editorBridge bunları kayıtta ve elle biçimlendirmede okur; proje .prettierrc varsa o önceliklidir
useEffect(() => {
  registerFormatSettings(() => {
    const v = getSettings();
    const tc = String(v.formatTrailingComma);
    return {
      printWidth: Math.max(40, Math.min(200, Number(v.formatPrintWidth) || 100)),
      semi: v.formatSemi !== false,
      singleQuote: v.formatSingleQuote === true,
      trailingComma: tc === 'es5' || tc === 'none' ? tc : 'all',
      useProjectConfig: v.formatProjectConfig !== false,
      formatter: v.formatter === 'biome' || v.formatter === 'black' ? v.formatter : 'prettier'
    };
  });
}, [getSettings]);
}

/** Agent Window ön ısıtma, her zaman üstte ve açık/kapalı durumu. */
export function useAgentWindowEffects(prewarm: boolean, onTop: boolean, setOpen: (open: boolean) => void) {
// Agent Window ön ısıtma: açılış sakinleşince (boşta) gizli yüklenir; ayar kapanırsa gizli pencere bırakılır
useEffect(() => {
  const aw = window.electronAPI?.agentWin;
  if (!aw) return;
  if (!prewarm) { void aw.prewarm(false); return; }
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void });
  let h = 0; let tm = 0;
  const go = () => void aw.prewarm(true);
  if (ric.requestIdleCallback) h = ric.requestIdleCallback(go, { timeout: 4000 }); else tm = window.setTimeout(go, 2500);
  return () => { if (h && ric.cancelIdleCallback) ric.cancelIdleCallback(h); if (tm) clearTimeout(tm); };
}, [prewarm]);
useEffect(() => { void window.electronAPI?.agentWin?.setAlwaysOnTop(onTop); }, [onTop]);
useEffect(() => {
  const aw = window.electronAPI?.agentWin;
  if (!aw) return;
  void aw.isOpen().then(setOpen).catch(() => undefined);
  return aw.onState(setOpen);
}, []);
}

/** Açık fark sekmeleri (çalışma ağacı/sahne) git durumu değişince tazelenir. */
export function useDiffTabRefresh(openFilesRef: MutableRefObject<FileItem[]>, setOpenFiles: Dispatch<SetStateAction<FileItem[]>>, gitStatus: GitStatus) {
// Açık fark sekmeleri (çalışma ağacı/sahne) git durumu değişince tazelenir
useEffect(() => {
  const api = window.electronAPI;
  if (!api?.gitDiffFile) return;
  const tabs = openFilesRef.current.filter((f) => f.diff?.source);
  if (tabs.length === 0) return;
  let off = false;
  void Promise.all(
    tabs.map(async (f) => {
      const s = f.diff!.source!;
      return { id: f.id, r: await api.gitDiffFile(s.repo, { path: s.path, orig: s.orig, staged: s.staged }) };
    })
  ).then((res) => {
    if (off) return;
    setOpenFiles((prev) =>
      prev.map((f) => {
        const hit = res.find((x) => x.id === f.id);
        if (!hit || !hit.r.success || !f.diff) return f;
        const original = hit.r.original ?? '';
        const modified = hit.r.modified ?? '';
        const note = hit.r.binary ? 'binary' : hit.r.tooLarge ? 'tooLarge' : undefined;
        if (original === f.diff.original && modified === f.diff.modified && note === f.diff.note) return f;
        return { ...f, diff: { ...f.diff, original, modified, note } };
      })
    );
  });
  return () => { off = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [gitStatus]);
}

/** Güç tasarrufu (PF6): 'on' her zaman, 'auto' pildeyken animasyon/geçişleri kapatır (html[data-power-save]). Yalnız ikili güç durumu okunur; veri gitmez. */
export function usePowerSaver() {
  const mode = String(useSettingValue('powerSaver') ?? 'auto');
  useEffect(() => {
    const root = document.documentElement;
    const apply = (battery: boolean) => { if (mode === 'on' || (mode === 'auto' && battery)) root.setAttribute('data-power-save', '1'); else root.removeAttribute('data-power-save'); };
    apply(false);
    if (mode !== 'auto') return () => root.removeAttribute('data-power-save');
    const api = window.electronAPI;
    void api?.isOnBattery?.().then(apply).catch(() => undefined);
    const off = api?.onBatteryChange?.(apply);
    return () => { off?.(); root.removeAttribute('data-power-save'); };
  }, [mode]);
}
