import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, PlugZap, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextRemoteIo';
import '../i18n/uiTextRemoteXfer';
import { sendTerminalWhenReady } from '../services/terminalBridge';
import { announce } from '../services/announcer';
import { afterAttempt, MAX_RECONNECT_ATTEMPTS, reconnectDelay, reconnectMode, remotePathOf, shouldReconnect } from '../services/sshReconnect';
import type { FileItem, SshEvent } from '../types';

type OpenResult = { rootPath: string; rootName: string; trusted?: boolean; remote?: { hostId: string; name: string }; tree: FileItem[] };
export type Lost = { hostId: string; name: string; root: string; reason: string; /** Kopmadan önce açık uzak terminal oturumu sayısı */ shells?: number };
type Phase = 'wait' | 'try' | 'ask' | 'failed' | 'changed' | 'newkey' | 'term';
const MAX_REOPEN = 5; // tek tıkla en çok bu kadar terminal yeniden açılır

interface Props {
  /** Yeniden bağlanınca uzak klasörü uygular (App.applyWorkspace). */
  onOpened: (r: OpenResult) => void;
  /** Bağlantı penceresini açar (parmak izi onayı / başarısız durum). */
  onOpenRemote?: () => void;
  /** Bu bileşen yüklenmeden önce gelen ilk kopma bildirimi (tembel yükleme olayı kaçırmasın). */
  initial?: Lost;
}

const tx = (k: Parameters<typeof t>[0], h: string, extra: Record<string, string> = {}) => Object.entries({ h, ...extra }).reduce((s, [a, b]) => s.split(`{${a}}`).join(b), t(k));
const field = 'h-8 w-full px-2.5 rounded-md bg-nv-input text-[12.5px] text-zinc-100 outline-none border border-transparent focus:border-indigo-500 placeholder:text-zinc-500';
const btn = 'motion-press h-8 px-3 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 whitespace-nowrap';

/**
 * SSH bağlantısı koptuğunda (kullanıcı kapatmadıysa) yeniden bağlanır. App `nova:ssh-lost` olayını yollar.
 * Ajan yönteminde sessiz ve üstel beklemeyle (2-4-8-16-30-30 sn) dener; parola/anahtar parolası yöntemlerinde her seferinde sorar
 * (gizli bilgi yalnız tek denemenin süresince yerel değişkende durur, durumda/diskte/günlükte tutulmaz). Parmak izi değişirse ya da onay gerekirse HİÇ bağlanmaz.
 */
