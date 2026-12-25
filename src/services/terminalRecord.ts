// Terminal oturumu kaydı (asciicast v2, açık biçim; asciinema oynatıcısıyla oynar). Yalnız kullanıcı başlatırsa, yalnız ÇIKTI ("o") kaydedilir
// (yazılan tuşlar kaydedilmez), bellekte tutulur; durdurunca sırlar maskelenir (secretMask) ve dosya yalnız kullanıcının seçtiği yere yazılır.
// KVKK: veri cihazdan çıkmaz, saklama = kullanıcının kaydettiği dosya; kayıt başlamadan hiçbir şey toplanmaz.
// Kural: docs/brain/actions/terminal.md (Oturum kaydı)
import { maskSecrets } from './secretMask';

export const REC_MAX_BYTES = 5 * 1024 * 1024;
export const REC_MAX_EVENTS = 100_000;

export class TerminalRecorder {
  private ev: { t: number; d: string }[] = [];
  private bytes = 0;
  private t0: number;
  full = false;
  constructor(now: number) { this.t0 = now; }
  push(data: string, now: number): void {
    if (this.full || !data) return;
    this.bytes += data.length;
    if (this.bytes > REC_MAX_BYTES || this.ev.length >= REC_MAX_EVENTS) { this.full = true; return; }
    this.ev.push({ t: Math.max(0, now - this.t0), d: data });
  }
  get size(): number { return this.ev.length; }

  /** asciicast v2 metni + maskelenen yer sayısı. Satır sonuna kadar olan parçalar birleştirilir (sır parçalara bölünse de yakalanır). */
  finish(cols: number, rows: number, startedAtMs: number): { cast: string; masked: number } {
    const groups: { t: number; d: string }[] = [];
    for (const e of this.ev) {
      const last = groups[groups.length - 1];
      if (last && !/\n$/.test(last.d)) last.d += e.d; else groups.push({ t: e.t, d: e.d });
    }
    // Çok satırlı sırlar (özel anahtar blokları) için hepsi tek metinde maskelenir; grup başları denetim karakteriyle işaretlenir
    const joined = groups.map((g, i) => `\u0001${i}\u0001${g.d}`).join('');
    const m = maskSecrets(joined);
    const out: string[] = [JSON.stringify({ version: 2, width: Math.max(1, Math.floor(cols) || 80), height: Math.max(1, Math.floor(rows) || 24), timestamp: Math.floor(startedAtMs / 1000), title: 'NovaCode Studio terminal' })];
    const parts = m.text.split(/\u0001(\d+)\u0001/);
    for (let k = 1; k < parts.length; k += 2) {
      const g = groups[Number(parts[k])];
      const d = parts[k + 1];
      if (g && d) out.push(JSON.stringify([Math.round(g.t) / 1000, 'o', d]));
    }
    return { cast: out.join('\n') + '\n', masked: m.count };
  }
}

export function castFileName(shell: string, now: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  const safe = shell.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'terminal';
  return `${safe}-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}-${p(now.getHours())}${p(now.getMinutes())}.cast`;
}
