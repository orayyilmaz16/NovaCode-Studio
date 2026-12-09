import { useCallback, useEffect, useRef, useState } from 'react';
import { PlugZap, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { useFocusTrap } from '../services/useFocusTrap';
import { McpSettings } from './McpSettings';

/**
 * Agent Window içi MCP ayar penceresi: editöre yönlendirmeden, aynı pencerenin üstünde ayrı bir ekranda açılır.
 * İçerik ayarlardaki MCP sayfasıyla aynıdır (sunucu ekle/düzenle, güven, giriş, ana makine), tek kaynak `McpSettings`.
 */
export function McpWindow({ onClose }: { onClose: () => void }) {
  const [closing, setClosing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const close = useCallback(() => { if (closing) return; setClosing(true); timer.current = window.setTimeout(onClose, 150); }, [closing, onClose]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useFocusTrap(panel, true, close);

  return (
    <div className="lm-backdrop fixed inset-0 z-[210] app-no-drag" data-closing={closing} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="absolute inset-0 bg-black/40" aria-hidden />
      <div
        ref={panel} role="dialog" aria-modal="true" aria-label={t('agentWinMcpManage')}
        onMouseDown={(e) => e.stopPropagation()}
        className="lm-panel float-card absolute left-1/2 -translate-x-1/2 top-8 w-[min(780px,96vw)] h-[min(660px,calc(100vh-64px))] flex flex-col rounded-[var(--aw-r-outer)] border border-nv-border bg-[var(--aw-bg)] overflow-hidden text-[13px] text-zinc-200"
      >
        <div className="flex items-center gap-2 h-11 ps-4 pe-2 shrink-0 border-b border-white/[0.08]">
          <PlugZap size={16} className="text-indigo-300 shrink-0" />
          <h2 className="text-[13.5px] font-medium text-zinc-100 truncate">{t('agentWinMcpManage')}</h2>
          <span className="flex-1" />
          <button type="button" onClick={close} title={t('wcClose')} aria-label={t('wcClose')} className="size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={16} /></button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto p-4"><McpSettings /></div>
      </div>
    </div>
  );
}
