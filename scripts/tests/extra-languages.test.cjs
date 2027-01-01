// src/services/extraLanguages.ts: TOML/Zig/KDL hafif renklendirme (DL6) ve dil eşlemesi.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/extraLanguages.ts');
    const regs = []; const provs = {};
    const mon = { languages: { register: (l) => regs.push(l), setMonarchTokensProvider: (id, d) => { provs[id] = d; } } };
    M.setExtraLanguages(mon); M.setExtraLanguages(mon);
    ok(regs.map((r) => r.id).join() === 'toml,zig,kdl' && regs[0].extensions[0] === '.toml', 'üç dil bir kez kaydolur');
    const tok = (id, s) => { for (const [re, t] of provs[id].tokenizer.root) if (re.test(s)) return t; return 'yok'; };
    ok(tok('toml', '# not') === 'comment' && tok('toml', '[package]') === 'type' && tok('toml', 'name = "x"') === 'variable' && tok('toml', 'true') === 'keyword', 'TOML: yorum, tablo, anahtar, mantıksal');
    ok(tok('zig', '// c') === 'comment' && tok('zig', 'const x') === 'keyword' && tok('zig', '@import') === 'function' && tok('zig', 'u32') === 'type', 'Zig: yorum, anahtar sözcük, yerleşik, tür');
    ok(tok('kdl', '// c') === 'comment' && tok('kdl', '"s"') === 'string' && tok('kdl', 'node') === 'type', 'KDL: yorum, dizgi, düğüm adı');
    const bad = Object.values(provs).flatMap((p) => p.tokenizer.root).filter(([re]) => { try { return 'a'.match(re) === undefined; } catch { return true; } });
    ok(bad.length === 0, 'tüm kurallar geçerli düzenli ifade');
    const L = await vite.ssrLoadModule('/src/services/lang.ts');
    ok(['a.toml', 'b.zig', 'c.kdl'].map(L.languageFromName).join() === 'toml,zig,kdl' && L.languageLabel('zig') === 'Zig' && L.languageLabel('toml') === 'TOML', 'uzantı eşlemesi ve etiketler');
    ok(/toml: 'toml', zig: 'zig', kdl: 'kdl'/.test(fs.readFileSync(path.join(root, 'electron/workspace/fs-ipc.cjs'), 'utf8')), 'ana süreç tablosu renderer ile aynı');
    console.log(`extra-languages: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
