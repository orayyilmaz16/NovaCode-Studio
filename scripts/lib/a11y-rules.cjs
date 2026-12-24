// Erişilebilirlik denetiminin saf mantığı (scripts/a11y-audit.cjs kullanır; Electron/DOM gerekmez, scripts/tests/a11y-audit.test.cjs sınar).
// WCAG 2.2: metin kontrastı AA (normal 4.5:1, büyük 3:1), odak sırası, RTL taşma. Bağımlılık yok.
'use strict';

/** "rgb(1 2 3 / 50%)", "rgba(1,2,3,.5)", "#abc", "#aabbcc", "#aabbccdd" → {r,g,b,a} (0-255, a 0-1); anlaşılmazsa null. */
function parseColor(input) {
  if (typeof input !== 'string') return null;
  const s = input.trim().toLowerCase();
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  let m = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = h.split('').map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = /^rgba?\(\s*([^)]+)\)$/.exec(s);
  if (!m) return null;
  const parts = m[1].split(/[\s,/]+/).filter(Boolean);
  if (parts.length < 3) return null;
  const ch = (v) => (v.endsWith('%') ? (parseFloat(v) / 100) * 255 : parseFloat(v));
  const r = ch(parts[0]); const g = ch(parts[1]); const b = ch(parts[2]);
  let a = 1;
  if (parts[3] !== undefined) a = parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);
  if (![r, g, b, a].every(Number.isFinite)) return null;
  const clamp = (v, hi) => Math.min(hi, Math.max(0, v));
  return { r: clamp(r, 255), g: clamp(g, 255), b: clamp(b, 255), a: clamp(a, 1) };
}

/** `top` rengini `bottom` üstüne bindirir (alfa birleştirme); sonuç `bottom` opaksa opaktır. */
function blend(top, bottom) {
  const a = top.a + bottom.a * (1 - top.a);
  if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  const mix = (t, b) => (t * top.a + b * bottom.a * (1 - top.a)) / a;
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a };
}

