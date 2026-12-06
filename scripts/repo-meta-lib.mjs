// GitHub depo bilgisi (About) için saf mantık: ağ/gh çağrısı yok, test edilebilir. Kullanan: repo-meta.mjs, brain.mjs.
// Konu etiketleri = elle sabitlenenler (`topics`) ∪ bağımlılıklardan türetilenler (`autoTopics`: paket adı → konu).
import { createHash } from "node:crypto";

const TOPIC_RE = /^[a-z0-9][a-z0-9-]{0,49}$/;

/** package.json bağımlılıklarından ve sabit listeden konu etiketlerini üretir; sıralı, tekrarsız. */
export function desiredTopics(pkg, meta) {
  const have = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})]);
  const derived = Object.entries(meta.autoTopics ?? {}).filter(([dep]) => have.has(dep)).map(([, topic]) => topic);
  return [...new Set([...(meta.topics ?? []), ...derived])].sort();
}

/** Geçersiz durumları açıklayan metinler döner (boşsa geçerli). GitHub sınırları: açıklama ≤350, en çok 20 konu, konu ^[a-z0-9-]{1,50}$. */
export function validate(meta, topics) {
  const errs = [];
  if (!meta.description || typeof meta.description !== "string") errs.push("açıklama yok");
  else if (meta.description.length > 350) errs.push("açıklama 350 karakteri aşıyor");
  const bad = topics.filter((t) => !TOPIC_RE.test(t));
  if (bad.length) errs.push(`geçersiz konu: ${bad.join(", ")}`);
  if (topics.length > 20) errs.push(`en çok 20 konu (şu an ${topics.length})`);
  return errs;
}

/** İstenen durumun parmak izi: değişmediyse GitHub'a yeniden gidilmez. */
export function fingerprint(meta, topics) {
  return createHash("sha256").update(JSON.stringify({ d: meta.description, t: topics, l: meta.labels ?? {} })).digest("hex").slice(0, 16);
}
