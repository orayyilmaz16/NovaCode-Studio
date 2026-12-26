// Yerel eklenti çalışma ortamı: tarama → onay → yükleme → çerçevede çalıştırma → palet komutları. Yalnız `extSandbox` ayarı AÇIKKEN (gecikmeli) yüklenir.
// Güven kapısı iki yerde: burada erken çıkış (kullanıcıya boş liste), asıl uygulama ana süreçte (electron/workspace/ext-sandbox.cjs): kapalı ayar,
// güvenilmeyen klasör ve uzak (SSH) alan orada reddedilir; renderer'ın iddiasına güvenilmez. Tasarım: docs/brain/details/eklenti-api-tasarimi.md
import { t } from '../i18n/uiText';
import '../i18n/uiTextExtSandbox';
import '../i18n/uiTextExtSig';
import '../i18n/uiTextExtApi';
import { approveFailKey, blockedReasonKey, type ExtSigInfo } from './extSignature';
import { DEFAULT_MEM_LIMITS, addSlowIgnore, formatUptime, permSummary, parseSlowIgnore, resolveMemLimits, validateManifest, type ExtManifest, type MemLimits } from './extSandboxPolicy';
import { ExtHost, type ExtStopReason } from './extSandboxHost';
import { closeExtConsent, getExtCommands, openExtConsent, openExtTemplate, pushExtNotice, setExtCommands, type ExtCommandItem } from './extSandboxStore';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);

export interface ExtSyncOpts {
  enabled: boolean;
  root: string;
  trusted: boolean;
  remote: boolean;
  getActive: () => { path: string; text: string } | null;
}

const WHY: Record<ExtStopReason, string> = { timeout: 'esbWhyTimeout', limit: 'esbWhyLimit', crash: 'esbWhyCrash', 'bad-message': 'esbWhyBad', 'start-failed': 'esbWhyStart', unresponsive: 'esbWhyHang', memory: 'esbWhyMemory' };
const mbOf = (b: number) => String(Math.max(1, Math.round(b / (1024 * 1024))));

// Ayardan gelen ayarlar (useExtSandbox köprüsü iletir): bellek eşikleri (MB), "yavaş" yok-say listesi (ham metin) ve listeyi ayara yazan işlev.
// Eşikler ana süreçte de doğrulanır (extsb:setLimits); istemci ana sürecin ETKİN değerini kullanır, ulaşılamazsa aynı kuralın yerel sonucunu.
let limits: MemLimits = DEFAULT_MEM_LIMITS;
let ignoreRaw = '';
let saveIgnore: ((v: string) => void) | null = null;
let tuneSeq = 0;
export function setExtTuning(o: { warnMb: unknown; killMb: unknown; slowIgnore: unknown; saveIgnore?: (v: string) => void }): void {
  const r = resolveMemLimits(o.warnMb, o.killMb);
  limits = { warnBytes: r.warnBytes, killBytes: r.killBytes };
  ignoreRaw = typeof o.slowIgnore === 'string' ? o.slowIgnore : '';
  if (o.saveIgnore) saveIgnore = o.saveIgnore;
  const my = ++tuneSeq;
  const api = window.electronAPI?.extSandbox;
  if (!api?.setLimits) return;
  void api.setLimits(r.warnMb, r.killMb).then((m) => {
    if (my !== tuneSeq || !m || !m.ok || typeof m.warnMb !== 'number' || typeof m.killMb !== 'number') return;
    const e = resolveMemLimits(m.warnMb, m.killMb); // ana sürecin etkin değeri (aynı kural, aynı sonuç)
    limits = { warnBytes: e.warnBytes, killBytes: e.killBytes };
  }).catch(() => { /* ana süreç ulaşılamıyor: yerel değer geçerli */ });
}

