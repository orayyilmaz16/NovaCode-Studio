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
export interface IssueInfo { version: string; os: OsFamily; channel: IssueChannel; desktop: boolean; /** Yerel çökme günlüğünden en yeni kaydın özeti (kullanıcı onay penceresinde görür); yoksa eklenmez. */ crash?: string }

export const CRASH_EXCERPT_MAX = 1200;
export const URL_BUDGET = 1990; // ana sürecin dış adres sınırı 2048 (electron/security/external-url.cjs): kodlanmış taslak adresi bunun altında kalır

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
  try { setting = loadSettings().values.updateChannel; } catch { /* ayar yok */ }
  return { version, os: detectOs(nav.platform || '', nav.userAgent || ''), channel: detectChannel(version, desktop, setting), desktop };
}

/** Yerel çökme günlüğü metninden (en yeni kayıt başta) yalnız en yeni kaydı alır, satır sınırında kırpar. Metin zaten cihazda arındırılmıştır (crashlog.cjs); burada yalnız boyut ve denetim karakteri sınırlanır. */
export function crashExcerpt(text: string, max = CRASH_EXCERPT_MAX): string {
  const blocks = String(text || '').replace(/\r\n/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const first = blocks.find((b) => /^\[\d{4}-\d{2}-\d{2}T/.test(b)) ?? '';
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const nl = cut.lastIndexOf('\n');
  return (nl > max / 2 ? cut.slice(0, nl) : cut) + '\n…';
}

const clean = (s: string) => /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.]{1,20})?/.exec(s)?.[0] ?? ''; // yalnız sürüm numarası biçimi geçer: başka hiçbir metin sızamaz

export function platformOption(info: IssueInfo): string {
  if (!info.desktop) return PLATFORM_WEB;
  return info.os === 'Windows' ? PLATFORM_DESKTOP_WINDOWS : PLATFORM_OTHER;
}

/** Çökme özetini kodlanmış adres bütçesine sığdırır (satır satır kırpar). Onay penceresi tam bunu gösterir, adrese tam bunu yazar. */
export function fitCrash(info: IssueInfo): string {
  if (!info.crash) return '';
  let ex = crashExcerpt(info.crash);
  const urlLen = (c: string) => buildIssueUrl({ ...info, crash: undefined }).length + `&actual=${encodeURIComponent(c)}`.length;
  while (ex && urlLen(ex) > URL_BUDGET) {
    const nl = ex.lastIndexOf('\n');
    ex = nl > 0 ? ex.slice(0, nl) : ex.slice(0, Math.max(0, ex.length - 40));
  }
  return ex;
}

/** GitHub sorun formu alan ön doldurma adresi: ?template=…&version=…&platform=…; başka hiçbir alan doldurulmaz. */
export function buildIssueUrl(info: IssueInfo): string {
  const q = new URLSearchParams();
  q.set('template', ISSUE_TEMPLATE);
  q.set('version', `${clean(info.version) || 'dev'} (${info.channel}, ${info.os})`);
  q.set('platform', platformOption(info));
  const crash = info.crash ? fitCrash(info) : '';
  if (crash) q.set('actual', crash); // yalnız kullanıcının onay penceresinde gördüğü özet; başka alan doldurulmaz
  return `${ISSUE_REPO_URL}/issues/new?${q.toString()}`;
}

/** Yalnız kullanıcı onayından sonra çağrılır. Masaüstünde ana sürecin izinli listesiyle (github.com) açılır, webde noopener ile. */
export function openIssueDraft(url: string): void {
  if (!url.startsWith(`${ISSUE_REPO_URL}/issues/new?`)) return;
  if (window.electronAPI) void window.electronAPI.github.openExternal(url);
  else window.open(url, '_blank', 'noopener,noreferrer');
}

export const requestReportIssue = () => window.dispatchEvent(new Event(REPORT_ISSUE_EVENT));
/** Çökme günlüğü penceresinden: özet onay penceresinde gösterilir, kullanıcı onaylarsa taslağa yazılır. */
export const requestReportCrash = (text: string) => window.dispatchEvent(new CustomEvent(REPORT_ISSUE_EVENT, { detail: { crash: crashExcerpt(text) } }));
