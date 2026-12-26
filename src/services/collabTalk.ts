// Ortak düzenlemede imleç sohbeti ve satır yorumu (F11). KVKK ve güvenlik tasarımı (karar: DECISIONS 26.12.2026):
//  • VERİ: yalnız ileti/yorum metni (≤140 / ≤500 karakter), doğrulanmış GitHub kullanıcı adı, satır konumu (Yjs göreli konumu), zaman. Avatar/e-posta/IP yok.
//  • GEÇİCİ: sohbet awareness'ta, yorumlar dosya odasının Y.Doc'unda durur; eşzamanlama sunucusu belgeleri yalnız bellekte tutar ve son katılımcı çıkınca siler.
//    Diske, localStorage'a, günlüğe yazılmaz; yönetici/log yolu yoktur; yalnız aynı dosya odasındakiler görür.
//  • YURT DIŞI AKTARIM: sunucu yerel (localhost) ya da kullanıcının "Türkiye'de" beyan ettiği sunucuysa serbest; aksi hâlde KULLANICININ KENDİ AÇIK RIZASI gerekir
//    (sunucu başına, geri alınabilir; yönetici adına rıza verilmez). Rıza yokken hiçbir şey yazılmaz/yayınlanmaz ve gelenler gösterilmez.
//  • Gelen veri güvenilmezdir: biçim/uzunluk doğrulanır, kontrol karakteri atılır, yalnız metin olarak gösterilir (HTML yok), CSS'e yalnız süzülmüş kısa metin girer.
// Yjs bu dosyaya ALINMAZ (paket bütçesi): çağıran modülü (Y) verir. Test: scripts/tests/collab-talk.test.cjs
export const MAX_CHAT = 140;
export const MAX_COMMENT = 500;
export const MAX_COMMENTS = 200;
export const CHAT_TTL_MS = 20000;
const NAME_OK = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const CTRL = /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;
const REGION_KEY = 'nova.collab.region.'; // + host → 'tr'
const CONSENT_KEY = 'nova.collab.consent.'; // + host → { v:1, at }

