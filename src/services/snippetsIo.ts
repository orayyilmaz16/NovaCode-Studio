// Snippet dışa/içe aktarma: editördeki JSON metni yerel dosya olarak indirilir / seçilen yerel dosyadan okunur. Yeni IPC yok;
// doğrulama kaydederken ana süreçte yapılır (snippets:save). Veri yalnız kullanıcının seçtiği dosyadır, hiçbir yere gönderilmez.
export const MAX_IMPORT_BYTES = 256 * 1024;

export type ImportCheck = { ok: true; text: string } | { ok: false; error: 'too-large' | 'not-json' | 'empty' };

/** İçe aktarılacak metni denetler: boş olmamalı, ≤256 KB, düz nesne olarak ayrışan JSON (biçim ayrıntısı kaydederken doğrulanır). */
export function checkImportText(raw: string): ImportCheck {
  const text = raw.replace(/^\uFEFF/, '');
  if (!text.trim()) return { ok: false, error: 'empty' };
  if (new TextEncoder().encode(text).length > MAX_IMPORT_BYTES) return { ok: false, error: 'too-large' };
  try {
    const v = JSON.parse(text);
    if (!v || typeof v !== 'object' || Array.isArray(v)) return { ok: false, error: 'not-json' };
  } catch { return { ok: false, error: 'not-json' }; }
  return { ok: true, text };
}

/** Gizli değer izi varken dışa aktarma ilk tıklamada uyarır (`armed` false), ikinci tıklamada izin verir. İz yoksa onay istemez. */
export const exportNeedsConfirm = (hasSecretTrace: boolean, armed: boolean): boolean => hasSecretTrace && !armed;

/** Dışa aktarma dosya adı: kapsam adı ve sabit uzantı (kullanıcı verisi dosya adına girmez). */
export const snippetsExportName = (scope: 'user' | 'workspace'): string => (scope === 'workspace' ? 'nova-snippets-workspace.json' : 'nova-snippets.json');

export function downloadJson(text: string, fileName: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = fileName; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
