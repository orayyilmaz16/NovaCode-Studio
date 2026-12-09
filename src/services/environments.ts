import type { TextKey } from '../i18n/uiText';

// Konum menüsündeki "ortam" satırları (VS Code'un uzak ortam seçicisi gibi). Saf mantık: arayüz ve test aynı fonksiyonu kullanır.
// Yalnız gerçekten çalışan eylemler etkindir; kullanılamayanlar pasif ve nedeniyle gösterilir, olmayan platform satırı hiç çıkmaz (WSL). Tünel = SSH port tüneli (TunnelDialog).

export const CODESPACES_URL = 'https://github.com/codespaces';

export type EnvAction = 'cloud' | 'githubdev' | 'tunnel' | 'wsl' | 'ssh' | 'manage';
export type EnvDisabled = 'soon' | 'needRepo' | 'desktopOnly';

export interface EnvItem {
  id: string;
  action: EnvAction;
  /** Çevrilen etiket anahtarı; marka adları (WSL, SSH) için `label` düz metindir. */
  labelKey?: TextKey;
  label?: string;
  /** WSL satırı: dağıtım adı. */
  distro?: string;
  /** Doluysa satır pasiftir; değer ipucu metninin kaynağını söyler. */
  disabled?: EnvDisabled;
  /** Tarayıcıda açılır (dış bağlantı simgesi). */
  external?: boolean;
}

export interface EnvContext {
  /** Masaüstü uygulaması (Electron köprüsü var). */
  desktop: boolean;
  /** Uzak (SSH) penceresi bu barındırıcıda açılabilir. */
  canSsh: boolean;
  /** Açık klasörün bağlı GitHub deposu (`sahip/ad`); yoksa boş. */
  repoFullName?: string | null;
  /** Kurulu WSL dağıtımları (Windows dışında boş). */
  wslDistros: string[];
}

const BRANCH_RE = /^[\w./-]+$/;
// Her parça harf/rakam/_/./- olabilir; yalnız noktalardan oluşan parça ("." , "..") yol kaçışıdır, reddedilir.
const REPO_RE = /^(?!\.+\/)(?!.*\/\.+$)[\w.-]+\/[\w.-]+$/;

/** github.dev adresi: yalnız `sahip/ad` biçimli depo; dal adı güvenli karakterlerdeyse eklenir. Geçersiz depo = null. */
export function githubDevUrl(fullName: string | null | undefined, branch?: string): string | null {
  if (!fullName || !REPO_RE.test(fullName)) return null;
  return `https://github.dev/${fullName}${branch && BRANCH_RE.test(branch) ? `/tree/${branch}` : ''}`;
}

export function buildEnvironmentItems(ctx: EnvContext): EnvItem[] {
  const items: EnvItem[] = [
    { id: 'cloud', action: 'cloud', labelKey: 'aiEnvCloud', external: true, disabled: ctx.desktop ? undefined : 'desktopOnly' },
    { id: 'githubdev', action: 'githubdev', labelKey: 'aiEnvGithub', external: true, disabled: !ctx.desktop ? 'desktopOnly' : githubDevUrl(ctx.repoFullName) ? undefined : 'needRepo' },
    { id: 'tunnel', action: 'tunnel', labelKey: 'rwTunnel', disabled: ctx.desktop && ctx.canSsh ? undefined : 'desktopOnly' },
  ];
  for (const d of ctx.wslDistros) items.push({ id: `wsl:${d}`, action: 'wsl', label: `WSL: ${d}`, distro: d });
  if (ctx.canSsh) {
    items.push({ id: 'ssh', action: 'ssh', label: 'SSH…' });
    items.push({ id: 'manage', action: 'manage', labelKey: 'aiEnvManage' });
  }
  return items;
}

/** Pasif satırın ipucu metin anahtarı. */
export function disabledKey(d: EnvDisabled): TextKey {
  return d === 'soon' ? 'rwSoon' : d === 'needRepo' ? 'rwNeedRepo' : 'rwDesktopOnly';
}
