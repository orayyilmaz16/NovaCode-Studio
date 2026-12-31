import { useSettingValue } from './SettingsContext';

/**
 * Ana kabuğun (App) çizimde kullandığı ayarlar. Her biri ayrı abonelik olarak kalır (ayar değişince yalnız çağıran bileşen yeniden çizilir);
 * App.tsx'ten taşındı (G1, 31.12.2026): davranış aynı, kancaların sırası ve sayısı aynı.
 */
export function useAppSettings() {
  return {
    collabEnabled: useSettingValue('collabEnabled') === true,
    extSandboxOn: useSettingValue('extSandbox') === true, // yerel eklenti çalışma ortamı (varsayılan KAPALI)
    collabUrl: String(useSettingValue('collabUrl')),
    sidebarRight: useSettingValue('sidebarPosition') === 'right',
    tabSize: Number(useSettingValue('tabSize')) || 2,
    activityBarSetting: useSettingValue('activityBarVisible') !== false,
    statusBarSetting: useSettingValue('statusBarVisible') !== false,
    menuBarSetting: useSettingValue('menuBarVisible') !== false,
    centeredLayout: useSettingValue('centeredLayout') === true,
    quickInputCenter: useSettingValue('quickInputPosition') === 'center',
    layoutDensity: (useSettingValue('layoutDensity') === 'compact' ? 'compact' : 'default') as 'compact' | 'default',
    aiButtonVisible: useSettingValue('aiButtonVisible') !== false,
    treeDensity: useSettingValue('treeDensity'),
    treeIndentGuides: useSettingValue('treeIndentGuides') !== false,
    showOpenEditors: useSettingValue('showOpenEditors') !== false,
    welcomeOnStartup: useSettingValue('welcomeOnStartup') === true,
    terminalShowBranch: useSettingValue('terminalShowBranch') !== false,
    localHistoryOn: useSettingValue('localHistory') !== false,
    showGitDecorations: useSettingValue('showGitDecorations') !== false,
    editorThemeSetting: useSettingValue('editorTheme'),
    extThemeSetting: useSettingValue('extTheme'),
    analyticsEnabled: useSettingValue('analyticsEnabled') === true,
    updateAutoDownload: useSettingValue('updateAutoDownload') === true,
  };
}
