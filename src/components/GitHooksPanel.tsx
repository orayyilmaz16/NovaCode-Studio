import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import { getTrust } from '../services/trustService';

// Git kancaları görünümü (GT8): yalnız salt okunur liste (ad, boyut, çalıştırılabilir mi). Kanca dosyası açılmaz/çalıştırılmaz, yol gösterilmez.
export const GitHooksPanel: React.FC<{ repo: string }> = ({ repo }) => {
  const [hooks, setHooks] = useState<{ name: string; size: number; executable: boolean }[] | null>(null);
  useEffect(() => {
    let alive = true;
    setHooks(null);
    void window.electronAPI?.gitHooks?.(repo).then((r) => { if (alive) setHooks(r?.success ? r.hooks : []); }).catch(() => { if (alive) setHooks([]); });
    return () => { alive = false; };
  }, [repo]);
  const tr = getTrust();
  const trusted = tr.trusted && (tr.root === repo || tr.root === '');
  if (!window.electronAPI?.gitHooks) return null;
  return (
    <div className="px-4 py-1.5 text-[12px]">
      {hooks === null ? null : hooks.length === 0
        ? <p className="text-zinc-500 leading-snug">{t('scmHooksNone')}</p>
        : (
          <ul className="space-y-0.5">
            {hooks.map((h) => (
              <li key={h.name} className="flex items-baseline gap-2">
                <span className="font-mono text-zinc-200">{h.name}</span>
                <span className="text-zinc-500">{h.size} B</span>
                {!h.executable && <span className="text-amber-300">{t('scmHooksNotExec')}</span>}
              </li>
            ))}
          </ul>
        )}
      {hooks && hooks.length > 0 && <p className="mt-1.5 text-[11.5px] text-zinc-500 leading-snug">{trusted ? t('scmHooksRun') : t('scmHooksBlocked')}</p>}
    </div>
  );
};
