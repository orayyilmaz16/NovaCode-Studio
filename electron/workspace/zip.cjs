// Küçük ZIP okuyucu/yazıcı (bağımlılıksız, yalnız Node zlib): gezgin "Zip'le" ve "Zip'i çıkar" için.
// Güvenlik odaklı: zip-slip (.. , mutlak yol, sürücü harfi, NUL), bomba (öğe sayısı, toplam ve tek dosya boyutu, sıkıştırma oranı),
// şifreli/zip64/bilinmeyen yöntem reddi, sembolik bağ girdileri atlanır. Dosya sistemine yazmayı çağıran yapar; burası saf bayt işidir.
const zlib = require('zlib');

const LIMITS = { entries: 5000, total: 500 * 1024 * 1024, single: 200 * 1024 * 1024, ratio: 200 };

const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) {
  if (typeof zlib.crc32 === 'function') return zlib.crc32(buf) >>> 0;
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function dosDateTime(d = new Date()) {
  const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = (Math.max(0, d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  return { time: time & 0xffff, date: date & 0xffff };
}

/** entries: [{ name: 'a/b.txt' (ileri eğik çizgili, klasör için sonda "/"), data: Buffer }] → Buffer (ZIP). */
function createZip(entries, now = new Date()) {
  const { time, date } = dosDateTime(now);
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8');
    const isDir = e.name.endsWith('/');
    const raw = isDir ? Buffer.alloc(0) : e.data;
    const comp = isDir || raw.length === 0 ? raw : zlib.deflateRawSync(raw);
    const method = isDir || raw.length === 0 ? 0 : 8;
    const crc = isDir ? 0 : crc32(raw);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(method, 8);
    lh.writeUInt16LE(time, 10); lh.writeUInt16LE(date, 12); lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(raw.length, 22);
    lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    locals.push(lh, name, comp);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8); ch.writeUInt16LE(method, 10);
    ch.writeUInt16LE(time, 12); ch.writeUInt16LE(date, 14); ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(raw.length, 24);
    ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(isDir ? 0x10 : 0, 38); ch.writeUInt32LE(offset, 42);
    centrals.push(ch, name);
    offset += lh.length + name.length + comp.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

/** Girdi adı güvenli mi: göreli, ".." yok, sürücü harfi/mutlak yok, NUL/denetim karakteri yok. Güvenliyse normalleştirilmiş ad, değilse null. */
function safeEntryName(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > 400) return null;
  if (/[\u0000-\u001f]/.test(raw)) return null;
  const n = raw.replace(/\\/g, '/');
  if (n.startsWith('/') || /^[A-Za-z]:/.test(n)) return null;
  const parts = n.split('/').filter((p, i, a) => p !== '' || i === a.length - 1);
  if (parts.some((p) => p === '..' || p === '.')) return null;
  return n;
}

/** buf → { entries: [{ name, isDir, data? }], skipped: n } ; ihlalde Error('zip-...') fırlatır. */
function readZip(buf, limits = LIMITS) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('zip-invalid');
  const count = buf.readUInt16LE(eocd + 10);
  const cdSize = buf.readUInt32LE(eocd + 12);
  const cdOff = buf.readUInt32LE(eocd + 16);
  if (count === 0xffff || cdSize === 0xffffffff || cdOff === 0xffffffff) throw new Error('zip-zip64'); // desteklenmiyor
  if (count > limits.entries) throw new Error('zip-too-many');
  if (cdOff + cdSize > buf.length) throw new Error('zip-invalid');
  const out = [];
  let skipped = 0;
  let total = 0;
  let p = cdOff;
  for (let i = 0; i < count; i++) {
    if (p + 46 > buf.length || buf.readUInt32LE(p) !== 0x02014b50) throw new Error('zip-invalid');
    const flags = buf.readUInt16LE(p + 8);
    const method = buf.readUInt16LE(p + 10);
    const crc = buf.readUInt32LE(p + 16);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28), xlen = buf.readUInt16LE(p + 30), clen = buf.readUInt16LE(p + 32);
    const extAttr = buf.readUInt32LE(p + 38);
    const lho = buf.readUInt32LE(p + 42);
    if (p + 46 + nlen > buf.length) throw new Error('zip-invalid');
    const rawName = buf.toString('utf8', p + 46, p + 46 + nlen);
    p += 46 + nlen + xlen + clen;
    if (flags & 1) throw new Error('zip-encrypted');
    const name = safeEntryName(rawName);
    if (!name) throw new Error('zip-unsafe-path'); // tek kötü girdi tüm arşivi reddettirir (kısmi çıkarma yok)
    const unixMode = (extAttr >>> 16) & 0xffff;
    if ((unixMode & 0xf000) === 0xa000) { skipped++; continue; } // sembolik bağ girdisi
    const isDir = name.endsWith('/');
    if (isDir) { out.push({ name, isDir: true }); continue; }
    if (method !== 0 && method !== 8) throw new Error('zip-method');
    if (usize > limits.single) throw new Error('zip-too-big');
    total += usize;
    if (total > limits.total) throw new Error('zip-too-big');
    if (csize > 0 && usize / csize > limits.ratio && usize > 1024 * 1024) throw new Error('zip-ratio');
    if (lho + 30 > buf.length || buf.readUInt32LE(lho) !== 0x04034b50) throw new Error('zip-invalid');
    const dataStart = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28);
    if (dataStart + csize > buf.length) throw new Error('zip-invalid');
    const comp = buf.subarray(dataStart, dataStart + csize);
    const data = method === 0 ? Buffer.from(comp) : zlib.inflateRawSync(comp, { maxOutputLength: Math.min(limits.single, usize + 1) });
    if (data.length !== usize || crc32(data) !== crc) throw new Error('zip-corrupt');
    out.push({ name, isDir: false, data });
  }
  return { entries: out, skipped };
}

module.exports = { createZip, readZip, safeEntryName, crc32, LIMITS };
