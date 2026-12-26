'use strict';
// Toplu yeniden düzenleme tarifleri (G35): `.nova/recipes/*.json` = adlandırılmış bul-değiştir ayarı (`search`) ya da ajana verilecek istem (`prompt`).
// Tarif HİÇBİR ŞEY UYGULAMAZ: arama panelindeki alanları doldurur; değişiklik her zaman mevcut satır satır ÖNİZLEME + seçim + onay akışından geçer (search:replace).
// `prompt` tarifleri yalnız tıklanınca ajana gider (ajanın yazmaları yine onay/kontrol noktası kurallarına tabidir). Dosyalar depodan gelir → güvenilmeyen girdi:
// boyut/alan sınırı, tür doğrulama, regex zaten buildRe/isRiskyRegex'ten geçer (önizlemede). Yalnız okur. Test: scripts/tests/recipes.test.cjs
const fs = require('fs');
const path = require('path');

const DIR = path.join('.nova', 'recipes');
const MAX_FILES = 30;
const MAX_JSON = 8 * 1024;
const MAX_QUERY = 300;
const MAX_REPL = 2000;
const MAX_PROMPT = 2000;
const CTRL = /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g;
const str = (v, n) => (typeof v === 'string' ? v.replace(CTRL, ' ').trim().slice(0, n) : '');
const glob = (v) => { const g = str(v, 200); return /\.\.|^[\\/]|^[a-zA-Z]:|\0/.test(g) ? '' : g; }; // kök dışına işaret eden kapsam kabul edilmez

/** Yerleşik tarifler: ad/açıklama arayüzde 8 dilde (kimliğe göre); burada yalnız teknik alanlar. */
const BUILTIN = [
  { id: 'builtin:trailing-ws', kind: 'search', search: { query: '[ \\t]+$', replacement: '', regex: true, caseSensitive: false, wholeWord: false, include: '', exclude: '' } },
  { id: 'builtin:var-to-const', kind: 'prompt', prompt: 'Refactor the project (or the files I name next) so that every `var` becomes `const` when never reassigned, otherwise `let`. Keep behaviour identical: check hoisting and loop-closure cases, do not touch minified/vendor/generated files, and show each file change for my approval. Reply in my language.' },
  { id: 'builtin:callback-to-async', kind: 'prompt', prompt: 'Refactor callback-style code (Node-style `(err, result)` callbacks and simple `.then` chains) to async/await where it is safe. Keep behaviour and public signatures identical, handle errors with try/catch at the same places, skip anything ambiguous and list it for me, and show each file change for my approval. Reply in my language.' },
];

/** Tek dosyadan tarif; geçersizse null. */
function normalize(raw, fallback) {
  if (!raw || typeof raw !== 'object') return null;
  const name = str(raw.name, 60) || fallback;
  const description = str(raw.description, 200);
  if (raw.search && typeof raw.search === 'object' && !raw.prompt) {
    const s = raw.search;
    const query = typeof s.query === 'string' ? s.query.slice(0, MAX_QUERY) : '';
    if (!query || typeof s.replacement !== 'string' || s.replacement.length > MAX_REPL) return null;
    return { kind: 'search', name, description, search: { query, replacement: s.replacement, regex: s.regex === true, caseSensitive: s.caseSensitive === true, wholeWord: s.wholeWord === true, include: glob(s.include), exclude: glob(s.exclude) } };
  }
  // Yapısal tarif (G64 ile): `structural: { pattern, replacement }` yalnız Yapısal arama alanlarını doldurur; uygulama onaylı önizleme akışındadır
  if (raw.structural && typeof raw.structural === 'object' && !raw.search && !raw.prompt) {
    const s = raw.structural;
    const pattern = typeof s.pattern === 'string' ? s.pattern.replace(CTRL, ' ').slice(0, 400).trim() : '';
    const replacement = typeof s.replacement === 'string' ? s.replacement.replace(CTRL, ' ').slice(0, MAX_REPL) : '';
    if (!pattern) return null;
    return { kind: 'structural', name, description, structural: { pattern, replacement } };
  }
  const prompt = str(raw.prompt, MAX_PROMPT);
  if (prompt && !raw.search && !raw.structural) return { kind: 'prompt', name, description, prompt };
  return null;
}

function load(root) {
  const out = []; let errors = 0;
  if (!root) return { recipes: out, errors };
  let dir; try { dir = fs.realpathSync(path.join(root, DIR)); } catch { return { recipes: out, errors }; }
  const realRoot = fs.realpathSync(root);
  const rel = path.relative(realRoot, dir);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return { recipes: out, errors: 1 };
  let names; try { names = fs.readdirSync(dir).filter((n) => /\.json$/i.test(n)).sort().slice(0, MAX_FILES); } catch { return { recipes: out, errors }; }
  for (const n of names) {
    try {
      const f = path.join(dir, n);
      const st = fs.lstatSync(f);
      if (!st.isFile() || st.size > MAX_JSON) { errors++; continue; }
      const rec = normalize(JSON.parse(fs.readFileSync(f, 'utf8')), n.replace(/\.json$/i, ''));
      if (rec) out.push({ id: 'file:' + n, source: 'file', ...rec }); else errors++;
    } catch { errors++; }
  }
  return { recipes: out, errors };
}

const builtins = () => BUILTIN.map((b) => ({ ...b, source: 'builtin' }));
module.exports = { load, normalize, builtins, DIR, MAX_JSON };
