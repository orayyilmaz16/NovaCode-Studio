// Terminal çıktısındaki bağlantılar (yol:satır:sütun ve adresler). Mantıksal satır (sarılmış parçalar birleşik) üzerinde aranır;
// bu yüzden terminal genişliğinde bölünen uzun yol da bağlantı olur ve aralık birden çok satıra yayılabilir. Konumlar HÜCRE bazlıdır
// (geniş karakterlerden sonra gelen bağlantı kaymaz). Saf işlev: xterm yok; PtyView ILink'e çevirir. Test: scripts/tests/terminal-blocks.test.cjs
import { toBufferPos, type LogicalLine } from './terminalSearch';

export const FILE_RE = /((?:[A-Za-z]:)?[\w.\\/@~-]+\.[A-Za-z0-9]{1,8}):(\d+)(?::(\d+))?/g;
export const URL_RE = /https?:\/\/[^\s'")>\]]+/g;

export interface LinkSpec {
  kind: 'url' | 'file';
  text: string;
  /** Dosya bağlantısı: yol ve satır numarası. */
  path?: string;
  line?: number;
  /** xterm ILink aralığı: 1 tabanlı sütun ve satır; son sütun dahil. */
  start: { x: number; y: number };
  end: { x: number; y: number };
}

function range(l: LogicalLine, offset: number, len: number): Pick<LinkSpec, 'start' | 'end'> {
  const s = toBufferPos(l, offset);
  let e = offset + len - 1;
  while (e > offset && l.cw && l.cw[e] === 0) e--; // vekil çiftin / birleşik işaretin devamı
  const en = toBufferPos(l, e);
  return { start: { x: s.col + 1, y: s.row + 1 }, end: { x: en.col + Math.max(l.cw?.[e] ?? 1, 1), y: en.row + 1 } };
}

/** Mantıksal satırdaki tüm adres ve dosya:satır bağlantıları (en çok `max`). */
export function findLinks(l: LogicalLine, max = 50): LinkSpec[] {
  const out: LinkSpec[] = [];
  if (!l.text) return out;
  const urls: [number, number][] = [];
  for (const m of l.text.matchAll(URL_RE)) {
    if (out.length >= max) return out;
    urls.push([m.index!, m.index! + m[0].length]);
    out.push({ kind: 'url', text: m[0], ...range(l, m.index!, m[0].length) });
  }
  for (const m of l.text.matchAll(FILE_RE)) {
    if (out.length >= max) return out;
    if (/^https?:/i.test(m[1]) || urls.some(([a, b]) => m.index! >= a && m.index! < b)) continue; // adresin içindeki "x.js:3" ayrı dosya bağlantısı olmaz
    out.push({ kind: 'file', text: m[0], path: m[1], line: Number(m[2]), ...range(l, m.index!, m[0].length) });
  }
  return out;
}

/** Bağlantı `y` (1 tabanlı) satırına değiyor mu (çok satırlı aralık için). */
export const linkTouchesRow = (k: LinkSpec, y: number): boolean => k.start.y <= y && y <= k.end.y;
