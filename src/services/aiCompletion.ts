import { useSyncExternalStore } from 'react';
import type * as MonacoNS from 'monaco-editor';
import { clearBackoff, newScheduleState, onOutcome, planRequest, type ScheduleState } from './completionSchedule';
import { indentWidth, shapeSuggestion, type SuggestLength } from './completionShape';

export { shapeSuggestion };
export type { SuggestLength };

// AI kod tamamlama (hayalet metin, GitHub Copilot tarzı): Monaco satır içi öneri sağlayıcısı.
// İmleç çevresi yalnız yerel Ollama'ya gider (electron/ai/ai.cjs → ai:complete). Ayarlar ✦ menüsünden ve Ayarlar sayfasından gelir.
// Monaco çalışma zamanı burada içe aktarılmaz (yalnız tip): örnek EditorArea'dan verilir.
type Monaco = typeof MonacoNS;
export type CompletionState = 'idle' | 'busy' | 'unavailable' | 'off';
export type CompletionReason = 'no-api' | 'no-model' | 'no-ollama' | null;
export type CompletionEffort = 'instant' | 'fast' | 'balanced' | 'deep';
export const DEFAULT_MODEL = 'qwen2.5-coder:0.5b'; // hız için küçük model; sohbet/ajan modeli panelden seçilir (aiAskModel/aiAgentModel)
/** Tamamlama süresi üst sınırı (ms). */
export const MAX_DELAY = 3000;
/** İstek öncesi sessizlik (ms): tuş başına istek yağmasın. Öneri süresi bundan bağımsızdır, cfg.delay ile sabitlenir. */
const REQUEST_DEBOUNCE = 50;

export interface CompletionConfig {
  enabled: boolean;
  /** auto: yazarken; manual: yalnız Alt+\ ile */
  trigger: 'auto' | 'manual';
  /** Son tuştan sonra beklenecek sessizlik (ms) */
  delay: number;
  /** Bir istek bittikten sonra yenisinin başlaması için en az bekleme (ms) */
  cooldown: number;
  maxTokens: number;
  prefixChars: number;
  suffixChars: number;
  temperature: number;
  count: number;
  length: SuggestLength;
  /** Kapalı dil kimlikleri (küçük harf) */
  /** Ollama modeli (yalnız qwen2.5-coder ailesi; küçük = hızlı) */
  model: string;
}

export const DEFAULT_COMPLETION: CompletionConfig = {
  enabled: true, trigger: 'auto', delay: 100, cooldown: 100, maxTokens: 32, prefixChars: 2000, suffixChars: 600, temperature: 0.05, count: 1, length: 'block', model: DEFAULT_MODEL
};

/** "Çaba" ön ayarları: seçilince gecikme, uzunluk ve bağlam birlikte güncellenir. */
export const EFFORT_PRESETS: Record<CompletionEffort, Pick<CompletionConfig, 'delay' | 'cooldown' | 'maxTokens' | 'prefixChars' | 'suffixChars' | 'temperature' | 'length'>> = {
  // Anında: tek satır, akışla ilk satır gelir gelmez gösterilir, bekleme yok
  instant: { delay: 50, cooldown: 0, maxTokens: 24, prefixChars: 1500, suffixChars: 300, temperature: 0, length: 'line' },
  fast: { delay: 100, cooldown: 100, maxTokens: 32, prefixChars: 2000, suffixChars: 600, temperature: 0.05, length: 'block' },
  balanced: { delay: 250, cooldown: 300, maxTokens: 64, prefixChars: 4000, suffixChars: 1500, temperature: 0.1, length: 'block' },
  deep: { delay: 400, cooldown: 500, maxTokens: 128, prefixChars: 8000, suffixChars: 2500, temperature: 0.2, length: 'long' }
};

let monaco: Monaco | null = null;
let registered = false;
let cfg: CompletionConfig = { ...DEFAULT_COMPLETION };
let state: CompletionState = 'idle';
let reason: CompletionReason = null;
let latency: number | null = null;
let sched: ScheduleState = newScheduleState();
let seq = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

const setState = (s: CompletionState, r: CompletionReason = null) => {
  if (state === s && reason === r) return;
  state = s;
  reason = r;
  snapshot = { state, reason, latency };
  emit();
};
/** Son önerinin istek→yanıt süresi (ms): menüde gösterilir, ayar yaparken ölçü olur. */
const recordLatency = (ms: number) => { latency = ms; snapshot = { state, reason, latency }; emit(); };
let snapshot: { state: CompletionState; reason: CompletionReason; latency: number | null } = { state, reason, latency };
export const useCompletionState = () => useSyncExternalStore(subscribe, () => snapshot, () => snapshot).state;
export const useCompletionStatus = () => useSyncExternalStore(subscribe, () => snapshot, () => snapshot);

