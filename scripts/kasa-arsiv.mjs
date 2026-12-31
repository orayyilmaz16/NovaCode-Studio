#!/usr/bin/env node
// Yıllık arşiv kuralı (KASA-YOL-HARITASI S2; kurucu onayı 31.12.2026): 12 aydan eski aylık karar arşivleri `docs/brain/arsiv/` altına taşınır.
// Varsayılan DENEME (yazmaz); --apply taşır (git mv eşdeğeri: yeni yere yazar, eskiyi siler). Taşınan not `status: arşiv` alır; arama ve bağlantı çalışmaya devam eder
// (karar.mjs arşiv klasörünü de okur). Ağa çıkmaz. Ölçüt dosya adındaki ay (karar-YYYY-MM), dosya tarihi değil: klon/ayrıştırmadan etkilenmez.
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const MONTHS = 12;

/** Saf: "karar-2026-11.md" → ay sayısı (YYYY*12+MM) ya da null. */
export const monthIndex = (file) => { const m = /^karar-(\d{4})-(0[1-9]|1[0-2])\.md$/.exec(file); return m ? Number(m[1]) * 12 + Number(m[2]) : null; };
/** Saf: bugünden MONTHS aydan eski olan dosyalar. */
export function dueFiles(files, now = new Date(), months = MONTHS) {
  const cur = now.getFullYear() * 12 + now.getMonth() + 1;
  return files.filter((f) => { const i = monthIndex(f); return i !== null && cur - i > months; });
}
/** Saf: arşive giden nota `status: arşiv` ekler/günceller. */
export function markArchived(text) {
  const t = String(text).replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n/.exec(t);
  if (!m) return `---\nstatus: arşiv\n---\n${t}`;
  const fm = /^status:.*$/m.test(m[1]) ? m[1].replace(/^status:.*$/m, "status: arşiv") : `${m[1]}\nstatus: arşiv`;
  return `---\n${fm}\n---\n${t.slice(m[0].length)}`;
}
export function run(root = ROOT, { apply = false, now = new Date() } = {}) {
  const dir = join(root, "docs/brain/decisions");
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".md")) : [];
  const due = dueFiles(files, now);
  if (apply) {
    const to = join(root, "docs/brain/arsiv");
    for (const f of due) {
      mkdirSync(to, { recursive: true });
      writeFileSync(join(to, f), markArchived(readFileSync(join(dir, f), "utf8")));
      unlinkSync(join(dir, f));
    }
  }
  return { due, total: files.length };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const apply = process.argv.includes("--apply");
  const r = run(ROOT, { apply });
  console.log(`${apply ? "Taşındı" : "Deneme (taşınmaz)"}: ${r.due.length}/${r.total} aylık karar arşivi ${MONTHS} aydan eski${r.due.length ? ": " + r.due.join(", ") : ""}.`);
}
