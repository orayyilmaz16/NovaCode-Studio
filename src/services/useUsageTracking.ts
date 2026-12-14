// Anonim kullanım sayacı olayları (docs/brain/actions/analytics.md): rıza ayarı ana sürece eşitlenir, ilk açılışta tek seferlik soru.
// Yalnız olay adı sayılır: panel açıldı, dilin kimliği, GitHub giriş/çıkış GEÇİŞİ. İçerik, dosya adı, yol, hesap adı yok.
// App.tsx'ten ayrıldı (14.12.2026); davranış aynı.
import { useEffect, useRef } from 'react';
import { track, langEvent, useAnalytics } from './analytics';

interface Args {
  enabled: boolean;
  uiLang: string;
  sidebarVisible: boolean;
  activeSidebarTab: string;
  showBottomTerminal: boolean;
  showSettings: boolean;
  activeFileId?: string;
  activeFileLanguage?: string;
  githubConnected: boolean;
  githubReady: boolean;
}

export function useUsageTracking(a: Args) {
  const analytics = useAnalytics(a.enabled, a.uiLang);
  useEffect(() => { if (a.sidebarVisible && a.activeSidebarTab !== 'mcp') track(('panel_' + a.activeSidebarTab) as Parameters<typeof track>[0]); }, [a.activeSidebarTab, a.sidebarVisible]); // 'mcp' izinli analitik olayı değildir: sayılmaz
  useEffect(() => { if (a.showBottomTerminal) track('panel_terminal'); }, [a.showBottomTerminal]);
  useEffect(() => { if (a.showSettings) track('panel_settings'); }, [a.showSettings]);
  // Dil dağılımı: aktif dosya değişince yalnız dilin kimliği sayılır (içerik/ad/yol yok)
  useEffect(() => { if (a.activeFileId && a.activeFileLanguage) track(langEvent(a.activeFileLanguage)); }, [a.activeFileId]); // eslint-disable-line react-hooks/exhaustive-deps
  // GitHub oturumu: yalnız giriş/çıkış GEÇİŞİ sayılır (hesap adı yok; açılışta kayıtlı oturumun yüklenmesi giriş sayılmaz)
  const prevGhConnected = useRef<boolean | null>(null);
  useEffect(() => {
    if (!a.githubReady) return;
    if (prevGhConnected.current !== null && prevGhConnected.current !== a.githubConnected) track(a.githubConnected ? 'github_login' : 'github_logout');
    prevGhConnected.current = a.githubConnected;
  }, [a.githubReady, a.githubConnected]);
  return analytics;
}
