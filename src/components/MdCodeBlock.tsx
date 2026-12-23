import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiChat';

// Markdown önizlemesindeki kod bloğu: sağ üstte "kopyala" düğmesi (fareyle ya da klavye odağıyla görünür). Panoya yalnız bu bloğun
// düz metni yazılır. Düğme HTML dışa aktarmada atılır (mdExport.previewToBody tüm düğmeleri temizler).
export const MdCodeBlock: React.FC<{ code: string; line: number }> = ({ code, line }) => {
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    void navigator.clipboard?.writeText(code).then(() => {
      setDone(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(false), 1400);
    }).catch(() => undefined);
  };
  return (
    <div className="group/code relative my-2">
      <pre data-md-line={line} className="p-2 rounded bg-zinc-900/80 border border-zinc-800 overflow-x-auto text-[11px] font-mono text-zinc-200">{code}</pre>
      <button
        type="button"
        onClick={copy}
        title={done ? t('mdCopied') : t('mdCopyCode')}
        aria-label={t('mdCopyCode')}
        className="absolute top-1 end-1 size-6 rounded flex items-center justify-center bg-zinc-800/90 text-zinc-400 hover:text-zinc-100 opacity-0 group-hover/code:opacity-100 focus:opacity-100 motion-press"
      >
        {done ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
      </button>
    </div>
  );
};
