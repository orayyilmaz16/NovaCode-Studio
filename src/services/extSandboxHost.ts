// Yerel eklenti çalışma ortamının ARAYÜZ tarafı: her eklenti için ayrı `<iframe sandbox="allow-scripts">` (opak köken, allow-same-origin YOK),
// içinde Worker; ebeveyn ↔ çerçeve arasında yalnız DİZE (JSON) postMessage. Tasarım: docs/brain/details/eklenti-api-tasarimi.md.
// Her gelen ileti extSandboxPolicy.ts'ten geçer (boyut, şema, izin kapısı, hız, bekleyen çağrı sınırı); ihlalde çerçeve KALDIRILIR (Worker ölür)
// ve eklenti bu oturumda (aynı kod özetiyle) yeniden başlatılmaz. Çerçeve sayfası ana süreçteki `nova-ext:` protokolünden gelir (başlık CSP'li).
import {
  EXT_LIMITS, authorizeCall, canQueueCall, capReadResult, formatExtMessage, parseExtMessage, parseShowMessageArgs, rateAllow,
  type ExtManifest, type ExtMethod, type ExtPermission, type HostToExt
} from './extSandboxPolicy';

export const EXT_FRAME_URL = 'nova-ext://frame/frame.html';

export type ExtStopReason = 'timeout' | 'limit' | 'crash' | 'bad-message' | 'start-failed';

export interface ExtHostEnv {
  /** Etkin dosya (yol + metin) ya da yok. Yol doğrulaması canRead ile ana süreçte yapılır. */
  readActive(): { path: string; text: string } | null;
  canRead(path: string): Promise<boolean>;
  onMessage(extName: string, text: string): void;
  onStopped(extName: string, reason: ExtStopReason): void;
}

interface Instance {
  name: string;
  key: string;
  manifest: ExtManifest;
  granted: readonly ExtPermission[];
  frame: HTMLIFrameElement;
  state: 'starting' | 'ready';
  rate: { start: number; count: number };
  calls: Set<number>;
  runs: Map<number, { resolve: (r: { ok: boolean; reason?: string }) => void; timer: ReturnType<typeof setTimeout> }>;
  nextRun: number;
  startTimer: ReturnType<typeof setTimeout> | null;
  startResolve: ((ok: boolean) => void) | null;
}

export class ExtHost {
  private inst = new Map<string, Instance>();
  private banned = new Set<string>(); // oturum boyunca devre dışı (ad|özet)
  private listener: ((ev: MessageEvent) => void) | null = null;
  private box: HTMLDivElement | null = null;

  constructor(private env: ExtHostEnv) {}

  isRunning(name: string) { return this.inst.get(name)?.state === 'ready'; }
  isBanned(name: string, digest: string) { return this.banned.has(`${name}|${digest}`); }
  count() { return this.inst.size; }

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
    frame.setAttribute('allow', '');
    const inst: Instance = {
      name: manifest.name, key, manifest, granted: manifest.permissions, frame, state: 'starting',
      rate: { start: 0, count: 0 }, calls: new Set(), runs: new Map(), nextRun: 1, startTimer: null, startResolve: null
    };
    this.inst.set(manifest.name, inst);
    this.ensureListener();
    return new Promise<boolean>((resolve) => {
      inst.startResolve = resolve;
      inst.startTimer = setTimeout(() => this.kill(inst, 'timeout'), EXT_LIMITS.activateTimeoutMs);
      frame.addEventListener('load', () => this.post(inst, { t: 'init', code }), { once: true });
      frame.src = EXT_FRAME_URL;
      this.container().appendChild(frame);
    });
  }

  /** Eklentinin bildirdiği komutu çalıştırır. İşleyici hata verirse ok:false; zaman aşımında eklenti sonlandırılır. */
  run(name: string, command: string): Promise<{ ok: boolean; reason?: string }> {
    const inst = this.inst.get(name);
    if (!inst || inst.state !== 'ready') return Promise.resolve({ ok: false, reason: 'not-running' });
    if (!inst.manifest.commands.some((c) => c.id === command)) return Promise.resolve({ ok: false, reason: 'unknown-command' });
    if (!canQueueCall(inst.runs.size)) return Promise.resolve({ ok: false, reason: 'busy' });
    const id = inst.nextRun++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => { this.kill(inst, 'timeout'); }, EXT_LIMITS.callTimeoutMs);
      inst.runs.set(id, { resolve, timer });
      this.post(inst, { t: 'run', id, command });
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
        return;
      case 'crash': this.kill(inst, 'crash'); return;
      case 'done':
      case 'fail': {
        const r = inst.runs.get(m.id);
        if (!r) return;
        clearTimeout(r.timer);
        inst.runs.delete(m.id);
        r.resolve(m.t === 'done' ? { ok: true } : { ok: false, reason: m.reason });
        return;
      }
      case 'call':
        if (inst.state !== 'ready' || inst.calls.has(m.id) || !canQueueCall(inst.calls.size)) { this.kill(inst, 'limit'); return; }
        inst.calls.add(m.id);
        void this.handleCall(inst, m.id, m.method, m.args);
        return;
    }
  }

  private async handleCall(inst: Instance, id: number, method: ExtMethod, args: unknown[]) {
    const reply = (ok: boolean, payload: { value?: string; error?: string }) => {
      if (this.inst.get(inst.name) !== inst || !inst.calls.delete(id)) return;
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
