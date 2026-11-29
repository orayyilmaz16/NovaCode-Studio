// Yapay zekâ commit mesajı düğmesinin durum mantığı (saf; arayüzden ayrı, test edilebilir).
// Bileşen (AiCommitButton.tsx) yalnız bu sonucu çizer; "ne zaman aktif" kararı burada verilir.
import type { ScmTextKey } from '../i18n/uiTextScm';

/** unavailable: arka uç yok · empty: değişiklik yok · blocked: başka bir git işlemi sürüyor · ready: aktif · busy: üretiyor (durdurulabilir). */
export type AiButtonKind = 'unavailable' | 'empty' | 'blocked' | 'ready' | 'busy';
/** Görsel durum: 'done', başarılı üretimden sonra kısa süre gösterilen onay halidir. */
export type AiButtonVisual = AiButtonKind | 'done';

export interface AiButtonInput {
  available: boolean;
  busy: boolean;
  /** Başka bir git işlemi (commit, pull...) sürüyor. */
  gitBusy: boolean;
  staged: number;
  unstaged: number;
}

export interface AiButtonState {
  kind: AiButtonKind;
  disabled: boolean;
  hasChanges: boolean;
  tipKey: ScmTextKey;
}

export function aiButtonState(i: AiButtonInput): AiButtonState {
  const hasChanges = i.staged + i.unstaged > 0;
  if (!i.available) return { kind: 'unavailable', disabled: true, hasChanges, tipKey: 'scmAiUnavailable' };
  // Üretirken düğme açık kalır: aynı düğme durdurur
  if (i.busy) return { kind: 'busy', disabled: false, hasChanges, tipKey: 'scmAiCancel' };
  if (!hasChanges) return { kind: 'empty', disabled: true, hasChanges, tipKey: 'scmAiNoChanges' };
  if (i.gitBusy) return { kind: 'blocked', disabled: true, hasChanges, tipKey: 'scmAiCommit' };
  return { kind: 'ready', disabled: false, hasChanges, tipKey: 'scmAiCommit' };
}

/** Onay hali yalnız pasif/hazır durumda görünür; üretim başlarsa hemen busy'ye döner. */
export function aiVisualState(kind: AiButtonKind, flash: boolean): AiButtonVisual {
  return flash && kind !== 'busy' && kind !== 'unavailable' ? 'done' : kind;
}

/** Ana süreçten gelen hata kodunu kullanıcıya gösterilecek metin anahtarına çevirir. */
export function aiErrorKey(error: string | undefined): ScmTextKey {
  switch (error) {
    case 'no-changes':
    case 'nothing-staged':
      return 'scmAiNoChanges';
    case 'ollama-down':
      return 'scmAiNoOllama';
    case 'no-model':
      return 'scmAiNoModel';
    case 'timeout':
      return 'scmAiTimeout';
    case 'empty':
      return 'scmAiEmpty';
    default:
      return 'scmAiFail';
  }
}

/** Onay halinin süresi (ms): kısa, dikkat dağıtmaz. */
export const AI_DONE_FLASH_MS = 1300;
