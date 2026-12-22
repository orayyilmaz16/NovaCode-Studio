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
export const GRAPH_SEED_FILE = ".obsidian/nova-graph-seed.json";

/** Yalnız görünüm ayarı (scale, kuvvetler...) değiştiyse true: commit/PR gürültüsü, yönetilen anahtarlar aynı. Okunamazsa false (commit edilir).
 *  Damga (tohum) dosyası da değiştiyse görünüm değerleri bilerek yazılmıştır: gürültü sayılmaz, damga ile birlikte commit edilir. */
export function graphViewOnly(headText, workText, changedPaths = []) {
  if (changedPaths.includes(GRAPH_SEED_FILE)) return false;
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

/**
 * Birleşmiş (squash) bir auto/ dalında, birleşmeden SONRA eklenen commit'leri `origin/main`'den açılan YENİ dala taşır
 * (16.12.2026: harcanmış dalda devam etmek, değişikliğin PR'sız kalmasına ya da başka bir PR'a karışmasına yol açıyordu).
 *   git      (...args) => çıktı; hata fırlatır; çalışma klasörünü çağıran bağlar
 *   branch   harcanmış yerel dal (şu an çıkış yapılmış)
 *   mergedAt PR'ın birleşme zamanı (ISO)
 *   newBranch açılacak yeni dalın adı
 * Kural: yalnız birleşmeden sonraki, birleştirme olmayan VE `origin/main`'de eşi bulunmayan commit'ler taşınır (`git cherry`);
 * çakışırsa her şey geri alınır (`{ ok:false, reason:"conflict" }`), kirli ağaç stash ile taşınır ve geri açılır. `--force` yok.
 */
export function rehomeAfterMerge({ git, branch, mergedAt, newBranch, base = "origin/main" }) {
  const lines = (s) => String(s || "").split("\n").map((x) => x.trim()).filter(Boolean);
  let mergedBase = "";
  try { mergedBase = git("rev-list", "-1", `--before=${mergedAt}`, "HEAD").trim(); } catch { /* geçmiş okunamadı */ }
  if (!mergedBase) return { ok: false, reason: "no-base" };
  const afterMerge = new Set(lines(git("rev-list", "--reverse", "--no-merges", `${mergedBase}..HEAD`)));
  const needed = lines(git("cherry", base, "HEAD")).filter((l) => l.startsWith("+")).map((l) => l.split(/\s+/)[1]);
  const commits = lines(git("rev-list", "--reverse", "--no-merges", `${mergedBase}..HEAD`)).filter((c) => afterMerge.has(c) && needed.some((n) => c.startsWith(n) || n.startsWith(c)));

  const dirty = !!git("status", "--porcelain").trim();
  let stashed = false;
  if (dirty) { try { git("reset", "-q"); } catch { /* indeks zaten temiz */ } git("stash", "push", "-u", "-q", "-m", "nova-rehome"); stashed = true; }
  const back = (why) => {
    try { git("cherry-pick", "--abort"); } catch { /* sürüyor değildi */ }
    try { git("switch", "-q", branch); } catch { /* dal değişmemişti */ }
    try { git("branch", "-D", newBranch); } catch { /* oluşmamıştı */ }
    if (stashed) { try { git("stash", "pop", "-q"); } catch { /* stash 'nova-rehome' olarak saklı */ } }
    return { ok: false, reason: why };
  };
  try { git("switch", "-q", "-c", newBranch, base); } catch { return back("switch"); }
  for (const c of commits) {
    try { git("cherry-pick", c); }
    catch {
      // Taşınan commit main'de zaten varsa (boş kalır) atla; gerçek çakışmada hepsini geri al
      let clean = false;
      try { clean = !git("status", "--porcelain").trim(); } catch { /* okunamadı */ }
      if (clean) { try { git("cherry-pick", "--skip"); continue; } catch { /* atlanamadı */ } }
      return back("conflict");
    }
  }
  if (stashed) {
    try { git("stash", "pop", "-q"); }
    catch { return { ok: true, branch: newBranch, moved: commits.length, warn: "stash geri açılamadı (çakışma): değişiklikler 'nova-rehome' stash'inde saklı" }; }
  }
  try { git("branch", "-D", branch); } catch { /* silinemedi: zararsız */ }
  return { ok: true, branch: newBranch, moved: commits.length };
}