let host: ExtHost | null = null;
let seq = 0;
let last: ExtSyncOpts | null = null;
let activeGetter: ExtSyncOpts['getActive'] = () => null;
// Çalışırken kod değişimi: son taramanın imzası ve çalışan eklentilerin (ad → klasör + kod özeti) kaydı; pencere odağa dönünce karşılaştırılır.
let scanSig = '';
const running = new Map<string, { dir: string; digest: string; sig?: ExtSigInfo }>();
let watching = false;
let lastCheck = 0;
const CHECK_GAP_MS = 1500;
const onFocus = () => { void checkExtChanges(); };
function setWatch(on: boolean) {
  if (on === watching) return;
  watching = on;
  if (on) window.addEventListener('focus', onFocus); else window.removeEventListener('focus', onFocus);
}
const signature = (items: Array<{ dir: string; digest?: string; error?: string; sig?: ExtSigInfo }>) => items.map((i) => `${i.dir}:${i.digest ?? i.error ?? ''}:${i.sig?.state ?? ''}${i.sig?.keyId ?? i.sig?.code ?? ''}`).join('|');
type ScanItem = { dir: string; digest?: string; sig?: ExtSigInfo };
// Değişti sayılır: özet farklı/yok ya da imzalı paket artık geçerli değil (özette olmayan dosya değişimi de yakalanır)
const isChanged = (items: ScanItem[], r: { dir: string; digest: string }) => { const it = items.find((i) => i.dir === r.dir); return !it || it.digest !== r.digest || it.sig?.state === 'invalid'; };
const blockedText = (name: string, sig: ExtSigInfo | undefined) => tx('esbSigBlocked').replace('{name}', name).replace('{reason}', tx(blockedReasonKey(sig?.code)));
// Değişen eklenti bildirimi: imza nedeniyle engellendiyse NEDENİ söyler, değilse genel "değişti" metni
const announceChanged = (name: string, items: ScanItem[] | null, dir: string | undefined) => {
  const sig = items && dir ? items.find((i) => i.dir === dir)?.sig : undefined;
  pushExtNotice(sig?.state === 'invalid' ? blockedText(name, sig) : tx('oiExtChanged').replace('{name}', name));
};
const modeTag = (sig: ExtSigInfo | undefined) => (sig?.state === 'signed' ? tx('esbSigSignedTag').replace('{publisher}', sig.publisher ?? '') : tx('esbSigDevTag'));

/** Çalışan eklentilerin ajan araçları ana sürece bildirilir (biçim orada yeniden doğrulanır); çağrılar aşağıda host.callTool'a gider. */
const agentTools = new Map<string, { ext: string; tool: string; description: string }[]>();
function pushAgentTools(): void {
  const ai = window.electronAPI?.ai;
  if (!ai?.extToolsSet) return;
  void ai.extToolsSet([...agentTools.values()].flat()).catch(() => { /* ana süreç yok */ });
}
let unToolCall: (() => void) | null = null;
function listenToolCalls(): void {
  const ai = window.electronAPI?.ai;
  if (unToolCall || !ai?.onExtToolCall || !ai.extToolResult) return;
  unToolCall = ai.onExtToolCall((req) => {
    const h = host;
    const done = (ok: boolean, text: string) => { void ai.extToolResult!(req.id, ok, text); };
    if (!h) { done(false, 'not-running'); return; }
    void h.callTool(req.ext, req.tool, req.input).then((r) => done(r.ok, r.ok ? r.output ?? '' : r.reason ?? 'failed'), () => done(false, 'failed'));
  });
}

