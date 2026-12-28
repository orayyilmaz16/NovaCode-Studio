// Güncelleme durumu (ana süreçteki electron/app/update.cjs ile eşlenir) ve arayüz deposu.
import { track } from './analytics';
import { useSyncExternalStore } from 'react';
import type { UpdateState } from '../types';
import { loadSettings } from './settings';
import { getUiLang } from '../i18n/uiText';

const initial: UpdateState = { status: 'idle', current: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '', latest: '', notes: '', percent: 0, transferred: 0, total: 0, speed: 0, error: '', checkedAt: 0, supported: false, channel: 'dev', releaseUrl: '', downgrade: false, foreground: false };
let state: UpdateState = initial;
const listeners = new Set<() => void>();
let started = false;

function start() {
  if (started) return;
  started = true;
  const api = window.electronAPI?.update;
  if (!api) { state = { ...state, status: 'unsupported' }; return; }
  void api.state().then((s) => { state = s; listeners.forEach((l) => l()); }).catch(() => undefined);
  api.onState((s) => { state = s; listeners.forEach((l) => l()); });
}

export function useUpdate(): UpdateState {
  start();
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => state);
}

// Kanal ayarı (kararlı/beta) denetim anında okunur; beta = GitHub ön sürümleri de aday olur.
// Not: loadSettings() `{ values }` döndürür; kanal `.values.updateChannel` altındadır (eskiden nesnenin üstünden okunduğu için beta hiç seçilmiyordu).
export const isBetaChannel = (): boolean => loadSettings().values.updateChannel === 'beta';
export const checkForUpdates = (autoDownload = false) => window.electronAPI?.update.check({ autoDownload, beta: isBetaChannel() });
// Sürüm seçici: kararlı sürümler her zaman, ön sürümler yalnız beta kanalında; seçilen sürüme (eski ya da yeni) geçiş denetimi başlatır.
export const listVersions = () => window.electronAPI?.update.versions({ beta: isBetaChannel() });
export const switchToVersion = (version: string) => window.electronAPI?.update.switchTo({ version });
export const downloadUpdate = () => window.electronAPI?.update.download({ lang: getUiLang() });
export const installUpdate = () => { track('update_install'); return window.electronAPI?.update.install({ lang: getUiLang() }); };

// Sürüm karşılaştırma (ana süreçteki cmpVer ile aynı kural): X.Y.Z sayısal, aynı X.Y.Z'de beta < kararlı. -1 | 0 | 1.
const VER = /^(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/;
export function cmpVersion(a: string, b: string): number {
  const x = VER.exec(a), y = VER.exec(b);
  if (!x || !y) return 0;
  for (let i = 1; i <= 3; i++) { const d = Number(x[i]) - Number(y[i]); if (d) return d < 0 ? -1 : 1; }
  const bx = x[4] === undefined ? Infinity : Number(x[4]), by = y[4] === undefined ? Infinity : Number(y[4]);
  return bx === by ? 0 : bx < by ? -1 : 1;
}

export const formatBytes = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);
