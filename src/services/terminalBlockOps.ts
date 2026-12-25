// Komut bloğu işlemleri (kopyala / renkli HTML kopyala / dosyaya kaydet): Terminal paneli ve Agent Window terminali ortak kullanır.
// KVKK: çıktı yalnız kullanıcının isteğiyle panoya ya da seçtiği dosyaya gider; olası parola/anahtar için kısa uyarı verilir. Hiçbir yerde saklanmaz/gönderilmez.
import { t } from '../i18n/uiText';
import '../i18n/uiTextTerm';
import '../i18n/uiTextShellInt';
import type { PtyHandle } from '../components/PtyView';
import type { BlockMode, BlockWhich } from './terminalMenu';
import { countLines, exportFileName, looksSensitive, saveTextFile } from './terminalExport';
import { copyHtmlBlock } from './terminalHtmlClip';
import { castFileName } from './terminalRecord';

/** Oturum kaydını başlatır; kayıt sürüyorsa durdurup (sırlar maskelenmiş) .cast dosyası olarak kaydettirir. */
export async function toggleRecording(h: PtyHandle | undefined, shellName: string, flash: (text: string, warn?: boolean) => void): Promise<void> {
  if (!h) { flash(t('tbNone')); return; }
  if (!h.isRecording()) { h.recordStart(); flash(t('tbRecStarted')); return; }
  const r = h.recordStop();
  if (!r) { flash(t('tbRecEmpty')); return; }
  const res = await saveTextFile(castFileName(shellName, new Date()), r.cast);
  if (res === 'saved') flash(t('tbRecSaved').replace('{n}', String(r.masked)) + (r.full ? ` ${t('tbRecFull')}` : ''), r.full);
  else if (res === 'failed') flash(t('tbSaveFail'), true);
}

/** Komut bloğunun satırını kabuğa yeniden yazar (yalnız tek satır, en çok 4000 karakter; çok satırlı/boş reddedilir). Kullanıcı menüden açıkça seçer; komut hiçbir yere gönderilmez/saklanmaz. */
export async function rerunBlock(h: PtyHandle | undefined, which: BlockWhich, write: (line: string) => void | Promise<unknown>, flash: (text: string, warn?: boolean) => void): Promise<void> {
  const cmd = h?.getCommandText(which);
  if (cmd === null || cmd === undefined) { flash(t('tbNone')); return; }
  const c = cmd.trim();
  if (!c) { flash(t('tbEmpty')); return; }
  if (/[\r\n\0]/.test(c) || c.length > 4000) { flash(t('tbRerunMulti'), true); return; }
  await write(c + '\r');
  flash(t('tbRerunDone').replace('{cmd}', c.length > 60 ? c.slice(0, 57) + '…' : c));
}

/** `flash(metin, uyarı)`: kısa görünür bildirim (çağıran ekran okuyucuya da duyurur). */
export async function runBlockAction(h: PtyHandle | undefined, which: BlockWhich, mode: BlockMode, shellName: string, flash: (text: string, warn?: boolean) => void): Promise<void> {
  if (!h) { flash(t('tbNone')); return; }
  if (mode === 'html') {
    const r = h.getCommandHtml(which);
    if (!r) { flash(t('tbNone')); return; }
    if (!r.text.trim()) { flash(t('tbEmpty')); return; }
    const n = String(countLines(r.text)), warn = looksSensitive(r.text), tail = warn ? ` ${t('tbSecretWarn')}` : '';
    const res = await copyHtmlBlock(r.html, r.text);
    if (res === 'html') flash(t('tsHtmlCopied').replace('{n}', n) + tail, warn);
    else if (res === 'text') flash(t('tsHtmlTextOnly').replace('{n}', n) + tail, warn);
    else flash(t('tbCopyFail'), true);
    return;
  }
  const text = h.getCommandOutput(which);
  if (text === null || text === undefined) { flash(t('tbNone')); return; }
  if (!text.trim()) { flash(t('tbEmpty')); return; }
  const n = String(countLines(text)), warn = looksSensitive(text), tail = warn ? ` ${t('tbSecretWarn')}` : '';
  if (mode === 'copy') {
    try { await navigator.clipboard.writeText(text); flash(t('tbCopied').replace('{n}', n) + tail, warn); } catch { flash(t('tbCopyFail'), true); }
    return;
  }
  const r = await saveTextFile(exportFileName(shellName, new Date(), 'output'), text + '\n');
  if (r === 'saved') flash(t('tbSaved').replace('{n}', n) + tail, warn);
  else if (r === 'failed') flash(t('tbSaveFail'), true);
}
