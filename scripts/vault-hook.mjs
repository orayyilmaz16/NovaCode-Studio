#!/usr/bin/env node
// Kasa (Obsidian) hook'ları: tur ortasında kasayı korur ve oturum başında açık işleri bağlama taşır. Kural: docs/brain/actions/obsidian.md
//   node scripts/vault-hook.mjs post     → PostToolUse (Edit|Write|MultiEdit): belge yazıldıysa kasa denetimi (bellekte; HİÇBİR ŞEY YAZMAZ)
//   node scripts/vault-hook.mjs guard    → PreToolUse  (Edit|Write|MultiEdit): üretilen dosya/blokların elle düzenlenmesini uyarır
//   node scripts/vault-hook.mjs session  → SessionStart: MAP "Açık işler" + AUDIT "Kasa sağlığı" özetini bağlama ekler
// Neden `post` yazmaz: hook notu arka planda yeniden yazarsa Claude'un sonraki Edit'i "okunduktan sonra değişti" diye düşebilir.
// Bağlantı blokları tur sonunda (`npm run brain`) üretilir; burada yalnız gerçek sorunlar (kırık/belirsiz bağlantı, yetim, kod→belge yolu) bildirilir.
// Gizlilik: yalnız repo içi dosya yolları ve notlar okunur; ağa çıkmaz, istem/içerik kaydedilmez. Kapatmak: NOVA_VAULTHOOK=off
// Sertlik: guard varsayılan UYARIR; NOVA_VAULTGUARD=block ile engeller (permissionDecision: deny).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const GENERATED = /^(docs\/brain\/katalog\/|docs\/brain\/(LOG|STATE|MAP|AUDIT|DOCKER|KOD-HARITASI|SURUM-HARITASI|PANO)\.md|docs\/brain\/MAP\.canvas|durum\.d\/README\.md|changelog\.d\/README\.md|\.obsidian\/graph\.json|docs\/brain\/audit-baseline\.json)$/;
export const VAULT_DOC = /^(docs\/(brain|wiki)\/.+\.md|durum\.d\/.+\.md|changelog\.d\/.+\.md|AGENT\.md|CLAUDE\.md|README\.md|SECURITY\.md)$/;
export const STALE_BLOCK = /^üretilen bağlantı bloğu eski/;
const BLOCK_MARK = "<!-- vault:";
const MAX_LINES = 15;
const MAX_CHARS = 1500;

/** Mutlak/göreli yolu repo köküne göre `/` ayraçlı göreli yola çevirir; kök dışındaysa null. */
export function relPath(p, root) {
  if (!p) return null;
  const abs = isAbsolute(p) ? p : resolve(root, p);
  const rel = relative(root, abs).split("\\").join("/");
  return rel.startsWith("..") || isAbsolute(rel) ? null : rel;
}

/** Araç girdisindeki tüm düzenleme metinleri (Edit: old/new_string, MultiEdit: edits[], Write: content). */
function editTexts(ti = {}) {
  const t = [ti.old_string, ti.new_string];
  for (const e of Array.isArray(ti.edits) ? ti.edits : []) t.push(e?.old_string, e?.new_string);
  return t.filter((x) => typeof x === "string");
}

/** PreToolUse: üretilen dosyaya yazma ya da `<!-- vault:* -->` bloğunun içini düzenleme → uyarı metni, yoksa null. */
export function guardVerdict(input, root) {
  const ti = input?.tool_input || {};
  const rel = relPath(ti.file_path, root);
  if (!rel) return null;
  if (GENERATED.test(rel)) return `${rel} üretilen bir dosyadır; elle yazma, değişiklik bir sonraki üretimde (npm run brain) ezilir. Kaynağı düzenle.`;
  if (/\.md$/.test(rel) && editTexts(ti).some((s) => s.includes(BLOCK_MARK))) {
    return `${rel}: <!-- vault:* --> bloğunun içi üretilir (npm run brain); elle düzenleme ezilir. Bağlantıyı ön yazıdan (reads/writes/parent/enforcedBy) ya da blok dışındaki metinden ver.`;
  }
  return null;
}

