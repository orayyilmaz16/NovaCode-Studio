import { useEffect, useRef } from 'react';
import { dueAutomation, markRun } from './agentAutomations';
import type { AiSession } from './aiClient';

// Agent Window yan panelleri için bileşen olmayan yardımcılar (zamanlayıcı, biçimleme, adres denetimi). Bileşen dosyası yalnız bileşen dışa aktarsın diye ayrıldı (Vite Fast Refresh).

const pad = (n: number) => String(n).padStart(2, '0');
/** GG.AA.YYYY SS:DD */
export const fmtTime = (at: number) => { const d = new Date(at); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
/** Bitmiş (çalışmayan) araç adımı sayısı: sol şerit başlığındaki rozet. */
export function countFinishedTools(chats: AiSession[]): number {
  let n = 0;
  for (const s of chats) for (const m of s.messages) for (const c of m.tools ?? []) if (c.status !== 'running') n++;
  return n;
}

/** Ajana istemi yeni bir sohbette gönderir; onay/otonomi kuralları AIAssistant'ta aynen geçerlidir. */
export const sendToAgent = (prompt: string) => window.dispatchEvent(new CustomEvent('nova:ai-send', { detail: prompt }));

/** Zamanı gelen otomasyonları, ajan boştayken ve klasör açıkken tek tek çalıştırır (yalnız pencere açıkken). */
export function useAutomationScheduler(hasWorkspace: boolean) {
  const busy = useRef(false);
  const ran = useRef(new Set<string>());
  const first = useRef(true);
  useEffect(() => {
    const onState = (e: Event) => { busy.current = !!(e as CustomEvent<{ busy: boolean }>).detail?.busy; };
    window.addEventListener('nova:ai-mode-state', onState);
    return () => window.removeEventListener('nova:ai-mode-state', onState);
  }, []);
  useEffect(() => {
    if (!hasWorkspace) return;
    const tick = () => {
      if (busy.current) return;
      const a = dueAutomation(Date.now(), first.current, ran.current);
      first.current = false;
      if (!a) return;
      ran.current.add(a.id);
      busy.current = true; // ajanın durum olayı gelene dek ikinci bir çalıştırma başlamasın
      markRun(a.id, 'auto');
      sendToAgent(a.prompt);
    };
    const first1 = window.setTimeout(tick, 4000);
    const iv = window.setInterval(tick, 30_000);
    return () => { window.clearTimeout(first1); window.clearInterval(iv); };
  }, [hasWorkspace]);
}

/** Yalnız yerel geliştirme adresleri (CSP `frame-src` ile de sınırlı). Geçersizse null. */
export function localUrlOf(raw: string): string | null {
  const s = raw.trim();
  if (!s || s.length > 300) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `http://${s}`);
    if (u.protocol !== 'http:' || u.username || u.password) return null;
    if (u.hostname !== 'localhost' && u.hostname !== '127.0.0.1') return null;
    return u.href;
  } catch { return null; }
}

