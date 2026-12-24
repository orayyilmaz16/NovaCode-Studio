// "Sorun bildir": sürüm, işletim sistemi ailesi ve kanalı hazır bir GitHub hata bildirimi taslağına yazar; tarayıcıda yalnız kullanıcı onaylayınca açılır.
// Hiçbir şey otomatik gönderilmez; dosya yolu, kod, hesap, makine adı, ayrıntılı işletim sistemi sürümü eklenmez (yalnız Windows/macOS/Linux ailesi).
// Ayrıntı: docs/brain/actions/updates.md
import { loadSettings } from './settings';

export const REPORT_ISSUE_EVENT = 'nova:report-issue'; // menü/palet → pencereyi açar
export const ISSUE_REPO_URL = 'https://github.com/orayyilmaz16/NovaCode-Studio';
export const ISSUE_TEMPLATE = 'bug_report.yml'; // .github/ISSUE_TEMPLATE/bug_report.yml (alan kimlikleri: version, platform)
// Şablondaki platform seçenekleriyle birebir aynı olmalı (testle doğrulanır)
export const PLATFORM_DESKTOP_WINDOWS = 'Windows (masaüstü / desktop)';
export const PLATFORM_WEB = 'Web (tarayıcı / browser)';
export const PLATFORM_OTHER = 'Diğer / Other';

export type OsFamily = 'Windows' | 'macOS' | 'Linux' | 'Other';
export type IssueChannel = 'stable' | 'beta' | 'web' | 'dev';
export interface IssueInfo { version: string; os: OsFamily; channel: IssueChannel; desktop: boolean }

/** Yalnız işletim sistemi ailesi; sürüm numarası ve ayrıntı bilerek atılır. */
export function detectOs(platform: string, userAgent = ''): OsFamily {
  const s = `${platform} ${userAgent}`.toLowerCase();
  if (/win/.test(platform.toLowerCase()) || /windows/.test(s)) return 'Windows';
  if (/mac|iphone|ipad/.test(s)) return 'macOS';
  if (/linux|x11|cros/.test(s)) return 'Linux';
  return 'Other';
}

export function detectChannel(version: string, desktop: boolean, setting: unknown): IssueChannel {
  if (!desktop) return 'web';
  if (/^\d+\.\d+\.\d+-/.test(version) || setting === 'beta') return 'beta';
  return version ? 'stable' : 'dev';
}

export function collectIssueInfo(): IssueInfo {
  const version = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '';
  const desktop = typeof window !== 'undefined' && !!window.electronAPI;
  const nav = typeof navigator !== 'undefined' ? navigator : ({ platform: '', userAgent: '' } as Navigator);
  let setting: unknown;
  try { setting = (loadSettings() as unknown as Record<string, unknown>).updateChannel; } catch { /* ayar yok */ }
  return { version, os: detectOs(nav.platform || '', nav.userAgent || ''), channel: detectChannel(version, desktop, setting), desktop };
}

const clean = (s: string) => /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.]{1,20})?/.exec(s)?.[0] ?? ''; // yalnız sürüm numarası biçimi geçer: başka hiçbir metin sızamaz

export function platformOption(info: IssueInfo): string {
  if (!info.desktop) return PLATFORM_WEB;
  return info.os === 'Windows' ? PLATFORM_DESKTOP_WINDOWS : PLATFORM_OTHER;
}

/** GitHub sorun formu alan ön doldurma adresi: ?template=…&version=…&platform=…; başka hiçbir alan doldurulmaz. */
export function buildIssueUrl(info: IssueInfo): string {
  const q = new URLSearchParams();
  q.set('template', ISSUE_TEMPLATE);
  q.set('version', `${clean(info.version) || 'dev'} (${info.channel}, ${info.os})`);
  q.set('platform', platformOption(info));
  return `${ISSUE_REPO_URL}/issues/new?${q.toString()}`;
}

/** Yalnız kullanıcı onayından sonra çağrılır. Masaüstünde ana sürecin izinli listesiyle (github.com) açılır, webde noopener ile. */
export function openIssueDraft(url: string): void {
  if (!url.startsWith(`${ISSUE_REPO_URL}/issues/new?`)) return;
  if (window.electronAPI) void window.electronAPI.github.openExternal(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
}

export const requestReportIssue = () => window.dispatchEvent(new Event(REPORT_ISSUE_EVENT));
