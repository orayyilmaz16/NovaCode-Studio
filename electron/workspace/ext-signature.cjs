'use strict';
// Eklenti imzası: doğrulama + imzalama çekirdeği (tek kaynak). Ana süreç (ext-sandbox.cjs) ve çevrimdışı araç (scripts/nova-ext.mjs) bunu kullanır.
// Tasarım ve kurucu kararları: docs/brain/details/eklenti-imza-magaza-tasarimi.md (24.12.2026). Yeni bağımlılık yok: yalnız Node `crypto`/`fs`.
// Paket = eklenti klasörü; `SIGNATURE.json` dosya listesi + SHA-256 özetlerini taşır ve Ed25519 ile imzalanır. İmza "kim yayımladı ve değişti mi"
// sorusunu yanıtlar; zararsızlık garantisi DEĞİLDİR (zararı izin modeli + yalıtım sınırlar).
// Doğrulama sırası (nottaki 1-7): sınırlar → ayrıştırma (katı şema) → dosya özetleri + "listede olmayan dosya yok" → anahtar parmak izi (+güvenilen küme)
// → Ed25519 imzası → (iptal listesi: mağaza ertelendi, yok) → sürüm düşürme / minAppVersion. Biri başarısızsa eklenti ÇALIŞMAZ.
// Özel anahtar bu modüle yalnız `signPackage` çağrısında (çevrimdışı araç) girer; ana süreç yalnız doğrular ve hiçbir anahtar saklamaz/loglamaz.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const SIGNATURE_FILE = 'SIGNATURE.json';
const SIGNATURE_VERSION = 1;
const DOMAIN = 'nova-ext-signature-v1\0'; // alan ayrımı: bu imza başka amaçlı bir Ed25519 imzası olarak kullanılamaz
const LIMITS = { sigBytes: 32 * 1024, maxFiles: 64, maxFileBytes: 1024 * 1024, maxTotalBytes: 4 * 1024 * 1024, maxDepth: 6, maxPathLen: 120, maxPublisher: 60 };
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const VERSION_RE = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
const HEX64_RE = /^[0-9a-f]{64}$/;
const SEG_RE = /^[A-Za-z0-9_@][A-Za-z0-9_.@+-]{0,63}$/;
const WIN_RESERVED_RE = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i;
const PUBLISHER_RE = /^[\p{L}\p{N}][\p{L}\p{N} ._@+-]{0,59}$/u; // bidi/denetim karakterleri (Cf/Cc) sınıfta yok
const SIGNED_AT_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const SPKI_ED25519_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');
const SIG_KEYS = ['files', 'keyId', 'minAppVersion', 'name', 'publicKey', 'publisher', 'signature', 'signedAt', 'v', 'version'];

class SigError extends Error { constructor(code) { super(code); this.code = code; } }
const fail = (code) => ({ ok: false, code });

// ---------- kanonik JSON ----------
/** Anahtarlar sıralı, boşluksuz; yalnız null/bool/dize/güvenli tamsayı/dizi/düz nesne. Başka tür = hata (belirsiz serileştirme yok). */
function canonicalJson(v, depth = 0) {
  if (depth > 8) throw new TypeError('canonical: depth');
  if (v === null || typeof v === 'boolean' || typeof v === 'string') return JSON.stringify(v);
  if (typeof v === 'number') { if (!Number.isSafeInteger(v)) throw new TypeError('canonical: number'); return String(v); }
  if (Array.isArray(v)) return `[${v.map((x) => canonicalJson(x, depth + 1)).join(',')}]`;
  if (typeof v === 'object' && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null)) {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k], depth + 1)}`).join(',')}}`;
  }
  throw new TypeError('canonical: type');
}

