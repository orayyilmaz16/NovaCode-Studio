import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { getActiveRepo, subscribeActiveRepo } from '../services/agentActiveRepo';
import { Check, ChevronRight, Cloud, Globe, ExternalLink, FolderGit2, FolderOpen, Loader2, Lock, Monitor, Network, Search, Settings2, Terminal, UserRound, Waypoints } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import '../i18n/uiTextDev';
import '../i18n/uiTextAgentWin';
import { useGithubAuth } from '../services/useGithubAuth';
import type { GithubRepo } from '../types';
import { useExclusiveMenu } from '../services/exclusiveMenu';
import { getRecentFolders, type RecentFolder } from '../services/recentFolders';
import { buildEnvironmentItems, CODESPACES_URL, disabledKey, githubDevUrl, type EnvItem } from '../services/environments';

interface Props {
  rootPath?: string | null;
  onPickFolder: () => void;
  onOpenRecent: (path: string) => void;
  /** Uzak (SSH) penceresi. Verilmezse SSH ve "Uzak ortamları yönet" satırları çıkmaz. */
  onOpenRemote?: () => void;
  /** WSL dağıtımından klasör seç (yalnız Windows'ta dağıtım varsa satır çıkar). */
  onOpenWsl?: (distro: string) => void;
  /** GitHub deposunu klonla/aç (Agent Window). Hata metni döner, başarıda/iptalde null. Verilmezse GitHub bölümü çıkmaz. */
  onOpenRepo?: (fullName: string) => Promise<string | null>;
  /** GitHub bağlı değilken "GitHub'a bağlan" satırı bunu çağırır (hesap penceresini açar). */
  onConnectGithub?: () => void;
}

const trimEnd = (p: string) => p.replace(/[\\/]+$/, '');
const baseName = (p: string) => trimEnd(p).split(/[\\/]/).pop() || p;
const same = (a: string, b: string) => trimEnd(a).toLowerCase() === trimEnd(b).toLowerCase();

const ICONS: Record<EnvItem['action'], React.ReactNode> = {
  cloud: <Cloud size={13} />,
  githubdev: <Globe size={13} />,
  tunnel: <Waypoints size={13} />,
  wsl: <Terminal size={13} />,
  ssh: <Network size={13} />,
  manage: <Settings2 size={13} />,
};

const ITEM = 'w-full flex items-center gap-2 px-2.5 h-8 text-start text-[12px] outline-none min-w-0 enabled:hover:bg-white/[0.07] focus-visible:bg-white/[0.07]';

/**
 * Sohbet kutusunun üstündeki konum sekmesi: "Bu bilgisayar / klasör". Tıklayınca VS Code'daki gibi ortam menüsü açılır:
 * Bu bilgisayar (açık klasör, son klasörler, klasör seç) ve ortamlar (Bulut, GitHub, Tünel, WSL, SSH, uzak ortamları yönet).
 * Satır listesi `services/environments.ts` içindeki saf fonksiyondan gelir.
 */
