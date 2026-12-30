import React, { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } from 'react';
import { buildGitDecor } from './services/gitScope';
import { useTrust } from './services/trustService';
import { useExtSandbox } from './services/useExtSandbox';
import { useSettingValue, useSettingsActions, useSettingsEffect, useSettingsGetter } from './services/SettingsContext';
import { useCollabToken } from './services/useCollabToken';
import { getCollabRoomId } from './services/collabRoom';
import { loadSettings } from './services/settings';
import { useGithubAuth } from './services/useGithubAuth';
import { useConsoleLogs } from './services/useConsoleLogs';
import { useWindowLayout } from './services/useWindowLayout';
import { useBackgroundUpdates } from './services/useBackgroundUpdates';
import { useFullscreenState, useDensityAttribute, useZenShortcuts, useLocalhostUrl, useEscClose } from './services/useShellListeners';
import { PREVIEW_URL_EVENT } from './services/ports';
import { TRY_EVENT } from './services/tryActions';
import { useUsageTracking } from './services/useUsageTracking';
  import { settleDirty } from './services/dirtyState'; import { useMcpTip } from './components/McpActivity';
import { buildAppMenus, buildPaletteCommands } from './services/appMenus';
import type { PaletteCommand } from './components/CommandPalette';
import { requestSettingsTarget } from './services/settingsNav';
import { goToLine, runEditorAction, flushEditorChanges } from './services/editorBridge';
import { type MenuGroup } from './components/MenuBar';
import { runDefaultTests } from './services/testRunStore';
import { loadItemTasks, runItemTask } from './services/tasks';
import './i18n/uiTextDev'; // hata ayıklama/dil sunucusu/terminal metinleri (menü ve komutlarda gerekir)
import './i18n/uiTextRemote'; // uzak sunucu (SSH) metinleri (menü, komut ve durum çubuğunda gerekir)
import { getDebugState, initDebug, isDebuggable, setLocationHandler, startDebug, stopDebug, subscribeDebug } from './services/debugStore';
import { checkForUpdates } from './services/updateService';
import { listExtThemes, useExtensions } from './services/extensionsService';
import { sendTerminal, sendTerminalWhenReady, runCommandFor } from './services/terminalBridge';
import { baseName, languageFromName } from './services/lang';
import { clamp, loadStoredNumber, saveStoredNumber } from './components/ResizeHandle';
import { usePanelSizes } from './services/usePanelSizes';
import { usePanelState } from './services/usePanelState';
import { useSnippetDraft } from './services/useSnippetDraft';
import { nextTodoSeed, type SearchSeed } from './services/todoSearch';
import { normalizeSplit, type SplitState, type GroupId } from './services/splitLayout';
import { getBindings, getOverrides, subscribeBindings, commandForEvent, comboFromEvent, shadowedEditorDefaults, remapShortcutLabel, getCommand } from './services/keybindings';
import { t, getUiLang } from './i18n/uiText';
import { previewKind } from './services/previewKind';
import type { FileItem, GitStatus } from './types';
import type { PickerMode } from './components/BranchPicker';
import { normPath } from './services/problems';
import { isRightPanelOverlay, type ZenSnap } from './services/panelLayout';
import { useTreeSync } from './services/useTreeSync';
import { usePanelActions } from './services/usePanelActions';
import { useFileOperations } from './services/useFileOperations';
import { useWorkspaceOpen } from './services/useWorkspaceOpen';
import { useSaveFile } from './services/useSaveFile';
import { useTabGroups } from './services/useTabGroups';
import { relativeToRoot } from './services/blame';
import { requestFileHistory, requestHeadCompare } from './services/fileHistoryBridge';
import { useGitRefresh } from './services/useGitRefresh';
import './i18n/uiTextScm';
import './i18n/uiTextComp'; // oturum, onay ve günlük metinleri (açılışta gerekir)
import { type UnsavedChoice } from './components/AppDialogs';
import { track } from './services/analytics';
import { useEvent } from './services/useEvent';
import { useFocusTrap } from './services/useFocusTrap';
import { forgetRecentFolder, getRecentFolders } from './services/recentFolders';
import { pushRecent } from './services/recentFiles';
import { createShortcutHandler } from './services/shortcutHandler';
import { recordHabit, type HabitAction } from './services/habits'; // akıllı karşılama: cihaz içi alışkanlık sayacı (yalnız özellik kimliği)
import { NEW_PROJECT_EVENT } from './services/newProject';
import { useDevContainer } from './services/useDevContainer';
import { wantsLargeView } from './services/largeFile';
import { readText, isBinaryViewName, customRunCommands, type ReadResult } from './services/appHelpers';
import { reloadSnippets } from './services/userSnippets';
import { rememberClosed, popClosed } from './services/session';
import { useSessionPersistence } from './services/useSessionPersistence';
import { AppStatusBar } from './components/AppStatusBar';
import { AppFloatingPanels } from './components/AppFloatingPanels';
import { AppHeader } from './components/AppHeader';
import { AppOverlays } from './components/AppOverlays';
import { AppEditorColumn } from './components/AppEditorColumn';
import { AppSidebar } from './components/AppSidebar';
import { AppRightPanels } from './components/AppRightPanels';
import { runSandboxed, useFormatSettings, useAgentWindowEffects, useDiffTabRefresh } from './services/useAppEffects';

