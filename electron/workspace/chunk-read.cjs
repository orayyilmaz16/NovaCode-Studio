// Büyük dosya salt okunur parça okuma (fs:readChunk): dosyanın yalnız istenen bölümünü, en çok MAX_CHUNK bayt, satır sınırına hizalı okur.
// Tüm dosyayı belleğe almaz (5 MB üstü dosyalar bu yoldan görüntülenir). Yol doğrulaması çağıranda (fs-ipc.cjs); burada yalnız sayısal girdi sınırlanır.
// Metin sınırı: parça sonu son satır sonunda ("\n") biter; satır sonu yoksa UTF-8 karakterini bölmeyecek bayta çekilir. Başlangıç "skipPartial" ile
// bir sonraki satır başına hizalanır (yüzde/sona atlamada satırın ortasına düşülmez). İkili dosya (NUL bayt) reddedilir. Yazma yolu yoktur.
const fs = require('fs');

const MAX_CHUNK = 256 * 1024;
const DEFAULT_CHUNK = 128 * 1024;
const MIN_CHUNK = 1024;

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const NL = 0x0a;

/** buf[0..end) sonunda yarım kalmış UTF-8 dizisi varsa kısaltılmış end döner. */
function utf8SafeEnd(buf, end) {
  let i = end - 1;
  let back = 0;
  while (i >= 0 && back < 3 && (buf[i] & 0xc0) === 0x80) { i--; back++; }
  if (i < 0) return end;
  const lead = buf[i];
  const need = lead >= 0xf0 ? 4 : lead >= 0xe0 ? 3 : lead >= 0xc0 ? 2 : 1;
  return end - i < need ? i : end;
}

/**
 * @param {string} filePath doğrulanmış yerel dosya yolu
 * @param {number} offsetRaw bayt konumu (sınırlanır)
 * @param {number} lengthRaw istenen bayt (MIN..MAX arası)
 * @param {{ skipPartial?: boolean }} [opts]
 * @returns {Promise<{ success: true, text: string, start: number, end: number, size: number } | { success: false, error: string }>}
 */
async function readChunk(filePath, offsetRaw, lengthRaw, opts) {
  const st = await fs.promises.stat(filePath);
  if (!st.isFile()) return { success: false, error: 'not-file' };
  const size = st.size;
  const off = Number.isFinite(offsetRaw) ? clamp(Math.floor(offsetRaw), 0, size) : 0;
  const len = Number.isFinite(lengthRaw) ? clamp(Math.floor(lengthRaw), MIN_CHUNK, MAX_CHUNK) : DEFAULT_CHUNK;
  if (off >= size) return { success: true, text: '', start: size, end: size, size };
  const skip = !!(opts && opts.skipPartial === true) && off > 0;
  const from = skip ? off - 1 : off; // bir önceki bayt: satır başında mıyız?
  const want = Math.min(len + (skip ? 1 : 0), size - from);
  const fh = await fs.promises.open(filePath, 'r');
  let buf;
  let got = 0;
  try {
    buf = Buffer.alloc(want);
    while (got < want) {
      const { bytesRead } = await fh.read(buf, got, want - got, from + got);
      if (bytesRead === 0) break;
      got += bytesRead;
    }
  } finally {
    await fh.close();
  }
  let a = 0;
  if (skip) {
    if (buf[0] === NL) a = 1; // off zaten satır başı
    else {
      const nl = buf.indexOf(NL, 1);
      a = nl >= 0 ? nl + 1 : 1; // satır sonu yoksa (dev satır) olduğu yerden başla
    }
  }
  for (let k = 0; k < 3 && a < got && (buf[a] & 0xc0) === 0x80; k++) a++; // karakter ortasına düşüldüyse atla (en çok 3 devam baytı)
  let b = got;
  const atEof = from + got >= size;
  if (!atEof) {
    const nl = buf.lastIndexOf(NL, got - 1);
    b = nl >= a ? nl + 1 : utf8SafeEnd(buf, got);
  }
  if (b < a) b = a;
  const view = buf.subarray(a, b);
  if (view.subarray(0, Math.min(view.length, 8000)).includes(0)) return { success: false, error: 'binary-file' };
  const start = from + a;
  const bom = start === 0 && view.length >= 3 && view[0] === 0xef && view[1] === 0xbb && view[2] === 0xbf;
  return { success: true, text: view.toString('utf8', bom ? 3 : 0), start, end: from + b, size };
}

module.exports = { readChunk, MAX_CHUNK, DEFAULT_CHUNK, MIN_CHUNK, utf8SafeEnd };
