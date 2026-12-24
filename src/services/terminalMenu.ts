import type { AiSession } from './aiClient';

// Terminal "…" menüsünün saf mantığı (VS Code terminal menüsü gibi): komutlar arası gezinme, son komutlar, klasör değiştirme komutu, menü modeli.
// Arayüz (AgentTerminal.tsx, PtyView.tsx) yalnız bunları çağırır; böylece xterm/PTY olmadan test edilir.

export type TermMenuId = 'prevCmd' | 'nextCmd' | 'clear' | 'runFile' | 'runSel' | 'dictation' | 'recentDir' | 'recentCmd';
export type TermMenuDisabled = 'noFile' | 'noSelection' | 'noMic' | 'noTerminal';

export interface TermMenuItem {
  id: TermMenuId;
  /** Menüde bu satırdan önce ayırıcı çizilir. */
  separatorBefore?: boolean;
  shortcut?: string;
  disabled?: TermMenuDisabled;
  /** Dikte: kayıt sürüyor (etiket "durdur" olur). */
  active?: boolean;
}

export interface TermMenuContext {
  /** Etkin bir terminal oturumu var. */
  hasTerminal: boolean;
  /** Çalıştırılabilir etkin dosya (yol + bilinen çalıştırma komutu) var. */
  canRunFile: boolean;
  /** Terminalde metin seçili. */
  hasSelection: boolean;
  /** Mikrofon/dikte kullanılabilir (masaüstü köprüsü var). */
  canDictate: boolean;
  dictating: boolean;
}

/** Menü satırları, sırasıyla; pasif nedeni `disabled` ile gelir (arayüz ipucu metnine çevirir). */
export function buildTerminalMenu(c: TermMenuContext): TermMenuItem[] {
  const off = (cond: boolean, why: TermMenuDisabled): TermMenuDisabled | undefined => (cond ? why : undefined);
  return [
    { id: 'prevCmd', shortcut: 'Ctrl+↑', disabled: off(!c.hasTerminal, 'noTerminal') },
    { id: 'nextCmd', shortcut: 'Ctrl+↓', disabled: off(!c.hasTerminal, 'noTerminal') },
    { id: 'clear', disabled: off(!c.hasTerminal, 'noTerminal') },
    { id: 'runFile', separatorBefore: true, disabled: off(!c.hasTerminal, 'noTerminal') ?? off(!c.canRunFile, 'noFile') },
    { id: 'runSel', disabled: off(!c.hasTerminal, 'noTerminal') ?? off(!c.hasSelection, 'noSelection') },
    { id: 'dictation', disabled: off(!c.hasTerminal, 'noTerminal') ?? off(!c.canDictate, 'noMic'), active: c.dictating },
    { id: 'recentDir', separatorBefore: true, shortcut: 'Ctrl+G', disabled: off(!c.hasTerminal, 'noTerminal') },
    { id: 'recentCmd', shortcut: 'Ctrl+Alt+R', disabled: off(!c.hasTerminal, 'noTerminal') },
  ];
}

/**
 * Komut işaretçilerinden (arabellek satır numaraları) görünümün üstüne göre bir sonraki hedef satırı seçer.
 * `prev`: görünüm üstünden önceki en yakın komut; `next`: sonraki en yakın komut. Hedef yoksa null
 * (`next` için null = en alta in). `viewportY`: görünür bölgenin ilk arabellek satırı.
 */
export function pickCommandLine(lines: readonly number[], viewportY: number, dir: 'prev' | 'next'): number | null {
  const sorted = [...new Set(lines.filter((n) => Number.isFinite(n) && n >= 0))].sort((a, b) => a - b);
  if (dir === 'prev') {
    for (let i = sorted.length - 1; i >= 0; i--) if (sorted[i] < viewportY) return sorted[i];
    return null;
  }
  for (const n of sorted) if (n > viewportY) return n;
  return null;
}

/** Ajanın çalıştırdığı son komutlar (yeniden eskiye, yinelenenler atılır). Yalnız tek satırlı ve makul uzunluktaki komutlar. */
export function recentCommands(chats: readonly AiSession[], max = 8): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  // En yeni sohbet önce; sohbet içinde sondan başa (ileti ve araç çağrısı sırası ters)
  const ordered = [...chats].sort((x, y) => y.updatedAt - x.updatedAt);
  for (const s of ordered) {
    for (const m of [...s.messages].reverse()) {
      for (const c of [...(m.tools ?? [])].reverse()) {
        const v = typeof c.input?.command === 'string' ? c.input.command.trim() : '';
        if (!v || v.length > 500 || /[\r\n\0]/.test(v) || seen.has(v)) continue;
        seen.add(v);
        out.push(v);
        if (out.length >= max) return out;
      }
    }
  }
  return out;
}