function getHost(): ExtHost {
  if (host) return host;
  host = new ExtHost({
    readActive: () => activeGetter(),
    canRead: async (p) => !!(await window.electronAPI?.extSandbox?.canRead(p)),
    sample: async () => { const r = await window.electronAPI?.extSandbox?.metrics(); return r && r.ok ? r.items : null; },
    limits: () => limits,
    slowIgnored: () => parseSlowIgnore(ignoreRaw),
    search: async (name, query, opts) => { const r = await window.electronAPI?.extSandbox?.search(name, query, opts); return r && r.ok && Array.isArray(r.results) ? r.results : null; },
    onMessage: (_name, text) => pushExtNotice(text),
    onStopped: (name, reason) => {
      setExtCommands(getExtCommands().filter((c) => !c.id.startsWith(`extsb.${name}.`))); // durdurulan eklentinin komutları paletten düşer
      running.delete(name);
      agentTools.delete(name);
      pushAgentTools();
      void syncWatch();
      pushExtNotice(tx('esbStopped').replace('{name}', name).replace('{reason}', tx(WHY[reason])));
    },
    onHealth: (name, kind, info) => {
      if (kind !== 'slow') { pushExtNotice(tx('esbHeavy').replace('{name}', name).replace('{mb}', mbOf(info.memBytes ?? 0))); return; } // bellek uyarısı HİÇBİR ayarla susturulamaz
      pushExtNotice(tx('esbSlow').replace('{name}', name).replace('{ms}', String(Math.round(info.lagMs))), saveIgnore ? {
        label: tx('esbIgnoreSlow'),
        run: () => { saveIgnore?.(addSlowIgnore(ignoreRaw, name)); pushExtNotice(tx('esbIgnoredDone').replace('{name}', name)); }
      } : undefined);
    },
  });
  return host;
}

/** Ayar/klasör/güven değişince çağrılır: her şeyi durdurur, yeniden tarar, onaylıları başlatır, paleti kurar. */
export async function syncExtSandbox(o: ExtSyncOpts): Promise<void> {
  last = o;
  activeGetter = o.getActive;
  const my = ++seq;
  const api = window.electronAPI?.extSandbox;
  if (host) host.stopAll();
  running.clear();
  agentTools.clear();
  pushAgentTools();
  void dropWatch(); // klasör/ayar değişmiş olabilir: eski izleyici kapanır, çalışan eklenti varsa sonunda yeniden kurulur
  scanSig = '';
  setExtCommands([]);
  closeExtConsent();
  if (!api) return;
  await api.enable(o.enabled);
  if (my !== seq) return;
  if (!o.enabled) { setWatch(false); if (host) { host.dispose(); host = null; } return; }
  setWatch(true);
  if (!o.root || !o.trusted || o.remote) return;
  const sc = await api.scan();
  if (my !== seq || !sc.ok) return;
  scanSig = signature(sc.items);
  const h = getHost();
  const cmds: ExtCommandItem[] = [{ id: 'extsb.template', label: tx('esbCmdTemplate'), run: openExtTemplate }];
  let anyApproved = false;
  for (const it of sc.items) {
    if (!it.manifest || !it.digest) continue;
    const m = validateManifest(it.manifest, it.manifestBytes);
    if (!m.ok) continue;
    const mf: ExtManifest = m.value;
    if (it.sig?.state === 'invalid') { // imzalı paket bozuk/değişmiş/düşürülmüş: çalışmaz, nedeni gösterilir
      const why = blockedText(mf.name, it.sig);
      cmds.push({ id: `extsb.blocked.${it.dir}`, label: tx('esbCmdBlocked').replace('{name}', mf.name), run: () => pushExtNotice(why) });
      continue;
    }
    if (!it.approved) {
      const req = { dir: it.dir, name: mf.name, version: mf.version, permissions: [...mf.permissions], digest: it.digest, sig: it.sig };
      cmds.push({ id: `extsb.enable.${it.dir}`, label: `${tx('esbCmdEnable').replace('{name}', mf.name)} (${modeTag(it.sig)})`, run: () => openExtConsent(req) });
      continue;
    }
    anyApproved = true;
    if (h.isBanned(mf.name, it.digest)) continue;
    const ld = await api.load(it.dir);
    if (my !== seq) return;
    if (!ld.ok || typeof ld.code !== 'string' || ld.digest !== it.digest) continue;
    const started = await h.start(mf, ld.code, it.digest);
    if (my !== seq) return;
    if (!started) continue;
    running.set(mf.name, { dir: it.dir, digest: it.digest, sig: it.sig });
    if (mf.permissions.includes('agent.tool') && mf.tools.length) agentTools.set(mf.name, mf.tools.map((x) => ({ ext: mf.name, tool: x.name, description: x.description, ...(x.params ? { params: x.params } : {}) })));
    for (const c of mf.commands) {
      cmds.push({
        id: `extsb.${mf.name}.${c.id}`,
        label: `${c.title} · ${mf.name}`,
        run: () => { void h.run(mf.name, c.id).then((r) => { if (!r.ok && r.reason !== 'stopped') pushExtNotice(tx('esbRunFailed').replace('{name}', mf.name)); }); },
      });
    }
  }
  if (agentTools.size) { listenToolCalls(); pushAgentTools(); }
  if (running.size > 0) {
    cmds.push({ id: 'extsb.status', label: tx('esbCmdStatus'), run: () => pushExtNotice(statusText()) });
  }
  if (anyApproved) {
    cmds.push({ id: 'extsb.revoke', label: tx('esbCmdRevoke'), run: () => { void api.revoke(null).then(() => { pushExtNotice(tx('esbRevoked')); if (last) void syncExtSandbox(last); }); } });
  }
  setExtCommands(cmds);
  await syncWatch();
}

