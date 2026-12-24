import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useFocusTrap } from '../services/useFocusTrap';

// Uygulama içi onay penceresi (window.confirm yerine): role=alertdialog, odak tuzağı, Esc = vazgeç, kapanınca odak geri verilir.
// Varsayılan odak "Vazgeç" düğmesindedir (yıkıcı işlem yanlışlıkla Enter ile onaylanmaz). Canlı bölge (role=status/alert) kullanmaz:
// alertdialog kendiliğinden okunur. Metin düz metindir (satır sonları korunur), HTML basılmaz. Veri hiçbir yere gönderilmez.
export interface ConfirmOptions { confirmLabel?: string; cancelLabel?: string; /** Yıkıcı işlem: onay düğmesi uyarı renginde. */ danger?: boolean }

interface DialogProps extends ConfirmOptions { message: string; onResult: (ok: boolean) => void }

export function ConfirmDialog({ message, confirmLabel, cancelLabel, danger, onResult }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useFocusTrap(ref, true, () => onResult(false));
  const btn = 'h-8 px-3 rounded-md text-[12.5px] motion-press';
  return (
    <div className="fixed inset-0 z-[230] flex items-center justify-center bg-black/50 px-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onResult(false); }}>
      <div ref={ref} role="alertdialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} className="animate-menu w-[min(420px,94vw)] rounded-xl border border-nv-border bg-nv-side p-4">
        <h2 id={`${id}-t`} className="text-[13.5px] font-medium text-zinc-100">{t('aipConfirmTitle')}</h2>
        <p id={`${id}-d`} className="mt-2 text-[12.5px] text-zinc-300 leading-relaxed whitespace-pre-line break-words">{message}</p>
        <div className="mt-4 flex items-center justify-end gap-2">
          <button type="button" data-autofocus onClick={() => onResult(false)} className={`${btn} border border-nv-border text-zinc-200 hover:bg-nv-hover`}>{cancelLabel ?? t('aipConfirmCancel')}</button>
          <button type="button" onClick={() => onResult(true)} className={`${btn} ${danger ? 'bg-rose-600 hover:bg-rose-500' : 'bg-indigo-600 hover:bg-indigo-500'} text-white`}>{confirmLabel ?? t('aipConfirmOk')}</button>
        </div>
      </div>
    </div>
  );
}

/**
 * `window.confirm` yerine: `const { confirm, dialog, pending } = useConfirm();` → `if (!(await confirm(msg, { danger: true }))) return;`
 * `dialog` bileşenin çıktısına eklenir. `pending` açıkken üst açılır pencere dış tıklama/Esc ile kapanmamalıdır.
 * Bileşen kapanırsa bekleyen soru "vazgeç" sayılır; aynı anda yeni soru gelirse eskisi "vazgeç" olur.
 */
export function useConfirm(): { confirm: (message: string, opts?: ConfirmOptions) => Promise<boolean>; dialog: ReactNode; pending: boolean } {
  const [ask, setAsk] = useState<(DialogProps & { resolve: (v: boolean) => void }) | null>(null);
  const cur = useRef<((v: boolean) => void) | null>(null);
  const finish = useCallback((v: boolean) => { const r = cur.current; cur.current = null; setAsk(null); r?.(v); }, []);
  const confirm = useCallback((message: string, opts: ConfirmOptions = {}) => new Promise<boolean>((resolve) => {
    cur.current?.(false);
    cur.current = resolve;
    setAsk({ message, ...opts, resolve, onResult: () => undefined });
  }), []);
  useEffect(() => () => { cur.current?.(false); cur.current = null; }, []);
  const dialog = ask ? <ConfirmDialog message={ask.message} confirmLabel={ask.confirmLabel} cancelLabel={ask.cancelLabel} danger={ask.danger} onResult={finish} /> : null;
  return { confirm, dialog, pending: !!ask };
}
