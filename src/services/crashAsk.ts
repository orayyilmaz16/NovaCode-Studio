// Çökme günlüğü analizi (G51): yerel çökme günlüğünü ("ne olmuş olabilir?") yerel modele sorar. Önce yerelde temizlenir: sır benzeri değerler maskelenir
// (redactText), kullanıcı ev dizini adı yolları <HOME> olur, en yeni ~6000 karakter alınır. Yalnız yerel Ollama (ai:explain 'crash-log', ana süreçte
// ayrıca scrubSecrets), saklanmaz, çıktı düz metin. Test: crash-ask.test.cjs
import { explain, type ExplainResult } from './debugAi';
import { redactText } from './secretMask';

export const CRASH_MAX = 6000;

/** Ev dizini kullanıcı adlarını gizler (Windows, macOS, Linux yolları, ters/düz bölü). */
export function hideHome(s: string): string {
  return s
    .replace(/([A-Za-z]:[\\/]+Users[\\/]+)[^\\/\s"'`:*?<>|]+/gi, '$1<USER>')
    .replace(/(\/Users\/|\/home\/)[^/\s"'`:]+/g, '$1<USER>');
}

/** Modele giden bağlam: temizlenmiş, en yeni kayıtlar (satır sınırında kesilir); boşsa null. */
export function buildCrashContext(raw: string): { text: string; cut: boolean } | null {
  const src = String(raw ?? '').replace(/\u0000/g, '').trim();
  if (!src) return null;
  let s = hideHome(redactText(src).text);
  let cut = false;
  if (s.length > CRASH_MAX) {
    cut = true;
    s = s.slice(-CRASH_MAX);
    const nl = s.indexOf('\n');
    if (nl > 0 && nl < 400) s = s.slice(nl + 1);
  }
  return { text: s, cut };
}

export async function analyzeCrash(raw: string, run: (ctx: string) => Promise<ExplainResult> = (c) => explain('crash-log', c)): Promise<ExplainResult & { cut?: boolean }> {
  const c = buildCrashContext(raw);
  if (!c) return { ok: false, error: 'empty' };
  const r = await run(c.text);
  return r.ok ? { ...r, cut: c.cut } : r;
}