// ---------- yol ve sürüm yardımcıları ----------
/** Paket içi göreli yol: `/` ayraçlı, `..`/mutlak/sürücü/ters bölü/NUL/ADS yok, sınırlı derinlik ve uzunluk. */
function isSafeRelPath(p) {
  if (typeof p !== 'string' || !p || p.length > LIMITS.maxPathLen) return false;
  if (p.includes('\\') || p.includes('\0') || p.startsWith('/') || /^[A-Za-z]:/.test(p)) return false;
  const segs = p.split('/');
  if (segs.length > LIMITS.maxDepth) return false;
  return segs.every((s) => SEG_RE.test(s) && !s.endsWith('.') && !WIN_RESERVED_RE.test(s));
}
const parseVer = (v) => (typeof v === 'string' && VERSION_RE.test(v) ? v.split('.').map(Number) : null);
/** a<b → -1, eşit → 0, a>b → 1; geçersiz sürüm → null. */
function compareVersions(a, b) {
  const x = parseVer(a); const y = parseVer(b);
  if (!x || !y) return null;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const b64Strict = (s, bytes) => {
  if (typeof s !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(s)) return null;
  const b = Buffer.from(s, 'base64');
  return b.length === bytes && b.toString('base64') === s ? b : null;
};

// ---------- SIGNATURE.json katı şeması ----------
/** Ham metin → { ok, doc } | { ok:false, code }. Bilinmeyen/eksik anahtar, yanlış tür ya da biçim = ret. */
function parseSignature(text) {
  if (typeof text !== 'string' || Buffer.byteLength(text, 'utf8') > LIMITS.sigBytes) return fail('sig-too-large');
  let raw;
  try { raw = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return fail('sig-json'); }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fail('sig-schema');
  const keys = Object.keys(raw).sort();
  if (keys.length !== SIG_KEYS.length || keys.some((k, i) => k !== SIG_KEYS[i])) return fail('sig-schema');
  if (raw.v !== SIGNATURE_VERSION) return fail('sig-schema');
  if (typeof raw.name !== 'string' || !NAME_RE.test(raw.name)) return fail('sig-schema');
  if (!parseVer(raw.version) || !parseVer(raw.minAppVersion)) return fail('sig-schema');
  if (typeof raw.publisher !== 'string' || !PUBLISHER_RE.test(raw.publisher)) return fail('sig-schema');
  if (typeof raw.keyId !== 'string' || !HEX64_RE.test(raw.keyId)) return fail('sig-schema');
  if (!b64Strict(raw.publicKey, 32) || !b64Strict(raw.signature, 64)) return fail('sig-schema');
  if (typeof raw.signedAt !== 'string' || !SIGNED_AT_RE.test(raw.signedAt) || Number.isNaN(Date.parse(raw.signedAt))) return fail('sig-schema');
  const f = raw.files;
  if (!f || typeof f !== 'object' || Array.isArray(f)) return fail('sig-schema');
  const names = Object.keys(f);
  if (!names.length || names.length > LIMITS.maxFiles) return fail('sig-schema');
  const seen = new Set();
  const files = Object.create(null);
  for (const n of names) {
    if (!isSafeRelPath(n)) return fail('path-unsafe');
    const low = n.toLowerCase();
    if (low === SIGNATURE_FILE.toLowerCase() || seen.has(low)) return fail('path-unsafe'); // büyük/küçük harf çakışması Windows/macOS'ta aynı dosyadır
    seen.add(low);
    if (typeof f[n] !== 'string' || !HEX64_RE.test(f[n])) return fail('sig-schema');
    files[n] = f[n];
  }
  return { ok: true, doc: { v: raw.v, name: raw.name, version: raw.version, publisher: raw.publisher, keyId: raw.keyId, publicKey: raw.publicKey, signedAt: raw.signedAt, minAppVersion: raw.minAppVersion, files, signature: raw.signature } };
}

/** İmzalanan bayt dizisi: alan ayrımı + `signature` hariç belgenin kanonik JSON'u. */
function signedBytes(doc) {
  const body = { ...doc };
  delete body.signature;
  return Buffer.concat([Buffer.from(DOMAIN, 'utf8'), Buffer.from(canonicalJson(body), 'utf8')]);
}
const publicKeyObject = (raw32) => crypto.createPublicKey({ key: Buffer.concat([SPKI_ED25519_PREFIX, raw32]), format: 'der', type: 'spki' });
const keyIdOf = (raw32) => sha256(raw32);

// ---------- klasör gezintisi ----------
/** Paket dosyalarını (SIGNATURE.json hariç) listeler: sembolik bağ/junction ve özel dosya türü reddedilir, sayı/boyut sınırlıdır. */
function collectFiles(rootReal) {
  const out = [];
  let total = 0;
  let sigFile = false;
  const walk = (abs, rel, depth) => {
    if (depth > LIMITS.maxDepth) throw new SigError('too-deep');
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const relPath = rel ? `${rel}/${e.name}` : e.name;
      const full = path.join(abs, e.name);
      const st = fs.lstatSync(full);
      if (st.isSymbolicLink()) throw new SigError('link');
      if (st.isDirectory()) { walk(full, relPath, depth + 1); continue; }
      if (!st.isFile()) throw new SigError('bad-file-type');
      if (!rel && e.name === SIGNATURE_FILE) { sigFile = true; continue; }
      if (out.length >= LIMITS.maxFiles) throw new SigError('too-many-files');
      if (st.size > LIMITS.maxFileBytes) throw new SigError('too-large');
      total += st.size;
      if (total > LIMITS.maxTotalBytes) throw new SigError('too-large');
      out.push({ rel: relPath, abs: full, size: st.size });
    }
  };
  walk(rootReal, '', 0);
  out.sort((a, b) => (a.rel < b.rel ? -1 : a.rel > b.rel ? 1 : 0));
  return { files: out, sigFile };
}

