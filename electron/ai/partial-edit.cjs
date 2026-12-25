// Ajan düzenleme onayında SATIR SATIR kabul/ret: eski ↔ yeni satırlar LCS ile işlem listesine (ctx/del/add) çevrilir; kullanıcı değişen satırları
// (del/add) tek tek seçer, yalnız seçilenler uygulanır. Seçim sırası = `ctx` olmayan işlemlerin sıra numarası (0 tabanlı, tüm parçalarda ortak).
// Silme/ekleme öbekleri çiftlenir (sil, ekle, sil, ekle…): bir satırın eski → yeni değişimi yan yana seçilir.
// Reddedilen `del` satırı dosyada kalır, reddedilen `add` satırı eklenmez; hiçbiri seçilmezse düzenleme reddedilmiş sayılır.
// Veri yalnız yerel dosyadır, hiçbir yere gönderilmez. Test: scripts/tests/partial-edit.test.cjs
const MAX_CELLS = 250_000; // LCS tablosu üst sınırı; aşılırsa "hepsini sil, hepsini ekle" (güvenli, seçilebilir)
const MAX_PICK = 2000; // ana sürece gelen seçim listesi en çok bu kadar sıra numarası

/** @returns {{ t: 'ctx'|'del'|'add', text: string }[]} */
function diffOps(oldLines, newLines) {
  const a = oldLines, b = newLines;
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const am = a.slice(pre, a.length - suf), bm = b.slice(pre, b.length - suf);
  const ops = [];
  for (let i = 0; i < pre; i++) ops.push({ t: 'ctx', text: a[i] });
  const n = am.length, m = bm.length;
  if (n && m && (n + 1) * (m + 1) <= MAX_CELLS) {
    const w = m + 1;
    const dp = new Int32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i * w + j] = am[i] === bm[j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (am[i] === bm[j]) { ops.push({ t: 'ctx', text: am[i] }); i++; j++; }
      else if (dp[(i + 1) * w + j] >= dp[i * w + j + 1]) { ops.push({ t: 'del', text: am[i] }); i++; }
      else { ops.push({ t: 'add', text: bm[j] }); j++; }
    }
    while (i < n) ops.push({ t: 'del', text: am[i++] });
    while (j < m) ops.push({ t: 'add', text: bm[j++] });
  } else {
    for (const x of am) ops.push({ t: 'del', text: x });
    for (const x of bm) ops.push({ t: 'add', text: x });
  }
  for (let i = a.length - suf; i < a.length; i++) ops.push({ t: 'ctx', text: a[i] });
  return pairUp(ops);
}

/** Ardışık silme/ekleme öbeklerini çift çift (sil, ekle, sil, ekle…) dizer: bir satırın "eski → yeni" değişimi yan yana seçilir, sonuç sırası doğal kalır. */
function pairUp(ops) {
  const out = [];
  for (let i = 0; i < ops.length;) {
    if (ops[i].t === 'ctx') { out.push(ops[i++]); continue; }
    const dels = [], adds = [];
    while (i < ops.length && ops[i].t !== 'ctx') (ops[i].t === 'del' ? dels : adds).push(ops[i++]);
    for (let k = 0; k < Math.max(dels.length, adds.length); k++) { if (dels[k]) out.push(dels[k]); if (adds[k]) out.push(adds[k]); }
  }
  return out;
}

/** İşlemleri seçime göre uygular. `base` = bu parçadan önceki değişen-işlem sayısı (ortak sıra numarası için). `accepted === null` = hepsi. */
function applyOps(ops, accepted, base = 0) {
  const out = [];
  let k = base;
  for (const o of ops) {
    if (o.t === 'ctx') { out.push(o.text); continue; }
    const on = accepted === null || accepted.has(k);
    k++;
    if (o.t === 'del') { if (!on) out.push(o.text); } else if (on) out.push(o.text);
  }
  return out;
}

const countChanges = (ops) => ops.reduce((n, o) => n + (o.t === 'ctx' ? 0 : 1), 0);

/**
 * Arayüze gönderilecek kısaltılmış liste: değişikliklerin ±`ctx` satır çevresi kalır, aradaki uzun bağlam {t:'gap', n} olur.
 * `i` = değişen işlemin sıra numarası (seçim bununla yapılır).
 */
function displayOps(ops, base = 0, ctx = 2) {
  const keep = new Array(ops.length).fill(false);
  ops.forEach((o, i) => { if (o.t !== 'ctx') for (let d = -ctx; d <= ctx; d++) if (i + d >= 0 && i + d < ops.length) keep[i + d] = true; });
  const out = [];
  let k = base, gap = 0;
  ops.forEach((o, i) => {
    if (!keep[i]) { gap++; return; }
    if (gap) { out.push({ t: 'gap', n: gap }); gap = 0; }
    if (o.t === 'ctx') out.push({ t: 'ctx', text: String(o.text).slice(0, 400) });
    else out.push({ t: o.t, i: k++, text: String(o.text).slice(0, 400) });
  });
  if (gap) out.push({ t: 'gap', n: gap });
  return out;
}

/**
 * Onay yanıtını çözer: `true` = hepsi, dizi = seçilen sıra numaraları, diğer = ret.
 * @returns {{ ok: false } | { ok: true, accepted: Set<number> | null, partial: boolean, picked: number }}
 */
function resolveDecision(dec, total) {
  if (dec === true) return { ok: true, accepted: null, partial: false, picked: total };
  if (!Array.isArray(dec)) return { ok: false };
  const set = new Set();
  for (const x of dec.slice(0, MAX_PICK)) if (Number.isInteger(x) && x >= 0 && x < total) set.add(x);
  if (!set.size) return { ok: false };
  return set.size >= total ? { ok: true, accepted: null, partial: false, picked: total } : { ok: true, accepted: set, partial: true, picked: set.size };
}

/** IPC girdisini güvenli biçime getirir: boolean ya da en çok MAX_PICK tamsayılık dizi. */
function cleanApproval(v) {
  if (Array.isArray(v)) return v.slice(0, MAX_PICK).filter((x) => Number.isInteger(x) && x >= 0);
  return v === true;
}

/** Reddetme gerekçesi: yalnız metin, denetim karakterleri atılır, en çok 300 karakter; boşsa ''. */
function cleanReason(v) {
  if (typeof v !== 'string') return '';
  return v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
}

module.exports = { cleanReason, diffOps, applyOps, countChanges, displayOps, resolveDecision, cleanApproval, MAX_PICK };
