import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Cloud, Copy, ExternalLink, GitBranch, GitCommitHorizontal, Target } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import { timeAgo } from '../services/timeAgo';
import { laneColor, layoutGraph, type GraphRow } from '../services/gitGraph';
import { useRowWindow } from '../services/useRowWindow';
import '../i18n/uiTextGitHist';
import type { GitCommitInfo, GithubCommitAuthor, GithubProfile } from '../types';

// Git geçmişi: dal topolojisi (şeritler, ayrılma/birleşme) + okunur satırlar. Satır yüksekliği sabit; şeritler satırlar arasında kesintisiz.
// Dosya listesi ve fark açma GitPanel'dedir (renderFiles ile gelir).
const ROW_H = 56; // sabit satır: içerik her zaman bu yükseklikte, şeritler satırlar arası kopmaz
// Şerit genişliği dar: dal ağacı panelde daha az yer kaplar
const LANE_W = 8;
const NODE_Y = 18;
const NODE_R = 3;
// Sol kenara taşmasın diye düğüm ve halkanın yarıçapı kadar pay bırakılır
const x = (i: number) => i * LANE_W + LANE_W / 2 + 2;

// Yumuşak eğri: uçlarda dikey teğet, ortada düzgün geçiş (dal ayrılma/birleşme)
const curve = (x1: number, y1: number, x2: number, y2: number) => {
  if (x1 === x2) return `M${x1} ${y1}L${x2} ${y2}`;
  const mid = (y1 + y2) / 2;
  return `M${x1} ${y1}C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`;
};

const GraphCell: React.FC<{ row: GraphRow; width: number; hash: string; head: boolean; merge: boolean }> = ({ row, width, hash, head, merge }) => {
  const lines: React.ReactNode[] = [];
  row.top.forEach((h, i) => {
    if (!h) return;
    if (h === hash) lines.push(<path key={`t${i}`} d={curve(x(i), 0, x(row.lane), NODE_Y)} stroke={laneColor(i)} />);
    else if (row.bottom[i] === h) lines.push(<path key={`p${i}`} d={curve(x(i), 0, x(i), ROW_H)} stroke={laneColor(i)} />);
  });
  row.parentLanes.forEach((j, k) => lines.push(<path key={`b${k}`} d={curve(x(row.lane), NODE_Y, x(j), ROW_H)} stroke={laneColor(j)} />));
  const c = laneColor(row.lane);
  return (
    <svg width={width} height={ROW_H} className="absolute start-0 top-0 pointer-events-none" aria-hidden fill="none" strokeWidth={1.75} strokeLinecap="round" shapeRendering="geometricPrecision">
      {lines}
      {head ? (
        <>
          <circle cx={x(row.lane)} cy={NODE_Y} r={NODE_R + 1} fill="var(--color-nv-side)" stroke={c} strokeWidth={1.75} />
          <circle cx={x(row.lane)} cy={NODE_Y} r={1.75} fill={c} stroke="none" />
        </>
      ) : merge ? (
        // Birleştirme commit'i (2+ üst): içi boş halka; normal commit dolu nokta
        <circle cx={x(row.lane)} cy={NODE_Y} r={NODE_R - 0.5} fill="var(--color-nv-side)" stroke={c} strokeWidth={1.75} />
      ) : (
        <circle cx={x(row.lane)} cy={NODE_Y} r={NODE_R} fill={c} stroke="none" />
      )}
    </svg>
  );
};

const CARD_W = 300;
const CARD_H_EST = 250;
const CARD_GAP = 2; // kart satıra bitişik: fare aradan geçerken kart kapanmasın

// Satır avatarı: GitHub fotoğrafı (yoksa renkli baş harfler); profil gelene kadar baş harfler görünür
const avatarHue = (name: string) => laneColor(Math.abs([...name].reduce((a, ch) => a + ch.charCodeAt(0), 0)) % 8);
// Commit yazarı oturum açık hesapla eşleşiyorsa (ad veya kullanıcı adı) o hesabın fotoğrafı
export const mineAvatar = (author: string, me?: GithubProfile | null) => {
  if (!me?.avatarUrl) return null;
  const a = author.trim().toLowerCase();
  return a === (me.name || '').trim().toLowerCase() || a === me.login.toLowerCase() ? me.avatarUrl : null;
};
const RowAvatar: React.FC<{ name: string; url?: string | null }> = ({ name, url }) =>
  url ? (
    <img src={avatarSized(url, 32)} alt="" width={14} height={14} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="size-3.5 shrink-0 rounded-full object-cover" />
  ) : (
    <span aria-hidden className="grid place-items-center size-3.5 shrink-0 rounded-full text-[7px] font-semibold text-zinc-950" style={{ background: avatarHue(name) }}>{initials(name)}</span>
  );