const lowerIfWin = (p) => (process.platform === 'win32' ? p.toLowerCase() : p);
/** Dosyayı tek seferde okur (bellek: ≤ maxFileBytes); sembolik bağ/özel tür/boyut aşımı reddedilir; gerçek yol = beklenen yol. */
function readPackageFile(abs, maxBytes) {
  let st;
  try { st = fs.lstatSync(abs); } catch { throw new SigError('file-missing'); }
  if (st.isSymbolicLink() || !st.isFile()) throw new SigError('link');
  let real;
  try { real = fs.realpathSync(abs); } catch { throw new SigError('file-missing'); }
  if (lowerIfWin(real) !== lowerIfWin(abs)) throw new SigError('link');
  if (st.size > maxBytes) throw new SigError('too-large');
  const buf = fs.readFileSync(abs);
  if (buf.length > maxBytes) throw new SigError('too-large');
  return buf;
}

const rootOf = (dir) => {
  let real;
  try { real = fs.realpathSync(dir); } catch { throw new SigError('missing'); }
  if (!fs.statSync(real).isDirectory()) throw new SigError('missing');
  return real;
};

/** Klasörde imza dosyası var mı (yoksa eklenti "geliştirici modu"dur). Sembolik bağ olan SIGNATURE.json "var" sayılır ve doğrulamada reddedilir. */
function hasSignature(dir) {
  try { fs.lstatSync(path.join(dir, SIGNATURE_FILE)); return true; } catch { return false; }
}

/**
 * Paketi doğrular. opts: { appVersion?, installedVersion?, trustedKeyIds? }.
 * Dönüş: { ok:true, info:{ name, version, publisher, keyId, signedAt, minAppVersion, fileCount, pkgDigest } } | { ok:false, code }.
 * Kodlar: missing, link, bad-file-type, too-many-files, too-large, too-deep, no-signature, sig-too-large, sig-json, sig-schema, path-unsafe, file-missing,
 * file-extra, file-mismatch, manifest-mismatch, bad-key, untrusted-key, sig-invalid, downgrade, app-too-old.
 */
function verifyPackage(dir, opts = {}) {
  try {
    const rootReal = rootOf(dir);
    // 1) sınırlar + tür denetimi
    const { files: actual, sigFile } = collectFiles(rootReal);
    if (!sigFile) return fail('no-signature');
    // 2) imzayı ayrıştır (katı şema)
    let sigBuf;
    try { sigBuf = readPackageFile(path.join(rootReal, SIGNATURE_FILE), LIMITS.sigBytes); } catch (e) { return fail(e instanceof SigError && e.code === 'too-large' ? 'sig-too-large' : e instanceof SigError ? e.code : 'read'); }
    const sigText = sigBuf.toString('utf8');
    const parsed = parseSignature(sigText);
    if (!parsed.ok) return parsed;
    const doc = parsed.doc;
    // 3) listede olmayan dosya yok + her dosyanın özeti
    const listed = Object.keys(doc.files);
    const actualSet = new Set(actual.map((f) => f.rel));
    for (const f of actual) if (!Object.prototype.hasOwnProperty.call(doc.files, f.rel)) return fail('file-extra');
    for (const n of listed) if (!actualSet.has(n)) return fail('file-missing');
    let manifestBuf = null;
    for (const f of actual) {
      const buf = readPackageFile(f.abs, LIMITS.maxFileBytes);
      if (sha256(buf) !== doc.files[f.rel]) return fail('file-mismatch');
      if (f.rel === 'extension.json') manifestBuf = buf;
    }
    if (!manifestBuf) return fail('manifest-mismatch');
    let manifest;
    try { manifest = JSON.parse(manifestBuf.toString('utf8').replace(/^\uFEFF/, '')); } catch { return fail('manifest-mismatch'); }
    if (!manifest || typeof manifest !== 'object' || manifest.name !== doc.name || manifest.version !== doc.version) return fail('manifest-mismatch');
    if (typeof manifest.main !== 'string' || !Object.prototype.hasOwnProperty.call(doc.files, manifest.main)) return fail('manifest-mismatch');
    // 4) anahtar parmak izi (+ varsa güvenilen küme)
    const raw = b64Strict(doc.publicKey, 32);
    if (!raw || keyIdOf(raw) !== doc.keyId || raw.equals(Buffer.alloc(32))) return fail('bad-key');
    if (Array.isArray(opts.trustedKeyIds) && !opts.trustedKeyIds.includes(doc.keyId)) return fail('untrusted-key');
    // 5) Ed25519 imzası
    let valid = false;
    try { valid = crypto.verify(null, signedBytes(doc), publicKeyObject(raw), b64Strict(doc.signature, 64)); } catch { valid = false; }
    if (!valid) return fail('sig-invalid');
    // 6) iptal listesi: mağaza ertelendi (kurucu kararı 24.12.2026), burada yok
    // 7) sürüm düşürme ve uygulama sürümü
    if (opts.installedVersion !== undefined && opts.installedVersion !== null) {
      const c = compareVersions(doc.version, opts.installedVersion);
      if (c !== null && c < 0) return fail('downgrade');
    }
    if (opts.appVersion) {
      const c = compareVersions(opts.appVersion, doc.minAppVersion);
      if (c !== null && c < 0) return fail('app-too-old');
    }
    return { ok: true, info: { name: doc.name, version: doc.version, publisher: doc.publisher, keyId: doc.keyId, signedAt: doc.signedAt, minAppVersion: doc.minAppVersion, fileCount: listed.length, pkgDigest: sha256(Buffer.from(canonicalJson(doc), 'utf8')) } };
  } catch (err) {
    return fail(err instanceof SigError ? err.code : 'read');
  }
}

