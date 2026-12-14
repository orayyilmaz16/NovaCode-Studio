// auto-commit.mjs saf yardımcıları (testli: scripts/tests/autocommit-subject.test.cjs).
// Commit konusu değişen alanları söyler: geçmişte "save session changes (N files)" yığınından ne değiştiği okunamıyordu.
// Konu her zaman sayıyla başlar: auto-release.yml "chore(auto): release" önekli commit'i atlar; alan adı "release" olsa bile eşleşmez.

// Sıralı kurallar: ilk eşleşen alan kazanır
const AREAS = [
  [/^(electron\/ai\/|src\/components\/(AI|Ai)|src\/services\/ai)/, "ai"],
  [/^(electron\/git\/|src\/components\/(Git|Branch|Commit|DiffHunks))/, "git"],
  [/^(electron\/mcp\/|src\/components\/Mcp)/, "mcp"],
  [/^(electron\/remote\/|src\/components\/Remote)/, "remote"],
  [/^(electron\/terminal\/|src\/components\/(Terminal|AgentTerminal))/, "terminal"],
  [/^(electron\/security\/|src\/components\/Trust|src\/services\/trust)/, "security"],
  [/^(electron-main\.cjs|electron-preload\.cjs|electron\/)/, "electron"],
  [/^scripts\/tests\//, "tests"],
  [/^\.github\//, "ci"],
  [/^scripts\//, "scripts"],
  [/^src\/i18n\//, "i18n"],
  [/^(src\/|index\.html|public\/)/, "ui"],
  [/^server\//, "server"],
  [/^(package(-lock)?\.json)$/, "deps"],
  [/^(docs\/|durum\.d\/|changelog\.d\/|release-notes\/)|\.md$/, "docs"],
];

// Obsidian grafiği: vault.mjs yalnız bu anahtarları yönetir; yakınlaştırma/kuvvetler kullanıcıda kalır ve her oturumda değişir.
export const GRAPH_FILE = ".obsidian/graph.json";
const GRAPH_MANAGED_KEYS = ["search", "showOrphans", "hideUnresolved", "showTags", "colorGroups"];

/** Yalnız görünüm ayarı (scale, kuvvetler...) değiştiyse true: commit/PR gürültüsü, yönetilen anahtarlar aynı. Okunamazsa false (commit edilir). */
export function graphViewOnly(headText, workText) {
  try {
    const a = JSON.parse(headText);
    const b = JSON.parse(workText);
    return GRAPH_MANAGED_KEYS.every((k) => JSON.stringify(a[k]) === JSON.stringify(b[k]));
  } catch { return false; }
}

export function areaOf(file) {
  const p = String(file).replace(/\\/g, "/");
  for (const [re, name] of AREAS) if (re.test(p)) return name;
  return "misc";
}

/** Değişen dosya listesi → "chore(auto): 16 files · electron, tests, ai, docs" (en çok 4 alan, çoktan aza). */
export function commitSubject(files, maxAreas = 4) {
  const list = (files || []).filter(Boolean);
  const n = list.length;
  const count = new Map();
  for (const f of list) { const a = areaOf(f); count.set(a, (count.get(a) || 0) + 1); }
  const areas = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([a]) => a);
  const shown = areas.slice(0, maxAreas).join(", ") + (areas.length > maxAreas ? ", …" : "");
  return `chore(auto): ${n} ${n === 1 ? "file" : "files"}${shown ? ` · ${shown}` : ""}`;
}
