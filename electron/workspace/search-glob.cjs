// Proje aramasında dosya kapsamı: "dahil" ve "hariç" glob listeleri (virgülle ayrılır). Yalnız yol eşleştirir; dosya sistemine dokunmaz.
// Biçim (VS Code ile aynı sezgi): `*.ts` her derinlikte ad eşler, `src/**` kökten yol eşler, `docs` ya da `docs/` klasörü ve altını eşler,
// `{a,b}` seçenek, `?` tek karakter, `*` bölü dışında her şey, `**` bölü dahil her şey. Büyük/küçük harf duyarsızdır.
// ReDoS: desen uzunluğu, desen sayısı ve yıldız sayısı sınırlıdır; üretilen düzenli ifade doğrusal kalır (iç içe nicelik yok).
const MAX_PATTERNS = 100; // arama önayarları (açık sekmeler, Git ile değişenler) her dosyayı ayrı desen yazar; src/services/searchPresets.ts PRESET_MAX ile aynı
const MAX_PATTERN_LEN = 200;
const MAX_STARS = 6;

// Küme içindeki virgül ayraç sayılmaz: `*.{ts,tsx}, docs` iki desendir.
function splitList(input) {
  const parts = [];
  let cur = '';
  let depth = 0;
  for (const c of input) {
    if (c === '{') depth++;
    else if (c === '}' && depth > 0) depth--;
    if ((c === ',' && depth === 0) || c === '\n') { parts.push(cur); cur = ''; } else cur += c;
  }
  parts.push(cur);
  return parts;
}

function parseGlobList(input) {
  if (typeof input !== 'string') return [];
  const out = [];
  for (const raw of splitList(input)) {
    let p = raw.trim().replace(/\\/g, '/');
    if (!p || p.length > MAX_PATTERN_LEN || p.includes('\0')) continue;
    p = p.replace(/^\/+/, '');
    // "./ad" (başka bölü yok) kökteki o dosyayı/klasörü anlatır: işareti koru. Bölülü desenlerde "./" zaten kökten sayılır, soyulur.
    const rooted = p.startsWith('./') && !p.slice(2).replace(/\/+$/, '').includes('/') && !p.endsWith('/');
    if (!rooted) p = p.replace(/^\.\//, '');
    if (!p || p === './') continue;
    if ((p.match(/\*/g) || []).length > MAX_STARS) continue;
    if (!out.includes(p)) out.push(p);
    if (out.length >= MAX_PATTERNS) break;
  }
  return out;
}

const esc = (s) => s.replace(/[.+^$()|[\]\\{}*?]/g, '\\$&');

function globBody(p) {
  let re = '';
  let i = 0;
  let brace = false;
  while (i < p.length) {
    const c = p[i];
    if (c === '*') {
      if (p[i + 1] === '*') {
        if (p[i + 2] === '/') { re += '(?:.*/)?'; i += 3; } else { re += '.*'; i += 2; }
      } else { re += '[^/]*'; i += 1; }
    } else if (c === '?') { re += '[^/]'; i += 1; }
    else if (c === '{' && !brace && p.indexOf('}', i) > i) { re += '(?:'; brace = true; i += 1; }
    else if (c === '}' && brace) { re += ')'; brace = false; i += 1; }
    else if (c === ',' && brace) { re += '|'; i += 1; }
    else { re += esc(c); i += 1; }
  }
  if (brace) return null; // kapanmamış küme: deseni atla
  return re;
}

function compileGlob(pattern) {
  const folderOnly = pattern.endsWith('/');
  const p = folderOnly ? pattern.replace(/\/+$/, '') : pattern;
  if (!p) return null;
  const rooted = p.startsWith('./') && p.length > 2; // "./ad": yalnız kökteki ad
  const body = globBody(rooted ? p.slice(2) : p);
  if (body === null) return null;
  // Bölü yoksa her derinlikte (dosya adı ya da herhangi bir klasör adı); bölü varsa ya da "./" ile başlıyorsa kökten.
  const head = p.includes('/') ? '^' : '(?:^|/)';
  try { return new RegExp(head + body + '(?:/|$)', 'i'); } catch { return null; }
}

/** `{ include, exclude }` metinlerinden (rel: kökten göreli, '/' ayraçlı) süzgeç üretir; ikisi de boşsa null döner (süzme yok). */
function makeScopeFilter(include, exclude) {
  const inc = parseGlobList(include).map(compileGlob).filter(Boolean);
  const exc = parseGlobList(exclude).map(compileGlob).filter(Boolean);
  if (!inc.length && !exc.length) return null;
  return (rel) => {
    const r = String(rel).replace(/\\/g, '/');
    if (exc.some((re) => re.test(r))) return false;
    return !inc.length || inc.some((re) => re.test(r));
  };
}

module.exports = { parseGlobList, compileGlob, makeScopeFilter, MAX_PATTERNS, MAX_PATTERN_LEN };