// ---------- imzalama (yalnız çevrimdışı araç; ana süreç bunu ÇAĞIRMAZ) ----------
/** Yeni Ed25519 anahtar çifti: özel anahtar PKCS#8 PEM (çağıran yalnız kullanıcının seçtiği dosyaya yazar), keyId = genel anahtarın SHA-256 parmak izi. */
function generateKeyPair() {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
  const raw = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32);
  return { privateKeyPem: privateKey.export({ type: 'pkcs8', format: 'pem' }), keyId: keyIdOf(raw) };
}

function loadPrivateKey(pem) {
  let key;
  try { key = crypto.createPrivateKey(pem); } catch { throw new SigError('bad-private-key'); }
  if (key.asymmetricKeyType !== 'ed25519') throw new SigError('bad-private-key');
  const raw = crypto.createPublicKey(key).export({ format: 'der', type: 'spki' }).subarray(-32);
  return { key, raw };
}

/** Klasörü imzalar ve `SIGNATURE.json` yazar. Dönüş: { doc, keyId }. Hatalar SigError (code) olarak fırlar. */
function signPackage(dir, privateKeyPem, o = {}) {
  const rootReal = rootOf(dir);
  const publisher = o.publisher;
  if (typeof publisher !== 'string' || !PUBLISHER_RE.test(publisher)) throw new SigError('bad-publisher');
  const minAppVersion = o.minAppVersion || '1.0.0';
  if (!parseVer(minAppVersion)) throw new SigError('bad-min-app');
  const when = o.signedAt instanceof Date ? o.signedAt : new Date();
  const signedAt = when.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const { files: actual } = collectFiles(rootReal);
  if (!actual.length) throw new SigError('no-files');
  const files = {};
  let manifestBuf = null;
  for (const f of actual) {
    if (!isSafeRelPath(f.rel)) throw new SigError('path-unsafe');
    const buf = readPackageFile(f.abs, LIMITS.maxFileBytes);
    files[f.rel] = sha256(buf);
    if (f.rel === 'extension.json') manifestBuf = buf;
  }
  if (!manifestBuf) throw new SigError('manifest-mismatch');
  let manifest;
  try { manifest = JSON.parse(manifestBuf.toString('utf8').replace(/^\uFEFF/, '')); } catch { throw new SigError('manifest-mismatch'); }
  if (!manifest || typeof manifest.name !== 'string' || !NAME_RE.test(manifest.name) || !parseVer(manifest.version)) throw new SigError('manifest-mismatch');
  if (typeof manifest.main !== 'string' || !Object.prototype.hasOwnProperty.call(files, manifest.main)) throw new SigError('manifest-mismatch');
  const { key, raw } = loadPrivateKey(privateKeyPem);
  const doc = { v: SIGNATURE_VERSION, name: manifest.name, version: manifest.version, publisher, keyId: keyIdOf(raw), publicKey: raw.toString('base64'), signedAt, minAppVersion, files };
  doc.signature = crypto.sign(null, signedBytes(doc), key).toString('base64');
  fs.writeFileSync(path.join(rootReal, SIGNATURE_FILE), JSON.stringify(doc, null, 2) + '\n');
  const check = verifyPackage(rootReal);
  if (!check.ok) throw new SigError(check.code);
  return { doc, keyId: doc.keyId };
}

module.exports = {
  SIGNATURE_FILE, SIGNATURE_VERSION, LIMITS, NAME_RE, VERSION_RE, SigError,
  canonicalJson, isSafeRelPath, compareVersions, parseSignature, signedBytes, hasSignature, verifyPackage,
  generateKeyPair, signPackage, loadPrivateKey, keyIdOf
};
