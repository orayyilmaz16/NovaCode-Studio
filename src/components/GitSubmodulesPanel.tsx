import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';

// Alt modül ve LFS görünürlüğü (GT9): yalnız salt okunur durum. Güncelleme/başlatma için terminalde `git submodule update --init` kullanılır (bilerek arayüzde çalıştırılmaz).
type Info = { submodules: { path: string; sha: string; state: 'ok' | 'uninitialized' | 'modified' | 'conflict'; describe: string }[]; lfs: { patterns: string[]; installed: boolean | null } };
const TONE = { ok: 'text-zinc-500', uninitialized: 'text-amber-300', modified: 'text-sky-300', conflict: 'text-rose-300' } as const;
const KEY = { ok: 'scmSmOk', uninitialized: 'scmSmUninit', modified: 'scmSmModified', conflict: 'scmSmConflict' } as const;

export const GitSubmodulesPanel: React.FC<{ repo: string }> = ({ repo }) => {
  const [info, setInfo] = useState<Info | null>(null);
  useEffect(() => {
    let alive = true;
    setInfo(null);
    void window.electronAPI?.gitSubmodules?.(repo).then((r) => { if (alive) setInfo(r?.success ? r : { submodules: [], lfs: { patterns: [], installed: null } }); }).catch(() => { if (alive) setInfo({ submodules: [], lfs: { patterns: [], installed: null } }); });
    return () => { alive = false; };
  }, [repo]);
  if (!window.electronAPI?.gitSubmodules || !info) return null;
  const { submodules, lfs } = info;
  if (!submodules.length && !lfs.patterns.length) return <p className="px-4 py-1.5 text-[12px] text-zinc-500 leading-snug">{t('scmSmNone')}</p>;
  return (
    <div className="px-4 py-1.5 text-[12px] space-y-1.5">
      {submodules.length > 0 && (
        <ul className="space-y-0.5">
          {submodules.map((s) => (
            <li key={s.path} className="flex items-baseline gap-2 min-w-0">
              <span className="font-mono text-zinc-200 truncate" dir="ltr" title={s.path}>{s.path}</span>
              <span className="font-mono text-zinc-500 shrink-0">{s.sha}</span>
              <span className={`shrink-0 ${TONE[s.state]}`}>{t(KEY[s.state])}</span>
            </li>
          ))}
        </ul>
      )}
      {submodules.some((s) => s.state === 'uninitialized') && <p className="text-zinc-500 leading-snug">{t('scmSmHintInit')}</p>}
      {lfs.patterns.length > 0 && (
        <div>
          <p className="text-zinc-300">{t('scmLfsTitle').replace('{n}', String(lfs.patterns.length))}</p>
          <p className="font-mono text-zinc-500 truncate" dir="ltr" title={lfs.patterns.join(', ')}>{lfs.patterns.slice(0, 5).join(', ')}{lfs.patterns.length > 5 ? ' …' : ''}</p>
          {lfs.installed === false && <p className="text-amber-300 leading-snug">{t('scmLfsMissing')}</p>}
        </div>
      )}
    </div>
  );
};
