// Şablonu çalışma klasörüne komut dosyası olarak yazma (renderer tarafı): ad/metin ön denetimi, gizli değer reddi, "var olan dosyanın üzerine
// yaz" onayı ve ana süreç hatalarının metin anahtarına çevrilmesi. Dosyayı ana süreç yazar (electron/ai/command-file.cjs: yol, güven, boyut
// doğrulaması orada). Hiçbir veri ağa gitmez. Test: scripts/tests/command-file.test.cjs.
import { hasSecret } from './secretScan';
import { MAX_TEXT, RESERVED, slugName } from './promptLibrary';

type ApiError = 'no-workspace' | 'untrusted' | 'bad-name' | 'bad-text' | 'bad-dir' | 'bad-target' | 'exists' | 'write-failed';
export type CommandApi = { commandWrite: (req: { name: string; text: string; overwrite?: boolean }) => Promise<{ success: true; rel: string; overwritten: boolean } | { success: false; error: ApiError }> };
export type CommandFail = ApiError | 'secret' | 'cancelled' | 'unavailable';
export type CommandResult = { ok: true; rel: string; overwritten: boolean } | { ok: false; error: CommandFail };

export type CommandItem = { name: string; text: string; editable: boolean; bytes: number };
type DeleteApi = { commandDelete?: (req: { name: string }) => Promise<{ success: true; rel: string } | { success: false; error: string }> };

/** Hata kodu → metin anahtarı (uiTextAiChat). */
export const COMMAND_ERR_KEY = {
  'no-workspace': 'aixCmdNoWs', untrusted: 'aixCmdUntrusted', 'bad-name': 'axErrName', 'bad-text': 'axErrText', 'bad-dir': 'aixCmdBadDir',
  'bad-target': 'aixCmdBadDir', exists: 'aixCmdFail', 'write-failed': 'aixCmdFail', secret: 'aixCmdSecret', unavailable: 'aixCmdFail', cancelled: 'aixCmdFail',
} as const satisfies Record<CommandFail, string>;

/**
 * Şablonu `.nova/commands/<ad>.md` olarak yazar. Dosya varsa `confirmOverwrite()` sorulur; onay yoksa dokunulmaz ('cancelled').
 * Gizli değer izi olan metin klasöre yazılmaz (dosya Git'e girebilir).
 */
export async function writeCommand(api: CommandApi | undefined, rawName: string, text: string, confirmOverwrite: () => boolean | Promise<boolean>): Promise<CommandResult> {
  if (!api?.commandWrite) return { ok: false, error: 'unavailable' };
  const name = slugName(rawName);
  if (!name || (RESERVED as readonly string[]).includes(name)) return { ok: false, error: 'bad-name' };
  const body = String(text ?? '').replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT);
  if (!body) return { ok: false, error: 'bad-text' };
  if (hasSecret(body)) return { ok: false, error: 'secret' };
  let r = await api.commandWrite({ name, text: body });
  if (!r.success && r.error === 'exists') {
    if (!(await confirmOverwrite())) return { ok: false, error: 'cancelled' };
    r = await api.commandWrite({ name, text: body, overwrite: true });
  }
  if (r.success) {
    try { window.dispatchEvent(new Event('nova:commands-changed')); } catch { /* pencere yok */ }
    return { ok: true, rel: r.rel, overwritten: r.overwritten };
  }
  return { ok: false, error: r.error };
}

/**
 * Klasördeki komutu siler (ana süreç: güvenilen klasör, ad doğrulaması, yalnız gerçek dosya). Onayı ÇAĞIRAN alır; burada onay yoktur ama
 * `confirmDelete` verilirse silmeden önce sorulur ve ret = 'cancelled'. Başarıda `nova:commands-changed` olayı gönderilir ("/" listesi tazelenir).
 */
export async function deleteCommand(api: DeleteApi | undefined, name: string, confirmDelete?: () => boolean | Promise<boolean>): Promise<{ ok: true; rel: string } | { ok: false; error: string }> {
  if (!api?.commandDelete) return { ok: false, error: 'unavailable' };
  if (!/^[\w-]{1,37}$/.test(name)) return { ok: false, error: 'bad-name' };
  if (confirmDelete && !(await confirmDelete())) return { ok: false, error: 'cancelled' };
  const r = await api.commandDelete({ name });
  if (r.success) {
    try { window.dispatchEvent(new Event('nova:commands-changed')); } catch { /* pencere yok */ }
    return { ok: true, rel: r.rel };
  }
  return { ok: false, error: r.error };
}