export const LocationPicker: React.FC<Props> = ({ rootPath, onPickFolder, onOpenRecent, onOpenRemote, onOpenWsl, onOpenRepo, onConnectGithub }) => {
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  const { auth } = useGithubAuth();
  const [repos, setRepos] = useState<GithubRepo[] | null>(null);
  const [repoFail, setRepoFail] = useState(false);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState('');
  const [repoErr, setRepoErr] = useState('');
  const [menuKind, setMenuKind] = useState<'env' | 'folder' | 'repo' | null>(null);
  const open = menuKind !== null;
  const setOpen = (v: boolean) => { if (!v) setMenuKind(null); };
  useExclusiveMenu(menuKind !== null, () => setMenuKind(null));
  const [recent, setRecent] = useState<RecentFolder[]>([]);
  const [distros, setDistros] = useState<string[]>([]);
  const [repoFullName, setRepoFullName] = useState<string | null>(null);
  // Gözatılan GitHub deposu varsa klasör düğmesinde açık klasörün yerine o gösterilir
  const activeRepo = useSyncExternalStore(subscribeActiveRepo, getActiveRepo, getActiveRepo);
  const wrap = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  // Menü düğmelerin üstüne açılır: yükseklik, düğmelerin üstündeki görünür alanı aşmaz (kısa pencerede üstten kırpılmasın); liste içeride kayar
  const [menuMax, setMenuMax] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    if (!menuKind) return;
    const fit = () => {
      const el = wrap.current; if (!el) return;
      // Menüyü kırpan en yakın üst öğenin (overflow ≠ visible) üst kenarına kadar olan boşluk kullanılabilir
      let limit = 0;
      for (let p = el.parentElement; p; p = p.parentElement) { if (getComputedStyle(p).overflowY !== 'visible') limit = Math.max(limit, p.getBoundingClientRect().top); }
      setMenuMax(Math.max(96, Math.min(el.getBoundingClientRect().top - limit - 12, window.innerHeight * 0.7)));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [menuKind]);

  // Menü her açılışta tazelenir (son klasörler, WSL dağıtımları, bağlı GitHub deposu); eski yanıt kapanmış menüyü ezmez
  useEffect(() => {
    if (!open) return;
    let alive = true;
    void getRecentFolders(true).then((l) => { if (alive) setRecent(l); });
    if (onOpenWsl && api?.wsl) void api.wsl.distros().then((d) => { if (alive) setDistros(Array.isArray(d) ? d : []); }).catch(() => undefined);
    if (rootPath && api?.github?.repoInfo) {
      void api.github.repoInfo(rootPath).then((i) => { if (alive) setRepoFullName(i?.available ? (i.fullName ?? null) : null); }).catch(() => { if (alive) setRepoFullName(null); });
    } else setRepoFullName(null);
    // GitHub depoları: yalnız klasör menüsü açıkken ve hesap bağlıyken, kullanıcının kendi token'ıyla ana süreçten (token renderer'a gelmez)
    if (menuKind === 'repo' && onOpenRepo && auth.connected && api?.github?.listRepos) {
      setRepoErr(''); setRepoFail(false);
      void api.github.listRepos().then((r) => { if (!alive) return; if (r.ok) setRepos(r.repos); else setRepoFail(true); }).catch(() => { if (alive) setRepoFail(true); });
    }
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
    const down = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key, true);
    return () => { alive = false; document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key, true); };
  }, [open, menuKind, api, rootPath, onOpenWsl, onOpenRepo, auth.connected]);

  const shownRepos = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (repos ?? []).filter((r) => !r.archived && (!needle || r.fullName.toLowerCase().includes(needle)));
  }, [repos, q]);

  const openRepo = async (r: GithubRepo) => {
    if (!onOpenRepo || busy) return;
    setRepoErr(''); setBusy(r.fullName);
    try {
      const err = await onOpenRepo(r.fullName);
      if (err) setRepoErr(err); else setOpen(false);
    } finally { setBusy(''); }
  };

  const items = useMemo(
    () => buildEnvironmentItems({ desktop: !!api?.github?.openExternal, canSsh: !!onOpenRemote, repoFullName, wslDistros: onOpenWsl ? distros : [] }),
    [api, onOpenRemote, onOpenWsl, repoFullName, distros],
  );

  const pick = useCallback((fn: () => void) => { setOpen(false); fn(); }, []);

  const run = (it: EnvItem) => {
    if (it.disabled) return;
    switch (it.action) {
      case 'cloud': void api?.github?.openExternal(CODESPACES_URL); break;
      case 'githubdev': { const u = githubDevUrl(repoFullName); if (u) void api?.github?.openExternal(u); break; }
      case 'wsl': if (it.distro) onOpenWsl?.(it.distro); break;
      case 'ssh': case 'manage': onOpenRemote?.(); break;
      default: break;
    }
  };

  // Ok tuşlarıyla etkin satırlar arasında gezinme (pasif satırlar atlanır, uçlarda başa/sona sarar)
  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const els = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);
    if (!els.length) return;
    e.preventDefault();
    const at = els.indexOf(document.activeElement as HTMLElement);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? els.length - 1 : (at + (e.key === 'ArrowDown' ? 1 : -1) + els.length) % els.length;
    els[next]?.focus();
  };

  const others = recent.filter((r) => !rootPath || !same(r.path, rootPath)).slice(0, 5);

  const BTN = 'inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-zinc-700/80 bg-nv-input/50 px-3 h-8 text-[12px] text-zinc-400 hover:text-zinc-200 motion-press';
  const toggle = (k: 'env' | 'folder' | 'repo') => setMenuKind((v) => (v === k ? null : k));
  const MENU = 'absolute start-0 bottom-full mb-1 z-40 w-[min(320px,calc(100vw-1rem))] max-h-[45vh] overflow-y-auto overscroll-contain rounded-lg border border-zinc-700 bg-zinc-900 float-card py-1';
  // Depo menüsünde arama kutusu kaydırmanın DIŞINDA sabittir (iç içe geçme yok); yalnız liste kayar
  const MENU_REPO = MENU.replace('overflow-y-auto', 'overflow-hidden flex flex-col').replace(' py-1', '');

  return (
    <div ref={wrap} className="relative mb-[-1px] ms-2 flex max-w-[calc(100%-1rem)] items-end gap-1">
      <button type="button" onClick={() => toggle('env')} aria-haspopup="menu" aria-expanded={menuKind === 'env'} title={t('aiThisComputer')} className={`${BTN} shrink-0`}>
        <Monitor size={13} />{t('aiThisComputer')}
        <ChevronRight size={13} className={`shrink-0 transition-transform ${menuKind === 'env' ? 'rotate-90' : ''}`} />
      </button>
      <button type="button" onClick={() => toggle('folder')} aria-haspopup="menu" aria-expanded={menuKind === 'folder'} title={activeRepo || rootPath || t('aiLocPick')} className={`${BTN} min-w-0 ${activeRepo ? 'text-zinc-100' : ''}`}>
        {activeRepo ? <FolderGit2 size={13} className="shrink-0 text-indigo-300" /> : <FolderOpen size={13} className="shrink-0" />}<span className="truncate" dir={activeRepo ? 'ltr' : undefined}>{activeRepo ? activeRepo.split('/').pop() : rootPath ? baseName(rootPath) : t('aiLocNone')}</span>
        <ChevronRight size={13} className={`shrink-0 transition-transform ${menuKind === 'folder' ? 'rotate-90' : ''}`} />
      </button>
      {onOpenRepo && (
        <button type="button" onClick={() => toggle('repo')} aria-haspopup="menu" aria-expanded={menuKind === 'repo'} title={t('agentWinGh')} className={`${BTN} shrink-0`}>
          <FolderGit2 size={13} className="shrink-0" />{t('agentWinGh')}
          <ChevronRight size={13} className={`shrink-0 transition-transform ${menuKind === 'repo' ? 'rotate-90' : ''}`} />
        </button>
      )}
      {menuKind && (
        <div ref={menu} role="menu" onKeyDown={onMenuKey} className={menuKind === 'repo' ? MENU_REPO : MENU} style={{ maxHeight: menuMax }}>
          {menuKind === 'repo' ? (
            <>
          {!auth.connected ? (
            onConnectGithub && (
              <button type="button" role="menuitem" className={`${ITEM} text-indigo-200`} onClick={() => pick(onConnectGithub)}>
                <UserRound size={13} className="shrink-0" />{t('agentWinGhConnect')}
              </button>
            )
          ) : (
            <>
              <div className="repo-search shrink-0 bg-zinc-900 px-2 py-1.5 border-b border-zinc-800"><label className="flex items-center gap-1.5 h-7 px-2 rounded-md bg-zinc-800 focus-within:bg-zinc-700 text-zinc-400">
                <Search size={12} className="shrink-0" />
                <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder={t('agentWinGhSearch')} aria-label={t('agentWinGhSearch')} maxLength={80} className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-zinc-100 placeholder:text-zinc-500" />
              </label></div>
              <div className="repo-list min-h-0 flex-1 overflow-y-auto overscroll-contain py-1">
              {repoFail && <p role="alert" className="px-2.5 py-1 text-[11.5px] text-rose-300">{t('agentWinGhErrList')}</p>}
              {repoErr && <p role="alert" className="px-2.5 py-1 text-[11.5px] text-rose-300">{repoErr}</p>}
              {repos === null && !repoFail ? <div className="flex items-center gap-2 px-2.5 h-8 text-zinc-500"><Loader2 size={12} className="animate-spin" /></div>
                : shownRepos.length === 0 && !repoFail ? <div className="px-2.5 h-8 flex items-center text-[12px] text-zinc-500">{t('agentWinGhNone')}</div>
                : shownRepos.map((r) => (
                  <button key={r.fullName} type="button" role="menuitem" disabled={!!busy} title={r.fullName} className={`${ITEM} text-zinc-300 disabled:opacity-60`} onClick={() => void openRepo(r)}>
                    {busy === r.fullName ? <Loader2 size={13} className="shrink-0 animate-spin text-indigo-300" aria-label={t('agentWinGhCloning')} /> : r.private ? <Lock size={13} className="shrink-0 text-amber-300/80" /> : <FolderGit2 size={13} className="shrink-0 text-zinc-500" />}
                    <span className="truncate" dir="ltr">{r.fullName}</span>
                  </button>
                ))}
              </div>
            </>
          )}
            </>
          ) : menuKind === 'folder' ? (
            <>
              {rootPath && (
                <div className="flex items-center gap-2 px-2.5 h-8 text-[12px] text-zinc-100 min-w-0" role="presentation" title={rootPath}>
                  <Check size={13} className="shrink-0 text-indigo-300" /><span className="truncate">{baseName(rootPath)}</span>
                </div>
              )}
              {others.map((r) => (
                <button key={r.path} type="button" role="menuitem" title={r.path} className={`${ITEM} text-zinc-300`} onClick={() => pick(() => onOpenRecent(r.path))}>
                  <FolderOpen size={13} className="shrink-0 text-zinc-500" /><span className="truncate">{r.name}</span>
                </button>
              ))}
              <div className="my-1 border-t border-zinc-800" role="separator" />
              <button type="button" role="menuitem" className={`${ITEM} text-zinc-300`} onClick={() => pick(onPickFolder)}>
                <FolderOpen size={13} className="shrink-0 text-zinc-500" />{t('aiLocPick')}
              </button>
            </>
          ) : (
            items.map((it) => (
              <button
                key={it.id} type="button" role="menuitem"
                aria-disabled={it.disabled ? true : undefined} disabled={!!it.disabled}
                title={it.disabled ? t(disabledKey(it.disabled)) : undefined}
                className={`${ITEM} ${it.disabled ? 'text-zinc-600 cursor-default' : 'text-zinc-300'}`}
                onClick={() => pick(() => run(it))}
              >
                <span className={`shrink-0 ${it.disabled ? '' : 'text-zinc-500'}`}>{ICONS[it.action]}</span>
                <span className="truncate">{it.labelKey ? t(it.labelKey) : it.label}</span>
                {it.disabled === 'soon' && <span className="ms-auto shrink-0 text-[11px]">{t('rwSoon')}</span>}
                {!it.disabled && it.external && <ExternalLink size={10} className="ms-auto shrink-0 text-zinc-500" />}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
