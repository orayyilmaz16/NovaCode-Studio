import React from 'react';
import { CloudUpload, DownloadCloud, GitCommit, Loader2, RefreshCcw, UploadCloud } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextTheme';
import type { PrimaryKind, PrimaryState } from '../services/gitPrimaryAction';

/**
 * Git panelinin ana düğmesi: duruma göre sıradaki eyleme dönüşür (Commit → Dalı yayınla / Gönder / Çek / Eşzamanla).
 * Karar saf işlevdedir (services/gitPrimaryAction.ts). Eylem değişince içerik `key` ile yeniden bağlanır ve `.git-primary-in`
 * (yalnız opacity/transform, hareket jetonları) ile yumuşakça belirir. Commit dışındaki eylemler form göndermez (type=button).
 */
const ICON: Record<PrimaryKind, React.ComponentType<{ size?: number }>> = {
  commit: GitCommit,
  publish: CloudUpload,
  push: UploadCloud,
  pull: DownloadCloud,
  sync: RefreshCcw
};

interface Props {
  state: PrimaryState;
  /** Bu eylem şu an çalışıyor (dönen simge). */
  working: boolean;
  /** Başka bir git işlemi sürüyor: düğme pasif. */
  otherBusy: boolean;
  /** Commit için akıllı commit ipucu gibi özel ipucu; yoksa eylemin kendi ipucu. */
  title?: string;
  onClick: () => void;
}

export const GitPrimaryButton: React.FC<Props> = ({ state, working, otherBusy, title, onClick }) => {
  const Icon = ICON[state.kind];
  const label = `${t(state.labelKey)}${state.suffix}`;
  return (
    <button
      type={state.kind === 'commit' ? 'submit' : 'button'}
      onClick={state.kind === 'commit' ? undefined : onClick}
      disabled={state.disabled || otherBusy}
      data-kind={state.kind}
      aria-busy={working}
      aria-label={label}
      title={title ?? t(state.tipKey)}
      className="git-primary motion-press w-full flex items-center justify-center gap-1.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded font-medium cursor-pointer text-xs rounded-e-none!"
    >
      <span key={state.kind} className="git-primary-in inline-flex items-center gap-1.5 min-w-0">
        {working ? <Loader2 size={14} className="animate-spin shrink-0" /> : <Icon size={14} />}
        <span className="truncate">{label}</span>
      </span>
    </button>
  );
};
