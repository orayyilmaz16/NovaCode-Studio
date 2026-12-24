// "Başarısız komutun çıktısını yapay zekâya sor": göndermeden önce neyin gideceğini hesaplar (saf mantık). Gönderim yalnız kullanıcı AÇIK ONAY verirse yapılır (TerminalAskDialog).
// KVKK: veri = komut satırı + çıktının son 200 satırı (parola/anahtar/yol içerebilir); amaç = hatayı açıklatmak; hukuki sebep = kullanıcının açık eylemi (onay penceresi);
// saklama yok (bellekte, loga/diske yazılmaz); alıcı = yalnız yerel Ollama (bu bilgisayar). Model adı bulut ise (":cloud") çıktı internete gider: pencere bunu ayrıca uyarır.
// Çalışma klasörü yolu, kullanıcı adı ve ortam bilgisi EKLENMEZ. Test: scripts/tests/terminal-osc.test.cjs
import { looksSensitive } from './terminalExport';

export const ASK_MAX_LINES = 200;
export const ASK_MAX_LINE_CHARS = 500;
export const ASK_MAX_CHARS = 12_000;
const MAX_COMMAND = 1000;

export interface Limited { text: string; lines: number; cut: boolean }

/** Çıktının son `maxLines` satırı; satırlar ASK_MAX_LINE_CHARS'a, toplam ASK_MAX_CHARS'a (sondan) kırpılır. `cut`: bir şey atıldı. */
export function limitOutput(output: string, maxLines = ASK_MAX_LINES): Limited {
  const all = output.replace(/\r\n?/g, '\n').replace(/\u0000/g, '').split('\n');
  let cut = false;
  let rows = all;
  if (rows.length > maxLines) { rows = rows.slice(-maxLines); cut = true; }
  rows = rows.map((r) => { const t = r.replace(/\s+$/, ''); if (t.length > ASK_MAX_LINE_CHARS) { cut = true; return t.slice(0, ASK_MAX_LINE_CHARS - 1) + '…'; } return t; });
  let text = rows.join('\n');
  if (text.length > ASK_MAX_CHARS) { text = text.slice(text.length - ASK_MAX_CHARS); text = text.slice(text.indexOf('\n') + 1); cut = true; }
  return { text, lines: text ? text.split('\n').length : 0, cut };
}

export interface AskInput {
  command: string;
  output: string;
  exit: number;
  /** Kabuk adı (ör. PowerShell); yol/kullanıcı bilgisi içermez. */
  shell: string;
  /** Yerelleştirilmiş sabit metinler (sözlükten): {code} ve {shell} yer tutucuları doldurulur. */
  intro: string; cmdLabel: string; outLabel: string;
}
export interface AskPayload {
  /** Yapay zekâya gidecek tam metin (önizleme de bunu gösterir). */
  text: string;
  command: string;
  output: string;
  lines: number;
  cut: boolean;
  sensitive: boolean;
  exit: number;
}

export function buildAskPayload(a: AskInput): AskPayload {
  const command = a.command.replace(/\r\n?/g, '\n').replace(/\u0000/g, '').trim().slice(0, MAX_COMMAND);
  const lim = limitOutput(a.output);
  const intro = a.intro.replace('{code}', String(a.exit)).replace('{shell}', a.shell);
  const text = `${intro}\n\n${a.cmdLabel}\n${command || '-'}\n\n${a.outLabel}\n${lim.text || '-'}`;
  return { text, command, output: lim.text, lines: lim.lines, cut: lim.cut, sensitive: looksSensitive(command + '\n' + lim.text), exit: a.exit };
}

export type Recipient = { kind: 'local' | 'cloud'; model: string };

/** Sohbet modelinin kime gittiğini söyler: yerel Ollama'da kurulu model → local; ":cloud"/"-cloud" ekli bulut modeli → cloud (veri internete çıkar). */
export function recipientFor(model: string): Recipient {
  const m = (model || '').trim().slice(0, 80);
  return { kind: /(?:^|[:\-_/])cloud$/i.test(m) ? 'cloud' : 'local', model: m };
}

/** Çıkış kodu ≠ 0 mı (düğme yalnız bu durumda görünür). null/undefined/0 → false. */
export const isFailure = (exit: number | null | undefined): exit is number => typeof exit === 'number' && exit !== 0;
