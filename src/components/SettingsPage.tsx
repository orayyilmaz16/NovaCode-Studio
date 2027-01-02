import React, { Suspense, lazy, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Editor from '@monaco-editor/react';
import { useConfirm } from './ConfirmDialog';
import {
  Palette,
  ClipboardCopy,
  Bug,
  Trash2,
  Type,
  Files,
  SquareTerminal,
  GitBranch,
  Users,
  Sparkles,
  Play,
  Puzzle,
  Keyboard,
  Info,
  ShieldCheck,
  Search,
  Plug,
  RotateCcw,
  X,
  Download,
  Upload,
  Check
} from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAi'; // AI ve ayar metinleri (gecikmeli yüklenen ek sözlük)
import '../i18n/uiTextProduct'; // çökme raporu düğmesi metni
import { requestReportCrash } from '../services/reportIssue';
import '../i18n/uiTextComp'; // AI kod tamamlama ayar metinleri
import '../i18n/uiTextTheme'; // renk teması, ek vurgu ve yazı tipi metinleri
import '../i18n/uiTextMcp'; // MCP sunucu ayarları metinleri
import '../i18n/uiTextDev'; // hata ayıklama/terminal ayar metinleri (gecikmeli yüklenen ek sözlük)
import '../i18n/uiTextShellInt'; // terminal kabuk entegrasyonu ayar metinleri
import { useSettingValue, useSettingsActions, useSettingsGetter, useSettingsSlice } from '../services/SettingsContext';
import { onRadioKeyDown, radioTab } from '../services/radioNav';
import '../i18n/uiTextAiChat'; // tema dışa/içe aktarma, ayar farkı ve sohbet metinleri
import '../i18n/uiTextPrivacy'; // veri akışı özeti metinleri (gecikmeli sözlük)
import '../i18n/uiTextExtSandbox'; // yerel eklenti çalışma ortamı ayarı (varsayılan kapalı)
import '../i18n/uiTextExtApi'; // eklenti bellek eşikleri ve "yavaş" yok-say ayarları
import '../i18n/uiTextAiTools'; // Değiştirilenler görünümü metinleri
import { modifiedIds, modifiedKey, parseModifiedKey, keepModified } from '../services/settingsModified';
import { getCustomName, getCustomPaletteVersion, getPalette, isCustomSlot, subscribeCustomPalette } from '../services/palettes';
import { ThemeIo } from './ThemeIo';
import { ThemeGallery } from './ThemeGallery';
import { WorkspaceSettingsIo } from './WorkspaceSettingsIo';
import { LocalDataPanel } from './LocalDataPanel';
import { MemoryPanel } from './MemoryPanel';
import { DiskPanel } from './DiskPanel';
import { EnvPanel } from './EnvPanel';
import { NetActivityPanel } from './NetActivityPanel';
import { SecurityReportPanel } from './SecurityReportPanel';
import { OllamaManager } from './OllamaManager';
import { LibraryPanel } from './LibraryPanel';
import { EvalPanel } from './EvalPanel';
import { DepAuditPanel } from './DepAuditPanel';
import { IdeMcpPanel } from './IdeMcpPanel';
import { SemIndexPanel } from './SemIndexPanel';
import { AgentWorktreePanel } from './AgentWorktreePanel';
import { NextEditPanel } from './NextEditPanel';
import { WorkspaceRootsPanel } from './WorkspaceRootsPanel';
import { AgentContainerPanel } from './AgentContainerPanel';
import { UsageStatsPanel } from './UsageStatsPanel';
import { analyzeCrash } from '../services/crashAsk';
import '../i18n/uiTextAi';
import { exportDiff } from '../services/settingsDiff';
import { peekSettingsTarget, clearSettingsTarget, SETTINGS_GOTO_EVENT } from '../services/settingsNav';
import { buildIndex, searchIndex, tokenize, highlightRanges } from '../services/settingsSearch';
import { useUpdate } from '../services/updateService';
import { ErrorBoundary } from './ErrorBoundary';
import { McpSettings } from './McpSettings';
const KeybindingsEditor = lazy(() => import('./KeybindingsEditor').then((m) => ({ default: m.KeybindingsEditor })));
import { BUILTIN_THEMES, extThemeName, listExtThemes, uninstallExt, useActiveEditorTheme, useExtensions, setMonacoForExtensions } from '../services/extensionsService';
import { saveCollabToken, useCollabToken } from '../services/useCollabToken';
import { saveCollabInvite } from '../services/useCollabInvite';
import { buildCollabInvite, getCollabRoomId, parseCollabInvite, regenerateCollabRoomId, setCollabRoomId, type CollabInvite } from '../services/collabRoom';
import '../i18n/uiTextCollabInvite';
import { grantTrust, restrictTrust, useTrust } from '../services/trustService';
import { TrustAccess } from './TrustDialog';
import { defineNovaThemes } from '../services/editorTheme';
import {
  ACCENTS,
  CATEGORIES,
  DEFAULTS,
  SCHEMA,
  EDITOR_OPTION_KEYS,
  isVisible,
  toMonacoOptions,
  type SettingDef,
  type SettingOption,
  type SettingValue,
  type SettingsValues
} from '../services/settings';

const ICONS: Record<string, React.ReactNode> = {
  Palette: <Palette size={16} />,
  Type: <Type size={16} />,
  Files: <Files size={16} />,
  SquareTerminal: <SquareTerminal size={16} />,
  GitBranch: <GitBranch size={16} />,
  Users: <Users size={16} />,
  Sparkles: <Sparkles size={16} />,
  Play: <Play size={16} />,
  Puzzle: <Puzzle size={16} />,
  Keyboard: <Keyboard size={16} />,
  Info: <Info size={16} />,
  ShieldCheck: <ShieldCheck size={16} />,
  Plug: <Plug size={16} />
};

const tk = (key: string) => t(key as TextKey);
const optLabel = (o: SettingOption) => (o.labelKey ? tk(o.labelKey) : String(o.label ?? o.value));

const field =
  'bg-nv-input border border-zinc-700 rounded px-2 h-7 text-[13px] text-zinc-200 outline-none focus:border-indigo-500 transition-colors';

// ---------- Denetimler ----------
const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <button
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`flex items-center box-border w-9 h-5 p-0.5 rounded-full shrink-0 transition-colors ${checked ? 'justify-end bg-indigo-500' : 'justify-start bg-zinc-600'}`}
  >
    <span
      className="block size-4 rounded-full bg-white shadow shrink-0"
    />
  </button>
);

// Kaydırıcı. Ölçek (uiZoom) gibi tüm pencereyi yeniden yerleştiren ayarlar sürüklerken değil, bırakınca uygulanır:
// aksi halde sayfa ölçeklenince kaydırıcı fare altında kayar, değer sürekli gidip gelir ve arayüz takılır.
const SliderControl: React.FC<{ def: SettingDef; value: number; onChange: (v: SettingValue) => void; label: string }> = ({ def, value, onChange, label }) => {
  const deferred = def.id === 'uiZoom';
  const [draft, setDraft] = useState(value);
  const dragging = useRef(false);
  useEffect(() => { if (!dragging.current) setDraft(value); }, [value]);
  const commit = (v: number) => { dragging.current = false; if (v !== value) onChange(v); };
  const shown = deferred ? draft : value;
  return (
    <div className="flex items-center gap-3 min-w-[min(240px,100%)]">
      <input
        type="range"
        aria-label={label}
        min={def.min}
        max={def.max}
        step={def.step}
        value={shown}
        onPointerDown={() => { dragging.current = true; }}
        onPointerUp={(e) => commit(Number(e.currentTarget.value))}
        onPointerCancel={(e) => commit(Number(e.currentTarget.value))}
        onBlur={(e) => { if (dragging.current) commit(Number(e.currentTarget.value)); }}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (!deferred) return onChange(v);
          setDraft(v);
          if (!dragging.current) onChange(v); // klavye (ok tuşları) anında uygular
        }}
        className="flex-1 accent-indigo-500"
      />
      <span className="w-16 text-end font-mono text-[12px] text-zinc-400">
        {shown}
        {def.unit ? ` ${def.unit}` : ''}
      </span>
    </div>
  );
};