/** Modeli arka planda belleğe yükler (ilk öneri gecikmesin). Aynı anda tek istek; başarısızsa sessiz kalır. */
let warming = false;
export function warmCompletion() {
  const warm = window.electronAPI?.ai?.completeWarm;
  if (!cfg.enabled || warming || !warm) return;
  warming = true;
  warm(cfg.model).then((r) => { if (r?.success) sched = clearBackoff(sched); if (r?.success && state === 'unavailable') setState('idle'); }).catch(() => {}).finally(() => { warming = false; });
}

export function setCompletionConfig(c: Partial<CompletionConfig>) {
  const wasEnabled = cfg.enabled;
  const next = { ...cfg, ...c };
  next.delay = Math.min(MAX_DELAY, Math.max(0, Number.isFinite(next.delay) ? next.delay : 100));
  next.model = typeof next.model === 'string' && next.model.trim() ? next.model.trim() : DEFAULT_MODEL;
  const modelChanged = next.model !== cfg.model;
  next.cooldown = Math.min(5000, Math.max(0, Number.isFinite(next.cooldown) ? next.cooldown : 100));
  cfg = next;
  if (!cfg.enabled) setState('off');
  else if (state === 'off') setState('idle');
  if (cfg.enabled && (!wasEnabled || modelChanged)) { if (modelChanged && state === 'unavailable') setState('idle'); warmCompletion(); }
}

/** İptal edilebilir bekleme: true = süre doldu, false = iptal edildi (yeni tuş vuruşu). */
const waitOrCancel = (ms: number, token: MonacoNS.CancellationToken) => new Promise<boolean>((resolve) => {
  if (token.isCancellationRequested) return resolve(false);
  if (ms <= 0) return resolve(true);
  let sub: MonacoNS.IDisposable | undefined;
  const timer = setTimeout(() => { sub?.dispose(); resolve(true); }, ms);
  sub = token.onCancellationRequested(() => { clearTimeout(timer); sub?.dispose(); resolve(false); });
});