const CTRL = /[\u0000-\u001f\u007f]/;

/**
 * Seçilen klasöre geçiş komutu (kabuğa göre). Denetim karakteri içeren yol (komut enjeksiyonu) reddedilir → null.
 * cmd: `cd /d "…"` (sürücü değiştirir); PowerShell: tek tırnaklı `Set-Location -LiteralPath`; diğerleri (bash/zsh…): `cd -- '…'`.
 */
export function cdCommand(shell: string, dir: string): string | null {
  if (typeof dir !== 'string' || !dir.trim() || dir.length > 1024 || CTRL.test(dir)) return null;
  const id = shell.toLowerCase();
  if (id === 'cmd') return dir.includes('"') ? null : `cd /d "${dir}"`;
  if (id === 'powershell' || id === 'winps' || id === 'pwsh' || id.startsWith('powershell')) return `Set-Location -LiteralPath '${dir.replace(/'/g, "''")}'`;
  return `cd -- '${dir.replace(/'/g, `'\\''`)}'`;
}

/** Terminalde çalıştırılacak seçili metni temizler: baştaki/sondaki boşluk ve satır sonları atılır; boş ya da çok uzunsa null. */
export function selectionToCommand(sel: string, max = 4000): string | null {
  const v = sel.replace(/\r\n?/g, '\n').replace(/^\s+|\s+$/g, '');
  if (!v || v.length > max || v.includes('\0')) return null;
  return v;
}

// ---- Komut bloğu menüsü (Terminal paneli ve Agent Window terminali ortak) ----
export type BlockMode = 'copy' | 'html' | 'save';
export type BlockWhich = 'last' | 'view';
export interface BlockMenuItem { id: `${BlockMode}:${BlockWhich}`; mode: BlockMode; which: BlockWhich; separatorBefore?: boolean; disabled?: 'noTerminal' }

/** Son / görünümdeki komutun çıktısı için 6 işlem: kopyala, renkli HTML kopyala, dosyaya kaydet. Terminal (gerçek/PTY) yoksa pasif. */
export function buildBlockMenu(c: { hasTerminal: boolean }): BlockMenuItem[] {
  const out: BlockMenuItem[] = [];
  for (const which of ['last', 'view'] as const) {
    for (const mode of ['copy', 'html', 'save'] as const) {
      out.push({ id: `${mode}:${which}`, mode, which, separatorBefore: which === 'view' && mode === 'copy' ? true : undefined, disabled: c.hasTerminal ? undefined : 'noTerminal' });
    }
  }
  return out;
}

/** Komutu yeniden çalıştırma satırları (son / görünümdeki). Terminal yoksa pasif. */
export interface RerunMenuItem { id: `rerun:${BlockWhich}`; which: BlockWhich; separatorBefore?: boolean; disabled?: 'noTerminal' }
export function buildRerunMenu(c: { hasTerminal: boolean }): RerunMenuItem[] {
  return (['last', 'view'] as const).map((which) => ({ id: `rerun:${which}` as const, which, separatorBefore: which === 'last' ? true : undefined, disabled: c.hasTerminal ? undefined : 'noTerminal' as const }));
}
export const rerunLabelKey = (which: BlockWhich) => (which === 'last' ? 'tbRerunLast' : 'tbRerunView') as 'tbRerunLast' | 'tbRerunView';

/** Menü satırının metin anahtarı (uiTextTerm.ts `tb*` ve uiTextShellInt.ts `ts*`). */
export const blockLabelKey = (mode: BlockMode, which: BlockWhich) =>
  (which === 'last' ? (mode === 'copy' ? 'tbCopyLast' : mode === 'html' ? 'tsCopyHtmlLast' : 'tbSaveLast') : (mode === 'copy' ? 'tbCopyView' : mode === 'html' ? 'tsCopyHtmlView' : 'tbSaveView')) as
  'tbCopyLast' | 'tsCopyHtmlLast' | 'tbSaveLast' | 'tbCopyView' | 'tsCopyHtmlView' | 'tbSaveView';
