#!/usr/bin/env node
// Kasa ön yazı şeması (KASA-YOL-HARITASI F1, F2, F3). Saf doğrulama + toplu ekleme aracı (varsayılan DENEME: dosya yazmaz).
//   node scripts/kasa-sema.mjs                 şema denetimi (hatalar çıkış kodu 1)
//   node scripts/kasa-sema-ekle.mjs [--apply]  `status` eksik aksiyon/ayrıntı notlarına `status: güncel` ekler; --apply olmadan yalnız rapor
// KVKK: şemada KİŞİ ADI alanı YOKTUR (sahip/inceleyen/yazar yok). Rol ya da alan yazılır, ad yazılmaz. Alanlar isteğe bağlıdır.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { frontmatter } from "./vault-lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Alan → izinli değerler (dizi) ya da biçim (RegExp). Hepsi isteğe bağlı; yazılmışsa geçerli olmalı. */
export const SCHEMA = {
  status: ["taslak", "güncel", "bayat", "arşiv"],
  risk: ["düşük", "orta", "yüksek"],
  kvkk: ["yok", "var"],
  verified: /^\d{2}\.\d{2}\.\d{4}$/, // GG.AA.YYYY
  area: /^[a-z0-9][a-z0-9-]*$/, // aksiyon adı
};
/** İlk sürümde YASAK alanlar: kişi adı taşıyabilir (KVKK). */
export const FORBIDDEN = ["owner", "author", "sahip", "yazar", "reviewer", "inceleyen", "assignee"];
/** Türe göre zorunlu alanlar (mevcut kasada zaten uygulanır). */
export const REQUIRED = { aksiyon: ["action", "purpose"], ayrinti: ["parent", "purpose"] };

const validDate = (s) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(s); if (!m) return false; const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); return d.getUTCDate() === +m[1] && d.getUTCMonth() === +m[2] - 1; };

/** Saf: ön yazı nesnesi → hata listesi (dizge). */
/** G2: `tags` için kapalı sözlük: mevcut etiketler + konu etiketleri (karar-etiket.mjs ile aynı kavramlar). Yeni etiket eklemek = bu listeye yazmak (bilinçli karar). */
export const TAG_VOCAB = ["harita", "rehber", "mimari", "sozluk", "nerede", "onboarding", "kasa", "yol-haritasi", "güvenlik", "kvkk", "performans", "ci", "arayüz", "ai", "git", "eklenti", "sürüm", "test", "genel"];
export function validateFm(fm) {
  const errs = [];
  const tags = Array.isArray(fm.tags) ? fm.tags : fm.tags ? String(fm.tags).split(",").map((x) => x.trim()) : [];
  for (const tg of tags) if (tg && !TAG_VOCAB.includes(tg) && !/^[a-z0-9-]+$/.test(tg)) errs.push(`tags: "${tg}" sözlükte yok ve aksiyon adı biçiminde değil (TAG_VOCAB)`);
  for (const [k, rule] of Object.entries(SCHEMA)) {
    if (!(k in fm)) continue;
    const v = String(fm[k]);
    if (Array.isArray(rule) ? !rule.includes(v) : !rule.test(v)) errs.push(`${k}: "${v}" geçersiz${Array.isArray(rule) ? ` (izinli: ${rule.join(", ")})` : ""}`);
    else if (k === "verified" && !validDate(v)) errs.push(`verified: "${v}" gerçek bir tarih değil`);
  }
  for (const k of FORBIDDEN) if (k in fm) errs.push(`${k}: kişi adı alanı yasak (KVKK); rol ya da alan yaz`);
  const req = REQUIRED[String(fm.type || "")] || [];
  for (const k of req) if (!fm[k]) errs.push(`${k}: ${fm.type} notunda zorunlu`);
  return errs;
}

/** docs/brain altındaki not dosyaları (üretilen kökler dahil değil: yalnız ön yazısı olanlar denetlenir). */
export function brainNotes(root = ROOT) {
  const out = [];
  const walk = (rel) => { for (const e of readdirSync(join(root, rel), { withFileTypes: true })) {
    const p = `${rel}/${e.name}`;
    if (e.isDirectory()) { if (!/^(bases|ekler|decisions)$/.test(e.name)) walk(p); } else if (e.name.endsWith(".md")) out.push(p);
  } };
  try { walk("docs/brain"); } catch { /* yok */ }
  return out;
}

/** Tüm kasa: { errors:[{file, msg}], checked, withStatus } */
export function checkSchema(root = ROOT) {
  const errors = []; let checked = 0, withStatus = 0;
  for (const f of brainNotes(root)) {
    let text = ""; try { text = readFileSync(join(root, f), "utf8"); } catch { continue; }
    if (!/^﻿?---\r?\n/.test(text)) continue;
    const fm = frontmatter(text); checked++;
    if (fm.status) withStatus++;
    for (const msg of validateFm(fm)) errors.push({ file: f, msg });
  }
  return { errors, checked, withStatus };
}

/** Saf: metne `status: güncel` ekler (ön yazı varsa ve `status` yoksa). CRLF korunur. */
export function addStatus(text, value = "güncel") {
  const nl = text.includes("\r\n") ? "\r\n" : "\n";
  const m = /^(﻿?---\r?\n)([\s\S]*?)(\r?\n---)/.exec(text);
  if (!m || /^status:/m.test(m[2])) return null;
  return text.slice(0, m[1].length + m[2].length) + `${nl}status: ${value}` + text.slice(m[1].length + m[2].length);
}

if (import.meta.url === `file:///${process.argv[1]?.replace(/\\/g, "/")}` || process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = checkSchema();
  for (const e of r.errors) console.error(`HATA ${e.file}: ${e.msg}`);
  console.log(`Kasa şeması: ${r.checked} not denetlendi, ${r.withStatus} notta status, ${r.errors.length} hata.`);
  process.exitCode = r.errors.length ? 1 : 0;
}
