#!/usr/bin/env node
// Hata döngüsü bekçisi (PostToolUse, Bash): aynı komut aynı hatayla ikinci kez başarısız olursa Claude'a "dur, nedenini bul, raporla" der.
// Kural (CLAUDE.md "Aynı hata iki kez tekrarlanırsa dur, raporla") bugüne dek yalnız talimattı; hook durumsuz olduğu için sayaç yerel
// önbellekte tutulur (.nova-cache/error-loop.json, git'e girmez). Hiçbir şey engellenmez: yalnız bağlama kısa bir not eklenir.
// KVKK: komut metni ve hata satırı DİSKE YAZILMAZ; yalnız kısa karma (sha1) imza ve sayaç saklanır. Önbellek 24 saatte süzülür.
// Kullanım: stdin'den hook JSON'u. Kapatma: NOVA_ERRORLOOP=off. Kural: docs/brain/actions/doc-sync.md
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const OFF = process.env.NOVA_ERRORLOOP === "off";
const DIR = process.env.NOVA_CACHE_DIR || ".nova-cache";
const FILE = join(DIR, "error-loop.json");
export const WINDOW_MS = 20 * 60 * 1000;
const KEEP_MS = 24 * 60 * 60 * 1000;

/** Hook girdisinden "başarısız mı" + kısa hata satırı çıkarır (araç yanıt biçimi sürümler arası değişebilir; savunmacı). */
export function failureOf(input) {
  const r = input?.tool_response;
  const obj = r && typeof r === "object" ? r : { stdout: typeof r === "string" ? r : "" };
  const text = `${obj.stderr ?? ""}\n${obj.stdout ?? ""}\n${obj.output ?? ""}\n${obj.error ?? ""}`;
  const code = [obj.exit_code, obj.exitCode, obj.returncode, obj.code].find((x) => Number.isInteger(x));
  const flagged = obj.is_error === true || obj.isError === true || (code !== undefined && code !== 0);
  if (obj.interrupted === true) return null; // kullanıcı kesti: hata sayılmaz
  const line = text.split(/\r?\n/).map((l) => l.trim()).find((l) => /^(HATA|FAIL|FAILED|ERROR|Error:|npm ERR!|fatal:|SyntaxError|TypeError|ReferenceError)/i.test(l) || /\b(ENOENT|EACCES|EADDRINUSE|ECONNREFUSED|Cannot find module)\b/.test(l));
  if (!flagged && !line) return null;
  return { line: (line || text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(-1)[0] || "").slice(0, 160) };
}

/** Komut + hata satırından kararlı imza: sayılar, yollar ve zamanlar atılır (aynı hata farklı süre/yol ile gelse de eşleşsin). */
export function signature(command, line) {
  const norm = (s) => String(s).toLowerCase().replace(/[a-z]:[\\/][^\s"']*|\/[^\s"']*\//g, "<yol>").replace(/\d+(?:[.,]\d+)*/g, "#").replace(/\s+/g, " ").trim().slice(0, 140);
  return createHash("sha1").update(`${norm(command)}|${norm(line)}`).digest("hex").slice(0, 16);
}

/** Sayaç durumunu günceller; döner: bu imzanın pencere içindeki sayısı. */
export function bump(state, sig, now = Date.now()) {
  const entries = Object.fromEntries(Object.entries(state.entries || {}).filter(([, v]) => now - v.last < KEEP_MS));
  const cur = entries[sig];
  entries[sig] = cur && now - cur.last < WINDOW_MS ? { n: cur.n + 1, last: now } : { n: 1, last: now };
  state.entries = entries;
  return entries[sig].n;
}

export function noteFor(n) {
  if (n < 2) return "";
  return n === 2
    ? "Aynı komut aynı hatayla ikinci kez başarısız oldu. Üçüncü kez deneme: nedeni bul (hata metnini ve ilgili dosyayı oku), farklı bir yol seç ya da kullanıcıya raporla."
    : `Aynı hata ${n}. kez tekrarlandı. DUR: denemeyi bırak, bulduklarını ve denemediklerini kullanıcıya raporla (CLAUDE.md: aynı hata iki kez tekrarlanırsa dur).`;
}

function main() {
  let input = {};
  try { input = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch { return; }
  if (OFF || input.tool_name !== "Bash") return;
  const f = failureOf(input);
  if (!f) return;
  let state = {};
  try { if (existsSync(FILE)) state = JSON.parse(readFileSync(FILE, "utf8")); } catch { state = {}; }
  const n = bump(state, signature(input.tool_input?.command ?? "", f.line));
  try { mkdirSync(dirname(FILE), { recursive: true }); writeFileSync(FILE, JSON.stringify(state)); } catch { /* önbellek yazılamazsa akış durmaz */ }
  const note = noteFor(n);
  if (note) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: note } }));
}

if (/error-loop\.mjs$/.test(process.argv[1] || "")) main();