const useDebugStatus = () => useSyncExternalStore(subscribeDebug, () => getDebugState().status, () => getDebugState().status);
// Ayar anahtar grupları (P-13): modül düzeyinde sabit; useSettingsEffect bu dizilere göre yeniden kurulur.
const LOCAL_HISTORY_KEYS = ['localHistory', 'localHistoryMax'] as const;

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  // VS Code gibi: açılışta karşılama sayfası gösterilir (kullanıcı kapatabilir).
  const [showLanding, setShowLanding] = useState(() => loadSettings().values.welcomeOnStartup !== false);
  const [showSettings, setShowSettings] = useState(false);
  // Açılışta hiçbir proje/dosya otomatik açılmaz: ağaç yalnız kullanıcının açtığı klasörden gelir.
  const [files, setFiles] = useState<FileItem[]>([]);
  const filesRef = useRef(files);
  filesRef.current = files;
  const untitledCounter = useRef(0);
  const [openFiles, setOpenFiles] = useState<FileItem[]>([]);
  const openFilesRef = useRef<FileItem[]>([]);
  const handleSaveFileRef = useRef<(f: FileItem, manual?: boolean, formatToo?: boolean) => Promise<boolean>>(async () => true);
  const refreshGitStatusRef = useRef<() => Promise<void>>(async () => {});
  openFilesRef.current = openFiles;
  // İçerik editörün modelinde yaşar; burada yalnız kaydedilmemiş son metinler tutulur (P-01/P-07). liveTick: değişiklik toplu geldiğinde artar.
  const liveContent = useRef(new Map<string, string>());
  const [liveTick, setLiveTick] = useState(0);
  const recentSaves = useRef(new Map<string, number>());
  const getContent = (f: { id: string; content?: string }) => liveContent.current.get(f.id) ?? f.content ?? '';
  const rootPathRef = useRef<string | null>(null);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);

  // Bölünmüş editör (F-03): en çok iki grup; activeFileId her zaman ODAKTAKİ grubun etkin dosyasıdır (kaydet/çalıştır/önizleme değişmeden çalışır).
  const [splitRaw, setSplitRaw] = useState<SplitState | null>(null);
  const [splitRatio, setSplitRatio] = useState(() => clamp(loadStoredNumber('nova.split.ratio', 0.5), 0.2, 0.8));
  const closeNextHint = useRef<string | null>(null);
  const [showKeybindings, setShowKeybindings] = useState(false);
  useSyncExternalStore(subscribeBindings, getOverrides, getOverrides); // kısayol değişince yeniden çiz (menü/palet etiketleri)
  const kbBindings = getBindings();

  // Yerel Proje ve Git Durumu
  const [currentRootPath, setCurrentRootPath] = useState<string | null>(null);
  rootPathRef.current = currentRootPath;
  const [currentRootName, setCurrentRootName] = useState<string>('NovaCode-Studio');
  // Uzak (SSH) çalışma alanı açıksa ana bilgisayar; kök yol `ssh://<ana>/<yol>` biçimindedir (docs/brain/actions/remote-ssh.md)
  const [remoteHost, setRemoteHost] = useState<{ hostId: string; name: string } | null>(null);
  const remoteRef = useRef(remoteHost);
  remoteRef.current = remoteHost;
  const [showRemote, setShowRemote] = useState(false);
  const [remoteMenu, setRemoteMenu] = useState(false);
  useEffect(() => window.electronAPI?.ssh?.onEvent((ev) => {
    const r = remoteRef.current;
    if (ev.type !== 'disconnected' || !r || r.hostId !== ev.id) return;
    if (ev.reason !== 'closed') { addLog('warn', t('rmLost').replace('{h}', r.name)); window.dispatchEvent(new CustomEvent('nova:ssh-lost', { detail: { hostId: r.hostId, name: r.name, root: rootPathRef.current, reason: ev.reason, shells: ev.shells } })); } // kullanıcı kapattıysa uyarı yok; koptuysa RemoteReconnect yeniden bağlanır
    setRemoteHost(null); // bağlantı gidince uzak ağaç anlamsızdır: klasörsüz duruma dön (kaydedilmemiş sekmeler kalır)
    rootPathRef.current = null;
    treeSeq.current++;
    setCurrentRootPath(null);
    setFiles([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);
  const [gitStatus, setGitStatus] = useState<GitStatus>({ isRepo: false, changes: [] });
  const [picker, setPicker] = useState<PickerMode | null>(null);
  const [devDlg, setDevDlg] = useState<null | 'timeline' | 'snippets' | 'brain'>(null); // zaman çizelgesi (F-07) / snippet düzenleyici (F-06)
  const openSnDlg = useCallback(() => setDevDlg('snippets'), []);
  const snDraft = useSnippetDraft(openSnDlg); // editör bağlam menüsü: seçimi snippet taslağına çevir
  const [taskPicker, setTaskPicker] = useState(false);
  // Görev/bul-değiştir/çoklu imleç metinleri gecikmeli sözlükte (paket bütçesi): boşta yüklenir, menüler yenilenir
  const [extraTexts, setExtraTexts] = useState(false);
  useEffect(() => { void import('./i18n/uiTextAi').then(() => setExtraTexts(true)); }, []);
  const [gitNotice, setGitNotice] = useState<{ id: number; ok: boolean; text: string } | null>(null);
  const [noticeShown, setNoticeShown] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [compMenu, setCompMenu] = useState<{ x: number; y: number } | null>(null);
  const [histMenu, setHistMenu] = useState<{ x: number; y: number } | null>(null);
  // Durum çubuğundaki "son commit" özeti: depo/dal/ileri sayısı/değişiklik sayısı değişince tazelenir (commit sonrası liste küçülür)
  const [lastCommit, setLastCommit] = useState<{ author: string; ts?: number; when: string } | null>(null);
  const [agoTick, setAgoTick] = useState(0);
  useEffect(() => {
    if (!currentRootPath || !gitStatus.isRepo || !window.electronAPI?.gitLog) { setLastCommit(null); return; }
    let alive = true;
    void window.electronAPI.gitLog(currentRootPath, 1).then((r) => {
      if (!alive) return;
      const c = r.success ? r.commits[0] : undefined;
      setLastCommit(c ? { author: c.author, ts: c.ts, when: c.when } : null);
    }).catch(() => { if (alive) setLastCommit(null); });
    return () => { alive = false; };
  }, [currentRootPath, gitStatus.isRepo, gitStatus.branch, gitStatus.ahead, gitStatus.files?.length]);
  useEffect(() => {
    if (!lastCommit?.ts) return;
    const id = window.setInterval(() => setAgoTick((n) => n + 1), 60000);
    return () => window.clearInterval(id);
  }, [lastCommit?.ts]);

  // Paneller (src/services/usePanelState.ts)
  const {
    activeSidebarTab, setActiveSidebarTab, showRightPanel, setShowRightPanel, agentOpen, setAgentOpen,
    showBottomTerminal, setShowBottomTerminal, terminalMaximized, setTerminalMaximized, zen, setZen, sidebarVisible, setSidebarVisible,
  } = usePanelState();
  const [sbMounted, setSbMounted] = useState(true);
  const [isLoadingProject, setIsLoadingProject] = useState(false);

  // Sürüklenebilir panel boyutları (tercihler tarayıcıda saklanır)
  const [searchSeed, setSearchSeed] = useState<SearchSeed | null>(null);
  const { sidebarWidth, setSidebarWidth, terminalHeight, setTerminalHeight, previewWidth, setPreviewWidth, aiWidth, setAiWidth } = usePanelSizes(); // src/services/usePanelSizes.ts
  // Pencere genişliği ve pencereli görünüm: useWindowLayout (src/services/useWindowLayout.ts)
  const { vw, windowed } = useWindowLayout();
  const compactMenu = vw < 1340 || windowed; // dar pencerede menü başlıkları tek "Menü" düğmesine toplanır
  // Telefon/dar tablet: kenar çubuğu editörü ezmez, üstüne biner (sağ paneller gibi); dışına dokunmak veya dosya seçmek kapatır
  const compactLeft = vw < 760;
  // Sürekli genişlik CSS'te (vw her pikselde değil 16 px adımlarla gelir); sbW yalnız eşik hesabı için sayısal karşılığı
  const sbCss = compactLeft ? `max(200px, min(${sidebarWidth}px, 320px, calc(100vw - 96px)))` : `min(${sidebarWidth}px, max(180px, 34vw))`;
  const sbW = compactLeft ? Math.max(200, Math.min(sidebarWidth, 320, vw - 96)) : Math.min(sidebarWidth, Math.max(180, Math.round(vw * 0.34)));

  // Ortak düzenleme (kendi sunucun, açık kaynak Yjs). Ayarlar tarayıcıda saklanır.
  // Ayarlar (gerçek zamanlı, tek kaynak: SettingsContext). Her ayar kendi aboneliğiyle okunur (P-13): yalnız çizimde kullanılanlar
  // (aşağıdaki blok) App'i o ayar değişince yeniden çizer; yan etkiler useSettingsEffect ile, olay işleyicileri getSettings() ile okur.
  const setSetting = useSettingsActions().set;
  const getSettings = useSettingsGetter();
  const [palette, setPalette] = useState<null | '' | '>' | ':' | '*' | '#' | 'theme'>(null);
  const themeOrig = useRef({ editorTheme: 'auto', extTheme: '' }); // tema seçici açılırken özgün tema (Esc ile geri yüklenir)
  const [updateDlg, setUpdateDlg] = useState<null | 'update' | 'notes'>(null);
  const { installed: extInstalled } = useExtensions();
  const [localUrl, setLocalUrl] = useState<string | null>(null); // terminalde yakalanan yerel sunucu adresi (önizleme için)
  const autoPreviewed = useRef<Set<string>>(new Set());
  const { token: collabToken } = useCollabToken();
  // Çizimde kullanılan ayarlar (her biri ayrı abonelik; bu ayarlardan biri değişince yalnız App yeniden çizilir)
  const collabEnabled = useSettingValue('collabEnabled') === true;
  const extSandboxOn = useSettingValue('extSandbox') === true; // yerel eklenti çalışma ortamı (varsayılan KAPALI)
  const collabUrl = String(useSettingValue('collabUrl'));
  const sidebarRight = useSettingValue('sidebarPosition') === 'right';
  const tabSize = Number(useSettingValue('tabSize')) || 2;
  const activityBarSetting = useSettingValue('activityBarVisible') !== false;
  const statusBarSetting = useSettingValue('statusBarVisible') !== false;
  const menuBarSetting = useSettingValue('menuBarVisible') !== false;
  const centeredLayout = useSettingValue('centeredLayout') === true;
  const quickInputCenter = useSettingValue('quickInputPosition') === 'center';
  const layoutDensity = useSettingValue('layoutDensity') === 'compact' ? 'compact' : 'default';
  const activityBarVisible = activityBarSetting && !zen;
  const statusBarVisible = statusBarSetting && !zen;
  const menuBarVisible = menuBarSetting && !zen;
  const aiButtonVisible = useSettingValue('aiButtonVisible') !== false;  const [layoutOpen, setLayoutOpen] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(() => !!document.fullscreenElement);
  const zenSnap = useRef<ZenSnap | null>(null);
  const treeDensity = useSettingValue('treeDensity');
  const treeIndentGuides = useSettingValue('treeIndentGuides') !== false;
  const showOpenEditors = useSettingValue('showOpenEditors') !== false;
  const welcomeOnStartup = useSettingValue('welcomeOnStartup') === true;
  const terminalShowBranch = useSettingValue('terminalShowBranch') !== false;
  const localHistoryOn = useSettingValue('localHistory') !== false;
  const showGitDecorations = useSettingValue('showGitDecorations') !== false;
  const editorThemeSetting = useSettingValue('editorTheme');
  const extThemeSetting = useSettingValue('extTheme');
  const analyticsEnabled = useSettingValue('analyticsEnabled') === true;
  const updateAutoDownload = useSettingValue('updateAutoDownload') === true;

  // Son açılan klasörler (yalnız yerelde, ana süreçte tutulur): tek paylaşılan çağrı (P-21)
  const [recentFolders, setRecentFolders] = useState<{ path: string; name: string }[]>([]);
  const [recentLoaded, setRecentLoaded] = useState(false);
  const loadRecent = (force = false) => {
    void getRecentFolders(force).then((l) => { setRecentFolders(l); setRecentLoaded(true); });
  };
  useEffect(() => {
    loadRecent();
    const fallback = window.setTimeout(() => setRecentLoaded(true), 3000);
    return () => window.clearTimeout(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const collabUrlValid = /^(wss:\/\/|ws:\/\/(localhost|127\.0\.0\.1)[:/])/.test(collabUrl.trim());

  // Terminal Logları + iframe konsol iletileri: useConsoleLogs (src/services/useConsoleLogs.ts)
  const { logs, setLogs, pushLog } = useConsoleLogs();

  const sbInitial = useRef(true);
  const { auth, ready: authReady } = useGithubAuth();

  // Gerçek Zamanlı Disk Değişikliği Dinleyicisi (File Watcher): ağaç eşitleme useTreeSync'te (src/services/useTreeSync.ts)
  const { loadTree, loadLazyChildren, scheduleTreeReload, treeSeq } = useTreeSync({ setFiles, filesRef, rootPathRef });
  useEffect(() => {
    const api = window.electronAPI;
    if (!api?.onFileChanged) return;
    const unsubscribe = api.onFileChanged(async ({ filename, rootPath, changed }) => {
      try {
        // Yalnız şu an açık olan klasörün değişiklikleri işlenir (yeniden başlatmada eski izleyici ağacı sızdırmasın).
        if (rootPath && rootPath === rootPathRef.current) {
          void scheduleTreeReload(rootPath, changed);
          refreshGitStatus(rootPath);
        }
        // Açık sekmeler (B-05): değişmemiş sekme diskten yenilenir; kaydedilmemiş düzenlemesi olan sekmede uyarı gösterilir;
        // diskten silinen/taşınan dosyanın sekmesi "diskte yok" olarak işaretlenir (içerik korunur).
        const changedSet = new Set((changed ?? []).map((p) => normPath(p)));
        const targets = openFilesRef.current.filter((f) => f.path && changedSet.has(normPath(f.path)));
        for (const f of targets) {
          const r = await readText(f.path as string);
          if (!r.ok) {
            if (!r.reason && /ENOENT|no such file/i.test(r.error)) {
              setOpenFiles((prev) => prev.map((o) => (o.id === f.id && !o.missing ? { ...o, missing: true } : o)));
            }
            continue;
          }
          const text = r.text;
          const savedAt = recentSaves.current.get(f.id);
          const own = savedAt !== undefined && Date.now() - savedAt < 1500; // kendi kaydımızın yankısı
          setOpenFiles((prev) =>
            prev.map((o) => {
              if (o.id !== f.id) return o;
              if (!o.isModified) {
                return o.content === text && !o.missing && !o.externalChange ? o : { ...o, content: text, missing: false, externalChange: false };
              }
              if (text === o.content || own) return o.missing ? { ...o, missing: false } : o;
              return o.externalChange && !o.missing ? o : { ...o, externalChange: true, missing: false };
            })
          );
        }
      } catch (err) {
        addLog('error', t('appTreeRefreshFail').replace('{e}', `${filename || ''} ${String(err)}`.trim()));
      }
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Yerel geçmiş ayarı ana sürece iletilir (F-07); kapatılınca tüm yerel geçmiş silinir (KVKK: kullanıcı kontrolü)
  useSettingsEffect(LOCAL_HISTORY_KEYS, (s) => {
    const h = window.electronAPI?.history;
    if (!h) return;
    const enabled = s.localHistory !== false;
    void h.config({ enabled, maxVersions: Number(s.localHistoryMax) || 30 });
    if (!enabled) void h.clear('all');
  });
  // Kullanıcı snippet'leri: açılışta ve çalışma klasörü değişince yeniden okunur (F-06)
  useEffect(() => { void reloadSnippets(); }, [currentRootPath]);

  // GitHub bağlanınca/çıkınca Git durumu hemen yenilenir (bağlı değilken Git verisi kilitlidir).
  useEffect(() => {
    const offAuth = window.electronAPI?.github?.onAuth(() => {
      void refreshGitStatusRef.current();
    });
    // .git içindeki HEAD/index/refs değişimi (terminal, başka araç) anında yansır.
    const offGit = window.electronAPI?.onGitChanged?.(() => {
      void refreshGitStatusRef.current();
    });
    return () => {
      offAuth?.();
      offGit?.();
    };
  }, []);

  // HTML dosyası etkin olunca önizleme kendiliğinden açılır (ayar: previewAutoOpen; oturumda dosya başına bir kez;
  // dar pencerede ve başka bir sağ panel (ör. yapay zekâ) açıkken açılmaz)
  useEffect(() => {
    if (getSettings().previewAutoOpen === false || !activeFileId || vw < 1100) return;
    const f = openFiles.find((x) => x.id === activeFileId);
    if (!f || previewKind(f.name) !== 'html' || autoPreviewed.current.has(f.id) || showRightPanel !== null) return;
    autoPreviewed.current.add(f.id);
    setShowRightPanel('preview');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFileId]);
  // Dar ekranda (kenar çubuğu üstüne biner) dosya seçilince kenar çubuğu kapanır; editör hemen görünür
  useEffect(() => {
    if (sbInitial.current) { sbInitial.current = false; return; }
    if (window.innerWidth < 760) setSidebarVisible(false);
  }, [activeFileId]);

  // Ayarlar penceresi: Esc ile kapanır (palet veya güncelleme penceresi açıksa onlar önce kapanır)
  useEscClose(showSettings, palette !== null || updateDlg !== null, () => setShowSettings(false));

  // Eklenti ve uygulama güncellemelerinin sessiz denetimi: useBackgroundUpdates
  useBackgroundUpdates();

  // Terminal çıktısında yakalanan yerel sunucu adresi (http://localhost:PORT): önizleme panelinde tek tıkla açılır
  useLocalhostUrl(setLocalUrl);
  // Portlar panelinden "uygulama içi önizlemede aç": sağ panel önizlemeye geçer, adres yalnız yerel kabul edilir (Preview.safeLocalUrl)
  const [previewReq, setPreviewReq] = useState<{ url: string; n: number } | null>(null);
  // Yenilikler notlarındaki "denemek için tıkla" bağlantıları: yalnız sabit eylem listesi (tryActions.ts)
  useEffect(() => {
    const on = (e: Event) => {
      const id = String((e as CustomEvent).detail || '');
      if (id === 'palette') setPalette('>'); else if (id === 'quickopen') setPalette(''); else if (id === 'themes') setPalette('theme');
      else if (id === 'settings') setShowSettings(true); else if (id === 'snippets') setDevDlg('snippets'); else if (id === 'timeline') setDevDlg('timeline');
      else return;
    };
    window.addEventListener(TRY_EVENT, on);
    return () => window.removeEventListener(TRY_EVENT, on);
  }, []);
  useEffect(() => {
    const on = (e: Event) => { const u = String((e as CustomEvent).detail || ''); if (!/^http:\/\/localhost(:\d{1,5})?$/.test(u)) return; setShowLanding(false); setShowRightPanel('preview'); setPreviewReq((p) => ({ url: u, n: (p?.n ?? 0) + 1 })); };
    window.addEventListener(PREVIEW_URL_EVENT, on);
    return () => window.removeEventListener(PREVIEW_URL_EVENT, on);
  }, [setShowRightPanel]);

  // Kısayol tuşları. Dinleyici tek sefer kurulur; her render'da güncel işleyiciye yönlenir.
  // Hata ayıklama: durum deposu, kesme noktaları çalışma klasörüne göre yüklenir; durunca dosya ve satır açılır
  const dbgStatus = useDebugStatus();
  const prevDbgStatus = useRef(dbgStatus);
  useEffect(() => { initDebug(currentRootPath); }, [currentRootPath]);
  useEffect(() => {
    if (dbgStatus === 'paused' && prevDbgStatus.current !== 'paused') { setActiveSidebarTab('debug'); setSidebarVisible(true); }
    prevDbgStatus.current = dbgStatus;
  }, [dbgStatus]);

  // ---- Bölünmüş editör: türetilmiş durum ve işlemler ----
  const poolIds = useMemo(() => openFiles.map((f) => f.id), [openFiles]);
  const split = useMemo(() => normalizeSplit(splitRaw, poolIds, activeFileId), [splitRaw, poolIds, activeFileId]);
  useEffect(() => { if (split !== splitRaw) setSplitRaw(split); }, [split, splitRaw]);
  const splitRef = useRef(split);
  splitRef.current = split;
  const groupFiles = useMemo(() => {
    if (!split) return null;
    const by = new Map(openFiles.map((f) => [f.id, f]));
    const pick = (ids: string[]) => ids.map((id) => by.get(id)).filter((f): f is FileItem => !!f);
    return { a: pick(split.a), b: pick(split.b) };
  }, [split, openFiles]);
  useEffect(() => {
    const id = window.setTimeout(() => saveStoredNumber('nova.split.ratio', splitRatio), 300);
    return () => window.clearTimeout(id);
  }, [splitRatio]);

  const { doSplit, closeSplitView, focusGroupId, focusOtherGroup, closeInGroup, selectInGroupTab, dropTab } = useTabGroups({
    splitRef, openFilesRef, closeNextHint, activeFileId, setSplitRaw, setActiveFileId, closeTab: (id) => handleCloseTab(id),
  });

  const shortcutHandler = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => shortcutHandler.current(e);
    window.addEventListener('keydown', onKeyDown);
    // Editör komutlarına atanan özel kısayollar (F-04): Monaco tuşu yakalamadan önce, yakalama aşamasında en dar yolla çalıştırılır.
    // Kullanıcının değiştirdiği/kaldırdığı komutun eski Monaco tuşu yutulur (varsa o tuşu tutan uygulama komutu çalışır).
    const onKeyCapture = (e: KeyboardEvent) => {
      if (document.body.dataset.kbCapture) return;
      const combo = comboFromEvent(e);
      if (!combo) return;
      const inEditor = !!(e.target as HTMLElement | null)?.closest?.('.monaco-editor');
      if (!inEditor) return;
      const b = getBindings();
      const id = commandForEvent(e, b, 'editor');
      if (id) {
        const c = getCommand(id);
        if (c?.monaco && c.def !== combo) { e.preventDefault(); e.stopPropagation(); runEditorAction(c.monaco); }
        return;
      }
      if (shadowedEditorDefaults(b).has(combo)) {
        e.preventDefault();
        e.stopPropagation();
        if (commandForEvent(e, b, 'app')) shortcutHandler.current(e);
      }
    };
    window.addEventListener('keydown', onKeyCapture, true);
    return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keydown', onKeyCapture, true); };
  }, []);

  shortcutHandler.current = createShortcutHandler(() => ({
    setPalette, recordHabit, pickSidebarForce, currentRootPath, toggleAI, openProblems, handleQuit, setSidebarVisible, setShowLanding, setShowSettings, setShowBottomTerminal,
    openFiles, activeFileId, handleSaveFile, handleRunCode, setShowKeybindings, handleOpenFolderDialog, handleOpenFileDialog, handleNewUntitled, reopenClosedTab,
    closeInGroup, splitRef, cycleTab, doSplit, focusOtherGroup, closeSplitView, toggleFullScreen,
  }));

  // Dosya ağacı için Git durumu: dosya -> harf, üst klasörler -> 'dir'
  const gitDecor = React.useMemo(() => buildGitDecor(gitStatus, currentRootPath, showGitDecorations), [gitStatus, currentRootPath, showGitDecorations]); // src/services/gitScope.ts

  const handleNewUntitled = () => {
    recordHabit('newFile');
    untitledCounter.current += 1;
    const newItem: FileItem = {
      id: `untitled-${Date.now()}`,
      name: `untitled-${untitledCounter.current}.txt`,
      type: 'file',
      language: 'plaintext',
      content: '',
    };
    setOpenFiles((prev) => [...prev, newItem]);
    setActiveFileId(newItem.id);
    setShowLanding(false);
    setShowSettings(false);
  };

  // MCP kaynağını editörde aç: içerik adsız bir sekmeye kopyalanır (kaynak sunucuda kalır, kaydedilene dek diske yazılmaz)
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ name?: string; text?: string }>).detail;
      if (!d || typeof d.text !== 'string') return;
      const name = String(d.name || 'resource.txt').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80) || 'resource.txt';
      const item: FileItem = { id: `untitled-${Date.now()}`, name, type: 'file', language: languageFromName(name), content: d.text, isModified: true };
      setOpenFiles((prev) => [...prev, item]);
      setActiveFileId(item.id);
      setShowLanding(false);
      setShowSettings(false);
    };
    window.addEventListener('nova:open-text', on);
    return () => window.removeEventListener('nova:open-text', on);
  }, []);

  const handleQuit = () => {
    const api = window.electronAPI;
    // Pencere kapatma yolu kaydedilmemiş değişiklik onayından geçer (B-02)
    if (api?.onCloseRequest && api.windowControls?.close) void api.windowControls.close();
    else if (api?.quitApp) void api.quitApp();
    else window.close();
  };

  const addLog = (type: 'info' | 'log' | 'warn' | 'error', text: string) => pushLog(type, text);

  // ----------------------------------------------------
  // Kaydedilmemiş değişiklik onayı (B-01/B-02)
  // ----------------------------------------------------
  const [unsavedAsk, setUnsavedAsk] = useState<{ files: FileItem[]; resolve: (c: UnsavedChoice) => void } | null>(null);
  const askUnsaved = (list: FileItem[]) =>
    new Promise<UnsavedChoice>((resolve) => {
      setUnsavedAsk((prev) => {
        prev?.resolve('cancel');
        return { files: list, resolve };
      });
    });

  // ----------------------------------------------------
  // Gerçek Klasör ve Dosya Seçimi
  // ----------------------------------------------------
  const trustState = useTrust();
  // Son klasöre geçişte arayüz anında yeni klasöre döner; ağaç ana süreçten gelince applyWorkspace tamamlar.
  const switchFrom = useRef<string | null>(null);
  const { applyWorkspace, handleOpenFolderDialog, handleOpenWsl, handleOpenRecent } = useWorkspaceOpen({
    rootPathRef, remoteRef, switchFrom, treeSeq, openFilesRef, liveContent, files, currentRootName,
    setCurrentRootPath, setCurrentRootName, setRemoteHost, setFiles, setOpenFiles, setActiveFileId, setShowLanding, setShowSettings,
    setActiveSidebarTab, setSidebarVisible, setIsLoadingProject, addLog, loadRecent,
    refreshGit: (root) => refreshGitStatus(root), openFilesViaInput: () => handleOpenFilesViaInput(),
  });

  useDevContainer({ getRoot: () => rootPathRef.current, getRootFiles: () => filesRef.current.map((f) => f.name), isTrusted: () => trustState.trusted, log: (type, text) => addLog(type, text) });
  const [npOpen, setNpOpen] = useState(false);
  useEffect(() => {
    const on = () => setNpOpen(true);
    window.addEventListener(NEW_PROJECT_EVENT, on);
    return () => window.removeEventListener(NEW_PROJECT_EVENT, on);
  }, []);

  const handleOpenFilesViaInput = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = async (e: Event) => {
      const fileList = (e.target as HTMLInputElement).files;
      if (!fileList || fileList.length === 0) return;

      const newItems: FileItem[] = [];
      for (let i = 0; i < fileList.length; i++) {
        const file = fileList[i];
        const content = await file.text();
        newItems.push({
          id: file.name + '-' + Date.now(),
          name: file.name,
          type: 'file',
          content,
          language: languageFromName(file.name)
        });
      }
      setFiles((prev) => [...newItems, ...prev]);
      setOpenFiles((prev) => [...newItems, ...prev]);
      setActiveFileId(newItems[0].id);
      setShowLanding(false);
      setShowSettings(false);
      addLog('info', t('appFilesLoaded').replace('{n}', String(newItems.length)));
    };
    input.click();
  };

  const handleOpenFileDialog = async () => {
    if (window.electronAPI?.openFileDialog) {
      const opened = await window.electronAPI.openFileDialog();
      if (opened.length > 0) {
        setOpenFiles((prev) => {
          const ids = new Set(prev.map(f => f.id));
          return [...prev, ...opened.filter(f => !ids.has(f.id))];
        });
        setActiveFileId(opened[0].id);
        setShowLanding(false);
        setShowSettings(false);
        addLog('info', t('appFilesOpened').replace('{n}', String(opened.length)));
      }
    } else {
      handleOpenFilesViaInput();
    }
  };

  // ----------------------------------------------------
  // Gerçek Git Entegrasyonu
  // ----------------------------------------------------
  // Git durum yenilemesi: src/services/useGitRefresh.ts (tek uçuş, birleşen istekler)
  const refreshGitStatus = useGitRefresh(currentRootPath, setGitStatus, getSettings);

  refreshGitStatusRef.current = refreshGitStatus;

  // ----------------------------------------------------
  // Dosya Seçim & Okuma & Kaydetme
  // ----------------------------------------------------
  const logReadFail = (r: ReadResult, name: string) => {
    if (r.reason === 'large') addLog('warn', t('appFileTooLarge').replace('{n}', name));
    else if (r.reason === 'binary') addLog('warn', t('appFileBinary').replace('{n}', name));
    else addLog('error', t('appReadFail').replace('{e}', r.error));
  };

  const handleSelectFile = async (file: FileItem) => {
    if (file.type === 'folder') return;
    if (file.path) pushRecent(file.path); // komut paleti boş sorguda son açılanları öne alır (yerel)
    // Zaten açıksa yalnız etkinleştir: kaydedilmemiş düzenlemenin üzerine yazılmaz
    if (openFilesRef.current.some((f) => f.id === file.id)) {
      setActiveFileId(file.id);
      return;
    }
    let targetFile = file;
    // SQLite dosyaları metin değildir: içerik okunmaz, görüntüleyici dosyayı ana süreçten salt okunur açar (içerik hiç düzenlenmez/kaydedilmez)
    if (file.path && isBinaryViewName(file.name)) targetFile = { ...file, content: '' }; // SQLite + ikili görseller (png/jpg/gif/webp): görüntüleyici dosyayı kendisi okur
    // Disktedki bir dosyaysa ve içeriği henüz okunmadıysa doğrudan diskten oku
    if (file.path && targetFile.content === undefined && window.electronAPI?.readFile) {
      const r = await readText(file.path);
      if (!r.ok && !wantsLargeView(r.reason, !!remoteRef.current)) { logReadFail(r, file.name); return; }
      targetFile = r.ok ? { ...file, content: r.text } : { ...file, content: '', largeView: true }; // ≥5 MB: salt okunur parça görünümü (services/largeFile.ts)
    }
    setOpenFiles((prev) => (prev.some((f) => f.id === targetFile.id) ? prev : [...prev, targetFile]));
    setActiveFileId(targetFile.id);
  };

  /** Sekmeleri onaysız kapatır (onay çağıranın işi). */
  const closeTabsNow = (ids: string[], remember = true) => {
    const idSet = new Set(ids);
    for (const f of openFilesRef.current) {
      if (!idSet.has(f.id)) continue;
      if (remember) rememberClosed(f);
      liveContent.current.delete(f.id);
    }
    const next = openFilesRef.current.filter((f) => !idSet.has(f.id));
    openFilesRef.current = next;
    setOpenFiles((prev) => prev.filter((f) => !idSet.has(f.id)));
    const hint = closeNextHint.current;
    setActiveFileId((cur) => (cur && idSet.has(cur) ? (hint && next.some((f) => f.id === hint) ? hint : next[next.length - 1]?.id ?? null) : cur));
  };

  /** Kaydedilmemiş değişiklik varsa Kaydet/Kaydetme/İptal sorar; devam edilebilirse true döner. */
  const confirmDirty = async (list: FileItem[]): Promise<boolean> => {
    if (list.length === 0) return true;
    const c = await askUnsaved(list);
    if (c === 'cancel') return false;
    if (c === 'save') {
      for (const f of list) if (!(await handleSaveFile(f, false))) return false;
    }
    return true;
  };

  const handleCloseTab = async (id: string) => {
    flushEditorChanges();
    const f = openFilesRef.current.find((x) => x.id === id);
    if (!f) return;
    if (f.isModified && !f.diff && !(await confirmDirty([f]))) return;
    closeTabsNow([id]);
  };

  // İçerik editörde (model) yaşar; buraya 250 ms sessizlikten sonra toplu gelir ve durum yerine bir bellek haritasına yazılır (P-01).
  const markDirty = (id: string) => {
    const f = openFilesRef.current.find((x) => x.id === id);
    if (!f || f.isModified || f.diff) return;
    openFilesRef.current = openFilesRef.current.map((x) => (x.id === id ? { ...x, isModified: true } : x));
    setOpenFiles((prev) => prev.map((x) => (x.id === id && !x.isModified ? { ...x, isModified: true } : x)));
  };
  const handleContentChange = (id: string, newContent: string) => {
    if (!openFilesRef.current.some((x) => x.id === id)) return; // sekme bu arada kapandı
    liveContent.current.set(id, newContent);
    if (!settleDirty(openFilesRef, setOpenFiles, id, newContent)) markDirty(id); // geri alıp kayıtlı içeriğe dönülünce işaret kalkar
    setLiveTick((n) => n + 1);
  };

  const { handleSaveFile } = useSaveFile({
    files, setFiles, setOpenFiles, openFiles, liveTick, activeFileId, openFilesRef, liveContent, recentSaves, handleSaveFileRef, getContent, getSettings, addLog,
    refreshGit: () => refreshGitStatus(),
  });

  const { refreshTree, handleCreateFile, handleRename, handleMove, handleDeleteFile, handleDuplicate, handlePaste, handleUndo, handleProperties, handleCompare, eImport, eZip, eUnzip, undoCount } = useFileOperations({
    currentRootPath, files, setFiles, setOpenFiles, setActiveFileId, openFilesRef, liveContent, loadTree, refreshGitStatus, addLog, handleSelectFile, closeTabsNow, activeFileId,
  });

  const handleCloseAll = async () => {
    flushEditorChanges();
    const dirty = openFilesRef.current.filter((f) => f.isModified && !f.diff);
    if (!(await confirmDirty(dirty))) return;
    closeTabsNow(openFilesRef.current.map((f) => f.id));
  }; const closeExcept = async (keep: (f: FileItem) => boolean) => { flushEditorChanges(); const drop = openFilesRef.current.filter((f) => !keep(f)); if (!(await confirmDirty(drop.filter((f) => f.isModified && !f.diff)))) return false; closeTabsNow(drop.map((f) => f.id)); return true; }; // sekme grubu geri yükleme: grup dışını kapatır (kirli sekme onaylı)

  /** Projeyi kapatır: kaydedilmemiş sekmeler sorulur, sekmeler ve ağaç temizlenir, karşılama sayfasına dönülür. */
  const handleCloseFolder = async () => {
    if (!rootPathRef.current) return;
    flushEditorChanges();
    const dirty = openFilesRef.current.filter((f) => f.isModified && !f.diff);
    if (!(await confirmDirty(dirty))) return;
    closeTabsNow(openFilesRef.current.map((f) => f.id), false);
    if (remoteRef.current) void window.electronAPI?.ssh?.disconnect?.(remoteRef.current.hostId);
    setRemoteHost(null);
    rootPathRef.current = null;
    treeSeq.current++;
    setCurrentRootPath(null);
    setCurrentRootName('');
    setFiles([]);
    setGitStatus({ isRepo: false, changes: [] });
    setShowSettings(false);
    setShowLanding(true);
    loadRecent(true);
  };

  const handleOpenInTerminal = (dir: string) => {
    setShowBottomTerminal(true);
    void sendTerminalWhenReady({ action: 'cd', dir });
  };

  // Disk değişti uyarısı: diskten yükle (düzenlemeler atılır) veya benimkini koru (kayıtta disk ezilir)
  const reloadFromDisk = async (id: string) => {
    const f = openFilesRef.current.find((x) => x.id === id);
    if (!f?.path) return;
    const r = await readText(f.path);
    if (!r.ok) { logReadFail(r, f.name); return; }
    liveContent.current.delete(id);
    setOpenFiles((prev) => prev.map((o) => (o.id === id ? { ...o, content: r.text, isModified: false, externalChange: false, missing: false } : o)));
  };
  // Yerel geçmişten geri yükleme (F-07): sürüm diske yazılır (mevcut içerik ana süreçte geçmişe alınır), açık sekme yenilenir.
  // Silinmiş dosya için üst klasör yeniden oluşturulur; sekme yoksa dosya açılır.
  const restoreFromHistory = async (p: string, content: string): Promise<boolean> => {
    const api = window.electronAPI;
    if (!api?.writeFile) return false;
    const dir = p.replace(/[\\/][^\\/]*$/, '');
    if (dir && dir !== p) await api.createFolder?.(dir);
    const res = await api.writeFile(p, content);
    if (!res.success) {
      addLog('error', t('tlRestoreFail').replace('{e}', res.error ?? p));
      return false;
    }
    const open = openFilesRef.current.find((f) => f.path && normPath(f.path) === normPath(p));
    if (open) await reloadFromDisk(open.id);
    else await openFileAt(p);
    if (currentRootPath) void loadTree(currentRootPath);
    refreshGitStatus();
    addLog('info', t('tlRestored').replace('{n}', p.split(/[\\/]/).pop() ?? p));
    return true;
  };
  const keepMine = async (id: string) => {
    const f = openFilesRef.current.find((x) => x.id === id);
    if (!f?.path) return;
    const r = await readText(f.path);
    setOpenFiles((prev) => prev.map((o) => (o.id === id ? { ...o, ...(r.ok ? { content: r.text } : {}), externalChange: false } : o)));
  };

  // Kapatılan sekmeyi yeniden aç (Ctrl+Shift+T, F-01)
  const reopenClosedTab = async () => {
    for (let i = 0; i < 20; i++) {
      const c = popClosed();
      if (!c) return;
      if (openFilesRef.current.some((f) => f.id === c.path)) continue;
      await openFileAt(c.path);
      return;
    }
  };

  // Kaydedilmemiş (diskte olmayan) JS'i uygulamanın sayfasında DEĞİL, sandbox'lı bir iframe'de çalıştırır (uygulama API'lerine erişemez)
  const handleRunCode = () => {
    track('code_run');
    recordHabit('run');
    const current = openFiles.find((f) => f.id === activeFileId);
    if (!current) return;
    const k = previewKind(current.name);
    if (k === 'html' || k === 'svg' || k === 'md') { setShowLanding(false); setShowRightPanel('preview'); return; }
    if (current.path) { runActiveFile(); return; }
    if (current.language === 'javascript') {
      addLog('info', t('appRunning').replace('{n}', current.name));
      runSandboxed(current.content || '', addLog);
      setShowBottomTerminal(true);
    } else {
      addLog('warn', t('mnRunNoFile'));
      setShowBottomTerminal(true);
    }
  };

  const activeFile = openFiles.find((f) => f.id === activeFileId);
  // Önizleme/AI paneline giden metin: editör değişiklikleri toplu geldiğinde (liveTick) yenilenir
  const activeView = useMemo(
    () => (activeFile ? { name: activeFile.name, path: activeFile.path, language: activeFile.language, content: getContent(activeFile) } : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeFile, liveTick]
  );
  // Yerel eklenti çalışma ortamı (kapalıyken yüklenmez; açıkken yalnız güvenilir + yerel klasör, ana süreç de denetler): palet komutları
  const extCmds = useExtSandbox({ enabled: extSandboxOn, root: currentRootPath || '', trusted: trustState.trusted, remote: !!remoteHost, getActive: () => (activeView && activeView.path ? { path: activeView.path, text: activeView.content } : null) });
  const previewLive = useMemo(
    () => openFiles.map((o) => ({ path: o.path, content: getContent(o) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [openFiles, liveTick]
  );
  const isElectron = !!window.electronAPI?.isElectron;
  const projectName = currentRootPath ? currentRootName : '';
  // Yapay zekâ paneli: üst çubuktaki simgeyle (ve Ctrl+Shift+L) açılıp kapanır; panel sağda yerleşik kalır
  const aiOpen = !showLanding && showRightPanel === 'ai';
  // Ayrı Ajanlar penceresi (Electron): görev çubuğunda kendi öğesi. Açıkken sohbet orada akar; ana pencerede yan panel/yüzen pencere açılmaz.
  const [agentWinOpen, setAgentWinOpen] = useState(false);
  // Agent Window düğmesi klasör açık olmasa da görünür (yalnız ayardan kapatılabilir)
  const agentWinButton = useSettingValue('agentWinButton') !== false;
  const agentWinPrewarm = useSettingValue('agentWinPrewarm') !== false;
  const agentWinOnTop = useSettingValue('agentWinAlwaysOnTop') === true;
  const agentButtonVisible = aiButtonVisible && agentWinButton;
  useAgentWindowEffects(agentWinPrewarm, agentWinOnTop, setAgentWinOpen);
  // Ajan penceresinde uzak klasör açıldı: ana süreçteki etkin bağlantıdan çalışma alanı ana pencerede de kurulur
  const adoptRemoteFromAgent = useEvent(async () => {
    const api = window.electronAPI;
    try {
      const st = await api?.ssh?.status();
      const act = st?.active;
      if (!api || !act?.root) return;
      const host = st?.hosts?.find((h: { id: string }) => h.id === act.hostId);
      const tree = await api.readDirectory(act.root);
      applyWorkspace({ rootPath: act.root, rootName: act.root.split('/').filter(Boolean).pop() ?? '/', trusted: true, remote: { hostId: act.hostId, name: host?.name ?? '' }, tree });
    } catch { /* bağlantı arada düştüyse çalışma alanı değişmez */ }
  });
  const onAgentRequest = useEvent((kind: string, data?: unknown) => {
    if (kind === 'open-file' && typeof data === 'string') void openFileAt(data);
    else if (kind === 'open-settings') openSettingsAt('ai');
    else if (kind === 'open-mcp') pickSidebarForce('mcp');
    else if (kind === 'open-remote') { setShowLanding(false); setShowRemote(true); }
    else if (kind === 'remote-opened') void adoptRemoteFromAgent();
    else if (kind === 'workspace-opened' && data && typeof data === 'object') { setShowLanding(false); applyWorkspace(data as Parameters<typeof applyWorkspace>[0]); }
    else if (kind === 'dock') { setShowLanding(false); setShowSettings(false); setShowRightPanel('ai'); }
  });
  useEffect(() => window.electronAPI?.agentWin?.onRequest(onAgentRequest), [onAgentRequest]);
  const { toggleAgent, toggleAI, toggleFullScreen, toggleZen, zenToggleRef, zenActiveRef, pickSidebar, pickSidebarForce } = usePanelActions({
    agentOpen, setAgentOpen, agentWinOpen, aiOpen, showRightPanel, setShowRightPanel, setShowLanding, setShowSettings,
    zen, setZen, zenSnap, sidebarVisible, setSidebarVisible, showBottomTerminal, setShowBottomTerminal, activeSidebarTab, setActiveSidebarTab, refreshGitStatus,
  });
  // Kenar çubuğu (Gezgin) ana sayfada da açık kalır; yalnız kullanıcı kapatırsa kapanır
  const sidebarShown = sidebarVisible;
  // Sağ panel (YZ/önizleme): editöre en az 300 px kalıyorsa yanına dizilir (editör ezilmez, geçiş akıcı); kalmıyorsa üstüne biner
  const compactRight = isRightPanelOverlay({ compactLeft, vw, activityBarVisible, sidebarShown, sidebarWidth: sbW, rightPanel: showRightPanel, previewWidth, aiWidth });

  // Düzeni özelleştir: tam ekran, Zen modu, yoğunluk
  useFullscreenState(setIsFullScreen);
  useDensityAttribute(layoutDensity);
  useZenShortcuts(zenToggleRef, zenActiveRef); // Ctrl+K sonra Z; Zen'de Esc'e iki kez basmak çıkar

  // Kenar çubuğu kapanırken içerik genişlik animasyonu bitene kadar bağlı kalır
  useEffect(() => {
    if (sidebarShown) {
      setSbMounted(true);
      return;
    }
    const id = setTimeout(() => setSbMounted(false), 300); // --dur-slow (260 ms) + pay: içerik genişlik animasyonu bitmeden kalkmaz
    return () => clearTimeout(id);
  }, [sidebarShown]);
  const changeCount = gitStatus.changes.length;
  const previewable = previewKind(activeFile?.name) !== 'none';
  const canPreview = previewable || !!localUrl; // yerel sunucu adresi yakalandıysa dosya olmasa da önizlenebilir


  // Akıllı karşılama: öneri kartına dokunuldu. Her eylem mevcut işleyiciyi kullanır; sayım çift tetikte (1,5 sn) tekrarlanmaz.
  const runHabit = (a: HabitAction) => {
    recordHabit(a);
    switch (a) {
      case 'openFolder': void handleOpenFolderDialog(); break;
      case 'newFile': handleNewUntitled(); break;
      case 'quickOpen': setPalette(''); break;
      case 'palette': setPalette('>'); break;
      case 'search': case 'extensions': case 'debug': case 'mcp': pickSidebarForce(a); break;
      case 'git': pickSidebarForce('git'); refreshGitStatus(); break;
      case 'ai': setShowLanding(false); setShowSettings(false); setShowRightPanel('ai'); break;
      case 'terminal': setShowLanding(false); setShowSettings(false); setShowBottomTerminal(true); break;
      case 'settings': setShowLanding(false); setShowSettings(true); break;
      case 'remote': setShowRemote(true); break;
      default: break; // run/save bir sekme gerektirir, karşılamadan tetiklenmez
    }
  };

  // Git farkı: salt okunur sekme (aynı dosyanın sekmesi varsa yerinde yenilenir)
  const openDiffTab = (item: FileItem) => {
    setShowLanding(false);
    setShowSettings(false);
    setOpenFiles((prev) => (prev.some((f) => f.id === item.id) ? prev.map((f) => (f.id === item.id ? item : f)) : [...prev, item]));
    setActiveFileId(item.id);
  };

  // Alt panelde Sorunlar sekmesini aç
  const openProblems = () => {
    setShowBottomTerminal(true);
    void sendTerminalWhenReady({ action: 'tab', tab: 'problems' });
  };
  const runTestsRef = useRef<() => Promise<void>>(async () => {});
  useEffect(() => {
    // AI asistanı: "Yapay zekâ ile düzelt" paneli açar; "/test" komutu testleri Test sekmesinde çalıştırır
    const open = () => { setShowLanding(false); setShowSettings(false); setShowRightPanel('ai'); };
    const run = () => { void runTestsRef.current(); };
    window.addEventListener('nova:ai-ask', open);
    window.addEventListener('nova:run-tests', run);
    return () => { window.removeEventListener('nova:ai-ask', open); window.removeEventListener('nova:run-tests', run); };
  }, []);
  // Testleri alt paneldeki Test sekmesinde çalıştırır (terminale yazılmaz); sonuçlar canlı akar
  const runTestsInPanel = async () => {
    const root = rootRef.current;
    if (!root) { addLog('warn', t('taskNoFolder')); setShowBottomTerminal(true); return; }
    setShowBottomTerminal(true);
    void sendTerminalWhenReady({ action: 'tab', tab: 'tests' });
    const r = await runDefaultTests(root);
    if (r === 'no-script') addLog('warn', t('pnlTestNoScripts'));
  };
  runTestsRef.current = runTestsInPanel;

  // Dal seçici / durum çubuğu eşzamanlama gibi işlemlerin sonucu: günlüğe yazılır, durum çubuğunda kısa süre görünür, Git paneline iletilir
  const pushGitNotice = (ok: boolean, text: string) => {
    setGitNotice({ id: Date.now(), ok, text });
    addLog(ok ? 'info' : 'error', text);
    void refreshGitStatus();
  };
  useEffect(() => {
    if (!gitNotice) return;
    setNoticeShown(true);
    const id = window.setTimeout(() => setNoticeShown(false), 6000);
    return () => window.clearTimeout(id);
  }, [gitNotice]);

  const statusBarSync = async () => {
    const api = window.electronAPI;
    if (!api?.gitSync || !currentRootPath || syncing) return;
    setSyncing(true);
    try {
      const res = await api.gitSync(currentRootPath);
      pushGitNotice(res.success, res.success ? t('gitSyncDone') : res.stderr === 'diverged' ? t('gitDiverged') : res.stderr && res.stderr.length < 300 ? res.stderr : t('gitFailed'));
    } finally {
      setSyncing(false);
    }
  };

  useDiffTabRefresh(openFilesRef, setOpenFiles, gitStatus);

  const openFileAt = async (path: string, line?: number) => {
    setShowLanding(false);
    setShowSettings(false);
    const name = baseName(path);
    await handleSelectFile({ id: path, name, path, type: 'file', language: languageFromName(name) });
    if (line) window.setTimeout(() => goToLine(line), 150);
  };

  const runInTerminal = (command: string) => {
    setShowBottomTerminal(true);
    void sendTerminalWhenReady({ action: 'run', command });
  };

  const runActiveFile = () => {
    const f = openFiles.find((x) => x.id === activeFileId);
    if (!f?.path) { addLog('warn', t('mnRunNoFile')); setShowBottomTerminal(true); return; }
    const rs = getSettings();
    const custom = customRunCommands(rs);
    const cmd = runCommandFor(f.path, f.language, custom);
    if (!cmd) { addLog('warn', t('mnRunNoRunner')); setShowBottomTerminal(true); return; }
    if (f.isModified && rs.runSaveBefore !== false) void handleSaveFile(f, false);
    if (rs.runClearTerminal === true) sendTerminal({ action: 'clear' });
    runInTerminal(cmd);
  };

  // ----------------------------------------------------
  // Oturum kalıcılığı (B-14), kapanış denetimi (B-02), web'de çıkış uyarısı
  // Veri yalnız bu bilgisayarda (localStorage) tutulur; sonraki açılışta kullanıcıya geri yükleme sorulur, onaysız hiçbir şey açılmaz.
  // ----------------------------------------------------
  const { restoreOffer, persistSession, restoreSession, dismissRestore } = useSessionPersistence({
    activeFileId, currentRootName, currentRootPath, openFiles, liveTick, split, remoteRef, rootPathRef, openFilesRef, splitRef, liveContent, untitledCounter,
    addLog, applyWorkspace, readText, setIsLoadingProject, setOpenFiles, setSplitRaw, setActiveFileId, setShowLanding, setShowSettings
  });

  // Pencere kapatılmak istenince (X, Alt+F4, Ctrl+Q): kaydedilmemiş değişiklik varsa Kaydet/Kaydetme/İptal sorulur
  const onCloseRequest = useEvent(async () => {
    const api = window.electronAPI;
    if (!api?.respondClose) return;
    try {
      flushEditorChanges();
      const dirty = openFilesRef.current.filter((f) => f.isModified && !f.diff);
      if (dirty.length > 0) {
        api.closePending?.(); // kullanıcı karar verirken ana süreç 5 sn sonra zorla kapatmasın
        const c = await askUnsaved(dirty);
        if (c === 'cancel') { api.respondClose(false); return; }
        if (c === 'save') {
          for (const f of dirty) {
            if (!(await handleSaveFileRef.current(f, false))) { api.respondClose(false); return; }
          }
        } else {
          persistSession(false); // bilerek kaydedilmeyenler taslak olarak saklanmaz
          api.respondClose(true);
          return;
        }
      }
      persistSession(false);
      api.respondClose(true);
    } catch {
      // Beklenmedik hata pencereyi kilitlemesin; taslaklar oturum dosyasında durur
      try { persistSession(true); } catch { /* yoksay */ }
      api.respondClose(true);
    }
  });
  useEffect(() => {
    const off = window.electronAPI?.onCloseRequest?.(() => { void onCloseRequest(); });
    return () => off?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openDocs = (path: string) => void window.electronAPI?.github.openExternal(`https://github.com/orayyilmaz16/NovaCode-Studio${path}`);
  useFormatSettings(getSettings);
  // target: kategori kimliği (ör. 'files') ya da tek bir ayar kimliği (ör. 'formatOnSave'): ayar açılır, satıra kaydırılır ve vurgulanır
  const openSettingsAt = (target: string) => {
    requestSettingsTarget(target);
    setShowLanding(false);
    setShowSettings(true);
  };

  // Renk teması seçici: gezilirken canlı uygulanır; Esc özgün temayı geri yükler
  const extThemeList = listExtThemes(extInstalled);
  const activeThemeId = extThemeList.some((th) => th.id === String(extThemeSetting || '')) ? String(extThemeSetting) : String(editorThemeSetting || 'auto');
  const openThemePicker = () => {
    const ts = getSettings();
    themeOrig.current = { editorTheme: String(ts.editorTheme || 'auto'), extTheme: String(ts.extTheme || '') };
    setPalette('theme');
  };
  const previewTheme = (id: string) => { if (extThemeList.some((th) => th.id === id)) setSetting('extTheme', id); else setSetting('editorTheme', id); };
  const revertTheme = () => { setSetting('editorTheme', themeOrig.current.editorTheme); if (themeOrig.current.extTheme) setSetting('extTheme', themeOrig.current.extTheme); };

  // Terminal çıktısındaki yol:satır bağlantıları (Ctrl+Tık) ve dil sunucusu "tanıma git": dosyayı ilgili satırda aç
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ path?: string; line?: number; cwd?: string }>).detail;
      if (!d?.path) return;
      const base = d.cwd || currentRootPath || '';
      const sep = base.includes('\\') ? '\\' : '/';
      const abs = /^([A-Za-z]:[\\/]|\/)/.test(d.path) ? d.path : `${base.replace(/[\\/]+$/, '')}${sep}${d.path.replace(/^\.[\\/]/, '').split(/[\\/]/).join(sep)}`;
      void openFileAt(abs, d.line && d.line > 0 ? d.line : undefined);
    };
    window.addEventListener('nova:open-file', on);
    return () => window.removeEventListener('nova:open-file', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openFiles, currentRootPath]);

  // Hata ayıklama: yalnız klasör açıkken ve etkin dosya JavaScript ise başlatılabilir
  const canDebug = !!currentRootPath && !!activeFile?.path && isDebuggable(activeFile.name);
  const startDebugActive = () => { if (canDebug && activeFile?.path) void startDebug(activeFile.path); };
  useEffect(() => {
    setLocationHandler((file, line) => { void openFileAt(file, line); });
    return () => setLocationHandler(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openFiles, currentRootPath]);

  // Menü/komut dizileri useMemo ile kurulur (P-19): işleyiciler her zaman en güncel sürümü çağıran vekil (L) üzerinden gider.
  const saveActive = () => { const f = openFilesRef.current.find((x) => x.id === activeFileId); if (f) void handleSaveFile(f); };
  const closeActive = () => { if (activeFileId) closeInGroup(activeFileId, splitRef.current?.focus ?? 'a'); };
  const cycleTab = (delta: number) => {
    const s0 = splitRef.current;
    const all = openFilesRef.current;
    const list = s0 ? (s0.focus === 'a' ? s0.a : s0.b).map((id) => all.find((f) => f.id === id)).filter((f): f is FileItem => !!f) : all;
    if (list.length < 2) return;
    const i = list.findIndex((f) => f.id === activeFileId);
    selectInGroupTab(list[(i + delta + list.length) % list.length].id, s0?.focus ?? 'a');
  };
  const zoomBy = (d: number) => setSetting('uiZoom', Math.max(80, Math.min(150, Number(getSettings().uiZoom || 100) + d)));
  const toggleThemeMode = () => setSetting('themeMode', document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  const checkUpdatesNow = () => { track('update_check'); setUpdateDlg('update'); void checkForUpdates(getSettings().updateAutoDownload === true); };
  const actions = {
    handleNewUntitled, handleOpenFolderDialog, handleOpenFileDialog, handleCloseFolder, saveActive, closeActive, cycleTab, handleRunCode, runActiveFile,
    splitRight: () => doSplit('row'), splitDown: () => doSplit('col'), focusOtherGroup, closeSplitView, openKeybindings: () => setShowKeybindings(true),
    runTestsInPanel, startDebugActive, openSettingsAt, openDocs, openProblems, pickSidebarForce, toggleAI, toggleAgent, openThemePicker, reopenClosedTab,
    zoomBy, toggleThemeMode, checkUpdatesNow, newTerminal: () => { setShowBottomTerminal(true); void sendTerminalWhenReady({ action: 'new' }); },
    clearTerminal: () => sendTerminal({ action: 'clear' }),
    openGitBranch: () => { if (rootRef.current && gitRepoRef.current) setPicker('checkout'); },
    openTaskPicker: () => { if (rootRef.current) setTaskPicker(true); else { addLog('warn', t('taskNoFolder')); setShowBottomTerminal(true); } },
    openAi: () => { setShowLanding(false); setShowSettings(false); setShowRightPanel('ai'); },
    openSettings: () => { recordHabit('settings'); setShowLanding(false); setShowSettings(true); },
    openTimeline: () => setDevDlg('timeline'),
    openSnippets: () => setDevDlg('snippets'),
    openBrain: () => setDevDlg('brain'),
    findTodos: () => { if (!rootRef.current) return; setSearchSeed(nextTodoSeed); pickSidebarForce('search'); },
  };
  const liveActions = useRef(actions);
  liveActions.current = actions;
  const L = useMemo(
    () => new Proxy({} as typeof actions, { get: (_t, k) => (...a: unknown[]) => (liveActions.current as unknown as Record<string, (...x: unknown[]) => unknown>)[k as string](...a) }),
    []
  );
  const rootRef = useRef(currentRootPath);
  rootRef.current = currentRootPath;
  const gitRepoRef = useRef(gitStatus.isRepo);
  gitRepoRef.current = gitStatus.isRepo;

  const uiLang = getUiLang();
  // Anonim kullanım sayacı (rıza ayarı, panel/dil/GitHub geçiş olayları): useUsageTracking (docs/brain/actions/analytics.md)
  const analytics = useUsageTracking({
    enabled: analyticsEnabled, uiLang: getUiLang(), sidebarVisible, activeSidebarTab, showBottomTerminal, showSettings,
    activeFileId: activeFile?.id, activeFileLanguage: activeFile?.language, githubConnected: auth.connected, githubReady: authReady
  });
  const hasFile = !!activeFile;
  const hasRoot = !!currentRootPath;
  const dbgIdle = dbgStatus === 'idle';
  const fewTabs = openFiles.length < 2;
  const isSplit = !!split;
  const menuCtx = { L, hasFile, hasRoot, canPreview, canDebug, dbgIdle, fewTabs, isSplit, setShowRightPanel, setShowRemote, setRemoteMenu, setPalette, setSidebarVisible, setShowBottomTerminal, setLayoutOpen, setShowSettings, setShowLanding, setUpdateDlg, setSetting, toggleZen, toggleFullScreen, stopDebug };
  const menusRaw: MenuGroup[] = useMemo(
    () => buildAppMenus(menuCtx),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uiLang, extraTexts, hasFile, hasRoot, canPreview, canDebug, dbgIdle, fewTabs, isSplit]
  );
  // Menü etiketlerindeki sabit kısayol metni, kullanıcının atadığı kısayola çevrilir (F-04)
  const menus: MenuGroup[] = useMemo(
    () => menusRaw.map((g) => ({ ...g, items: g.items.map((i) => ('shortcut' in i && i.shortcut ? { ...i, shortcut: remapShortcutLabel(i.shortcut, kbBindings) } : i)) })),
    [menusRaw, kbBindings]
  );

  const paletteCommandsRaw: PaletteCommand[] = useMemo(
    () => buildPaletteCommands(menuCtx),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [uiLang, extraTexts]
  );
  // Paletteki sabit kısayol metinleri kullanıcının atadığı kısayola çevrilir (F-04)
  const paletteCommands: PaletteCommand[] = useMemo(
    () => [...paletteCommandsRaw.map((c) => (c.shortcut ? { ...c, shortcut: remapShortcutLabel(c.shortcut, kbBindings) || undefined } : c)), ...extCmds],
    [paletteCommandsRaw, kbBindings, extCmds]
  );

  // Projesiz/dosyasız işe yaramayan düğmeler: soluk görünür, üzerine gelince nedenini söyler, tıklayınca bir şey yapmaz
  const dis = (off: boolean, hint: string) => (off ? ({ 'aria-disabled': true, 'data-disabled': true, title: hint } as const) : {});

  // Sabit kimlikli işleyiciler: React.memo'lu EditorArea/FileTree gereksiz yeniden çizilmez (P-01)
  const eOpenPath = useEvent((p: string) => void openFileAt(p));
  const eSelectA = useEvent((id: string) => selectInGroupTab(id, 'a'));
  const eSelectB = useEvent((id: string) => selectInGroupTab(id, 'b'));
  // Terminal paneli React.memo: kararlı callback'ler, ilgisiz durum değişince gizli terminalin yeniden çizilmesini önler
  // Karşılama sayfası React.memo: kararlı callback'ler (yeniden boyutlama/palet gibi ilgisiz durumda yeniden çizilmez)
  const eLpNewFile = useEvent(() => handleNewUntitled());
  const eLpOpenFiles = useEvent(() => { void handleOpenFileDialog(); });
  const eLpRemote = useEvent(() => setShowRemote(true));
  const eLpGit = useEvent(() => pickSidebar('git'));
  const eLpAI = useEvent(() => { setShowLanding(false); setShowSettings(false); setShowRightPanel('ai'); });
  const eLpTerminal = useEvent(() => { setShowLanding(false); setShowSettings(false); setShowBottomTerminal(true); });
  const eLpRecent = useEvent((p: string) => { void handleOpenRecent(p); });
  const eLpHabit = useEvent((a: HabitAction) => runHabit(a));
  // Karşılama ekranı (React.memo) her uygulama çiziminde yeniden çizilmesin: satır içi fonksiyon yerine kararlı geri çağrı
  const eLpForget = useEvent((p: string | null) => { void forgetRecentFolder(p).then(() => loadRecent(true)); });
  const eLpStartup = useEvent((v: boolean) => setSetting('welcomeOnStartup', v));
  const eClearLogs = useEvent(() => setLogs([]));
  const eToggleTermMax = useEvent(() => setTerminalMaximized((v) => !v));
  const eCloseTerm = useEvent(() => { setShowBottomTerminal(false); setTerminalMaximized(false); });
  const eOpenFolderDialog = useEvent(() => { void handleOpenFolderDialog(); });
  const eCloseTab = useEvent((id: string) => void handleCloseTab(id)); // Açık Editörler listesi: dosyayı her yerden kapatır
  const eCloseA = useEvent((id: string) => closeInGroup(id, 'a'));
  const eCloseB = useEvent((id: string) => closeInGroup(id, 'b'));
  const eFocusGroup = useEvent((g: GroupId) => focusGroupId(g));
  const eDropTab = useEvent((id: string, from: GroupId, to: GroupId | 'new-right' | 'new-down') => dropTab(id, from, to));
  const eSplitRight = useEvent(() => doSplit('row'));
  const eCloseSplit = useEvent(() => closeSplitView());
  const groupsRef = useRef<HTMLDivElement>(null);
  const stackCol = !!split && (split.dir === 'col' || vw < 860);
  const resizeGroups = (d: number) => {
    const el = groupsRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const sign = !stackCol && getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    setSplitRatio((v) => clamp(v + (sign * d) / Math.max(200, stackCol ? r.height : r.width), 0.2, 0.8));
  };
  const eChangeContent = useEvent((id: string, c: string) => handleContentChange(id, c));
  const eDirty = useEvent((id: string) => markDirty(id));
  const eSave = useEvent((file: FileItem) => void handleSaveFile(file));
  const eRun = useEvent(() => handleRunCode());
  const eTogglePreview = useEvent(() => setShowRightPanel((v) => (v === 'preview' ? null : 'preview')));
  const eNewFile = useEvent(() => handleNewUntitled());
  const eOpenFolder = useEvent(() => void handleOpenFolderDialog());
  const eOpenFiles = useEvent(() => void handleOpenFileDialog());
  const eInitial = useEvent((file: FileItem) => getContent(file));
  const eReload = useEvent((id: string) => void reloadFromDisk(id));
  const eKeep = useEvent((id: string) => void keepMine(id));
  const eTreeSelect = useEvent((file: FileItem) => { setShowLanding(false); setShowSettings(false); void handleSelectFile(file); });
  const eCreate = useEvent((name: string, isFolder: boolean, parentDir?: string) => void handleCreateFile(name, isFolder, parentDir));
  const eMove = useEvent((src: string, dir: string) => void handleMove(src, dir));
  const eCloseAll = useEvent(() => void handleCloseAll());
  const eCloseFolder = useEvent(() => void handleCloseFolder());
  const eTerm = useEvent((dir: string) => handleOpenInTerminal(dir));
  const eRecent = useEvent((p: string) => void handleOpenRecent(p));
  const eRename = useEvent((item: FileItem, name: string) => void handleRename(item, name));
  const eDuplicate = useEvent((item: FileItem) => void handleDuplicate(item));
  const eUndo = useEvent(() => void handleUndo());
  const eProperties = useEvent((item: FileItem) => void handleProperties(item));
  const eFileHistory = useEvent((item: FileItem, mode?: 'head') => {
    const rel = item.path && currentRootPath ? relativeToRoot(currentRootPath, item.path) : null;
    if (!rel) return;
    if (mode === 'head') requestHeadCompare(rel); else requestFileHistory(rel);
    pickSidebarForce('git');
    refreshGitStatus();
  });
  const eLoadItemTasks = useEvent(() => loadItemTasks(rootRef.current));
  const eRunItemTask = useEvent((task: Parameters<typeof runItemTask>[0], item: FileItem) => { if (rootRef.current) void runItemTask(task, item, rootRef.current).then((ok) => { if (!ok) addLog('warn', t('taskItemUnsafe')); }); });
  const eCompare = useEvent((a: FileItem, b: FileItem) => void handleCompare(a, b));
  const ePaste = useEvent((items: FileItem[], mode: 'copy' | 'cut', dir: string) => void handlePaste(items, mode, dir));
  const eDelete = useEvent((id: string) => void handleDeleteFile(id));
  const eRefresh = useEvent(() => void refreshTree());
  const collabCfg = useMemo(() => ({ enabled: collabEnabled && collabUrlValid, url: collabUrl.trim(), token: collabToken, room: collabEnabled && currentRootPath ? getCollabRoomId(currentRootPath) : '', root: currentRootPath || '' }), [collabEnabled, collabUrlValid, collabUrl, collabToken, currentRootPath]);
  const settingsRef = useRef<HTMLDivElement>(null);
  useFocusTrap(settingsRef, showSettings);

  const mcpTip = useMcpTip(t('actMcp'));
  
  return (
    <div className="flex flex-col h-dvh w-screen overflow-hidden bg-nv-side text-zinc-300 font-sans relative">
      {/* Açılış animasyonu */}
      <AppOverlays showSplash={showSplash} recentLoaded={recentLoaded} setShowSplash={setShowSplash} showSettings={showSettings} setShowSettings={setShowSettings} settingsRef={settingsRef} pickSidebarForce={pickSidebarForce} unsavedAsk={unsavedAsk} setUnsavedAsk={setUnsavedAsk} analytics={analytics} restoreOffer={restoreOffer} setSetting={setSetting} restoreSession={restoreSession} dismissRestore={dismissRestore} npOpen={npOpen} setNpOpen={setNpOpen} applyWorkspace={applyWorkspace} trustState={trustState} setShowRemote={setShowRemote} extSandboxOn={extSandboxOn} showKeybindings={showKeybindings} setShowKeybindings={setShowKeybindings} openFiles={openFiles} activeFileId={activeFileId} currentRootPath={currentRootPath} gitStatus={gitStatus} closeExcept={closeExcept} remoteMenu={remoteMenu} setRemoteMenu={setRemoteMenu} setShowBottomTerminal={setShowBottomTerminal} showRemote={showRemote} updateDlg={updateDlg} updateAutoDownload={updateAutoDownload} setUpdateDlg={setUpdateDlg} layoutOpen={layoutOpen} setLayoutOpen={setLayoutOpen} setSidebarVisible={setSidebarVisible} zen={zen} toggleZen={toggleZen} menuBarVisible={menuBarVisible} menuBarSetting={menuBarSetting} activityBarVisible={activityBarVisible} activityBarSetting={activityBarSetting} sidebarShown={sidebarShown} aiOpen={aiOpen} toggleAI={toggleAI} showBottomTerminal={showBottomTerminal} statusBarVisible={statusBarVisible} statusBarSetting={statusBarSetting} aiButtonVisible={aiButtonVisible} sidebarRight={sidebarRight} quickInputCenter={quickInputCenter} layoutDensity={layoutDensity} isFullScreen={isFullScreen} toggleFullScreen={toggleFullScreen} centeredLayout={centeredLayout} palette={palette} extThemeList={extThemeList} activeThemeId={activeThemeId} previewTheme={previewTheme} revertTheme={revertTheme} paletteCommands={paletteCommands} files={files} openFileAt={openFileAt} setPalette={setPalette} />

      {/* Başlık çubuğu: ince kenarlıklı, yuvarlak çerçeve; üstteki dar boşluk da pencereyi sürüklemeye yarar */}
      <AppHeader menuBarVisible={menuBarVisible} menus={menus} compactMenu={compactMenu} setPalette={setPalette} showLanding={showLanding} activeFile={activeFile} projectName={projectName} toggleAI={toggleAI} aiOpen={aiOpen} aiButtonVisible={aiButtonVisible} toggleAgent={toggleAgent} agentOpen={agentOpen} agentWinOpen={agentWinOpen} agentButtonVisible={agentButtonVisible} handleOpenFolderDialog={handleOpenFolderDialog} canPreview={canPreview} setShowRightPanel={setShowRightPanel} showRightPanel={showRightPanel} dis={dis} activityBarVisible={activityBarVisible} setShowLanding={setShowLanding} setShowSettings={setShowSettings} showSettings={showSettings} setSidebarVisible={setSidebarVisible} sidebarShown={sidebarShown} currentRootPath={currentRootPath} setShowBottomTerminal={setShowBottomTerminal} showBottomTerminal={showBottomTerminal} setLayoutOpen={setLayoutOpen} layoutOpen={layoutOpen} isElectron={isElectron} />

      {/* Çalışma alanı */}
      <div className={`relative flex flex-1 min-h-0 overflow-hidden px-[var(--frame)] pt-[var(--frame)] ${!statusBarVisible ? 'pb-[var(--frame)]' : ''} ${sidebarRight ? 'flex-row-reverse' : ''}`}>
        {/* Etkinlik çubuğu */}
      <AppSidebar activityBarVisible={activityBarVisible} sidebarRight={sidebarRight} sidebarShown={sidebarShown} activeSidebarTab={activeSidebarTab} currentRootPath={currentRootPath} changeCount={changeCount} dbgStatus={dbgStatus} mcpTip={mcpTip} showLanding={showLanding} showSettings={showSettings} auth={auth} pickSidebar={pickSidebar} setShowSettings={setShowSettings} setShowLanding={setShowLanding} compactLeft={compactLeft} setSidebarVisible={setSidebarVisible} sbCss={sbCss} sbMounted={sbMounted} isLoadingProject={isLoadingProject} gitDecor={gitDecor} gitStatus={gitStatus} files={files} openFiles={openFiles} activeFileId={activeFileId} projectName={projectName} treeDensity={treeDensity} treeIndentGuides={treeIndentGuides} showOpenEditors={showOpenEditors} eTreeSelect={eTreeSelect} eCloseTab={eCloseTab} eCreate={eCreate} eMove={eMove} eCloseAll={eCloseAll} eCloseFolder={eCloseFolder} eTerm={eTerm} eRecent={eRecent} eRename={eRename} eDuplicate={eDuplicate} ePaste={ePaste} undoCount={undoCount} eUndo={eUndo} eProperties={eProperties} eCompare={eCompare} eImport={eImport} eZip={eZip} eUnzip={eUnzip} eLoadItemTasks={eLoadItemTasks} eRunItemTask={eRunItemTask} eFileHistory={eFileHistory} eDelete={eDelete} eRefresh={eRefresh} loadLazyChildren={loadLazyChildren} eOpenFolder={eOpenFolder} eOpenFiles={eOpenFiles} searchSeed={searchSeed} openFileAt={openFileAt} refreshGitStatus={refreshGitStatus} addLog={addLog} openDiffTab={openDiffTab} setPicker={setPicker} gitNotice={gitNotice} openSettingsAt={openSettingsAt} activeFile={activeFile} setSidebarWidth={setSidebarWidth} />

        {/* Ana sütun: görünüm (ayarlar / karşılama / editör) + terminal paneli (oturumlar panel gizliyken de canlı kalır) */}
      <AppEditorColumn showLanding={showLanding} eLpNewFile={eLpNewFile} eLpOpenFiles={eLpOpenFiles} eOpenFolderDialog={eOpenFolderDialog} eLpRemote={eLpRemote} eLpGit={eLpGit} eLpAI={eLpAI} eLpTerminal={eLpTerminal} eLpRecent={eLpRecent} recentFolders={recentFolders} eLpForget={eLpForget} currentRootPath={currentRootPath} eLpHabit={eLpHabit} auth={auth} welcomeOnStartup={welcomeOnStartup} eLpStartup={eLpStartup} groupsRef={groupsRef} stackCol={stackCol} centeredLayout={centeredLayout} split={split} splitRatio={splitRatio} openFiles={openFiles} eFocusGroup={eFocusGroup} eDropTab={eDropTab} eSplitRight={eSplitRight} eOpenPath={eOpenPath} groupFiles={groupFiles} activeFileId={activeFileId} eSelectA={eSelectA} eCloseA={eCloseA} eNewFile={eNewFile} eOpenFolder={eOpenFolder} eOpenFiles={eOpenFiles} projectName={projectName} eChangeContent={eChangeContent} eDirty={eDirty} eInitial={eInitial} eReload={eReload} eKeep={eKeep} eSave={eSave} eRun={eRun} previewable={previewable} showRightPanel={showRightPanel} eTogglePreview={eTogglePreview} collabCfg={collabCfg} resizeGroups={resizeGroups} eCloseSplit={eCloseSplit} eSelectB={eSelectB} eCloseB={eCloseB} showBottomTerminal={showBottomTerminal} setTerminalMaximized={setTerminalMaximized} setTerminalHeight={setTerminalHeight} terminalMaximized={terminalMaximized} terminalHeight={terminalHeight} logs={logs} eClearLogs={eClearLogs} gitStatus={gitStatus} terminalShowBranch={terminalShowBranch} eToggleTermMax={eToggleTermMax} eCloseTerm={eCloseTerm} />

        {/* Sağ panel: önizleme veya yapay zekâ */}
      <AppRightPanels showLanding={showLanding} showRightPanel={showRightPanel} canPreview={canPreview} compactRight={compactRight} setShowRightPanel={setShowRightPanel} setPreviewWidth={setPreviewWidth} previewWidth={previewWidth} activeView={activeView} currentRootPath={currentRootPath} previewLive={previewLive} localUrl={localUrl} previewReq={previewReq} openFileAt={openFileAt} setAiWidth={setAiWidth} aiWidth={aiWidth} openSettingsAt={openSettingsAt} handleOpenFolderDialog={handleOpenFolderDialog} handleOpenRecent={handleOpenRecent} setShowRemote={setShowRemote} handleOpenWsl={handleOpenWsl} />
      </div>

      <AppFloatingPanels agentOpen={agentOpen} showLanding={showLanding} setAgentOpen={setAgentOpen} setShowRightPanel={setShowRightPanel} openSettingsAt={openSettingsAt} currentRootPath={currentRootPath} gitStatus={gitStatus} applyWorkspace={applyWorkspace} refreshGitStatusRef={refreshGitStatusRef} activeView={activeView} files={files} openFileAt={openFileAt} handleOpenFolderDialog={handleOpenFolderDialog} handleOpenRecent={handleOpenRecent} handleOpenWsl={handleOpenWsl} histMenu={histMenu} sidebarShown={sidebarShown} activeSidebarTab={activeSidebarTab} setHistMenu={setHistMenu} pickSidebar={pickSidebar} compMenu={compMenu} setCompMenu={setCompMenu} taskPicker={taskPicker} setTaskPicker={setTaskPicker} setShowBottomTerminal={setShowBottomTerminal} devDlg={devDlg} activeFile={activeFile} localHistoryOn={localHistoryOn} getContent={getContent} openDiffTab={openDiffTab} restoreFromHistory={restoreFromHistory} setDevDlg={setDevDlg} snDraft={snDraft} picker={picker} setPicker={setPicker} pushGitNotice={pushGitNotice} />
      <AppStatusBar statusBarVisible={statusBarVisible} remoteHost={remoteHost} setRemoteMenu={setRemoteMenu} gitStatus={gitStatus} setPicker={setPicker} statusBarSync={statusBarSync} syncing={syncing} changeCount={changeCount} pickSidebar={pickSidebar} trustState={trustState} openProblems={openProblems} auth={auth} noticeShown={noticeShown} gitNotice={gitNotice} setUpdateDlg={setUpdateDlg} activeFile={activeFile} currentRootPath={currentRootPath} histMenu={histMenu} setHistMenu={setHistMenu} lastCommit={lastCommit} agoTick={agoTick} setPalette={setPalette} tabSize={tabSize} setCompMenu={setCompMenu} openSettingsAt={openSettingsAt} />
    </div>
  );
}

export default App;
