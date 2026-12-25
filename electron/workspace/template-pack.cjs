'use strict';
// Şablon paketi (yerel dosyadan içe aktarma): { format:'nova-template', version:1, title, files:{ 'göreli/yol': 'metin' } }.
// Barındırma/mağaza yok: paket kullanıcının kendi seçtiği .json dosyasıdır; ağ erişimi, komut çalıştırma, bağımlılık kurulumu yok.
// Güvenlik: sıkı sınırlar + yol doğrulaması (göreli, ".." yok, .git yok, Windows aygıt adı yok, büyük/küçük harf çakışması yok), yalnız metin.
// Paket içeriği güvenilmez veridir: dosyalar 'wx' ile yazılır; oluşan klasör hata olursa geri silinir. Kural: docs/brain/actions/templates.md
const fs = require('fs');
const path = require('path');

const MAX_FILES = 200;
const MAX_FILE = 256 * 1024;
const MAX_TOTAL = 2 * 1024 * 1024;
const MAX_PACK = 3 * 1024 * 1024; // JSON dosyası (kaçış karakterleri payı)
const SEG_RE = /^[^\u0000-\u001f<>:"|?*\\/]{1,100}$/;
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Göreli yol güvenli mi (eğik çizgiyle ayrılmış bileşenler). */
function validRel(rel) {
  if (typeof rel !== 'string' || !rel || rel.length > 200 || rel.startsWith('/')) return false;
  const segs = rel.split('/');
  return segs.every((s) => SEG_RE.test(s) && s !== '.' && s !== '..' && !RESERVED.test(s) && !/[. ]$/.test(s) && s.toLowerCase() !== '.git');
}

/** JSON metnini doğrular. -> { ok:true, title, files:[{path, text, size}] } | { ok:false, error } */
function parsePack(raw) {
  if (typeof raw !== 'string' || raw.length > MAX_PACK) return { ok: false, error: 'too-large' };
  let j;
  try { j = JSON.parse(raw); } catch { return { ok: false, error: 'bad-json' }; }
  if (!j || typeof j !== 'object' || j.format !== 'nova-template' || j.version !== 1) return { ok: false, error: 'bad-format' };
  const title = typeof j.title === 'string' ? j.title.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 80) : '';
  if (!title) return { ok: false, error: 'bad-format' };
  if (!j.files || typeof j.files !== 'object' || Array.isArray(j.files)) return { ok: false, error: 'bad-format' };
  const names = Object.keys(j.files);
  if (!names.length) return { ok: false, error: 'empty' };
  if (names.length > MAX_FILES) return { ok: false, error: 'too-many' };
  const seen = new Set();
  const files = [];
  let total = 0;
  for (const rel of names) {
    const body = j.files[rel];
    if (!validRel(rel)) return { ok: false, error: 'bad-path' };
    const key = rel.toLowerCase();
    if (seen.has(key)) return { ok: false, error: 'bad-path' };
    seen.add(key);
    if (typeof body !== 'string' || body.includes('\u0000')) return { ok: false, error: 'bad-content' };
    const size = Buffer.byteLength(body, 'utf8');
    total += size;
    if (size > MAX_FILE || total > MAX_TOTAL) return { ok: false, error: 'too-large' };
    files.push({ path: rel, text: body, size });
  }
  // dosya ile klasör çakışması (a ve a/b)
  for (const f of files) {
    const parts = f.path.toLowerCase().split('/');
    for (let i = 1; i < parts.length; i++) if (seen.has(parts.slice(0, i).join('/'))) return { ok: false, error: 'bad-path' };
  }
  return { ok: true, title, files };
}

/** Paketi hedef klasöre yazar (klasör yoksa oluşturulur, dosyaların üzerine yazılmaz). Hata olursa bu çağrının oluşturduğu klasör silinir. */
async function writePack(pack, target, name) {
  const root = path.resolve(target);
  await fs.promises.mkdir(root); // var olan klasörde EEXIST
  try {
    for (const f of pack.files) {
      const full = path.resolve(root, ...f.path.split('/'));
      if (!full.startsWith(root + path.sep)) throw new Error('path-escape');
      await fs.promises.mkdir(path.dirname(full), { recursive: true });
      await fs.promises.writeFile(full, f.text.replace(/\{\{name\}\}/g, name), { flag: 'wx' });
    }
  } catch (e) {
    await fs.promises.rm(root, { recursive: true, force: true }).catch(() => {});
    throw e;
  }
  return { files: pack.files.length };
}

module.exports = { parsePack, writePack, validRel, MAX_FILES, MAX_FILE, MAX_TOTAL, MAX_PACK };