export function RemoteReconnect({ onOpened, onOpenRemote, initial }: Props) {
  const api = window.electronAPI?.ssh;
  const [lost, setLost] = useState<Lost | null>(null);
  const [phase, setPhase] = useState<Phase>('wait');
  const [attempt, setAttempt] = useState(0);
  const [left, setLeft] = useState(0);
  const [errKey, setErrKey] = useState<'rioReFailed' | 'rioReBadSecret'>('rioReFailed');
  const [secret, setSecret] = useState('');
  const gen = useRef(0); // eski döngüyü geçersiz kılar (iptal / yeni kopma)
  const phaseRef = useRef<Phase>('wait');
  phaseRef.current = phase;
  const lostRef = useRef<Lost | null>(null);
  lostRef.current = lost;

  const stop = useCallback(() => { gen.current++; setLost(null); setSecret(''); }, []);

  // Tek deneme: bağlan + uzak klasörü aç. Dönüş: null = başarılı, aksi hâlde hata kodu.
  const tryOnce = useCallback(async (l: Lost, pw?: string): Promise<string | null> => {
    if (!api) return 'no-ssh2';
    const c = await api.connect(l.hostId, pw);
    if (!c.success) return c.error || 'connect-failed';
    const st = await api.status();
    if (st.active) return null; // bu arada kullanıcı başka bir uzak klasör açtı: ona dokunma
    const dir = remotePathOf(l.root);
    const r = await api.open(l.hostId, dir || undefined);
    if ('error' in r) return r.error;
    onOpened(r);
    return null;
  }, [api, onOpened]);

  // Bağlantı döndü. Kopmadan önce açık uzak terminal varsa yeniden açma TEKLİF edilir (kendiliğinden açılmaz; eski oturumların içeriği geri gelmez).
  const done = useCallback((l: Lost) => {
    announce(tx('rioReDone', l.name));
    if ((l.shells ?? 0) > 0) { setPhase('term'); announce(tx('rxfTermOffer', l.name, { n: String(l.shells) })); } else stop();
  }, [stop]);
  const reopenTerminals = () => {
    const n = Math.min(lostRef.current?.shells ?? 0, MAX_REOPEN);
    stop();
    void sendTerminalWhenReady({ action: 'tab', tab: 'terminal' }).then(() => { for (let i = 0; i < n; i++) void sendTerminalWhenReady({ action: 'new' }); });
  };

  // Sessiz döngü (ajan yöntemi)
  const loop = useCallback(async (l: Lost, g: number) => {
    for (let i = 0; i < MAX_RECONNECT_ATTEMPTS; i++) {
      if (g !== gen.current) return;
      setAttempt(i); setPhase('wait');
      for (let s = reconnectDelay(i); s > 0; s--) {
        setLeft(s);
        await new Promise((r) => setTimeout(r, 1000));
        if (g !== gen.current) return;
      }
      setPhase('try');
      const code = await tryOnce(l).catch(() => 'connect-failed');
      if (g !== gen.current) return;
      if (code === null) return done(l);
      const next = afterAttempt(i, code === 'busy' ? undefined : code);
      if (next.kind === 'stop') { setPhase('failed'); setErrKey('rioReFailed'); announce(tx('rioReFailed', l.name)); return; }
    }
    setPhase('failed');
  }, [tryOnce, done]);

  // Tek seferlik hemen deneme ("şimdi dene" düğmesi ve ağ dönüşü): parmak izi kuralları tryOnce/connect içinde aynen geçerli.
  const silentRef = useRef(false);
  const tryNow = useCallback(() => {
    const l = lostRef.current;
    if (!l) return;
    const g = ++gen.current;
    setPhase('try');
    void tryOnce(l).catch(() => 'connect-failed').then((c) => {
      if (g !== gen.current) return;
      if (c === null) return done(l);
      // geçici hata: sessiz yöntemde bekleme döngüsüne dön (en çok 6 deneme); ölümcül hata/ask yöntemi: durur
      if (silentRef.current && afterAttempt(0, c === 'busy' ? undefined : c).kind === 'retry') void loop(l, g); else setPhase('failed');
    });
  }, [tryOnce, done, loop]);
  // Ağ geri gelince (tarayıcı 'online' olayı) beklemeyi atlayıp hemen dene. Yalnız sessiz yöntemde (ajan): parola/anahtar parolası sorulan yöntemde kullanıcıdan gizli bilgi olmadan bağlanılmaz.
  useEffect(() => {
    const on = () => { if (silentRef.current && lostRef.current && (phaseRef.current === 'wait' || phaseRef.current === 'failed')) { announce(tx('rxfOnline', lostRef.current.name)); tryNow(); } };
    window.addEventListener('online', on);
    return () => window.removeEventListener('online', on);
  }, [tryNow]);

  // App'ten kopma bildirimi
  useEffect(() => {
    const begin = async (d: Lost | undefined) => {
      if (!d || !shouldReconnect(d.reason) || !api) return;
      const g = ++gen.current;
      setLost(d); setAttempt(0); setSecret(''); setErrKey('rioReFailed');
      announce(tx('rioReLost', d.name));
      const st = await api.status().catch(() => null);
      if (g !== gen.current) return;
      const host = st?.hosts.find((x) => x.id === d.hostId);
      if (!host) { setLost(null); return; } // profil silinmiş
      silentRef.current = reconnectMode(host.auth) === 'silent';
      if (silentRef.current) void loop(d, g);
      else setPhase('ask');
    };
    const h = (e: Event) => { void begin((e as CustomEvent<Lost>).detail); };
    if (initial) void begin(initial);
    window.addEventListener('nova:ssh-lost', h);
    return () => window.removeEventListener('nova:ssh-lost', h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, loop]);

  // Güvenlik olayları: parmak izi değişti / yeni parmak izi onayı gerekiyor -> otomatik bağlanma dur
  useEffect(() => {
    if (!api || !lost) return;
    return api.onEvent((ev: SshEvent) => {
      if (ev.type === 'hostkey-changed') { gen.current++; setPhase('changed'); announce(t('rioReChanged')); }
      else if (ev.type === 'hostkey') { gen.current++; void api.hostKeyAnswer(ev.reqId, false); setPhase('newkey'); announce(t('rioReNewKey')); }
    });
  }, [api, lost]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const l = lostRef.current;
    if (!l || !secret) return;
    const pw = secret;
    setSecret(''); // girdi durumundan hemen silinir; yalnız bu çağrının yerel değişkeninde kalır
    const g = ++gen.current;
    setPhase('try');
    const code = await tryOnce(l, pw).catch(() => 'connect-failed');
    if (g !== gen.current) return;
    if (code === null) return done(l);
    if (code === 'host-key-changed') { setPhase('changed'); return; }
    setErrKey(code === 'auth-failed' || code === 'passphrase' || code === 'secret-required' ? 'rioReBadSecret' : 'rioReFailed');
    setPhase('ask');
  };

  if (!lost) return null;
  const secure = phase === 'changed' || phase === 'newkey';
  const msg = phase === 'wait' ? tx('rioReTrying', lost.name, { n: String(attempt + 1), m: String(MAX_RECONNECT_ATTEMPTS), s: String(left) })
    : phase === 'try' ? tx('rioReConnecting', lost.name)
    : phase === 'ask' ? tx('rioReAsk', lost.name)
    : phase === 'term' ? tx('rxfTermOffer', lost.name, { n: String(lost.shells ?? 0) })
    : phase === 'changed' ? t('rioReChanged')
    : phase === 'newkey' ? t('rioReNewKey')
    : tx('rioReFailed', lost.name);

  return (
    <div className="fixed bottom-9 left-1/2 -translate-x-1/2 z-[180] w-[min(440px,92vw)] animate-dialog rounded-[var(--r-lg)] border border-nv-border bg-nv-side float-card p-3 text-zinc-300" role="group" aria-label={t('rioReTitle')}>
      <div className="flex items-start gap-2">
        {phase === 'try' || phase === 'wait' ? <Loader2 size={15} className="mt-0.5 shrink-0 animate-spin text-indigo-300" /> : <PlugZap size={15} className="mt-0.5 shrink-0 text-amber-300" />}
        <p className="min-w-0 flex-1 text-[12.5px] leading-snug" role="status">{msg}</p>
        <button type="button" onClick={stop} aria-label={t('rioReCancel')} title={t('rioReCancel')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={13} /></button>
      </div>
      {phase === 'ask' && (
        <form onSubmit={(e) => void submit(e)} className="mt-2 grid gap-2">
          {errKey === 'rioReBadSecret' && <p className="text-[11.5px] text-rose-300">{t('rioReBadSecret')}</p>}
          <input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} autoComplete="off" spellCheck={false} aria-label={t('rioReSecret')} placeholder={t('rioReSecret')} data-autofocus autoFocus className={field} />
          <div className="flex items-center gap-2">
            <button type="submit" disabled={!secret} className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50`}>{t('rioReConnect')}</button>
            <span className="text-[11px] text-zinc-500">{t('rioReNotSaved')}</span>
          </div>
        </form>
      )}
      {(phase === 'failed' || secure) && onOpenRemote && (
        <div className="mt-2 flex items-center gap-2">
          <button type="button" onClick={() => { stop(); onOpenRemote(); }} className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`}>{t('rioReOpenDialog')}</button>
        </div>
      )}
      {phase === 'wait' && (
        <div className="mt-2 flex items-center gap-2">
          <button type="button" onClick={tryNow} className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`}>{t('rioReNow')}</button>
        </div>
      )}
      {phase === 'term' && (
        <div className="mt-2 flex items-center gap-2">
          <button type="button" onClick={reopenTerminals} data-autofocus autoFocus className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white`}>{t('rxfTermReopen')}</button>
          <button type="button" onClick={stop} className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`}>{t('rxfTermDismiss')}</button>
        </div>
      )}
    </div>
  );
}
