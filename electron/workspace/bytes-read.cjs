'use strict';
// Salt okunur ham bayt okuma (fs:readBytes, hex görünümü GR7): dosyanın yalnız istenen küçük penceresini (en çok MAX_BYTES) okur.
// Yol doğrulaması çağıranda (fs-ipc.cjs); burada yalnız sayısal girdi sınırlanır. Yazma yolu yoktur. Dosya yalnız düzenli dosya olabilir.
const fs = require('fs');

const MAX_BYTES = 4096;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/** @returns {Promise<{ success: true, size: number, start: number, b64: string } | { success: false, error: string }>} */
async function readBytes(filePath, offsetRaw, lengthRaw) {
  let fh;
  try {
    fh = await fs.promises.open(filePath, 'r');
    const st = await fh.stat();
    if (!st.isFile()) return { success: false, error: 'not-file' };
    const size = st.size;
    const offN = Number(offsetRaw);
    const lenN = Number(lengthRaw);
    const start = clamp(Number.isFinite(offN) ? Math.floor(offN) : 0, 0, Math.max(0, size - 1));
    const len = clamp(Number.isFinite(lenN) ? Math.floor(lenN) : MAX_BYTES, 1, MAX_BYTES);
    const buf = Buffer.alloc(Math.min(len, Math.max(0, size - start)));
    const { bytesRead } = buf.length ? await fh.read(buf, 0, buf.length, start) : { bytesRead: 0 };
    return { success: true, size, start, b64: buf.subarray(0, bytesRead).toString('base64') };
  } catch {
    return { success: false, error: 'read-failed' };
  } finally {
    if (fh) await fh.close().catch(() => undefined);
  }
}

module.exports = { readBytes, MAX_BYTES };