const Control: React.FC<{ def: SettingDef; value: SettingValue; onChange: (v: SettingValue) => void; label: string }> = ({ def, value, onChange, label }) => {
  const { confirm, dialog } = useConfirm();
  useSyncExternalStore(subscribeCustomPalette, getCustomPaletteVersion); // tema galerisi yuvaları değişince palet kartları tazelenir
  switch (def.type) {
    case 'toggle':
      return <Toggle checked={value === true} onChange={onChange} label={label} />;
    case 'select':
      return (
        <>
        <select
          aria-label={label}
          value={String(value)}
          onChange={async (e) => {
            const hit = def.options?.find((o) => String(o.value) === e.target.value);
            // Otonom ajan: dosyalar onaysız düzenlenir ve güvenli derleme/test komutları sorulmadan çalışır; açık onay iste
            if (hit && def.id === 'aiAgentAutonomy' && hit.value === 'auto' && !(await confirm(t('aiAutonomyConfirm'), { danger: true }))) return;
            if (hit) onChange(hit.value);
          }}
          className={`${field} min-w-[min(170px,100%)] max-w-full`}
        >
          {def.options?.map((o) => (
            <option key={String(o.value)} value={String(o.value)}>
              {optLabel(o)}
            </option>
          ))}
        </select>
        {dialog}
        </>
      );
    case 'slider':
      return <SliderControl def={def} value={Number(value)} onChange={onChange} label={label} />;
    case 'text':
      return (
        <input
          aria-label={label}
          type="text"
          value={String(value)}
          maxLength={def.maxLength}
          placeholder={def.placeholder}
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
          className={`${field} w-[280px] max-w-full font-mono`}
        />
      );
    case 'palette': {
      const shown = def.options?.filter((o) => !isCustomSlot(o.value) || getPalette(String(o.value))) ?? []; // özel tema yuvaları yalnız dolu ise listelenir
      const sel = shown.findIndex((o) => String(o.value) === String(value));
      return (
        <div className="grid grid-cols-2 @lg:grid-cols-3 gap-2 w-full @2xl:w-[444px]" role="radiogroup" aria-label={label} onKeyDown={onRadioKeyDown}>
          {shown.map((o, ix) => {
            const id = String(o.value);
            const oLabel = isCustomSlot(id) ? (getCustomName(id) || `${t('pal_custom')}${id === 'custom' ? '' : ` ${id.slice(6)}`}`) : optLabel(o);
            const p = getPalette(id);
            const on = id === String(value);
            const k = p?.tokens;
            return (
              <button
                key={id}
                role="radio"
                aria-checked={on}
                tabIndex={radioTab(ix, sel)}
                onClick={() => onChange(o.value)}
                title={oLabel}
                className={`motion-press group text-start rounded-[var(--r-md)] border p-1.5 cursor-pointer ${on ? 'border-indigo-500' : 'border-nv-border hover:border-zinc-600'}`}
              >
                {/* Mini önizleme: kenar çubuğu + editör + üç renkli satır (seçilen temanın gerçek renkleri) */}
                <div className="relative flex h-11 overflow-hidden rounded-[var(--r-sm)] border border-black/10" style={p ? { background: p.editor } : undefined}>
                  {p ? (
                    <>
                      <div className="w-3.5 shrink-0" style={{ background: p.side }} />
                      <div className="flex flex-col justify-center gap-1 px-2 flex-1">
                        <span className="h-1 w-3/5 rounded-full" style={{ background: `#${k!.keyword}` }} />
                        <span className="h-1 w-4/5 rounded-full" style={{ background: `#${k!.string}` }} />
                        <span className="h-1 w-2/5 rounded-full" style={{ background: `#${k!.fn}` }} />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-1/2" style={{ background: '#1f1f1f' }} />
                      <div className="w-1/2" style={{ background: '#ffffff' }} />
                    </>
                  )}
                  {on && <span className="absolute top-1 end-1 size-4 rounded-full bg-indigo-500 flex items-center justify-center"><Check size={11} className="text-white" strokeWidth={3} /></span>}
                </div>
                <div className={`mt-1.5 px-0.5 text-[12px] truncate ${on ? 'text-zinc-100' : 'text-zinc-400 group-hover:text-zinc-200'}`}>{oLabel}</div>
              </button>
            );
          })}
        </div>
      );
    }
    case 'accent':
      return (
        <div className="flex items-center gap-2" role="radiogroup" aria-label={label} onKeyDown={onRadioKeyDown}>
          {def.options?.map((o, ix) => {
            const on = String(o.value) === String(value);
            return (
              <button
                key={String(o.value)}
                role="radio"
                aria-checked={on}
                tabIndex={radioTab(ix, def.options?.findIndex((x) => String(x.value) === String(value)) ?? -1)}
                aria-label={optLabel(o)}
                title={optLabel(o)}
                onClick={() => onChange(o.value)}
                className={`size-6 rounded-full flex items-center justify-center ring-offset-2 ring-offset-[var(--color-nv-editor)] transition-all hover:scale-110 ${on ? 'ring-2 ring-zinc-300' : ''}`}
                style={{ background: ACCENTS[String(o.value)]?.swatch }}
              >
                {on && <Check size={13} className="text-white" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      );
  }
};

// Arama kelimelerini <mark> ile vurgular (katlama 1:1 olduğundan aralıklar özgün metne oturur)
const Hl: React.FC<{ text: string; toks?: string[] }> = ({ text, toks }) => {
  const r = toks?.length ? highlightRanges(text, toks) : [];
  if (!r.length) return <>{text}</>;
  const out: React.ReactNode[] = [];
  let at = 0;
  r.forEach(([a, b], i) => {
    if (a > at) out.push(text.slice(at, a));
    out.push(<mark key={i} className="settings-mark">{text.slice(a, b)}</mark>);
    at = b;
  });
  if (at < text.length) out.push(text.slice(at));
  return <>{out}</>;
};

const Row: React.FC<{ def: SettingDef; tag?: string; toks?: string[] }> = ({ def, tag, toks }) => {
  const { set, reset } = useSettingsActions();
  const value = useSettingValue(def.id);
  const gate = useSettingValue(def.showWhen?.id ?? def.id);
  if (def.showWhen && gate !== def.showWhen.equals) return null;
  const label = tk(`set_${def.id}`);
  const modified = value !== DEFAULTS[def.id];
  const wide = def.type === 'palette'; // geniş denetim (tema kartları): yan yana yalnız geniş kapta
  return (
    <div data-setting={def.id} className={`settings-row flex flex-col ${wide ? '@2xl:flex-row @2xl:justify-between @2xl:gap-6' : '@lg:flex-row @lg:justify-between @lg:gap-6'} items-start gap-2 py-3 border-b border-nv-border/70 last:border-0`}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[13px] text-zinc-100">
          {modified && <span className="size-1.5 rounded-full bg-indigo-400 shrink-0" title={t('setModified')} />}
          <span><Hl text={label} toks={toks} /></span>
          {tag && <span className="text-[10px] px-1.5 rounded bg-zinc-800 text-zinc-400">{tag}</span>}
          {modified && (
            <button onClick={() => reset(def.id)} title={t('setResetOne')} aria-label={`${t('setResetOne')}: ${label}`} className="icon-btn w-5! h-5!">
              <RotateCcw size={11} />
            </button>
          )}
        </div>
        {def.desc && <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[520px]"><Hl text={tk(`setDesc_${def.id}`)} toks={toks} /></p>}
      </div>
      <div className={`${wide ? '@2xl:shrink-0 w-full @2xl:w-auto' : '@lg:shrink-0'} pt-0.5 max-w-full`}>
        <Control def={def} value={value} onChange={(v) => set(def.id, v)} label={label} />
      </div>
    </div>
  );
};

// ---------- Canlı editör önizlemesi: tüm editör ayarları, tema anında görünür ----------
const SAMPLE = `function greet(name: string) {
  const message = \`Hello, \${name}!\`;
  if (name !== '' && name.length >= 2) {
    return message; // == === != <= >= =>
  }
  return 'anonymous';
}
`;

const selectPreviewOptions = (v: SettingsValues) => toMonacoOptions(v);

const EditorPreview: React.FC = () => {
  const base = useSettingsSlice(EDITOR_OPTION_KEYS, selectPreviewOptions);
  const editorThemeName = useActiveEditorTheme();
  const options = useMemo(() => ({ ...base, scrollBeyondLastLine: false }), [base]);
  return (
    <div className="mb-5">
      <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1.5">{t('setPreview')}</div>
      <div className="h-[210px] rounded border border-nv-border overflow-hidden">
        <Editor
          height="100%"
          language="typescript"
          theme={editorThemeName}
          defaultValue={SAMPLE}
          beforeMount={(monaco) => {
            defineNovaThemes(monaco);
            setMonacoForExtensions(monaco);
          }}
          options={options}
        />
      </div>
    </div>
  );
};

// ---------- Ortak düzenleme token'ı (şifreli saklanır) ----------
const TokenField: React.FC = () => {
  const { token } = useCollabToken();
  const [value, setValue] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const shown = value ?? token;
  return (
    <div className="flex flex-col @lg:flex-row items-start @lg:justify-between gap-2 @lg:gap-6 py-3 border-b border-nv-border/70">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] text-zinc-100">{t('set_collabToken')}</div>
        <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[520px]">{t('setDesc_collabToken')}</p>
        {msg && <p className="mt-1 text-[12px] text-emerald-400">{msg}</p>}
      </div>
      <div className="@lg:shrink-0 flex flex-wrap gap-2 max-w-full">
        <input
          type="password"
          autoComplete="off"
          aria-label={t('set_collabToken')}
          value={shown}
          onChange={(e) => setValue(e.target.value)}
          maxLength={2048}
          className={`${field} w-[220px] max-w-full font-mono`}
        />
        <button
          onClick={async () => {
            const res = await saveCollabToken(shown);
            setValue(null);
            setMsg(res.encrypted ? t('setTokenSaved') : t('setTokenNoEnc'));
          }}
          className="h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] transition-colors"
        >
          {t('ghSave')}
        </button>
      </div>
    </div>
  );
};

// ---------- Eklentiler (ayarlara entegre): tema seçici + yüklü eklentiler ----------
const ExtensionsSettings: React.FC<{ onOpenStore?: () => void }> = ({ onOpenStore }) => {
  const { set } = useSettingsActions();
  const { installed, updates } = useExtensions();
  const themes = listExtThemes(installed);
  const extTheme = String(useSettingValue('extTheme') || '');
  const editorThemeValue = String(useSettingValue('editorTheme') || 'auto');
  const extActive = themes.some((th) => th.id === extTheme);
  const current = extActive ? extTheme : editorThemeValue;
  // Seçim anında uygulanır (editör ve önizleme gerçek zamanlı değişir)
  const pick = (v: string) => { if (themes.some((th) => th.id === v)) set('extTheme', v); else set('editorTheme', v); };
  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-col @lg:flex-row items-start @lg:justify-between gap-2 @lg:gap-6 py-3 border-b border-nv-border/70">
        <div className="min-w-0 flex-1">
          <div className="text-[13px] text-zinc-100">{t('setExtThemePick')}</div>
          <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[520px]">{t('setExtThemePickDesc')}</p>
        </div>
        <select value={current} onChange={(e) => pick(e.target.value)} aria-label={t('setExtThemePick')} className={`${field} w-[240px] max-w-full`}>
          <optgroup label={t('setExtBuiltin')}>{BUILTIN_THEMES.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}</optgroup>
          {themes.length > 0 && <optgroup label={t('extTitle')}>{themes.map((th) => <option key={th.id} value={th.id}>{th.label} — {th.ext}</option>)}</optgroup>}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <h3 className="text-[13px] text-zinc-200">{t('extInstalled')} ({installed.length})</h3>
          {onOpenStore && <button onClick={onOpenStore} className="h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] whitespace-nowrap transition-colors">{t('setExtOpenStore')}</button>}
        </div>
        {installed.length === 0 ? (
          <p className="text-[12px] text-zinc-500">{t('extNoInstalled')}</p>
        ) : (
          <ul className="divide-y divide-nv-border/70 rounded border border-nv-border/70">
            {installed.map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-3 py-2 min-w-0">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] text-zinc-100 truncate">{e.displayName} <span className="text-zinc-500 text-[11.5px]">{e.version}</span>{updates[e.id] && <span className="ms-2 text-[10.5px] px-1.5 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200">{t('extUpdateTo').replace('{v}', updates[e.id])}</span>}</div>
                  <div className="text-[11.5px] text-zinc-500 truncate">{e.id} · {t('extThemeCount').replace('{n}', String(e.themes.length))}</div>
                </div>
                <button
                  onClick={() => { if (e.themes.some((th) => extThemeName(e.id, th.label) === extTheme)) set('extTheme', ''); void uninstallExt(e.id); }}
                  className="h-7 px-2.5 rounded text-[12px] text-zinc-400 hover:text-rose-300 hover:bg-nv-hover whitespace-nowrap transition-colors"
                >{t('extUninstall')}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

// ---------- Kısayollar ve hakkında ----------
const SHORTCUTS: [string, TextKey][] = [
  ['Ctrl+N', 'newFile'],
  ['Ctrl+O', 'openFolder'],
  ['Ctrl+Shift+O', 'openFiles'],
  ['Ctrl+S', 'scSave'],
  ['Ctrl+B', 'scToggleSidebar'],
  ['Ctrl+`', 'scToggleTerminal'],
  ['Ctrl+,', 'actSettings'],
  ['Ctrl+W', 'closeTab'],
  ['Ctrl+Tab / Ctrl+Shift+Tab', 'scNextTab'],
  ['Ctrl+P', 'cmdQuickOpen'],
  ['Ctrl+Shift+P / F1', 'cpTitle'],
  ['Ctrl+G', 'cmdGoToLine'],
  ['Ctrl+Shift+F', 'cmdFindInFiles'],
  ['Ctrl+Shift+L', 'cmdOpenAI'],
  ['Ctrl+Shift+X', 'extTitle'],
  ['Ctrl+L', 'scClearTerminal'],
  ['Ctrl+Q', 'quit']
];

// Yüklenirken ve hata olursa gösterilen sabit varsayılan kısayol listesi
const ShortcutsStatic: React.FC = () => (
  <div>
    {SHORTCUTS.map(([keys, label]) => (
      <div key={keys} className="flex items-center justify-between py-2.5 border-b border-nv-border/70 last:border-0 text-[13px]">
        <span className="text-zinc-300">{t(label)}</span>
        <kbd className="px-2 py-0.5 rounded bg-nv-input text-[12px] font-mono text-zinc-300">{keys}</kbd>
      </div>
    ))}
  </div>
);

// Düzenlenebilir kısayollar (KeybindingsEditor, gömülü); modül yüklenene kadar varsayılan liste görünür
const Shortcuts: React.FC = () => (
  <ErrorBoundary kind="panel">
    <Suspense fallback={<ShortcutsStatic />}>
      <KeybindingsEditor embedded />
    </Suspense>
  </ErrorBoundary>
);

const CrashLog: React.FC = () => {
  const { confirm, dialog } = useConfirm();
  const api = window.electronAPI?.crashlog;
  const [count, setCount] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [ana, setAna] = useState<{ busy: boolean; text?: string; err?: string }>({ busy: false });
  const refresh = React.useCallback(() => { void api?.count().then(setCount).catch(() => setCount(null)); }, [api]);
  useEffect(refresh, [refresh]);
  if (!api) return null;
  const copy = async () => {
    const text = await api.text();
    if (!text) return;
    try { await navigator.clipboard.writeText(text); setNote(t('aboutCrashCopied')); } catch { setNote(''); }
  };
  const analyze = async () => {
    setAna({ busy: true });
    const r = await analyzeCrash(await api.text());
    if (r.ok) setAna({ busy: false, text: r.text });
    else setAna({ busy: false, err: t(r.error === 'no-model' ? 'aiExplainNoModel' : r.error === 'empty' ? 'aiExplainEmpty' : 'aiExplainFailed') });
  };
  const report = async () => {
    const text = await api.text();
    if (text) requestReportCrash(text); // onay penceresi özeti gösterir; kullanıcı onaylamadan hiçbir şey açılmaz
  };
  const clear = async () => {
    if (!(await confirm(t('aboutCrashClearConfirm'), { danger: true }))) return;
    await api.clear();
    setNote('');
    refresh();
  };
  const btn = 'flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-zinc-800 text-zinc-200 text-[12px] transition-colors';
  return (
    <section className="space-y-2" aria-label={t('aboutCrashTitle')}>
      <div className="flex items-baseline justify-between border-b border-nv-border/70 py-2 text-[13px]">
        <span className="text-zinc-400">{t('aboutCrashTitle')}</span>
        <span className="font-mono text-zinc-200">{count === null ? '' : count === 0 ? t('aboutCrashEmpty') : t('aboutCrashCount').replace('{n}', String(count))}</span>
      </div>
      <p className="text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('aboutCrashDesc')}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => void copy()} disabled={!count} className={btn}>
          <ClipboardCopy size={14} />
          {t('aboutCrashCopy')}
        </button>
        <button onClick={() => void analyze()} disabled={!count || ana.busy} className={btn} data-crash-analyze>{ana.busy ? t('aboutCrashBusy') : t('aboutCrashAnalyze')}</button>
        <button onClick={() => void report()} disabled={!count} className={btn} data-crash-report>
          <Bug size={14} />
          {t('aboutCrashReport')}
        </button>
        <button onClick={() => void clear()} disabled={!count} className={btn}>
          <Trash2 size={14} />
          {t('aboutCrashClear')}
        </button>
        {note && <span role="status" className="text-[12px] text-emerald-400">{note}</span>}
      </div>
      {(ana.text || ana.err) && <div role="status" data-crash-result className="rounded border border-zinc-800 p-2.5 text-[12.5px] whitespace-pre-wrap break-words select-text max-w-[560px] ">{ana.err ? <span className="text-amber-200/90">{ana.err}</span> : ana.text}<p className="mt-2 text-[11px] text-zinc-500">{t('aboutCrashPrivacy')}</p></div>}
      {dialog}
    </section>
  );
};

const About: React.FC = () => {
  const { confirm, dialog } = useConfirm();
  const { exportJson, importJson, resetAll } = useSettingsActions();
  const settingsRef = useSettingsGetter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const versions = window.electronAPI?.versions;
  const update = useUpdate();
  // Kurulu uygulamada: Electron'un son kararlı sürümü ve onunla gelen Chromium/Node.js (dinamik, 6 saat önbellekli)
  const [latest, setLatest] = useState<{ electron?: string; chrome?: string; node?: string } | null>(null);
  useEffect(() => {
    let alive = true;
    void window.electronAPI?.update?.runtimeLatest?.().then((r) => { if (alive && r.success) setLatest(r); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  const doExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'novacode-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Yalnız varsayılandan farklı ayarlar (kimlik/rıza/sunucu/anahtar ayarları hiç yazılmaz; atlananların sayısı bildirilir)
  const doExportDiff = () => {
    const r = exportDiff(settingsRef());
    if (!r.count) { setMsg({ ok: false, text: t('setDiffNone') }); return; }
    const url = URL.createObjectURL(new Blob([r.json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'novacode-settings-diff.json'; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMsg({ ok: true, text: t('setDiffDone').replace('{n}', String(r.count)) + (r.skipped ? ` ${t('setDiffSkipped').replace('{s}', String(r.skipped))}` : '') });
  };

  const doImport = async (file?: File) => {
    if (!file) return;
    if (file.size > 1_000_000) return setMsg({ ok: false, text: t('setImportFailed') });
    const ok = importJson(await file.text());
    setMsg({ ok, text: ok ? t('setImportDone') : t('setImportFailed') });
  };

  const withLatest = (cur: string, last?: string) => (last && last !== cur ? `${cur}  (${t('aboutLatest').replace('{v}', last)})` : cur);
  const info: [string, string][] = [
    [t('aboutVersion'), `NovaCode Studio ${__APP_VERSION__}`],
    [t('updChannelLabel'), update.channel === 'stable' ? t('updChannelStable') : t('updChannelDev')],
    ...(versions
      ? ([
          ['Electron', withLatest(versions.electron, latest?.electron)],
          ['Chromium', withLatest(versions.chrome, latest?.chrome)],
          ['Node.js', withLatest(versions.node, latest?.node)]
        ] as [string, string][])
      : [[t('aboutRuntime'), 'Web']] as [string, string][])
  ];

  return (
    <div className="space-y-6">
      <div>
        {info.map(([k, v]) => (
          <div key={k} className="flex justify-between py-2 border-b border-nv-border/70 text-[13px]">
            <span className="text-zinc-400">{k}</span>
            <span className="font-mono text-zinc-200">{v}</span>
          </div>
        ))}
      </div>
      <p className="text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('aboutStorage')}</p>
      <p className="text-[12px] text-zinc-500">
        {t('aboutDocs')}: <code className="font-mono text-zinc-300">docs/brain/BRAIN.md</code>
      </p>
      <div className="flex flex-wrap gap-2">
        <button onClick={doExport} className="flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] transition-colors">
          <Download size={14} />
          {t('setExport')}
        </button>
        <button onClick={doExportDiff} title={t('setDiffTip')} className="flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] transition-colors">
          <Download size={14} />
          {t('setDiffExport')}
        </button>
        <button onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] transition-colors">
          <Upload size={14} />
          {t('setImport')}
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => void doImport(e.target.files?.[0])} />
        <button
          onClick={async () => { if (await confirm(t('setResetAllConfirm'), { danger: true })) resetAll(); }}
          className="flex items-center gap-1.5 h-8 px-3 rounded bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 text-[12px] transition-colors"
        >
          <RotateCcw size={14} />
          {t('setResetAll')}
        </button>
      </div>
      {msg && <p className={`text-[12px] ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{msg.text}</p>}
      <WorkspaceSettingsIo />
      <SecurityReportPanel />
      <NetActivityPanel />
      <MemoryPanel />
      <DiskPanel />
      <EnvPanel />
      <LocalDataPanel />
      <CrashLog />
      {dialog}
    </div>
  );
};

// ---------- Güven ve rıza (ana süreçteki kalıcı depo; yalnız kaldırma, ekleme yok) ----------
type TrustList = { folders: { key: string; label: string }[]; consent: string[]; bases: string[] };

const useTrustList = () => {
  const [list, setList] = useState<TrustList | null>(null);
  const [root, setRoot] = useState('');
  const reload = React.useCallback(async () => {
    const api = window.electronAPI?.trust;
    if (!api) return;
    const [l, s] = await Promise.all([api.list(), api.status()]);
    setList(l);
    setRoot(s.root);
  }, []);
  useEffect(() => {
    void reload();
    return window.electronAPI?.trust?.onChange(() => void reload());
  }, [reload]);
  return { list, root, reload };
};

const TrustGroup: React.FC<{ title: string; desc: string; items: { value: string; label: string; tag?: string }[]; kind: 'folders' | 'consent' | 'bases'; onDone: () => void }> = ({ title, desc, items, kind, onDone }) => {
  const { confirm, dialog } = useConfirm();
  return (
  <div className="py-3 border-b border-nv-border/70">
    <div className="text-[13px] text-zinc-100">{title}</div>
    <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{desc}</p>
    {items.length === 0 ? (
      <p className="mt-2 text-[12px] text-zinc-500">{tk('trSetNone')}</p>
    ) : (
      <ul className="mt-2 divide-y divide-nv-border/70 rounded border border-nv-border/70">
        {items.map((it) => (
          <li key={it.value} className="flex items-center gap-3 px-3 py-2 min-w-0">
            <div className="min-w-0 flex-1 text-[12.5px] font-mono text-zinc-200 truncate" title={it.label}>{it.label}</div>
            {it.tag && <span className="text-[10.5px] px-1.5 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200 whitespace-nowrap">{it.tag}</span>}
            <button
              onClick={async () => {
                if (!(await confirm(tk('trRevokeConfirm'), { danger: true }))) return;
                await window.electronAPI?.trust?.revoke(kind, it.value);
                onDone();
              }}
              className="h-7 px-2.5 rounded text-[12px] text-zinc-400 hover:text-rose-300 hover:bg-nv-hover whitespace-nowrap transition-colors"
            >{tk('trRevoke')}</button>
          </li>
        ))}
      </ul>
    )}
    {dialog}
  </div>
  );
};

// Açık klasörün güven durumu: kısıtlı ↔ güvenilir geçişi ve kısıtlı modda neyin kapalı olduğu.
const CurrentFolderTrust: React.FC = () => {
  const { confirm, dialog } = useConfirm();
  const { root, trusted } = useTrust();
  const [busy, setBusy] = useState(false);
  if (!root) return <p className="py-3 border-b border-nv-border/70 text-[12px] text-zinc-500">{tk('trNoFolder')}</p>;
  const name = root.split(/[\\/]/).filter(Boolean).pop() || root;
  const run = async (fn: () => Promise<unknown>) => { setBusy(true); try { await fn(); } finally { setBusy(false); } };
  return (
    <div className="py-3 border-b border-nv-border/70">
      <div className="flex flex-wrap items-center gap-2">
        <div className="text-[13px] text-zinc-100">{tk('trCurFolder')}</div>
        <span className="text-[12.5px] font-mono text-zinc-300 truncate max-w-[320px]" title={root}>{name}</span>
        <span data-trust-state={trusted ? 'trusted' : 'restricted'} className={`text-[10.5px] px-1.5 py-0.5 rounded-full whitespace-nowrap ${trusted ? 'bg-emerald-500/20 text-emerald-200' : 'bg-amber-500/20 text-amber-200'}`}>{trusted ? tk('trStateTrusted') : tk('trBadge')}</span>
        <div className="ml-auto">
          {trusted ? (
            <button disabled={busy} onClick={async () => { if (await confirm(tk('trRestrictConfirm'))) void run(restrictTrust); }} className="h-7 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-50">{tk('trMakeRestricted')}</button>
          ) : (
            <button disabled={busy} onClick={() => void run(grantTrust)} className="h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] motion-press disabled:opacity-50">{tk('trTrust')}</button>
          )}
        </div>
      </div>
      <div className="mt-3"><TrustAccess trusted={trusted} /></div>
      {dialog}
    </div>
  );
};

/** Veri akışı özeti: açık ayarlara göre verinin nereye gidebileceği (yalnız okur, ayar değiştirmez). */
const DataFlowSummary: React.FC = () => {
  const analytics = useSettingValue('analyticsEnabled') === true;
  const collab = useSettingValue('collabEnabled') === true;
  const update = useSettingValue('updateAutoCheck') !== false;
  const history = useSettingValue('localHistory') !== false;
  const rows: { k: string; on: boolean; hint?: string }[] = [
    { k: 'dfAnalytics', on: analytics }, { k: 'dfCollab', on: collab }, { k: 'dfUpdate', on: update }, { k: 'dfHistory', on: history },
  ];
  return (
    <section aria-label={tk('dfTitle')} className="mb-5 max-w-[560px]">
      <h3 className="text-[12.5px] font-semibold text-zinc-200">{tk('dfTitle')}</h3>
      <p className="text-[12px] text-zinc-500 leading-relaxed mt-0.5">{tk('dfNote')}</p>
      <ul className="mt-2 divide-y divide-white/5 text-[12px]">
        {rows.map((r) => (
          <li key={r.k} className="py-1.5 flex gap-2">
            <span className="w-[150px] shrink-0 text-zinc-300">{tk(r.k)} <span className={r.on ? 'text-[var(--accent)]' : 'text-zinc-500'}>· {tk(r.on ? 'dfOn' : 'dfOff')}</span></span>
            <span className="text-zinc-500">{tk(r.on ? r.k + 'On' : r.k + 'Off')}</span>
          </li>
        ))}
        <li className="py-1.5 flex gap-2"><span className="w-[150px] shrink-0 text-zinc-300">{tk('dfAi')}</span><span className="text-zinc-500">{tk('dfAiText')}</span></li>
      </ul>
    </section>
  );
};

const TrustSettings: React.FC = () => {
  const { list, root, reload } = useTrustList();
  if (!window.electronAPI?.trust) return <div><DataFlowSummary /><p className="text-[12px] text-zinc-500">{tk('trWebOnly')}</p></div>;
  if (!list) return null;
  const rootLabel = root.toLowerCase();
  return (
    <div>
      <DataFlowSummary />
      <p className="text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{tk('trLocalNote')}</p>
      <CurrentFolderTrust />
      <TrustGroup
        title={tk('trSetFolders')}
        desc={tk('trSetFoldersDesc')}
        kind="folders"
        onDone={() => void reload()}
        items={list.folders.map((f) => ({ value: f.key, label: f.label, tag: root && (f.label === root || f.key.toLowerCase() === rootLabel) ? tk('trOpenTag') : undefined }))}
      />
      <TrustGroup title={tk('trSetConsent')} desc={tk('trSetConsentDesc')} kind="consent" onDone={() => void reload()} items={list.consent.map((c) => ({ value: c, label: c }))} />
      <TrustGroup title={tk('trSetBases')} desc={tk('trSetBasesDesc')} kind="bases" onDone={() => void reload()} items={list.bases.map((c) => ({ value: c, label: c }))} />
    </div>
  );
};

// ---------- Ortak düzenleme oda kimliği (S-14): yerel yol sunucuya gitmez, kimlik yerelde tutulur ----------
// Davet: oda kimliği + sunucu adresi tek satırda paylaşılır; belirteç davete girmez. Katılmadan önce sunucu adı gösterilip onay istenir.
const InviteField: React.FC = () => {
  const { set } = useSettingsActions();
  const collabUrl = String(useSettingValue('collabUrl'));
  const [root, setRoot] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [pending, setPending] = useState<CollabInvite | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [role, setRole] = useState<'r' | 'rw' | 'owner'>('r'); // varsayılan salt okunur, 24 saat (kurucu kararı 02.01.2027)
  const [ttl, setTtl] = useState(86400);
  useEffect(() => {
    let live = true;
    void (async () => { const r = (await window.electronAPI?.trust?.status())?.root ?? ''; if (live) setRoot(r); })();
    return () => { live = false; };
  }, []);
  const none = !root;
  const copy = async () => {
    const invite = buildCollabInvite(getCollabRoomId(root ?? ''), collabUrl);
    if (!invite) { setMsg({ ok: false, text: tk('ciNeedServer') }); return; }
    try { await navigator.clipboard.writeText(invite); setMsg({ ok: true, text: tk('ciCopied') }); } catch { setMsg({ ok: false, text: invite }); }
  };
  const fmt = (ms: number) => { const d = new Date(ms); const p = (n: number) => String(n).padStart(2, '0'); return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const roleName = (r: 'r' | 'rw' | 'owner') => tk(r === 'r' ? 'ciRoleR' : r === 'rw' ? 'ciRoleRW' : 'ciRoleOwner');
  const make = async () => {
    const room = getCollabRoomId(root ?? '');
    const res = await window.electronAPI?.collabCreateInvite?.({ server: collabUrl, room, role, ttlSec: ttl }).catch(() => null);
    if (!res || !res.success) {
      const e = res && !res.success ? res.error : 'failed';
      setMsg({ ok: false, text: tk(e === 'disabled' ? 'ciMakeDisabled' : e === 'no-token' ? 'ciMakeNoToken' : e === 'unauthorized' ? 'ciMakeAuth' : e === 'invalid-input' ? 'ciNeedServer' : 'ciMakeFail') });
      return;
    }
    const link = buildCollabInvite(room, collabUrl, res.invite);
    if (!link) { setMsg({ ok: false, text: tk('ciMakeFail') }); return; }
    try { await navigator.clipboard.writeText(link); setMsg({ ok: true, text: tk('ciMadeOk').replace('{role}', roleName(role)).replace('{date}', fmt(res.expires)) }); } catch { setMsg({ ok: false, text: tk('ciMakeFail') }); }
  };
  const check = (v: string) => {
    setText(v); setMsg(null);
    if (!v.trim()) { setPending(null); return; }
    const p = parseCollabInvite(v);
    setPending(p);
    if (!p) setMsg({ ok: false, text: tk('ciInvalid') });
  };
  const join = () => {
    if (!pending || !root) return;
    setCollabRoomId(root, pending.roomId);
    set('collabUrl', pending.server);
    void saveCollabInvite(pending.inv ?? ''); // süreli davet varsa saklanır (şifreli), yoksa eski davet silinir
    setPending(null); setText('');
    setMsg({ ok: true, text: pending.inv && pending.role && pending.exp ? tk('ciJoinedTimed').replace('{role}', roleName(pending.role)).replace('{date}', fmt(pending.exp)) : tk('ciJoined') });
  };
  return (
    <div className="flex flex-col gap-2 py-3 border-b border-nv-border/70">
      <div className="flex flex-wrap items-center gap-2">
        <button disabled={none} onClick={() => void copy()}
          className="h-7 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] transition-colors disabled:opacity-50">{tk('ciCopy')}</button>
        <input aria-label={tk('ciPaste')} placeholder={tk('ciPaste')} value={text} disabled={none} onChange={(e) => check(e.target.value)}
          maxLength={1000} spellCheck={false} autoComplete="off" dir="ltr" className={`${field} w-[320px] max-w-full font-mono`} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label={tk('ciRoleR')} value={role} disabled={none} onChange={(e) => setRole(e.target.value as 'r' | 'rw' | 'owner')} className={`${field} w-[150px]`}>
          <option value="r">{tk('ciRoleR')}</option><option value="rw">{tk('ciRoleRW')}</option><option value="owner">{tk('ciRoleOwner')}</option>
        </select>
        <select aria-label={tk('ciTtl24')} value={ttl} disabled={none} onChange={(e) => setTtl(Number(e.target.value))} className={`${field} w-[110px]`}>
          <option value={3600}>{tk('ciTtl1')}</option><option value={86400}>{tk('ciTtl24')}</option><option value={604800}>{tk('ciTtl7')}</option>
        </select>
        <button disabled={none} onClick={() => void make()}
          className="h-7 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] transition-colors disabled:opacity-50">{tk('ciMake')}</button>
      </div>
      {pending && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[12px] text-amber-300 max-w-[520px] leading-relaxed">{tk('ciConfirm').replace('{host}', pending.host)}</p>
          <button onClick={join} className="h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] transition-colors">{tk('ciJoin')}</button>
        </div>
      )}
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-[12px] break-all ${msg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>{msg.text}</p>}
    </div>
  );
};

const RoomIdField: React.FC = () => {
  const [root, setRoot] = useState<string | null>(null);
  const [value, setValue] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void (async () => {
      const r = (await window.electronAPI?.trust?.status())?.root ?? '';
      if (!live) return;
      setRoot(r);
      setValue(r ? getCollabRoomId(r) : '');
    })();
    return () => { live = false; };
  }, []);
  const none = !root;
  return (
    <div className="flex flex-col @lg:flex-row items-start @lg:justify-between gap-2 @lg:gap-6 py-3 border-b border-nv-border/70">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] text-zinc-100">{tk('trRoomTitle')}</div>
        <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[520px]">{tk('trRoomDesc')}</p>
        {none && root !== null && <p className="mt-1 text-[12px] text-zinc-500">{tk('trRoomNone')}</p>}
        {msg && <p className="mt-1 text-[12px] text-emerald-400">{msg}</p>}
      </div>
      <div className="@lg:shrink-0 flex flex-wrap gap-2 max-w-full">
        <input
          aria-label={tk('trRoomTitle')}
          value={value}
          disabled={none}
          onChange={(e) => { setValue(e.target.value); setMsg(null); }}
          maxLength={128}
          spellCheck={false}
          autoComplete="off"
          className={`${field} w-[260px] max-w-full font-mono`}
        />
        <button
          disabled={none || !value.trim()}
          onClick={() => { setCollabRoomId(root ?? '', value); setMsg(tk('trRoomSaved')); }}
          className="h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] transition-colors disabled:opacity-50"
        >{tk('trRoomSave')}</button>
        <button
          disabled={none}
          onClick={() => { setValue(regenerateCollabRoomId(root ?? '')); setMsg(tk('trRoomSaved')); }}
          className="h-7 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] transition-colors disabled:opacity-50"
        >{tk('trRoomRegen')}</button>
      </div>
    </div>
  );
};

// ---------- Sayfa ----------
interface SettingsPageProps {
  onClose: () => void;
  /** Eklentiler ayar bölümündeki \"Mağazayı aç\": ayarları kapatır ve eklentiler panelini açar. */
  onOpenExtensions?: () => void;
}

// Ana sayfa yalnız görünürlük ve "değiştirildi" sayaçları değişince çizilir (kararlı metin anahtarları).
const SHOW_WHEN_IDS = [...new Set(SCHEMA.flatMap((d) => (d.showWhen ? [d.showWhen.id] : [])))];
const ALL_IDS = SCHEMA.map((d) => d.id);
const selectVisKey = (v: SettingsValues) => SCHEMA.map((d) => (isVisible(d, v) ? '1' : '0')).join('');
const selectModKey = (v: SettingsValues) => modifiedKey(modifiedIds(v, DEFAULTS, SCHEMA));
const selectCountsKey = (v: SettingsValues) => {
  const c: Record<string, number> = {};
  for (const d of SCHEMA) if (v[d.id] !== DEFAULTS[d.id]) c[d.category] = (c[d.category] ?? 0) + 1;
  return JSON.stringify(c);
};

export const SettingsPage: React.FC<SettingsPageProps> = ({ onClose, onOpenExtensions }) => {
  const { confirm, dialog } = useConfirm();
  const collabUrl = String(useSettingValue('collabUrl'));
  const visKey = useSettingsSlice(SHOW_WHEN_IDS, selectVisKey);
  const countsKey = useSettingsSlice(ALL_IDS, selectCountsKey);
  const modKey = useSettingsSlice(ALL_IDS, selectModKey);
  const modSet = useMemo(() => parseModifiedKey(modKey), [modKey]);
  const [modOnly, setModOnly] = useState(false); // "Değiştirilenler" görünümü: yalnız varsayılandan farklı ayarlar
  const { reset: resetOne } = useSettingsActions();
  // Başka bir yerden (menü, durum çubuğu, AI paneli…) belirli bir kategoriye ya da tek bir ayara yönlendirme: App `nova.settings.category`
  // anahtarına kategori kimliği ya da ayar kimliği yazar. Ayar kimliği verilirse kategori açılır, satıra kaydırılır ve kısa süre vurgulanır.
  const [cat, setCat] = useState(() => peekSettingsTarget()?.cat ?? 'appearance');
  const [focus, setFocus] = useState<string | undefined>(() => peekSettingsTarget()?.focus);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => { clearSettingsTarget(); }, []);
  // Sayfa zaten açıkken yeni yönlendirme gelirse (ör. durum çubuğundan) aynı yolu izler
  useEffect(() => {
    const go = () => {
      const tg = peekSettingsTarget();
      clearSettingsTarget();
      if (!tg) return;
      setQuery('');
      setModOnly(false);
      setCat(tg.cat);
      setFocus(tg.focus);
    };
    window.addEventListener(SETTINGS_GOTO_EVENT, go);
    return () => window.removeEventListener(SETTINGS_GOTO_EVENT, go);
  }, []);
  useEffect(() => {
    if (!focus) return;
    let off: ReturnType<typeof setTimeout> | undefined;
    const raf = requestAnimationFrame(() => {
      const el = mainRef.current?.querySelector<HTMLElement>(`[data-setting="${CSS.escape(focus)}"]`);
      if (el) {
        el.scrollIntoView({ block: 'center' });
        el.setAttribute('data-flash', '');
        off = setTimeout(() => el.removeAttribute('data-flash'), 2200);
      }
      setFocus(undefined);
    });
    return () => { cancelAnimationFrame(raf); if (off) clearTimeout(off); };
  }, [focus, cat]);
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const q = deferred.trim();
  const [resCat, setResCat] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  // Dizin sayfa açılışında bir kez kurulur (≈120 kayıt); her tuşta yalnız puanlama çalışır
  const index = useMemo(
    () => buildIndex(SCHEMA.filter((d) => !d.hidden).map((d) => ({
      id: d.id,
      category: d.category,
      label: tk(`set_${d.id}`),
      desc: d.desc ? tk(`setDesc_${d.id}`) : '',
      group: d.group ? tk(d.group) : '',
      catLabel: tk(CATEGORIES.find((c) => c.id === d.category)?.labelKey ?? ''),
      order: SCHEMA.indexOf(d),
    }))),
    []
  );
  const toks = useMemo(() => tokenize(q), [q]);
  const hits = useMemo(() => {
    const shown = (h: { entry: { order: number } }) => visKey[h.entry.order] === '1';
    const base = q ? searchIndex(index, q).filter(shown) : modOnly ? index.map((entry) => ({ entry, score: 0 })).filter(shown) : null;
    return base && modOnly ? keepModified(base.map((h) => ({ ...h, id: h.entry.id })), modSet) : base;
  }, [q, index, visKey, modOnly, modSet]);
  const hitCats = useMemo(() => {
    const m: Record<string, number> = {};
    for (const h of hits ?? []) m[h.entry.category] = (m[h.entry.category] ?? 0) + 1;
    return m;
  }, [hits]);
  const matches = useMemo(() => {
    if (!hits) return null;
    const list = hits.filter((h) => !resCat || h.entry.category === resCat);
    return list.map((h) => SCHEMA[h.entry.order]);
  }, [hits, resCat]);
  useEffect(() => { setResCat(null); }, [q]);
  const openHit = (d: SettingDef) => {
    setQuery('');
    setModOnly(false);
    setCat(d.category);
    setFocus(d.id);
  };
  // "/" aramaya odaklanır (başka bir alanda yazarken değil)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || el?.closest('input,textarea,select,[contenteditable="true"],.monaco-editor')) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const counts = useMemo(() => {
    return JSON.parse(countsKey) as Record<string, number>;
  }, [countsKey]);

  const current = CATEGORIES.find((c) => c.id === cat) ?? CATEGORIES[0];
  const rows = SCHEMA.filter((d) => d.category === current.id && !d.hidden);
  // Kategori içinde özellik başına bölme: ardışık aynı gruptaki ayarlar bir bölmede toplanır; koşula bağlı gizli ayarlar sayılmaz
  const blocks = useMemo(() => {
    const out: { g?: string; items: SettingDef[]; shown: number }[] = [];
    for (const d of rows) {
      const last = out[out.length - 1];
      const shown = visKey[SCHEMA.indexOf(d)] === '1' ? 1 : 0;
      if (last && last.g === d.group) { last.items.push(d); last.shown += shown; } else out.push({ g: d.group, items: [d], shown });
    }
    return out.filter((b) => b.shown > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current.id, visKey]);
  const goGroup = (g: string) => {
    const el = mainRef.current?.querySelector<HTMLElement>(`[data-group="${CSS.escape(g)}"]`);
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
    el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    el.setAttribute('data-hit', '');
    window.setTimeout(() => el.removeAttribute('data-hit'), 1700);
  };
  // Kategori değişince içerik başa döner
  useEffect(() => { mainRef.current?.scrollTo({ top: 0 }); }, [cat]);

  return (
    <div className="@container flex flex-col flex-1 h-full min-w-0 bg-nv-editor select-none">
      <header className="flex items-center gap-2 @md:gap-4 h-12 px-3 @md:px-6 border-b border-nv-border shrink-0">
        <h1 className="text-[15px] @md:text-[16px] font-normal text-zinc-100 whitespace-nowrap">{t('setTitle')}</h1>
        <div className="settings-search relative flex-1 min-w-0">
          <Search size={13} className="settings-search-ico absolute start-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) { e.stopPropagation(); setQuery(''); }
              else if (e.key === 'Enter' && matches?.[0]) openHit(matches[0]);
            }}
            placeholder={t('setSearch')}
            aria-label={t('setSearch')}
            spellCheck={false}
            className={`${field} w-full h-7! text-[12.5px]! ps-8 pe-12`}
          />
          <span className="absolute end-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {hits && <span className="settings-count text-[10.5px] text-zinc-500 tabular-nums">{hits.length}</span>}
            {query ? (
              <button type="button" onClick={() => { setQuery(''); searchRef.current?.focus(); }} title={t('setClearSearch')} aria-label={t('setClearSearch')} className="settings-clear icon-btn w-5! h-5!">
                <X size={12} />
              </button>
            ) : (
              <kbd className="settings-kbd text-[10px] leading-none px-1.5 py-1 rounded border border-nv-border text-zinc-500">/</kbd>
            )}
          </span>
        </div>
        <button type="button" onClick={() => setModOnly((v) => !v)} aria-pressed={modOnly} title={t('sxModifiedTip')} data-on={modOnly ? '' : undefined}
          className="settings-chip shrink-0 h-7 px-2.5 rounded-full border border-nv-border text-[11.5px] text-zinc-400 whitespace-nowrap">
          {t('sxModified')} <span className="tabular-nums">{modSet.size}</span>
        </button>
        <span className="hidden lg:block text-[12px] text-zinc-500 ms-auto">{t('setAutoSaved')}</span>
        <button onClick={onClose} title={`${t('setClose')} (Esc)`} aria-label={t('setClose')} className="icon-btn ms-auto lg:ms-0 shrink-0">
          <X size={15} />
        </button>
      </header>

      <div className="flex flex-col @2xl:flex-row flex-1 min-h-0">
        <nav aria-label={t('setTitle')} className="no-scrollbar flex @2xl:block gap-1 @2xl:gap-0 w-full @2xl:w-56 shrink-0 border-b @2xl:border-b-0 @2xl:border-e border-nv-border bg-nv-side p-2 overflow-x-auto @2xl:overflow-x-hidden @2xl:overflow-y-auto">
          {CATEGORIES.map((c) => {
            const active = !q && !modOnly && c.id === cat;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setQuery('');
                  setModOnly(false);
                  setCat(c.id);
                }}
                aria-current={active ? 'page' : undefined}
                ref={active ? (el) => el?.scrollIntoView({ inline: 'center', block: 'nearest' }) : undefined}
                className={`settings-cat @2xl:w-full shrink-0 flex items-center gap-2.5 h-8 px-2.5 rounded text-[13px] text-start whitespace-nowrap ${
                  active ? 'bg-nv-active text-zinc-50' : 'text-zinc-400 hover:bg-nv-hover hover:text-zinc-200'
                }`}
              >
                <span className="shrink-0">{ICONS[c.icon]}</span>
                <span className="truncate flex-1">{tk(c.labelKey)}</span>
                {counts[c.id] ? <span className="text-[10px] px-1.5 rounded-full bg-indigo-500/20 text-indigo-300">{counts[c.id]}</span> : null}
              </button>
            );
          })}
        </nav>

        <main ref={mainRef} className="flex-1 min-w-0 min-h-0 overflow-y-auto px-3 @md:px-8 py-4 @md:py-5">
          <div className="@container max-w-[860px]">
            {matches ? (
              <div className="settings-pane">
                <div className="mb-4 flex flex-wrap items-center gap-1.5" role="tablist" aria-label={t('setSearch')}>
                  <button type="button" role="tab" aria-selected={!resCat} onClick={() => setResCat(null)} className="settings-chip h-6 px-2.5 rounded-full border border-nv-border text-[11.5px] text-zinc-400" data-on={!resCat ? '' : undefined}>
                    {t('setAll')} <span className="tabular-nums">{hits?.length ?? 0}</span>
                  </button>
                  {CATEGORIES.filter((c) => hitCats[c.id]).map((c) => (
                    <button key={c.id} type="button" role="tab" aria-selected={resCat === c.id} onClick={() => setResCat(resCat === c.id ? null : c.id)} className="settings-chip h-6 px-2.5 rounded-full border border-nv-border text-[11.5px] text-zinc-400" data-on={resCat === c.id ? '' : undefined}>
                      {tk(c.labelKey)} <span className="tabular-nums">{hitCats[c.id]}</span>
                    </button>
                  ))}
                </div>
                {modOnly && matches.length > 0 && (
                  <div className="mb-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => { if (await confirm(t('sxResetListedConfirm').replace('{n}', String(matches.length)), { danger: true })) matches.forEach((d) => resetOne(d.id)); }}
                      className="h-7 px-2.5 rounded border border-nv-border text-[12px] text-zinc-300 hover:bg-nv-hover inline-flex items-center gap-1.5"
                    >
                      <RotateCcw size={12} />{t('sxResetListed').replace('{n}', String(matches.length))}
                    </button>
                  </div>
                )}
                {matches.length === 0 ? (
                  <div className="settings-group py-10 text-center">
                    <Search size={22} className="mx-auto mb-3 text-zinc-600" />
                    <p className="text-[13px] text-zinc-300">{modOnly && !q ? t('sxNoneModified') : t('setNoResults')}</p>
                    <p className="mt-1 text-[12px] text-zinc-500">{modOnly && !q ? t('sxNoneModifiedHint') : t('setNoResultsHint')}</p>
                  </div>
                ) : (
                  CATEGORIES.map((c, ci) => {
                    const list = matches.filter((d) => d.category === c.id);
                    return list.length ? (
                      <section key={c.id} className="settings-group mb-6" style={{ ['--i' as string]: Math.min(ci, 6) } as React.CSSProperties}>
                        <h2 className="mb-1.5 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-indigo-300/80">
                          {tk(c.labelKey)}
                          <span className="text-[10.5px] font-normal normal-case tracking-normal text-zinc-500">{list.length}</span>
                        </h2>
                        <div className="rounded-lg border border-nv-border bg-nv-side/40 px-4">
                          {list.map((d) => (
                            <Row key={d.id} def={d} toks={toks} tag={d.group ? tk(d.group) : undefined} />
                          ))}
                        </div>
                      </section>
                    ) : null;
                  })
                )}
              </div>
            ) : (
              <section key={current.id} className="settings-pane">
                <h2 className="text-[20px] font-light text-zinc-100 mb-3">{tk(current.labelKey)}</h2>
                {current.id === 'editor' && <EditorPreview />}
                {blocks.filter((x) => x.g).length > 1 && (
                  <nav aria-label={tk(current.labelKey)} className="mb-5 flex flex-wrap gap-1.5">
                    {blocks.filter((x) => x.g).map((x) => (
                      <button key={x.g} type="button" onClick={() => goGroup(x.g as string)} className="settings-chip h-6 px-2.5 rounded-full border border-nv-border text-[11.5px] text-zinc-400 hover:text-zinc-100 hover:border-zinc-600">
                        {tk(x.g as string)}
                      </button>
                    ))}
                  </nav>
                )}
                {blocks.map((blk, bi) => (
                  <section key={blk.g ?? `_${bi}`} data-group={blk.g} className="settings-group mb-6 scroll-mt-4" style={{ ['--i' as string]: Math.min(bi, 6) } as React.CSSProperties}>
                    {blk.g && (
                      <h3 className="mb-1.5 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-indigo-300/80">
                        {tk(blk.g)}
                        <span className="text-[10.5px] font-normal normal-case tracking-normal text-zinc-500">{blk.shown}</span>
                      </h3>
                    )}
                    <div className="rounded-lg border border-nv-border bg-nv-side/40 px-4">
                      {blk.items.map((d) => <Row key={d.id} def={d} />)}
                    </div>
                  </section>
                ))}
                {current.id === 'collab' && (
                  <>
                    <TokenField />
                    <RoomIdField />
                    <InviteField />
                    {collabUrl && !/^(wss:\/\/|ws:\/\/(localhost|127\.0\.0\.1)[:/])/.test(collabUrl.trim()) && (
                      <p className="mt-2 text-[12px] text-rose-400">{t('setCollabUrlInvalid')}</p>
                    )}
                  </>
                )}
                {current.id === 'appearance' && <><ThemeIo /><ThemeGallery /></>}
                {current.id === 'ai' && <><OllamaManager /><LibraryPanel /><SemIndexPanel /><AgentWorktreePanel /><NextEditPanel /><AgentContainerPanel /><EvalPanel /><DepAuditPanel /><IdeMcpPanel /><UsageStatsPanel /></>}
                {current.id === 'extensions' && <ExtensionsSettings onOpenStore={onOpenExtensions} />}
                {current.id === 'mcp' && <McpSettings />}
                {current.id === 'trust' && <><TrustSettings /><WorkspaceRootsPanel /></>}
                {current.id === 'shortcuts' && <Shortcuts />}
                {current.id === 'about' && <About />}
              </section>
            )}
          </div>
        </main>
      </div>
      {dialog}
    </div>
  );
};
