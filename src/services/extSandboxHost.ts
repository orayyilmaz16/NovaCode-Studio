// Yerel eklenti çalışma ortamının ARAYÜZ tarafı: her eklenti için ayrı `<iframe sandbox="allow-scripts">` (opak köken, allow-same-origin YOK),
// içinde Worker; ebeveyn ↔ çerçeve arasında yalnız DİZE (JSON) postMessage. Tasarım: docs/brain/details/eklenti-api-tasarimi.md.
// Her gelen ileti extSandboxPolicy.ts'ten geçer (boyut, şema, izin kapısı, hız, bekleyen çağrı sınırı); ihlalde çerçeve KALDIRILIR (Worker ölür)
// ve eklenti bu oturumda (aynı kod özetiyle) yeniden başlatılmaz. Çerçeve sayfası ana süreçteki `nova-ext:` protokolünden gelir (başlık CSP'li).
import {
  DEFAULT_MEM_LIMITS, EXT_LIMITS, EXT_TOOL_LIMITS, authorizeCall, canQueueCall, capReadResult, capSearchResults, formatExtMessage, hbPong, hbSample, hbTick, newHeartbeat, parseExtMessage, parseSearchArgs, parseSearchOpts, parseShowMessageArgs, rateAllow, slowNoticeAllowed, windowAllow,
  type ExtHealth, type ExtSearchOpts, type MemLimits, type ExtManifest, type ExtMethod, type ExtPermission, type Heartbeat, type HostToExt
} from './extSandboxPolicy';

export const EXT_FRAME_URL = 'nova-ext://frame/frame.html';
/** Eklentiye özel konak: Chromium konak başına ayrı işlem açar (işlem yalıtımı + eklenti başına bellek ölçümü). Ad NAME_RE'dir (küçük harf/rakam/tire). */
export const extFrameUrl = (name: string) => `nova-ext://frame-${name}/frame.html`;

export type ExtStopReason = 'timeout' | 'limit' | 'crash' | 'bad-message' | 'start-failed' | 'unresponsive' | 'memory';

export interface ExtHostEnv {
  /** Etkin dosya (yol + metin) ya da yok. Yol doğrulaması canRead ile ana süreçte yapılır. */
  readActive(): { path: string; text: string } | null;
  canRead(path: string): Promise<boolean>;
  onMessage(extName: string, text: string): void;
  onStopped(extName: string, reason: ExtStopReason): void;
  /** Ölçüme dayalı uyarı (eklenti başına durum değişiminde BİR kez): yavaş yanıt ya da yüksek bellek. */
  onHealth?(extName: string, kind: 'slow' | 'heavy', info: { lagMs: number; memBytes: number | null }): void;
  /** Ana süreçten işlem bazında ölçüm (eklenti adı → bellek bayt + CPU %). Ölçülemeyen eklenti listede yoktur. */
  sample?(): Promise<Record<string, { memBytes: number; cpu: number }> | null>;
  /** Güncel bellek eşikleri (ayardan; aralık ve uyarı<sonlandırma doğrulanmış). Yoksa varsayılan. */
  limits?(): MemLimits;
  /** "Yavaş" bildirimi susturulmuş eklenti adları (yalnız bildirim: ölçüm ve sonlandırma sınırı sürer). */
  slowIgnored?(): readonly string[];
  /** workspace.search: ana süreç eklenti adı + sorgu ile arar (izin/gizli dosya/kök denetimi orada da yapılır). Ham sonuç listesi ya da null. */
  search?(extName: string, query: string, opts?: ExtSearchOpts): Promise<unknown>;
}

export interface ExtMetric { name: string; lagMs: number; memBytes: number | null; cpu: number | null }