export function setCompletionMonaco(m: unknown) {
  monaco = m as Monaco;
  if (registered) return;
  registered = true;
  warmCompletion();
  monaco.languages.registerInlineCompletionsProvider('*', {
    async provideInlineCompletions(model, position, ctx, token) {
      const api = window.electronAPI?.ai;
      const empty = { items: [] };
      if (!cfg.enabled || !monaco) return empty;
      // Ana süreç güncellenmemişse (uygulama yeniden başlatılmadı) kanal yoktur: sessiz kalma, nedenini göster
      if (!api?.complete) { setState('unavailable', 'no-api'); return empty; }
      // Yalnız gerçek/adsız dosya modelleri (fark editörü ve diğer iç modeller hariç); düz metinde öneri yok
      const u = model.uri;
      if (!(u.scheme === 'file' || (u.scheme === 'inmemory' && u.authority === 'untitled'))) return empty;
      const lang = model.getLanguageId();
      if (lang === 'plaintext') return empty; // her kod dili otomatik algılanır; yalnız düz metin hariç
      const t0 = Date.now(); // son tuş vuruşu: öneri süresi buradan sayılır
      const explicit = ctx.triggerKind === 1; // Alt+\ veya menüden "şimdi öner"
      if (cfg.trigger === 'manual' && !explicit) return empty;
      // Otomatik tetikleme: gecikme (son tuştan sessizlik) + soğuma (önceki istekten bekleme) + hata geri çekilmesi.
      // Her tuşta Monaco eski çağrıyı iptal eder; bekleme iptal olursa yeni çağrı süreyi baştan sayar (debounce).
      if (!explicit) {
        const plan = planRequest(Date.now(), sched, { delay: Math.min(cfg.delay, REQUEST_DEBOUNCE), cooldown: 0 });
        if (plan.skip) return empty;
        if (!(await waitOrCancel(plan.wait, token))) return empty;
      }

      const id = `c${++seq}`;
      // Yalnız imleçten önceki son prefixChars ve sonraki ilk suffixChars karakter alınır (büyük dosyada IPC'ye MB'larca metin gitmez)
      const last = model.getLineCount();
      const off = model.getOffsetAt(position);
      const preN = Math.min(12000, Math.max(200, cfg.prefixChars));
      const sufN = Math.min(4000, Math.max(0, cfg.suffixChars));
      const startPos = model.getPositionAt(Math.max(0, off - preN));
      const endPos = model.getPositionAt(Math.min(model.getValueLength(), off + sufN));
      const prefix = model.getValueInRange({ startLineNumber: startPos.lineNumber, startColumn: startPos.column, endLineNumber: position.lineNumber, endColumn: position.column });
      const suffix = model.getValueInRange({ startLineNumber: position.lineNumber, startColumn: position.column, endLineNumber: endPos.lineNumber, endColumn: endPos.column });
      // Dil ve imleç bağlamı: editörün girinti ayarı, imleç satırı, sonraki satır (modeli ve öneri şekillendirmeyi yönlendirir)
      const mo = model.getOptions();
      const lineText = model.getLineContent(position.lineNumber);
      const lineRest = lineText.slice(position.column - 1);
      const midLine = lineRest.trim() !== '';
      let nextLine = '';
      for (let n = position.lineNumber + 1; n <= Math.min(last, position.lineNumber + 20); n++) {
        const t = model.getLineContent(n);
        if (t.trim()) { nextLine = t; break; }
      }
      // Satır ortası: ilk satırda dur (hızlı). Tek satır modu: kısa üretim. Blok: ilk boş satırda dur.
      const maxTokens = midLine || cfg.length === 'line' ? Math.min(cfg.maxTokens, 48) : cfg.maxTokens;
      token.onCancellationRequested(() => { void api.completeCancel(id); });
      setState('busy');
      const sentAt = Date.now();
      let res: Awaited<ReturnType<typeof api.complete>>;
      try {
        res = await api.complete({
          id, prefix, suffix, fileName: u.scheme === 'file' ? u.fsPath : undefined, languageId: lang,
          singleLine: midLine, stopAtBlank: !midLine && cfg.length === 'block', lineMode: !midLine && cfg.length === 'line', model: cfg.model,
          maxTokens, temperature: cfg.temperature, prefixChars: cfg.prefixChars, suffixChars: cfg.suffixChars, count: cfg.count
        });
      } catch {
        res = { success: false, error: 'unavailable' };
      }
      // Yazmaya devam edildi, istek boşa gitti: sonraki gecikme kademeli uzar
      if (token.isCancellationRequested || res.error === 'aborted') { sched = onOutcome(sched, 'wasted', Date.now()); if (state === 'busy') setState('idle'); return empty; }
      // Zaman aşımı = model hâlâ yükleniyor olabilir: hata sayma, duraklatma; arka planda ısıt
      if (!res.success && res.error === 'timeout') { sched = onOutcome(sched, 'timeout', Date.now()); setState('idle'); warmCompletion(); return empty; }
      if (!res.success) {
        // Ollama kapalı / model yok: kademeli geri çekilme (3, 10, 30, 60 sn); Alt+\ ile elle denenebilir
        sched = onOutcome(sched, 'fail', Date.now());
        setState('unavailable', res.error === 'http-404' ? 'no-model' : 'no-ollama');
        return empty;
      }
      sched = onOutcome(sched, 'ok', Date.now());
      recordLatency(Date.now() - sentAt);
      setState('idle');

      const shape = { languageId: lang, tabSize: mo.tabSize, insertSpaces: mo.insertSpaces, baseIndent: indentWidth(lineText, mo.tabSize), nextLine, truncated: res.truncated === true };
      const range = new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column);
      const texts = (res.alternatives?.length ? res.alternatives : res.text ? [res.text] : [])
        .map((t) => shapeSuggestion(t, cfg.length, lineRest, shape))
        .filter((t, i, a) => t.trim() && a.indexOf(t) === i);
      if (!texts.length) return empty;
      // Öneri süresi modelden bağımsız: ayarlanan süre dolmadan önizleme gösterilmez (model yavaşsa hazır olunca gösterilir).
      // Elle tetiklemede (Alt+\) bekleme yok.
      if (!explicit) {
        const rest = cfg.delay - (Date.now() - t0);
        if (rest > 0 && !(await waitOrCancel(rest, token))) return empty;
      }
      return { items: texts.map((insertText) => ({ insertText, range })) };
    },
    freeInlineCompletions() {},
    disposeInlineCompletions() {}
  } as MonacoNS.languages.InlineCompletionsProvider);
}
