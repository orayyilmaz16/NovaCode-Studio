// Görüntüleyici panosu: önce ana süreç (renderer panosu izinle kapalı; yalnız metin, ≤ 2 MB), olmazsa navigator.clipboard. Yalnız kullanıcı eyleminden çağrılır.
export const COPY_TEXT_MAX = 2 * 1024 * 1024;

export async function copyViewerText(text: string): Promise<boolean> {
  if (!text || text.length > COPY_TEXT_MAX) return false;
  const viaRenderer = async () => { try { await navigator.clipboard?.writeText(text); return !!navigator.clipboard; } catch { return false; } };
  const main = window.electronAPI?.viewer?.copyText;
  if (!main) return viaRenderer();
  try { const r = await main(text); return r.success ? true : viaRenderer(); } catch { return viaRenderer(); }
}