interface Instance {
  name: string;
  key: string;
  manifest: ExtManifest;
  granted: readonly ExtPermission[];
  frame: HTMLIFrameElement;
  state: 'starting' | 'ready';
  rate: { start: number; count: number };
  searchRate: { start: number; count: number };
  calls: Set<number>;
  runs: Map<number, { resolve: (r: { ok: boolean; reason?: string; output?: string }) => void; timer: ReturnType<typeof setTimeout> }>;
  nextRun: number;
  startTimer: ReturnType<typeof setTimeout> | null;
  startResolve: ((ok: boolean) => void) | null;
  hb: Heartbeat | null;
  hbTimer: ReturnType<typeof setInterval> | null;
  warned: { slow: boolean; heavy: boolean };
  startedAt: number;
  /** Reddedilen API çağrıları (izin yok, hız sınırı, geçersiz argüman...): yalnız sayaç, içerik tutulmaz. */
  errors: number;
}

export class ExtHost {
  private inst = new Map<string, Instance>();
  private banned = new Set<string>(); // oturum boyunca devre dışı (ad|özet)
  private listener: ((ev: MessageEvent) => void) | null = null;
  private box: HTMLDivElement | null = null;
  private sampler: ReturnType<typeof setInterval> | null = null;
  private sampling = false;

  constructor(private env: ExtHostEnv) {}

  isRunning(name: string) { return this.inst.get(name)?.state === 'ready'; }
  isBanned(name: string, digest: string) { return this.banned.has(`${name}|${digest}`); }
  count() { return this.inst.size; }
  /** Çalışan eklentilerin son nabız ölçümü (yanıt gecikmesi ms, JS yığını bayt; ölçülemezse null). */
  metrics(): ExtMetric[] { return [...this.inst.values()].filter((i) => i.state === 'ready' && i.hb).map((i) => ({ name: i.name, lagMs: i.hb!.lagMs, memBytes: i.hb!.mem, cpu: i.hb!.cpu })); }

  /** Çalışan eklentilerin sağlık özeti: çalışma süresi, reddedilen çağrı sayısı, izinler (içerik/çıktı yok). */
  summaries(now: number = Date.now()): { name: string; uptimeMs: number; errors: number; permissions: readonly string[] }[] {
    return [...this.inst.values()].filter((i) => i.state === 'ready').map((i) => ({ name: i.name, uptimeMs: Math.max(0, now - i.startedAt), errors: i.errors, permissions: i.granted }));
  }

  private container(): HTMLDivElement {
    if (this.box && this.box.isConnected) return this.box;
    const b = document.createElement('div');
    b.setAttribute('data-nova-ext-host', '');
    b.setAttribute('aria-hidden', 'true');
    b.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;border:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(b);
    this.box = b;
    return b;
  }

  /** Eklentiyi çalıştırır (onay ve kod ana süreçten gelmiş olmalı). Etkinleşirse true; zaman aşımı/çökme/sınır aşımında false. */
  start(manifest: ExtManifest, code: string, digest: string): Promise<boolean> {
    const key = `${manifest.name}|${digest}`;
    if (this.banned.has(key) || this.inst.has(manifest.name) || this.inst.size >= EXT_LIMITS.maxActive) return Promise.resolve(false);
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts'); // src'den ÖNCE; allow-same-origin / allow-top-navigation / allow-popups YOK
    frame.referrerPolicy = 'no-referrer';
    frame.tabIndex = -1;
    frame.title = 'nova-ext';
    frame.name = `nova-ext-${manifest.name}`; // ana süreç bu adla çerçeveyi bulup işlem belleğini ölçer (ad NAME_RE ile doğrulanmıştır)
    frame.setAttribute('allow', '');
    const inst: Instance = {
      name: manifest.name, key, manifest, granted: manifest.permissions, frame, state: 'starting',
      rate: { start: 0, count: 0 }, searchRate: { start: 0, count: 0 }, calls: new Set(), runs: new Map(), nextRun: 1, startTimer: null, startResolve: null, hb: null, hbTimer: null, warned: { slow: false, heavy: false }, startedAt: Date.now(), errors: 0
    };
    this.inst.set(manifest.name, inst);
    this.ensureListener();
    return new Promise<boolean>((resolve) => {
      inst.startResolve = resolve;
      inst.startTimer = setTimeout(() => this.kill(inst, 'timeout'), EXT_LIMITS.activateTimeoutMs);
      frame.addEventListener('load', () => this.post(inst, { t: 'init', code }), { once: true });
      frame.src = extFrameUrl(manifest.name);
      this.container().appendChild(frame);
    });
  }

