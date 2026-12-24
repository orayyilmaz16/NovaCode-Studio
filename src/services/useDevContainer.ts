import { useEffect, useRef } from 'react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextDevContainer';
import { DEVCONTAINER_PATH, DOCKERFILE_PATH, buildDockerBuild, generateDockerfile, buildDockerRun, detectKind, generateDevContainer, lintDockerfile, readDevContainer } from './devContainer';
import { sendTerminalWhenReady } from './terminalBridge';
import { askConfirm } from './confirmBridge';

// Dev Container eylemleri (olayla tetiklenir: menü/palet). Kural ve güvenlik: docs/brain/actions/devcontainer.md
export const DEVCONTAINER_EVENT = 'nova:devcontainer';
export const runDevContainer = (action: 'init' | 'init-docker' | 'open' | 'build'): void => { window.dispatchEvent(new CustomEvent(DEVCONTAINER_EVENT, { detail: action })); };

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
        if (action === 'init' || action === 'init-docker') {
          if (has) { deps.log('warn', tk('dcExists')); return; }
          const kind = detectKind(deps.getRootFiles());
          const name = root.split(/[\\/]/).filter(Boolean).pop() || 'workspace';
          await api.createFolder(join(root, '.devcontainer'));
          const withDf = action === 'init-docker';
          if (withDf) {
            const dfPath = join(root, DOCKERFILE_PATH);
            const dfOld = await api.readFile(dfPath, { maxBytes: 1024, optional: true }).catch(() => null);
            if (typeof dfOld === 'string') { deps.log('warn', tk('dcExists')); return; } // var olan Dockerfile'ın üzerine yazılmaz
            await api.createFolder(join(root, '.devcontainer'));
            const d = await api.writeFile(dfPath, generateDockerfile(kind));
            if (!d.success) { deps.log('error', String(d.error || '')); return; }
          }
          const r = await api.writeFile(cfgPath, generateDevContainer(kind, name, withDf));
          if (r.success) deps.log('info', tk('dcCreated').replace('{kind}', kind));
          else deps.log('error', String(r.error || ''));
          return;
        }
        if (action !== 'open' && action !== 'build') return;
        if (!has) { deps.log('warn', tk('dcNoConfig')); return; }
        if (!deps.isTrusted()) { deps.log('warn', tk('dcNeedTrust')); return; }
        const cfg = readDevContainer(existing);
        if ('error' in cfg) { deps.log('error', tk('dcInvalid').replace('{e}', cfg.error)); return; }
        if (action === 'build') {
          // Dockerfile = kullanıcı kodu: ayrı ve tam metinli onay; FROM imajları güvenli olmalı; derleme komutu terminale gider
          if (!cfg.build) { deps.log('warn', tk('dcInvalid').replace('{e}', 'no-dockerfile')); return; }
          const df = await api.readFile(join(root, cfg.build.dockerfile), { maxBytes: 64 * 1024, optional: true }).catch(() => null);
          if (typeof df !== 'string') { deps.log('error', tk('dcBadDockerfile').replace('{e}', 'unreadable')); return; }
          const sum = lintDockerfile(df);
          if (!sum.ok) { deps.log('error', tk('dcBadDockerfile').replace('{e}', sum.bad[0] || 'no-from')); return; }
          const bcmd = buildDockerBuild(cfg, root);
          if (!bcmd) { deps.log('error', tk('dcBadPath')); return; }
          const summary = tk('dcBuildSummary').replace('{from}', sum.froms.join(', ')).replace('{runs}', String(sum.runs)).replace('{adds}', String(sum.remoteAdds));
          if (!(await askConfirm(tk('dcBuildConfirm').replace('{cmd}', bcmd).replace('{summary}', summary), { danger: true }))) return;
          void sendTerminalWhenReady({ action: 'run', command: bcmd });
          deps.log('info', tk('dcBuildSent'));
          return;
        }
        if (cfg.build) deps.log('info', tk('dcBuildFirst'));
        const cmd = buildDockerRun(cfg, root);
        if (!cmd) { deps.log('error', tk('dcBadPath')); return; }
        if (!(await askConfirm(tk('dcConfirm').replace('{cmd}', cmd), { danger: true }))) return; // komutu çalıştırmadan önce kullanıcıya TAM metin gösterilir
        void sendTerminalWhenReady({ action: 'run', command: cmd });
      })().catch((err) => deps.log('error', String(err)));
    };
    window.addEventListener(DEVCONTAINER_EVENT, on);
    return () => window.removeEventListener(DEVCONTAINER_EVENT, on);
  }, []);
}
