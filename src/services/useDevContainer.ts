import { useEffect, useRef } from 'react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextDevContainer';
import { DEVCONTAINER_PATH, buildDockerRun, detectKind, generateDevContainer, readDevContainer } from './devContainer';
import { sendTerminalWhenReady } from './terminalBridge';

// Dev Container eylemleri (olayla tetiklenir: menü/palet). Kural ve güvenlik: docs/brain/actions/devcontainer.md
export const DEVCONTAINER_EVENT = 'nova:devcontainer';
export const runDevContainer = (action: 'init' | 'open'): void => { window.dispatchEvent(new CustomEvent(DEVCONTAINER_EVENT, { detail: action })); };

interface Deps { getRoot: () => string | null; getRootFiles: () => string[]; isTrusted: () => boolean; log: (type: 'info' | 'warn' | 'error', text: string) => void }
const tk = (k: string) => t(k as TextKey);
const join = (root: string, rel: string) => root.replace(/[\\/]+$/, '') + (root.includes('\\') ? '\\' : '/') + rel.replace(/\//g, root.includes('\\') ? '\\' : '/');

export function useDevContainer(current: Deps): void {
  const ref = useRef(current);
  ref.current = current; // her çizimde güncel bağımlılıklar; olay dinleyicisi bir kez kurulur
  useEffect(() => {
    const on = (e: Event) => {
      const deps = ref.current;
      const action = (e as CustomEvent<string>).detail;
      const api = window.electronAPI;
      const root = deps.getRoot();
      if (!api || !root) { deps.log('warn', tk('dcNeedFolder')); return; }
      const cfgPath = join(root, DEVCONTAINER_PATH);
      void (async () => {
        const existing = await api.readFile(cfgPath, { maxBytes: 64 * 1024, optional: true }).catch(() => null);
        const has = typeof existing === 'string';
        if (action === 'init') {
          if (has) { deps.log('warn', tk('dcExists')); return; }
          const kind = detectKind(deps.getRootFiles());
          const name = root.split(/[\\/]/).filter(Boolean).pop() || 'workspace';
          await api.createFolder(join(root, '.devcontainer'));
          const r = await api.writeFile(cfgPath, generateDevContainer(kind, name));
          if (r.success) deps.log('info', tk('dcCreated').replace('{kind}', kind));
          else deps.log('error', String(r.error || ''));
          return;
        }
        if (action !== 'open') return;
        if (!has) { deps.log('warn', tk('dcNoConfig')); return; }
        if (!deps.isTrusted()) { deps.log('warn', tk('dcNeedTrust')); return; }
        const cfg = readDevContainer(existing);
        if ('error' in cfg) { deps.log('error', tk('dcInvalid').replace('{e}', cfg.error)); return; }
        const cmd = buildDockerRun(cfg, root);
        if (!cmd) { deps.log('error', tk('dcBadPath')); return; }
        if (!window.confirm(tk('dcConfirm').replace('{cmd}', cmd))) return; // komutu çalıştırmadan önce kullanıcıya TAM metin gösterilir
        void sendTerminalWhenReady({ action: 'run', command: cmd });
      })().catch((err) => deps.log('error', String(err)));
    };
    window.addEventListener(DEVCONTAINER_EVENT, on);
    return () => window.removeEventListener(DEVCONTAINER_EVENT, on);
  }, []);
}
