import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';

const PATHS_KEY = 'nova.agentWin.gh.paths';
const ERR: Record<string, TextKey> = { exists: 'agentWinGhErrExists', 'clone-failed': 'agentWinGhErrClone' };

const loadPaths = (): Record<string, string> => { try { const o = JSON.parse(localStorage.getItem(PATHS_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const savePaths = (v: Record<string, string>) => { try { localStorage.setItem(PATHS_KEY, JSON.stringify(v)); } catch { /* depolama kapalı */ } };

/**
 * GitHub deposunu Agent Window'da klasör olarak açar: daha önce klonlanmış klasör (son klasörlerdeyse) doğrudan açılır,
 * yoksa ana süreç hedef klasörü diyalogla sorup klonlar. "depo → yerel klasör" eşleşmesi yalnız bu cihazın yerel depolamasında tutulur.
 * Dönüş: 'opened' | 'canceled' | hata metni (zaten çevrilmiş).
 */
export async function openGithubRepo(fullName: string): Promise<'opened' | 'canceled' | { error: string }> {
  const aw = window.electronAPI?.agentWin;
  if (!aw) return { error: t('agentWinGhErrClone') };
  try {
    const paths = loadPaths();
    let res: Awaited<ReturnType<typeof aw.githubClone>> | undefined;
    if (paths[fullName]) {
      const o = await aw.openRecent(paths[fullName]);
      if (!('error' in o)) res = o;
    }
    if (!res) {
      res = await aw.githubClone(fullName);
      if (res && !('error' in res)) savePaths({ ...paths, [fullName]: res.rootPath });
    }
    if (res && 'error' in res) return { error: t(ERR[res.error] ?? 'agentWinGhErrClone') };
    return res ? 'opened' : 'canceled';
  } catch {
    return { error: t('agentWinGhErrClone') };
  }
}
