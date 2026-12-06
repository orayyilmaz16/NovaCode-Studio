// Obsidian "Excluded files" (.obsidian/app.json → userIgnoreFilters) eşleştirici. Obsidian kuralı: "/.../bayrak" biçimi düzenli ifade,
// aksi halde yol öneki. Kullanan: obsidian-check.mjs, brain.mjs.
export function makeIgnore(filters) {
  const tests = (filters ?? []).map((f) => {
    const m = /^\/(.+)\/([a-z]*)$/.exec(f);
    if (m) { try { const re = new RegExp(m[1], m[2]); return (p) => re.test(p); } catch { return () => false; } }
    return (p) => p.startsWith(f);
  });
  return (path) => tests.some((t) => t(path));
}