export const cleanText = (v: unknown, max: number): string => (typeof v === 'string' ? v.replace(CTRL, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '');
/** CSS içeriğine girebilecek kısa metin: harf/rakam/boşluk ve temel noktalama (tırnak, ters bölü, <>{} yok). */
export const cssSafe = (v: unknown, max = 60): string => cleanText(v, max * 2).replace(/[^\p{L}\p{N} .,!?'’:;()\-+/@#%&*=_~]/gu, '').slice(0, max).trim();

export const hostOf = (url: string): string => { try { return new URL(url.replace(/^ws/i, 'http')).host.toLowerCase(); } catch { return ''; } };
export const isLocalHost = (host: string): boolean => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);

export type GateReason = 'local' | 'tr' | 'consent' | 'need-consent' | 'no-server';
export interface Gate { allowed: boolean; reason: GateReason; host: string }
const store = (): Storage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

/** Sohbet/yorum açık mı? Yerel sunucu → evet; "Türkiye'de" beyanı → evet; aksi hâlde geçerli rıza gerekir. */
export function talkGate(url: string, st: Storage | null = store()): Gate {
  const host = hostOf(url || '');
  if (!host) return { allowed: false, reason: 'no-server', host };
  if (isLocalHost(host)) return { allowed: true, reason: 'local', host };
  if (st?.getItem(REGION_KEY + host) === 'tr') return { allowed: true, reason: 'tr', host };
  try { const c = JSON.parse(st?.getItem(CONSENT_KEY + host) || 'null'); if (c && c.v === 1 && typeof c.at === 'string') return { allowed: true, reason: 'consent', host }; } catch { /* yok */ }
  return { allowed: false, reason: 'need-consent', host };
}
export function declareTurkey(host: string, on: boolean, st: Storage | null = store()): void { if (!host) return; try { if (on) st?.setItem(REGION_KEY + host, 'tr'); else st?.removeItem(REGION_KEY + host); } catch { /* yazılamadı */ } }
/** Kullanıcının KENDİ açık rızası (sunucu başına). */
export function grantConsent(host: string, st: Storage | null = store()): void { if (!host) return; try { st?.setItem(CONSENT_KEY + host, JSON.stringify({ v: 1, at: new Date().toISOString() })); } catch { /* yazılamadı */ } }
export function revokeConsent(host: string, st: Storage | null = store()): void { if (!host) return; try { st?.removeItem(CONSENT_KEY + host); } catch { /* yazılamadı */ } }

// ---- İmleç sohbeti (awareness.chat) ----
export interface ChatMsg { id: number; name: string; text: string }
export type ChatSeen = Map<number, { text: string; seenAt: number }>;
/** Awareness durumlarından taze iletiler (kendisi hariç). Süre, iletinin YEREL görülme anından sayılır (saat farkından etkilenmez). Geçersiz ad/biçim atılır. */
export function readChats(states: Map<number, unknown>, selfId: number, seen: ChatSeen, now: number): ChatMsg[] {
  const out: ChatMsg[] = [];
  const alive = new Set<number>();
  states.forEach((st, id) => {
    if (id === selfId) return;
    const s = st as { user?: { name?: unknown }; chat?: { t?: unknown; n?: unknown } } | null;
    const text = cleanText(s?.chat?.t, MAX_CHAT);
    const name = typeof s?.user?.name === 'string' && NAME_OK.test(s.user.name) ? s.user.name : '';
    if (!text) { seen.delete(id); return; }
    alive.add(id);
    const key = `${text}|${String(s?.chat?.n ?? '')}`;
    const prev = seen.get(id);
    if (!prev || prev.text !== key) seen.set(id, { text: key, seenAt: now });
    const cur = seen.get(id)!;
    if (now - cur.seenAt <= CHAT_TTL_MS && out.length < 50) out.push({ id, name: name || '?', text });
  });
  for (const id of [...seen.keys()]) if (!alive.has(id)) seen.delete(id);
  return out;
}

// ---- Satır yorumu (Y.Array 'nova-comments') ----
export interface Comment { id: string; by: string; text: string; at: number; line: number }
interface YLike { Y: any; doc: any; ytext: any }
const ID_OK = /^[A-Za-z0-9-]{1,40}$/;
const rid = (): string => { const b = new Uint8Array(8); globalThis.crypto.getRandomValues(b); return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join(''); };

/** Yorum ekler (imleç konumuna göreli); gerekçe: başarısızsa false. `name` doğrulanmış GitHub adı olmalı. */
export function addComment({ Y, doc, ytext }: YLike, index: number, text: string, name: string, now = Date.now()): boolean {
  const body = cleanText(text, MAX_COMMENT);
  if (!body || !NAME_OK.test(name)) return false;
  const arr = doc.getArray('nova-comments');
  if (arr.length >= MAX_COMMENTS) return false;
  const pos = Y.relativePositionToJSON(Y.createRelativePositionFromTypeIndex(ytext, Math.max(0, Math.min(index, ytext.length))));
  arr.push([{ id: rid(), pos, by: name, text: body, at: now }]);
  return true;
}
/** Doğrulanmış yorum listesi (en çok MAX_COMMENTS); satır, göreli konumdan çözülür. Biçimsiz/şüpheli kayıtlar atılır. */
export function listComments({ Y, doc }: YLike, lineAt: (index: number) => number): Comment[] {
  const out: Comment[] = [];
  for (const raw of (doc.getArray('nova-comments').toArray() as unknown[]).slice(0, MAX_COMMENTS)) {
    const r = raw as { id?: unknown; pos?: unknown; by?: unknown; text?: unknown; at?: unknown } | null;
    if (!r || typeof r !== 'object' || typeof r.id !== 'string' || !ID_OK.test(r.id) || typeof r.by !== 'string' || !NAME_OK.test(r.by) || typeof r.at !== 'number' || !Number.isFinite(r.at)) continue;
    const text = cleanText(r.text, MAX_COMMENT);
    if (!text || !r.pos || typeof r.pos !== 'object') continue;
    let idx: number | null = null;
    try { idx = Y.createAbsolutePositionFromRelativePosition(Y.createRelativePositionFromJSON(r.pos), doc)?.index ?? null; } catch { idx = null; }
    if (idx === null) continue; // bağlandığı metin silinmiş
    out.push({ id: r.id, by: r.by, text, at: r.at, line: lineAt(idx) });
  }
  return out.sort((a, b) => a.line - b.line || a.at - b.at);
}
/** Yalnız KENDİ yorumunu siler (ad eşleşmesi; istemci tarafı kural). */
export function deleteComment({ doc }: YLike, id: string, name: string): boolean {
  const arr = doc.getArray('nova-comments');
  const items = arr.toArray() as { id?: unknown; by?: unknown }[];
  const i = items.findIndex((x) => x && x.id === id && x.by === name);
  if (i < 0) return false;
  arr.delete(i, 1);
  return true;
}

// ---- Oturum (EditorArea bağlar, panel okur) ----
export interface TalkSnapshot { active: boolean; url: string; gate: Gate; chats: ChatMsg[]; comments: Comment[]; me: string }
const EMPTY: TalkSnapshot = { active: false, url: '', gate: { allowed: false, reason: 'no-server', host: '' }, chats: [], comments: [], me: '' };
let snap: TalkSnapshot = EMPTY;
let live: null | { send: (t: string) => void; comment: (t: string) => boolean; remove: (id: string) => boolean; goto: (line: number) => void; refresh: () => void } = null;
const subs = new Set<() => void>();
const emit = (s: TalkSnapshot) => { snap = s; subs.forEach((f) => f()); };
export const subscribeTalk = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const getTalk = () => snap;
export const talkActions = () => live;
export const refreshTalk = () => live?.refresh();

export interface AttachArgs { onTick?: () => void; Y: any; doc: any; ytext: any; awareness: any; editor: any; model: any; url: string; name: string }
/** Oturumu bağlar; `detach` her şeyi (yerel sohbet durumu dâhil) temizler. */
export function attachTalk(a: AttachArgs): { detach: () => void; repaintChats: () => Map<number, string> } {
  const seen: ChatSeen = new Map();
  const me = NAME_OK.test(a.name) ? a.name : '';
  const gate = () => talkGate(a.url);
  const refresh = () => {
    const g = gate();
    emit({ active: true, url: a.url, gate: g, me, chats: g.allowed ? readChats(a.awareness.getStates(), a.doc.clientID, seen, Date.now()) : [], comments: g.allowed ? listComments(a, (i) => a.model.getPositionAt(Math.min(i, a.model.getValueLength())).lineNumber) : [] });
  };
  const onComments = () => refresh();
  a.doc.getArray('nova-comments').observe(onComments);
  a.awareness.on('change', onComments);
  const tick = setInterval(() => { refresh(); a.onTick?.(); }, 5000); // sohbet süresi dolsun (imleç baloncuğu da yenilenir)
  live = {
    send: (t) => { if (!gate().allowed || !me) return; const text = cleanText(t, MAX_CHAT); a.awareness.setLocalStateField('chat', text ? { t: text, n: Date.now() } : null); },
    comment: (t) => { if (!gate().allowed || !me) return false; const p = a.editor.getPosition(); if (!p) return false; return addComment(a, a.model.getOffsetAt(p), t, me); },
    remove: (id) => gate().allowed && deleteComment(a, id, me),
    goto: (line) => { a.editor.revealLineInCenter(line); a.editor.setPosition({ lineNumber: line, column: 1 }); },
    refresh,
  };
  refresh();
  return {
    repaintChats: () => { const m = new Map<number, string>(); if (gate().allowed) readChats(a.awareness.getStates(), a.doc.clientID, seen, Date.now()).forEach((c) => m.set(c.id, cssSafe(c.text))); return m; },
    detach: () => {
      clearInterval(tick);
      try { a.doc.getArray('nova-comments').unobserve(onComments); a.awareness.off('change', onComments); a.awareness.setLocalStateField('chat', null); } catch { /* belge zaten kapandı */ }
      live = null; emit(EMPTY);
    },
  };
}