/** Commit'in üzerine gelince açılan ayrıntı kartı: konu, karma, yazar, tarih, değişiklik özeti, üst commit'ler, dallar. */

// GitHub avatarı 30 px'de gösterilir; küçük (s=64) sürümü indirerek yükleme hızlanır (2x ekran için yeterli)
const avatarSized = (url: string, size = 64) => {
  try {
    const u = new URL(url);
    u.searchParams.set('s', String(size));
    return u.toString();
  } catch {
    return url;
  }
};

const initials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
};

const HoverCard: React.FC<{
  c: GitCommitInfo;
  anchor: DOMRect;
  currentBranch?: string;
  /** Yazar profili: undefined = yükleniyor, null = yok */
  profile: GithubCommitAuthor | null | undefined;
  onEnter: () => void;
  onLeave: () => void;
}> = ({ c, anchor, currentBranch, profile, onEnter, onLeave }) => {
  const [copyState, setCopyState] = useState<'idle' | 'done' | 'failed'>('idle');
  const [avatarOk, setAvatarOk] = useState(true);
  const displayName = profile?.name || profile?.login || c.author;
  const hue = laneColor(Math.abs([...c.author].reduce((a, ch) => a + ch.charCodeAt(0), 0)) % 8);
  const left = anchor.right + CARD_GAP + CARD_W > window.innerWidth ? Math.max(8, anchor.left - CARD_W - CARD_GAP) : anchor.right + CARD_GAP;
  const top = Math.max(8, Math.min(anchor.top, window.innerHeight - CARD_H_EST - 8));
  const parents = c.parents ?? [];
  const refs = c.refs ?? [];
  const copy = async () => {
    // Önce ana süreç (pano izni gerektirmez), olmazsa tarayıcı panosu
    let ok = false;
    try {
      ok = !!(await window.electronAPI?.github?.copyHash(c.hash))?.success;
    } catch (err) {
      console.warn('[git] copyHash başarısız:', err);
    }
    if (!ok) {
      try {
        await navigator.clipboard.writeText(c.hash);
        ok = true;
      } catch (err) {
        console.warn('[git] pano yazılamadı:', err);
      }
    }
    setCopyState(ok ? 'done' : 'failed');
    window.setTimeout(() => setCopyState('idle'), 1500);
  };
  return (
    <div
      role="dialog"
      aria-label={c.subject}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{ left, top, width: CARD_W, maxHeight: 'calc(100vh - 16px)', overflowY: 'auto' }}
      className="fixed z-50 rounded-lg border border-white/10 bg-[var(--color-nv-side)] p-3 text-start shadow-[var(--float-shadow)] transition-opacity duration-(--dur-fast)"
    >
      <div className="text-[12.5px] font-medium leading-snug text-zinc-100 break-words">{c.subject}</div>
      <div className="mt-2 flex items-center gap-2">
        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-300"><GitCommitHorizontal size={12} className="text-zinc-500" />{c.hash}</span>
        <button
          type="button"
          onClick={copy}
          className={`inline-flex items-center gap-1 h-[18px] px-1.5 rounded text-[10.5px] hover:bg-white/[0.08] transition-colors duration-(--dur-fast) ${copyState === 'failed' ? 'text-rose-400' : copyState === 'done' ? 'text-emerald-400' : 'text-zinc-400'}`}
        >
          {copyState === 'done' ? <Check size={11} /> : <Copy size={11} />}
          {t(copyState === 'done' ? 'histCardCopied' : copyState === 'failed' ? 'histCardCopyFailed' : 'histCardCopy')}
        </button>
      </div>
      <div className="mt-2.5 flex items-center gap-2.5">
        {profile?.avatarUrl && avatarOk ? (
          <img src={avatarSized(profile.avatarUrl)} alt="" width={30} height={30} loading="eager" decoding="async" fetchPriority="high" referrerPolicy="no-referrer" onError={() => setAvatarOk(false)} className="size-[30px] shrink-0 rounded-full border border-white/10 object-cover" />
        ) : (
          <span aria-hidden className="grid place-items-center size-[30px] shrink-0 rounded-full text-[11px] font-semibold text-zinc-950" style={{ background: hue }}>{initials(displayName)}</span>
        )}
        <span className="min-w-0 flex flex-col">
          <span className="truncate text-[12px] font-medium text-zinc-100">{displayName}</span>
          <span className="truncate text-[11px] text-zinc-500">{profile?.login ? `@${profile.login}` : t('histCardLocalAuthor')}</span>
        </span>
        {profile?.profileUrl && (
          <button
            type="button"
            onClick={() => void window.electronAPI?.github?.openExternal(profile.profileUrl!)}
            className="ms-auto shrink-0 inline-flex items-center gap-1 h-[20px] px-1.5 rounded text-[10.5px] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100 transition-colors duration-(--dur-fast)"
          >
            <ExternalLink size={11} />{t('histCardOpenProfile')}
          </button>
        )}
      </div>
      <div className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11px]">
        <span className="text-zinc-500">{t('histCardDate')}</span>
        <span className="text-zinc-200">
          {c.ts ? new Date(c.ts).toLocaleString() : c.when}
          {c.ts !== undefined && <span className="text-zinc-500"> · {timeAgo(c.ts)}</span>}
        </span>
        {parents.length > 0 && (
          <>
            <span className="text-zinc-500">{parents.length > 1 ? t('histCardMerge') : t('histCardParents')}</span>
            <span className="font-mono text-zinc-300">{parents.map((p) => p.slice(0, 7)).join(' ')}</span>
          </>
        )}
      </div>
      <div className="mt-2 flex items-center gap-1.5 flex-wrap font-mono text-[11px] tabular-nums">
        {c.added !== undefined && <span className="text-emerald-400">+{c.added}</span>}
        {c.deleted !== undefined && <span className="text-rose-400">−{c.deleted}</span>}
        {c.files !== undefined && <span className="text-zinc-400">· {t('histFilesTip').replace('{n}', String(c.files))}</span>}
      </div>
      {refs.length > 0 && (
        <div className="mt-2 flex items-center gap-1 flex-wrap">
          {refs.map((r) => (
            <span key={r} className={`inline-flex items-center gap-1 h-[16px] px-1.5 rounded-md text-[10.5px] font-mono ${r === currentBranch ? 'bg-white/[0.12] text-zinc-100' : 'border border-white/15 text-zinc-300'}`}>
              {r === currentBranch ? <Target size={10} /> : r.includes('/') ? <Cloud size={10} className="text-zinc-400" /> : <GitBranch size={10} />}{r}
            </span>
          ))}
        </div>
      )}
      <div className="mt-2.5 pt-2 border-t border-white/[0.06] text-[10.5px] text-zinc-500">{t('histCardHint')}</div>
    </div>
  );
};

