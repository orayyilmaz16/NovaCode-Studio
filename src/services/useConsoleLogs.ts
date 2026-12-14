// Alt paneldeki "Terminal Logları": en çok 500 satır, yoğun yazımda kare başına tek güncelleme (P-12).
// Sayfadaki bir iframe'den gelen CONSOLE_LOG iletileri de buraya düşer; yalnız gerçek iframe'den gelenler kabul edilir (S-28).
// App.tsx'ten ayrıldı (14.12.2026); davranış aynı.
import { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import type { ConsoleLog } from '../types';

const MAX_LOGS = 500;

export function useConsoleLogs() {
  const [logs, setLogs] = useState<ConsoleLog[]>(() => [
    { id: '0', type: 'info', text: t('appBootLog').replace('{v}', __APP_VERSION__), time: new Date().toLocaleTimeString() }
  ]);
  const buf = useRef<ConsoleLog[]>([]);
  const raf = useRef(0);
  const seq = useRef(0);

  const pushLog = useCallback((type: ConsoleLog['type'], text: string) => {
    buf.current.push({ id: `${Date.now()}-${++seq.current}`, type, text, time: new Date().toLocaleTimeString() });
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      const batch = buf.current;
      buf.current = [];
      setLogs((prev) => [...prev, ...batch].slice(-MAX_LOGS));
    });
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type !== 'CONSOLE_LOG') return;
      if (!event.source || event.source === window) return;
      const fromFrame = Array.from(document.querySelectorAll('iframe')).some((f) => f.contentWindow === event.source);
      if (!fromFrame) return;
      const level = ['log', 'info', 'warn', 'error'].includes(event.data.level) ? event.data.level : 'log';
      pushLog(level, String(event.data.message ?? '').slice(0, 2000));
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [pushLog]);

  return { logs, setLogs, pushLog };
}