/** Durum satırına eklenen sağlık özeti: çalışma süresi, reddedilen çağrı sayısı, izinler (yalnız sayılar ve izin kimlikleri). */
function healthExtra(name: string, sums: { name: string; uptimeMs: number; errors: number; permissions: readonly string[] }[]): string {
  const x = sums.find((q) => q.name === name);
  return x ? ` · ${tx('esbStatusExtra').replace('{up}', formatUptime(x.uptimeMs)).replace('{err}', String(x.errors)).replace('{perm}', permSummary(x.permissions, tx('esbPermNone')))}` : '';
}

/** Çalışan eklentilerin son nabız ölçümü (yanıt süresi, bellek) tek metin olarak; ölçülemeyen bellek açıkça belirtilir. */
function statusText(): string {
  const rows = host ? host.metrics() : [];
  const sums = host ? host.summaries() : [];
  return rows.map((m) => `${tx(m.memBytes === null ? 'esbStatusNoMem' : 'esbStatusLine').replace('{name}', m.name).replace('{ms}', String(Math.round(m.lagMs))).replace('{cpu}', String(Math.round(m.cpu ?? 0))).replace('{mb}', mbOf(m.memBytes ?? 0))} · ${modeTag(running.get(m.name)?.sig)}${healthExtra(m.name, sums)}`).join('\n');
}

// ---- Dar dosya izleme: yalnız ayar açık, klasör yerel+güvenilir ve en az bir eklenti ÇALIŞIRKEN (ana süreç `.nova/extensions` ağacını izler) ----
let unWatch: (() => void) | null = null;
let watchOn = false;
async function dropWatch(): Promise<void> {
  const api = window.electronAPI?.extSandbox;
  if (unWatch) { unWatch(); unWatch = null; }
  if (!api || !watchOn) return;
  watchOn = false;
  await api.watch(false);
}
async function syncWatch(): Promise<void> {
  const api = window.electronAPI?.extSandbox;
  const o = last;
  const want = !!(api && o && o.enabled && o.root && o.trusted && !o.remote && running.size > 0);
  if (!api) return;
  if (!want) { await dropWatch(); return; }
  if (watchOn) return;
  watchOn = true;
  if (!unWatch) unWatch = api.onChanged((names) => { void onWatchEvent(names); });
  const r = await api.watch(true);
  if (!r.ok) { watchOn = false; if (unWatch) { unWatch(); unWatch = null; } } // izlenemiyorsa odak tabanlı yakalama yine çalışır
}