  /** Eklentinin bildirdiği komutu çalıştırır. İşleyici hata verirse ok:false; zaman aşımında eklenti sonlandırılır. */
  run(name: string, command: string): Promise<{ ok: boolean; reason?: string }> {
    const inst = this.inst.get(name);
    if (!inst || inst.state !== 'ready') return Promise.resolve({ ok: false, reason: 'not-running' });
    if (!inst.manifest.commands.some((c) => c.id === command)) return Promise.resolve({ ok: false, reason: 'unknown-command' });
    return this.dispatch(inst, command);
  }

  /** Ajan aracını çalıştırır (G61): yalnız manifestte beyan edilmiş + `agent.tool` izni verilmiş araç; giriş/çıktı düz metin ve sınırlı. */
  callTool(name: string, tool: string, input: string): Promise<{ ok: boolean; reason?: string; output?: string }> {
    const inst = this.inst.get(name);
    if (!inst || inst.state !== 'ready') return Promise.resolve({ ok: false, reason: 'not-running' });
    if (!inst.granted.includes('agent.tool') || !inst.manifest.tools.some((x) => x.name === tool)) return Promise.resolve({ ok: false, reason: 'unknown-tool' });
    if (typeof input !== 'string' || input.length > EXT_TOOL_LIMITS.inputChars) return Promise.resolve({ ok: false, reason: 'bad-input' });
    return this.dispatch(inst, `tool:${tool}`, input);
  }