/** PostToolUse: bu yol kasa belgesi mi (denetim gerekir mi)? Üretilen dosyalar hariç. */
export function shouldCheck(input, root) {
  const rel = relPath(input?.tool_input?.file_path, root);
  return !!rel && VAULT_DOC.test(rel) && !GENERATED.test(rel);
}

/** Denetim hatalarından, bayat üretim bloğu dışındakileri (gerçek sorunlar) seçer; en çok n satır. */
export function realProblems(errors, n = 6) {
  const real = errors.filter((e) => !STALE_BLOCK.test(e));
  return { count: real.length, lines: real.slice(0, n), more: Math.max(0, real.length - n) };
}

const short = (s, n = 230) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/** SessionStart bağlamı: MAP "Açık işler" bölümü + AUDIT "Kasa sağlığı" madde işaretleri (kısa). */
export function sessionContext(root) {
  const out = [];
  const read = (f) => { try { return readFileSync(join(root, f), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };
  const section = (text, heading) => {
    const i = text.indexOf(heading);
    if (i < 0) return [];
    const rest = text.slice(i + heading.length).split("\n## ")[0];
    return rest.split("\n").filter((l) => l.startsWith("- "));
  };
  const strip = (l) => l.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").replace(/\[\[([^\]]*)\]\]/g, "$1").replace(/`/g, "");
  const open = section(read("docs/brain/MAP.md"), "## Açık işler (devir notlarından)").filter((l) => !/yok/i.test(l.slice(0, 12)));
  if (open.length) { out.push("Açık işler (devir notlarından):"); out.push(...open.slice(0, 6).map((l) => short(strip(l)))); }
  const health = section(read("docs/brain/AUDIT.md"), "## Kasa sağlığı (Obsidian notları)").filter((l) => !/: yok$/.test(l.trim()));
  if (health.length) { out.push("Kasa sağlığı:"); out.push(...health.slice(0, 5).map((l) => short(strip(l)))); }
  const text = out.slice(0, MAX_LINES).join("\n");
  return text.length > MAX_CHARS ? text.slice(0, MAX_CHARS - 1) + "…" : text;
}

// ---------- komut satırı
const emit = (o) => process.stdout.write(JSON.stringify(o));
const readStdin = () => { try { return JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { return {}; } };

async function main() {
  const mode = process.argv[2];
  if (process.env.NOVA_VAULTHOOK === "off") return;
  const root = process.cwd();
  if (mode === "guard") {
    const msg = guardVerdict(readStdin(), root);
    if (!msg) return;
    if (process.env.NOVA_VAULTGUARD === "block") emit({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: msg } });
    else emit({ hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: "Kasa uyarısı: " + msg } });
  } else if (mode === "post") {
    const input = readStdin();
    if (!shouldCheck(input, root)) return;
    const V = await import("./vault.mjs");
    const r = realProblems(V.problems(V.plan()));
    // Aynı sorun kümesini tekrar tekrar bildirme (her düzenlemede gürültü): son bildirilenin özeti önbellekte
    const cache = join(root, "node_modules", ".cache", "nova-vault-hook.json");
    const hash = createHash("sha1").update(r.lines.join("\n") + r.count).digest("hex");
    let last = ""; try { last = JSON.parse(readFileSync(cache, "utf8")).hash; } catch { /* ilk çalışma */ }
    try { mkdirSync(dirname(cache), { recursive: true }); writeFileSync(cache, JSON.stringify({ hash: r.count ? hash : "" })); } catch { /* önbellek yazılamadı */ }
    if (!r.count || hash === last) return;
    emit({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: `Kasa denetimi: ${r.count} sorun (bağlantı blokları tur sonunda üretilir; bunlar elle düzeltilmeli):\n- ${r.lines.map((l) => short(l)).join("\n- ")}${r.more ? `\n… +${r.more} daha (npm run brain:check)` : ""}` } });
  } else if (mode === "session") {
    readStdin();
    const ctx = sessionContext(root);
    if (ctx) emit({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: ctx } });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(() => { /* hook akışı asla düşürmez */ });
