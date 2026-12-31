#!/usr/bin/env node
// Yeni bir projeye `docs/brain` iskeleti kurar (KASA-YOL-HARITASI E8; kurucu onayı 31.12.2026).
//   node scripts/beyin-iskele.mjs <proje-klasörü>            DENEME: ne yazılacağını listeler, hiçbir şey yazmaz
//   node scripts/beyin-iskele.mjs <proje-klasörü> --apply    yazar
// Güvenlik: yalnız var olan bir klasörde çalışır; hedefte `docs/brain` zaten varsa DURUR (üzerine yazmaz); dosya adları sabit listedendir (kullanıcı girdisi yola dönüşmez);
// sembolik bağ üzerinden yazmaz; ağa çıkmaz, komut çalıştırmaz. Üretilen notlar kısa şablondur: projeye göre doldurulur.
import { existsSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const today = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`; };

/** Saf: yazılacak dosyaların listesi { rel, text } (rel `docs/brain/` altına göre). */
export function plan(name = "Proje", date = today()) {
  const t = String(name).replace(/[\r\n#`|]/g, " ").trim().slice(0, 60) || "Proje";
  return [
    { rel: "BRAIN.md", text: `# ${t}: proje beyni\n\nBu klasör, projeyi çalıştıran herkesin (insan ve ajan) aynı bağlamdan başlaması içindir.\n\n## İlk 5 dakika\n1. Kalıcı kurallar: \`CLAUDE.md\` (varsa).\n2. Yapılacak işe uyan aksiyon: \`actions/\` altında.\n3. Neden böyle yapıldı: [[DECISIONS]].\n4. Terimler: [[SOZLUK]].\n\n## Aksiyonlar\n| Aksiyon | Ne zaman |\n|---|---|\n| [[actions/ornek]] | Örnek; silip kendi alanını yaz |\n` },
    { rel: "DECISIONS.md", text: `# Karar günlüğü\n\nEn yeni karar en üstte. Başlık biçimi: \`## GG.AA.YYYY — [konu] Kısa başlık\`.\n\n## ${date} — [genel] Proje beyni iskeleti kuruldu\nNe: \`docs/brain\` iskeleti kuruldu. Neden: bağlamı sohbetlerde değil dosyalarda taşımak.\n` },
    { rel: "SOZLUK.md", text: `---\ntype: rehber\nstatus: taslak\n---\n# Sözlük\n\nProjede sık geçen terimleri buraya yaz.\n\n- **Aksiyon:** bir iş türü için kısa oyun kitabı (\`actions/<ad>.md\`).\n` },
    { rel: "actions/ornek.md", text: `---\naction: ornek\npurpose: Örnek aksiyon: kendi iş alanın için kopyalayıp doldur (amaç 20–220 karakter olmalı)\nreads: [BRAIN]\nwrites: [DECISIONS]\nwatches: []\nenforcedBy: []\ntype: aksiyon\nstatus: taslak\n---\n# Aksiyon: Örnek\n\n## Sıra\n1. Ne yapılır.\n2. Nasıl doğrulanır.\n3. Hangi not güncellenir.\n` },
    { rel: "details/README.md", text: `# Ayrıntı notları\n\nBüyüyen bir aksiyonun ayrıntısı buraya taşınır; ön yazıda \`parent: <aksiyon>\` yazılır.\n` },
  ];
}

/** { ok, written, skipped, reason }: apply=false yazmaz. Hedef klasör var olmalı, docs/brain yoksa kurulur. */
export function scaffold(target, { apply = false, name } = {}) {
  const root = resolve(String(target || ""));
  if (!target || !existsSync(root) || !lstatSync(root).isDirectory()) return { ok: false, reason: "Hedef klasör yok ya da klasör değil." };
  const real = realpathSync(root);
  const brain = join(real, "docs", "brain");
  if (existsSync(brain)) return { ok: false, reason: "docs/brain zaten var; üzerine yazılmaz." };
  for (const p of [join(real, "docs"), brain]) if (existsSync(p) && lstatSync(p).isSymbolicLink()) return { ok: false, reason: "Sembolik bağ üzerinden yazılmaz." };
  const files = plan(name ?? real.split(/[\\/]/).pop());
  if (apply) {
    for (const f of files) {
      const full = join(brain, f.rel);
      mkdirSync(join(full, ".."), { recursive: true });
      writeFileSync(full, f.text, { flag: "wx" });
    }
  }
  return { ok: true, written: apply ? files.map((f) => `docs/brain/${f.rel}`) : [], planned: files.map((f) => `docs/brain/${f.rel}`) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const target = args.find((a) => !a.startsWith("--"));
  const r = scaffold(target, { apply });
  if (!r.ok) { console.error(`Durdu: ${r.reason}`); process.exit(1); }
  console.log(`${apply ? "Yazıldı" : "Deneme (yazılmaz)"}: ${r.planned.length} dosya\n${r.planned.map((p) => `  ${p}`).join("\n")}${apply ? "" : "\nYazmak için --apply ekle."}`);
}
