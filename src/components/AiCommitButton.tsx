import React, { useEffect, useRef, useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import { AI_DONE_FLASH_MS, aiButtonState, aiVisualState } from '../services/aiCommitButton';

/**
 * Commit kutusundaki yapay zekâ düğmesi. Değişiklik varken aktif olur (pasiften aktife yumuşak renk geçişi ve küçük bir giriş
 * hareketi), üretirken parıltı döner ve üzerine gelince durdurma simgesine dönüşür, bitince kısa bir onay işareti gösterir.
 * Durum kararı saf işlevdedir (services/aiCommitButton.ts); hareketler style.css `.ai-commit-btn` altındadır, yalnız transform/opacity
 * ve hareket jetonlarını kullanır; "azaltılmış hareket" ve "animasyonlar kapalı" ayarları onları otomatik durdurur.
 */
interface Props {
  available: boolean;
  busy: boolean;
  gitBusy: boolean;
  staged: number;
  unstaged: number;
  /** Her başarılı üretimde artar; onay işaretini tetikler. */
  doneToken: number;
  onClick: () => void;
}

export const AiCommitButton: React.FC<Props> = ({ available, busy, gitBusy, staged, unstaged, doneToken, onClick }) => {
  const s = aiButtonState({ available, busy, gitBusy, staged, unstaged });
  const [flash, setFlash] = useState(false);
  const seen = useRef(doneToken);
  useEffect(() => {
    if (doneToken === seen.current) return;
    seen.current = doneToken;
    setFlash(true);
    const id = setTimeout(() => setFlash(false), AI_DONE_FLASH_MS);
    return () => clearTimeout(id);
  }, [doneToken]);
  const visual = aiVisualState(s.kind, flash);
  const label = s.kind === 'busy' ? t('scmAiCancel') : t('scmAiCommit');

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={s.disabled}
      title={t(s.tipKey)}
      aria-label={label}
      aria-busy={s.kind === 'busy'}
      data-state={visual}
      className="ai-commit-btn motion-press absolute end-1 top-1"
    >
      <span className="ai-icon ai-icon-spark" aria-hidden="true"><Sparkles size={14} /></span>
      <span className="ai-icon ai-icon-stop" aria-hidden="true"><X size={14} /></span>
      <span className="ai-icon ai-icon-done" aria-hidden="true"><Check size={14} /></span>
    </button>
  );
};
