// Sessiz arka plan güncellemeleri: eklentiler (ayar: extAutoUpdate) ve uygulama (ayar: updateAutoCheck / updateAutoDownload).
// Açılıştan kısa süre sonra ve 6 saatte bir çalışır; ayar kapalıysa ya da ilgili köprü yoksa hiçbir şey kurulmaz.
// App.tsx'ten ayrıldı (14.12.2026); davranış aynı.
import { useSettingsEffect } from './SettingsContext';
import { autoUpdateExtensions } from './extensionsService';
import { checkForUpdates } from './updateService';

const EXT_UPDATE_KEYS = ['extAutoUpdate'] as const;
const UPDATE_CHECK_KEYS = ['updateAutoCheck', 'updateAutoDownload'] as const;
const EVERY_MS = 6 * 60 * 60 * 1000;

export function useBackgroundUpdates() {
  useSettingsEffect(EXT_UPDATE_KEYS, (s) => {
    if (!window.electronAPI?.ext || s.extAutoUpdate === false) return;
    const run = () => void autoUpdateExtensions();
    const first = window.setTimeout(run, 12000);
    const every = window.setInterval(run, EVERY_MS);
    return () => { window.clearTimeout(first); window.clearInterval(every); };
  });

  useSettingsEffect(UPDATE_CHECK_KEYS, (s) => {
    if (!window.electronAPI?.update || s.updateAutoCheck === false) return;
    const run = () => void checkForUpdates(s.updateAutoDownload === true);
    const first = window.setTimeout(run, 8000);
    const every = window.setInterval(run, EVERY_MS);
    return () => { window.clearTimeout(first); window.clearInterval(every); };
  });
}
