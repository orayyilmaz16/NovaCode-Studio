import React, { useEffect, useId, useRef, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextShellInt';
import { ASK_MAX_LINES, type AskPayload, type Recipient } from '../services/terminalAsk';

// "Başarısız komutun çıktısını yapay zekâya sor" AÇIK ONAY penceresi. Gönder'e basılana kadar hiçbir şey gitmez; Esc / Vazgeç = hiçbir veri gitmez.
// Neyin gideceği (komut + son satırlar), alıcı (yerel Ollama ya da bulut modeli) ve olası sır uyarısı burada gösterilir.
// Sır uyarısı varsa gönderme, kullanıcı önizlemeyi gözden geçirdiğini işaretleyene kadar kapalıdır. Başlangıç odağı güvenli seçenekte (Vazgeç).
interface Props { payload: AskPayload; recipient: Recipient; onSend: () => void; onCancel: () => void }

export const TerminalAskDialog: React.FC<Props> = ({ payload, recipient, onSend, onCancel }) => {
  const titleId = useId(), descId = useId();
  const root = useRef<HTMLDivElement>(null);
  const cancelBtn = useRef<HTMLButtonElement>(null);
  const [reviewed, setReviewed] = useState(false);
  const canSend = !payload.sensitive || reviewed;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    cancelBtn.current?.focus();
    return () => { prev?.focus?.(); };
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); onCancel(); return; }
    if (e.key !== 'Tab') return;
    const items = [...(root.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input, [tabindex="0"]') ?? [])];
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const btn = 'min-h-9 px-4 rounded-lg text-[12.5px] flex items-center justify-center text-center transition-colors motion-press focus-visible:outline-2 focus-visible:outline-indigo-400 disabled:opacity-40 disabled:pointer-events-none';
  return (
    <div className="fixed inset-0 z-[240] flex items-center justify-center bg-black/55 p-3" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div
        ref={root} role="dialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={descId} data-term-ask-dialog
        onKeyDown={onKeyDown}
        className="animate-menu w-[min(620px,100%)] max-h-[min(92vh,720px)] flex flex-col rounded-2xl border border-nv-border bg-nv-side overflow-hidden font-sans"
      >
        <div className="px-4 pt-4 pb-2 shrink-0">
          <h2 id={titleId} className="text-[14px] font-semibold text-zinc-100">{t('tsAskTitle')}</h2>
          <div id={descId} className="mt-2 flex flex-col gap-1.5 text-[12.5px] text-zinc-300">
            <p>{t('tsAskWhat').replace('{n}', String(ASK_MAX_LINES))}</p>
            <p className={recipient.kind === 'cloud' ? 'text-amber-300' : 'text-zinc-400'} data-term-ask-recipient={recipient.kind}>
              {t(recipient.kind === 'cloud' ? 'tsAskCloud' : 'tsAskLocal').replace('{model}', recipient.model || '-')}
            </p>
            {payload.cut && <p className="text-zinc-400">{t('tsAskCut')}</p>}
            {payload.sensitive && (
              <p className="flex items-start gap-1.5 text-amber-300" data-term-ask-warn><ShieldAlert size={14} className="mt-px shrink-0" />{t('tsAskSecret')}</p>
            )}
          </div>
        </div>
        <div className="px-4 pb-2 min-h-0 flex flex-col">
          <div className="text-[11.5px] text-zinc-500 mb-1">{t('tsAskPreview')}</div>
          <pre tabIndex={0} aria-label={t('tsAskPreview')} dir="ltr" className="min-h-24 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-nv-border bg-nv-editor/70 p-2.5 text-[11.5px] leading-relaxed font-mono text-zinc-300 select-text">{payload.text}</pre>
        </div>
        {payload.sensitive && (
          <label className="mx-4 mb-2 flex items-center gap-2 text-[12.5px] text-zinc-200 cursor-pointer">
            <input type="checkbox" checked={reviewed} onChange={(e) => setReviewed(e.target.checked)} data-term-ask-reviewed />
            {t('tsAskSecretOk')}
          </label>
        )}
        <div className="flex justify-end gap-2 px-4 pb-4 pt-1 shrink-0">
          <button ref={cancelBtn} type="button" onClick={onCancel} data-term-ask-cancel className={`${btn} bg-white/[0.07] text-zinc-200 hover:bg-white/10`}>{t('tsAskCancel')}</button>
          <button type="button" onClick={onSend} disabled={!canSend} data-term-ask-send className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white`}>{t('tsAskSend')}</button>
        </div>
      </div>
    </div>
  );
};