/**
 * Ana süreçten dosya olayı (yalnız eklenti klasör adları ya da '*'): etkilenen çalışan eklenti HEMEN durdurulur (yeniden taranmadan önce),
 * sonra klasör yeniden taranır. Özeti değişen eklenti onaysız kalır ("Etkinleştir" = yeniden onay); aynı bayt yazıldıysa onaylı eklenti yeniden başlar.
 */
async function onWatchEvent(names: string[]): Promise<void> {
  const o = last;
  const api = window.electronAPI?.extSandbox;
  if (!o || !api || !host || !o.enabled) return;
  const hit = [...running].filter(([, r]) => names.includes('*') || names.includes(r.dir));
  if (!hit.length) { lastCheck = 0; void checkExtChanges(); return; } // yeni/silinen eklenti: komut listesini yenile
  for (const [name] of hit) host.stop(name);
  setExtCommands(getExtCommands().filter((c) => !hit.some(([name]) => c.id.startsWith(`extsb.${name}.`))));
  const my = seq;
  const sc = await api.scan();
  if (my !== seq) return;
  const changed = sc.ok ? hit.filter(([, r]) => isChanged(sc.items, r)) : hit;
  await syncExtSandbox(o);
  for (const [name, r] of changed) announceChanged(name, sc.ok ? sc.items : null, r.dir);
}

/**
 * Pencere odağa dönünce (en çok 1,5 sn'de bir) eklenti klasörünü yeniden tarar: kod özeti değiştiyse çalışan eklenti DURDURULUR ve yeniden onay istenir
 * (özet onaylı değeri tutmadığı için "Etkinleştir" komutu döner); yeni/silinen eklenti de komut listesine yansır. Ana süreç yine de her yüklemede özeti doğrular.
 */
export async function checkExtChanges(): Promise<void> {
  const o = last;
  const api = window.electronAPI?.extSandbox;
  if (!o || !api || !o.enabled || !o.root || !o.trusted || o.remote || !host) return;
  const now = Date.now();
  if (now - lastCheck < CHECK_GAP_MS) return;
  lastCheck = now;
  const my = seq;
  const sc = await api.scan();
  if (my !== seq || !sc.ok || signature(sc.items) === scanSig) return;
  const changed = [...running].filter(([, r]) => isChanged(sc.items, r));
  await syncExtSandbox(o); // her şeyi durdurur, yeniden tarar; değişen eklenti onaysız kalır
  for (const [name, r] of changed) announceChanged(name, sc.items, r.dir);
}

/** Onay penceresinden "Etkinleştir": ana süreç kod özetini yeniden doğrular; eşleşmezse onay yazılmaz. */
export async function approveExtension(dir: string, digest: string, keyId?: string): Promise<void> {
  const api = window.electronAPI?.extSandbox;
  closeExtConsent();
  if (!api) return;
  const r = await api.approve(dir, digest, keyId);
  if (!r.ok) pushExtNotice(tx(approveFailKey(r.reason)));
  if (last) await syncExtSandbox(last);
}

/** Palet "Eklenti şablonu oluştur": ana süreç `extsb:init` ile en az yetkili örneği yazar (var olanın üzerine yazmaz). Onay penceresi çağıranda alınır. */
export async function createExtTemplate(name: string, kind: 'hello' | 'active-file' | 'search' = 'hello'): Promise<'ok' | 'exists' | 'failed'> {
  const api = window.electronAPI?.extSandbox;
  if (!api?.init) { pushExtNotice(tx('esbTplFailed')); return 'failed'; }
  const r = await api.init(name, kind);
  if (r.ok) {
    pushExtNotice(tx('esbTplDone').replace(/\{name\}/g, name));
    if (last) await syncExtSandbox(last);
    return 'ok';
  }
  if (r.reason === 'exists') { pushExtNotice(tx('esbTplExists').replace('{name}', name)); return 'exists'; }
  pushExtNotice(tx('esbTplFailed'));
  return 'failed';
}