/** WCAG göreli aydınlık (0-1). */
function relLuminance({ r, g, b }) {
  const lin = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** İki opak renk arasındaki kontrast oranı (1-21). */
function contrastRatio(c1, c2) {
  const a = relLuminance(c1); const b = relLuminance(c2);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** WCAG "büyük metin": >=24 px ya da kalın ve >=18.66 px (14 pt). */
function isLargeText(sizePx, weight) {
  const w = Number(weight) || 400;
  return sizePx >= 24 || (w >= 700 && sizePx >= 18.66);
}

/**
 * Bir metin örneğinin kontrast kararı. `bgLayers`: arka plan renkleri dıştan içe (en dış önce), her biri CSS renk metni;
 * `canvas` hiçbir katman opak değilse alttaki varsayılan zemin. Metin rengi yarı saydamsa zemin üstüne bindirilir.
 * Dönüş: { ratio, need, pass, fg, bg } ya da ayrıştırılamıyorsa null.
 */
function contrastVerdict({ fg, bgLayers = [], canvas = 'rgb(255,255,255)', size = 13, weight = 400, opacity = 1 }) {
  const f = parseColor(fg);
  let bg = parseColor(canvas);
  if (!f || !bg) return null;
  for (const layer of bgLayers) { const c = parseColor(layer); if (!c) return null; bg = blend(c, bg); }
  const fgEff = blend({ ...f, a: f.a * Math.min(1, Math.max(0, opacity)) }, bg);
  const ratio = contrastRatio(fgEff, bg);
  const need = isLargeText(size, weight) ? 3 : 4.5;
  return { ratio: Math.round(ratio * 100) / 100, need, pass: ratio + 1e-9 >= need, fg: fgEff, bg };
}

/**
 * Odak sırası bulguları. `seq`: Tab ile sırayla gezilen öğeler [{ id, x, y, w, h, vis }]; `vw`/`vh` pencere boyutu; `dir` 'ltr' | 'rtl'.
 * - odak-gorunmez: odak görünmeyen ya da pencere dışındaki öğeye gitti
 * `noBackJump`: pencere içi gezinti (tuzak sondan başa döner; geri sıçrama sayılmaz).
 * - odak-takildi: aynı öğe art arda 3+ kez (Tab ilerlemiyor: klavye tuzağı)
 * - odak-geri-sicrama: başa sarma dışında aynı sütunda çok yukarı (>300 px, bölge değişimi sayılmaz) ya da aynı satırda okuma yönünün tersine (>300 px) atlama
 */
function focusOrderIssues(seq, { vw = 1280, vh = 800, dir = 'ltr', noBackJump = false } = {}) {
  const out = [];
  let run = 1;
  const seen = new Set();
  for (let i = 0; i < seq.length; i++) {
    const e = seq[i];
    const off = !e.vis || e.w * e.h <= 0 || e.x + e.w <= 0 || e.y + e.h <= 0 || e.x >= vw || e.y >= vh;
    if (off) out.push({ rule: 'odak-gorunmez', html: e.id });
    if (i === 0) continue;
    const p = seq[i - 1];
    const revisit = seen.has(e.id); seen.add(p.id); // daha önce gezilmiş öğeye dönüş = sarma ya da Shift+Tab; ileri okuma sırası sayılmaz
    if (p.id === e.id) { run++; if (run === 3) out.push({ rule: 'odak-takildi', html: e.id }); continue; }
    run = 1;
    if (e.id === seq[0].id || revisit) continue; // başa sarma / yinelenen ziyaret
    if (noBackJump) continue; // odak tuzaklı pencere: sondan başa dönüş tasarım gereği
    const dy = (e.y + e.h / 2) - (p.y + p.h / 2); const dx = (e.x + e.w / 2) - (p.x + p.w / 2);
    if (dy < -300 && Math.abs(dx) < 100) out.push({ rule: 'odak-geri-sicrama', html: `${p.id} -> ${e.id}` });
    else if (Math.abs(dy) < 20 && (dir === 'rtl' ? dx > 300 : dx < -300)) out.push({ rule: 'odak-geri-sicrama', html: `${p.id} -> ${e.id}` });
  }
  return out;
}

/**
 * RTL (Arapça) yerleşim bulguları. `m`: { dir, docScrollW, docClientW, outside: [{id, side}] (görünür alan dışına taşan öğeler),
 * sidebarX, editorX (etkin çubuk ve editör merkez x) }.
 */
function rtlIssues(m, lang) {
  const out = [];
  if (lang === 'ar' && m.dir !== 'rtl') out.push({ rule: 'rtl-yon-yok', html: `dir=${m.dir}` });
  if (lang !== 'ar' && m.dir === 'rtl') out.push({ rule: 'rtl-yon-yanlis', html: `lang=${lang}` });
  if (m.docScrollW > m.docClientW + 1) out.push({ rule: 'yatay-tasma', html: `scrollWidth ${m.docScrollW} > ${m.docClientW}` });
  for (const o of m.outside || []) out.push({ rule: 'ekran-disi-oge', html: `${o.id} (${o.side})` });
  if (m.dir === 'rtl' && Number.isFinite(m.sidebarX) && Number.isFinite(m.editorX) && m.sidebarX < m.editorX) out.push({ rule: 'rtl-ters-yerlesim-degil', html: `kenar çubuğu x=${m.sidebarX} editör x=${m.editorX}` });
  return out;
}

/** Şiddet: hata (çıkış kodunu bozar) ya da uyarı (rapora girer). */
const WARN_RULES = new Set(['odak-geri-sicrama', 'kontrast-dusuk', 'ekran-disi-oge', 'dialog-ayni-adli-dugme']);
const severityOf = (rule) => (WARN_RULES.has(rule) ? 'uyari' : 'hata');

/** Ekran raporlarını (dil → ekran → bulgu listesi) özetler: kural ve şiddete göre sayım. */
function summarize(report) {
  const byRule = {}; let errors = 0; let warnings = 0;
  for (const screens of Object.values(report)) for (const list of Object.values(screens)) for (const v of list) {
    byRule[v.rule] = (byRule[v.rule] || 0) + 1;
    if (severityOf(v.rule) === 'hata') errors++; else warnings++;
  }
  return { byRule, errors, warnings };
}

/** Süreç çıkış kodu: hata varsa 1 (`warnOnly` ya da yalnız uyarı varsa 0; `strict` uyarıyı da hata sayar). */
const exitCodeFor = (s, { warnOnly = false, strict = false } = {}) => (warnOnly ? 0 : s.errors > 0 || (strict && s.warnings > 0) ? 1 : 0);

/** Dil listesi bağımsız değişkeni ("tr,ar" ya da "all"); bilinmeyen dil hata verir. */
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
function parseLangs(arg) {
  if (!arg || arg === 'all') return [...LANGS];
  const list = String(arg).split(',').map((x) => x.trim()).filter(Boolean);
  const bad = list.filter((l) => !LANGS.includes(l));
  if (bad.length || !list.length) throw new Error(`bilinmeyen dil: ${bad.join(',') || '(boş)'}`);
  return [...new Set(list)];
}

/** Tema listesi bağımsız değişkeni ("dark,light" ya da "all"; varsayılan ikisi de). */
const THEMES = ['dark', 'light'];
function parseThemes(arg) {
  if (!arg || arg === 'all') return [...THEMES];
  const list = String(arg).split(',').map((x) => x.trim()).filter(Boolean);
  const bad = list.filter((x) => !THEMES.includes(x));
  if (bad.length || !list.length) throw new Error(`bilinmeyen tema: ${bad.join(',') || '(boş)'}`);
  return [...new Set(list)];
}
/** Rapor anahtarı: koyu tema yalnız dil (geriye dönük), açık tema "dil/light". */
const reportKey = (lang, theme) => (theme === 'light' ? `${lang}/light` : lang);

module.exports = { THEMES, parseThemes, reportKey, parseColor, blend, relLuminance, contrastRatio, isLargeText, contrastVerdict, focusOrderIssues, rtlIssues, severityOf, summarize, exitCodeFor, parseLangs, LANGS };