  private dispatch(inst: Instance, command: string, input?: string): Promise<{ ok: boolean; reason?: string; output?: string }> {
    if (!canQueueCall(inst.runs.size)) return Promise.resolve({ ok: false, reason: 'busy' });
    const id = inst.nextRun++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => { this.kill(inst, 'timeout'); }, EXT_LIMITS.callTimeoutMs);
      inst.runs.set(id, { resolve, timer });
      this.post(inst, input === undefined ? { t: 'run', id, command } : { t: 'run', id, command, input });
    });
  }

  stop(name: string) {
    const inst = this.inst.get(name);
    if (inst) this.teardown(inst);
  }

  stopAll() {
    for (const inst of [...this.inst.values()]) this.teardown(inst);
  }

  dispose() {
    this.stopAll();
    if (this.sampler) { clearInterval(this.sampler); this.sampler = null; }
    if (this.listener) { window.removeEventListener('message', this.listener); this.listener = null; }
    if (this.box) { this.box.remove(); this.box = null; }
    this.banned.clear();
  }

  // ---- iç ----
  private ensureListener() {
    if (this.listener) return;
    this.listener = (ev) => this.onWindowMessage(ev);
    window.addEventListener('message', this.listener);
  }

  private post(inst: Instance, msg: HostToExt | Record<string, unknown>) {
    try { inst.frame.contentWindow?.postMessage(JSON.stringify(msg), '*'); } catch { /* çerçeve kapanmış */ }
  }

  private teardown(inst: Instance) {
    if (this.inst.get(inst.name) !== inst) return;
    this.inst.delete(inst.name);
    if (inst.startTimer) clearTimeout(inst.startTimer);
    if (inst.hbTimer) { clearInterval(inst.hbTimer); inst.hbTimer = null; }
    if (this.inst.size === 0 && this.sampler) { clearInterval(this.sampler); this.sampler = null; }
    if (inst.startResolve) { inst.startResolve(false); inst.startResolve = null; }
    for (const r of inst.runs.values()) { clearTimeout(r.timer); r.resolve({ ok: false, reason: 'stopped' }); }
    inst.runs.clear();
    inst.calls.clear();
    inst.frame.remove(); // çerçeve kalkınca içindeki Worker da ölür
  }

  private kill(inst: Instance, reason: ExtStopReason) {
    if (this.inst.get(inst.name) !== inst) return;
    this.banned.add(inst.key);
    this.teardown(inst);
    this.env.onStopped(inst.name, reason);
  }

  private onWindowMessage(ev: MessageEvent) {
    let inst: Instance | undefined;
    for (const i of this.inst.values()) if (i.frame.contentWindow === ev.source) { inst = i; break; }
    if (!inst) return; // başka kaynaktan gelen her ileti yok sayılır
    if (ev.origin !== 'null' || typeof ev.data !== 'string' || ev.data.length > EXT_LIMITS.messageBytes) { this.kill(inst, 'limit'); return; }
    if (!rateAllow(inst.rate, Date.now())) { this.kill(inst, 'limit'); return; }
    let raw: unknown;
    try { raw = JSON.parse(ev.data); } catch { this.kill(inst, 'bad-message'); return; }
    const parsed = parseExtMessage(raw);
    if (!parsed.ok) { this.kill(inst, 'bad-message'); return; }
    const m = parsed.value;
    switch (m.t) {
      case 'ready':
        if (inst.state !== 'starting') { this.kill(inst, 'bad-message'); return; }
        inst.state = 'ready';
        if (inst.startTimer) { clearTimeout(inst.startTimer); inst.startTimer = null; }
        if (inst.startResolve) { inst.startResolve(true); inst.startResolve = null; }
        this.beat(inst);
        return;
      case 'pong':
        if (inst.hb && inst.state === 'ready') hbPong(inst.hb, m.n, Date.now());
        return;
      case 'crash': this.kill(inst, 'crash'); return;
      case 'done':
      case 'fail': {
        const r = inst.runs.get(m.id);
        if (!r) return;
        clearTimeout(r.timer);
        inst.runs.delete(m.id);
        r.resolve(m.t === 'done' ? (m.output === undefined ? { ok: true } : { ok: true, output: m.output }) : { ok: false, reason: m.reason });
        return;
      }
      case 'call':
        if (inst.state !== 'ready' || inst.calls.has(m.id) || !canQueueCall(inst.calls.size)) { this.kill(inst, 'limit'); return; }
        inst.calls.add(m.id);
        void this.handleCall(inst, m.id, m.method, m.args);
        return;
    }
  }

  /** Nabız: ready olunca saniyede bir ping; yanıt gecikmesi/yığın boyutu eşiği aşarsa uyarı, kalıcı aşımda eklenti sonlandırılır (ölçüme dayalı, sert sınır değil). */
  private beat(inst: Instance) {
    inst.hb = newHeartbeat(Date.now());
    this.startSampler();
    inst.hbTimer = setInterval(() => {
      if (this.inst.get(inst.name) !== inst || !inst.hb) return;
      const { ping, health } = hbTick(inst.hb, Date.now(), this.limits());
      if (ping) this.post(inst, { t: 'ping', n: ping });
      this.react(inst, health);
    }, EXT_LIMITS.heartbeatMs);
  }

  /** Tek zamanlayıcı: ana süreçten işlem bazında bellek/CPU örneği (çalışan eklenti yoksa durur; üst üste binmez). */
  private startSampler() {
    if (this.sampler || !this.env.sample) return;
    this.sampler = setInterval(() => {
      if (this.sampling) return;
      this.sampling = true;
      void this.env.sample!().then((res) => {
        for (const i of this.inst.values()) if (i.hb) hbSample(i.hb, res?.[i.name]?.memBytes ?? null, res?.[i.name]?.cpu ?? null);
      }).catch(() => { /* ölçülemedi: bellek bilinmiyor sayılır */ }).finally(() => { this.sampling = false; });
    }, EXT_LIMITS.heartbeatMs);
  }

  private limits(): MemLimits { try { return this.env.limits?.() ?? DEFAULT_MEM_LIMITS; } catch { return DEFAULT_MEM_LIMITS; } }

  private react(inst: Instance, health: ExtHealth) {
    const hb = inst.hb;
    const info = { lagMs: hb ? (hb.outstanding ? Date.now() - hb.sentAt : hb.lagMs) : 0, memBytes: hb?.mem ?? null };
    if (health === 'hang') { this.kill(inst, 'unresponsive'); return; }
    if (health === 'mem-kill') { this.kill(inst, 'memory'); return; }
    if (health === 'mem-warn' && !inst.warned.heavy) { inst.warned.heavy = true; this.env.onHealth?.(inst.name, 'heavy', info); }
    if (health === 'slow' && !inst.warned.slow) {
      inst.warned.slow = true;
      let ignored: readonly string[] = [];
      try { ignored = this.env.slowIgnored?.() ?? []; } catch { /* liste okunamadı: bildirim gösterilir */ }
      if (slowNoticeAllowed(inst.name, ignored, info.memBytes, this.limits())) this.env.onHealth?.(inst.name, 'slow', info);
    }
    if (health === 'ok') inst.warned.slow = false; // normale dönünce tekrar uyarılabilir
  }

  private async handleCall(inst: Instance, id: number, method: ExtMethod, args: unknown[]) {
    const reply = (ok: boolean, payload: { value?: string; error?: string }) => {
      if (this.inst.get(inst.name) !== inst || !inst.calls.delete(id)) return;
      if (!ok) inst.errors++;
      this.post(inst, { t: 'result', id, ok, ...payload });
    };
    const auth = authorizeCall(method, inst.granted);
    if (!auth.ok) { reply(false, { error: auth.error }); return; }
    if (method === 'window.showMessage') {
      const a = parseShowMessageArgs(args);
      if (!a.ok) { reply(false, { error: a.error }); return; }
      this.env.onMessage(inst.name, formatExtMessage(inst.name, a.value));
      reply(true, { value: '' });
      return;
    }
    if (method === 'workspace.search') {
      // İzin (authorizeCall) yukarıda geçti. Sıra: argüman → eklenti başına hız sınırı → ana süreç (orada izin/kök/gizli dosya yeniden denetlenir) → sonuç süzgeci.
      const a = parseSearchArgs(args);
      if (!a.ok) { reply(false, { error: a.error }); return; }
      const so = parseSearchOpts(args); // parseSearchArgs doğruladı; burada yalnız değeri alırız
      if (!so.ok) { reply(false, { error: so.error }); return; }
      if (!windowAllow(inst.searchRate, Date.now(), EXT_LIMITS.searchWindowMs, EXT_LIMITS.searchPerWindow)) { reply(false, { error: 'search-rate' }); return; }
      if (!this.env.search) { reply(false, { error: 'search-unavailable' }); return; }
      try {
        const raw = await Promise.race([
          this.env.search(inst.name, a.value, so.value),
          new Promise<null>((r) => setTimeout(() => r(null), EXT_LIMITS.callTimeoutMs))
        ]);
        if (raw === null || raw === undefined) { reply(false, { error: 'search-denied' }); return; }
        reply(true, { value: capSearchResults(raw) });
      } catch { reply(false, { error: 'search-failed' }); }
      return;
    }
    // workspace.readActiveFileText: etkin dosya çalışma klasörü içinde, yerel ve gizli dosya değil (ana süreçte doğrulanır), sonuç 512 KB ile sınırlı
    try {
      const f = this.env.readActive();
      if (!f) { reply(false, { error: 'no-active-file' }); return; }
      const allowed = await Promise.race([
        this.env.canRead(f.path),
        new Promise<boolean>((r) => setTimeout(() => r(false), EXT_LIMITS.callTimeoutMs))
      ]);
      if (!allowed) { reply(false, { error: 'read-denied' }); return; }
      reply(true, { value: capReadResult(f.text) });
    } catch { reply(false, { error: 'read-failed' }); }
  }
}