interface Props {
  commits: GitCommitInfo[];
  currentBranch?: string;
  openCommit: string | null;
  onToggle: (hash: string) => void;
  renderFiles: (hash: string) => React.ReactNode;
  /** GitHub profili getirir (bağlı hesap + GitHub remote); yoksa kart yerel bilgiyle çalışır */
  fetchAuthor?: (hash: string) => Promise<GithubCommitAuthor | null>;
  /** Ayrıntı kartı (hover) açık mı; menü gibi üst katmanlarda kapalı */
  hoverCards?: boolean;
  /** Oturum açık GitHub hesabı: bu hesabın commit'lerinde kendi fotoğrafı gösterilir */
  me?: GithubProfile | null;
  /** Arama sonucu: commit'ler birbirine bağlı değildir; şerit çizilmez (düz liste). */
  flat?: boolean;
}

export const GitHistory: React.FC<Props> = ({ commits, currentBranch, openCommit, onToggle, renderFiles, fetchAuthor, hoverCards = true, me, flat = false }) => {
  // Üst commit bilgisi yoksa (eski ana süreç) liste doğrusal sayılır
  const noParents = commits.length > 1 && commits.every((c) => c.parents === undefined);
  const layout = useMemo(
    () => layoutGraph(commits.map((c, i) => ({ hash: c.hash, parents: flat ? [] : (c.parents ?? (commits[i + 1] ? [commits[i + 1].hash] : [])) }))),
    [commits, flat]
  );
  // Uzun listede (300+) yalnız görünür satırlar çizilir; sabit satır yüksekliği + açık commit'in ölçülen ek yüksekliği
  const openIndex = openCommit ? commits.findIndex((c) => c.hash === openCommit) : -1;
  const win = useRowWindow({ count: commits.length, rowH: ROW_H, openIndex });
  const { start, end } = win.range;
  const gutter = layout.laneCount * LANE_W + 6;
  // Ayrıntı kartı: kısa bir gecikmeden sonra açılır; fare çıkınca kapanır
  const [hover, setHover] = useState<{ hash: string; rect: DOMRect } | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);
  // Yazar profili: satıra gelince hemen istenir (kart açılmadan yüklenmeye başlar); sonuç hash başına tutulur
  const [profiles, setProfiles] = useState<Record<string, GithubCommitAuthor | null>>({});
  const requested = useRef(new Set<string>());
  const loadAuthor = (hash: string) => {
    if (!fetchAuthor || requested.current.has(hash)) return;
    requested.current.add(hash);
    void fetchAuthor(hash)
      .then((p) => {
        // Avatarı önceden indir: kart açıldığında hazır olsun
        if (p?.avatarUrl) new Image().src = avatarSized(p.avatarUrl);
        setProfiles((prev) => ({ ...prev, [hash]: p }));
      })
      .catch(() => setProfiles((prev) => ({ ...prev, [hash]: null })));
  };
  // Satırdan karta geçerken kapanmasın diye kapanış kısa bir gecikmeyle yapılır; kart üzerine gelince iptal edilir
  const hoverOn = (hash: string, el: HTMLElement) => {
    loadAuthor(hash);
    window.clearTimeout(hoverTimer.current);
    if (!hoverCards) return;
    hoverTimer.current = window.setTimeout(() => setHover({ hash, rect: el.getBoundingClientRect() }), 250);
  };
  const hoverOff = () => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHover(null), 250);
  };
  const keepOpen = () => window.clearTimeout(hoverTimer.current);
  const closeNow = () => {
    window.clearTimeout(hoverTimer.current);
    setHover(null);
  };
  // Liste kayarsa kart sabit konumda kalmasın: kaydırmada kapat
  useEffect(() => {
    if (!hover) return;
    window.addEventListener('scroll', closeNow, true);
    return () => window.removeEventListener('scroll', closeNow, true);
  }, [hover]);
  const hoverCommit = hover ? commits.find((c) => c.hash === hover.hash) : undefined;

  // Profiller yalnız satır ekrana gelince istenir (commit sayısı kadar istek atılmaz)
  useEffect(() => {
    const root = win.listRef.current;
    if (!root || !fetchAuthor || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) loadAuthor((en.target as HTMLElement).dataset.hash || ''); }),
      { root: null, rootMargin: '160px 0px' }
    );
    root.querySelectorAll<HTMLElement>('[data-hash]').forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commits, fetchAuthor, start, end]);

  return (
    <div role="list" ref={win.listRef} aria-label={t('ghxListLabel')} className="min-w-0 pb-1">
      {noParents && <div className="mx-1 mb-1.5 px-2 py-1 rounded bg-amber-500/10 text-[11px] text-amber-300">{t('histNeedRestart')}</div>}
      {win.range.before > 0 && <div aria-hidden style={{ height: win.range.before }} />}
      {commits.slice(start, end).map((c, k) => {
        const i = start + k;
        const row = layout.rows[i];
        const open = openCommit === c.hash;
        const refs = c.refs ?? [];
        const isHead = !!currentBranch && refs.includes(currentBranch);
        const color = laneColor(row.lane);
        return (
          <div key={c.hash} role="listitem" data-hash={c.hash} className="min-w-0" {...(win.enabled ? { 'aria-setsize': commits.length, 'aria-posinset': i + 1 } : {})}>
            <button
              onClick={() => onToggle(c.hash)}
              aria-expanded={open}
              onMouseEnter={(e) => hoverOn(c.hash, e.currentTarget)}
              onMouseLeave={hoverOff}
              onFocus={(e) => hoverOn(c.hash, e.currentTarget)}
              onBlur={hoverOff}
              style={{ height: ROW_H, paddingInlineStart: gutter }}
              className="group relative w-[calc(100%-8px)] mx-1 block overflow-hidden text-start pe-2 py-[3px] rounded-md hover:bg-white/[0.05] focus-visible:bg-white/[0.05] focus-visible:outline-none transition-colors duration-(--dur-fast)"
            >
              <GraphCell row={row} width={gutter} hash={c.hash} head={isHead} merge={(c.parents?.length ?? 0) > 1} />
              <span className="flex items-center gap-1.5 min-w-0">
                <span className="truncate flex-1 min-w-0 text-[12.5px] leading-tight text-zinc-100">{c.subject}</span>
                {c.added !== undefined && (
                  <span className="shrink-0 inline-flex items-center gap-1 h-[17px] px-1.5 rounded-md bg-white/[0.06] font-mono text-[10.5px] font-semibold tabular-nums">
                    <span className="text-emerald-400">+{c.added}</span>
                    <span className="text-rose-400">−{c.deleted ?? 0}</span>
                  </span>
                )}
              </span>
              {refs.length > 0 && (
                <span className="mt-0.5 flex items-center gap-1 min-w-0 overflow-hidden">
                  {refs.slice(0, 2).map((r) => {
                    const remote = r.includes('/');
                    const cur = r === currentBranch;
                    return remote ? (
                      <span key={r} title={r} className="inline-flex items-center gap-1 min-w-0 max-w-[60%] h-[16px] px-1.5 rounded-md border border-white/15 text-[10.5px] text-zinc-300">
                        <Cloud size={10} className="shrink-0 text-zinc-400" /><span className="truncate font-mono">{r.slice(r.indexOf('/') + 1)}</span>
                      </span>
                    ) : (
                      <span key={r} title={r} className="inline-flex items-center gap-1 min-w-0 max-w-[60%] h-[16px] px-1.5 rounded-md text-[10.5px] font-semibold text-zinc-950" style={{ background: color }}>
                        {cur ? <Target size={10} className="shrink-0" /> : <GitBranch size={10} className="shrink-0" />}<span className="truncate font-mono">{r}</span>
                      </span>
                    );
                  })}
                  {refs.length > 2 && <span className="shrink-0 text-[10px] text-zinc-500">+{refs.length - 2}</span>}
                </span>
              )}
              <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-zinc-500 min-w-0">
                <span className="font-mono shrink-0 text-zinc-400">{c.hash}</span>
                <RowAvatar name={c.author} url={mineAvatar(c.author, me) ?? profiles[c.hash]?.avatarUrl} />
                <span className="truncate min-w-0">{c.author}</span>
                <span className="shrink-0">· {c.ts ? timeAgo(c.ts) : c.when}</span>
              </span>
            </button>
            {/* Açılış: yükseklik 0fr↔1fr ve opaklık aynı eğriyle; kapalıyken yer kaplamaz ve odak almaz */}
            <div
              ref={open && win.enabled ? win.measureOpen : undefined}
              inert={!open}
              aria-hidden={!open}
              style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, transition: 'grid-template-rows var(--dur-slow) var(--ease-out-soft), opacity var(--dur-base) ease' }}
            >
              <div className="min-h-0 overflow-hidden">
                {/* mx-1: commit düğmesiyle aynı yatay ofset (düğme mx-1 kullanır); yoksa şeritler açılınca 4px kayıp kopma görünür */}
                <div className="relative mx-1" style={{ paddingInlineStart: gutter }}>
                  {/* Açık dosya listesinin altından geçen dal şeritleri (div ile: yükseklik içeriğe göre, sonraki commit'e kesintisiz bağlanır) */}
                  {row.bottom.map((h, k) => (h ? <span key={k} aria-hidden className="absolute top-0 bottom-0 w-[2px] rounded-full pointer-events-none" style={{ left: x(k) - 1, background: laneColor(k) }} /> : null))}
                  <div className="flex flex-col">{open ? renderFiles(c.hash) : null}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {win.range.after > 0 && <div aria-hidden style={{ height: win.range.after }} />}
      {hover && hoverCommit && createPortal(<HoverCard c={hoverCommit} anchor={hover.rect} currentBranch={currentBranch} profile={profiles[hover.hash]} onEnter={keepOpen} onLeave={closeNow} />, document.body)}
    </div>
  );
};
