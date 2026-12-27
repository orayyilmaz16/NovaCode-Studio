'use strict';
// Ajan akış yardımcıları (saf, testli): salt okunur araç sonucu önbelleği, doğrulama komutlarını bulma, adım özeti.
// Dosya sistemi yalnız verilen fs ile OKUNUR (package.json, Cargo.toml, go.mod, pytest.ini...). Komut çalıştırmaz: çalıştırma ai-tools.runTool'dan geçer (onay kuralları aynı).
// Kural: docs/brain/details/ai-ajan-akis.md
const path = require('path');

// ---------- Araç sonucu önbelleği (G62) ----------
const CACHEABLE = new Set(['read_file', 'list_dir', 'search_text']);
/**
 * Aynı oturumda aynı salt okunur çağrı, arada yazma/komut olmadıkça önbellekten gelir. read_file anahtarına dosya mtime+boyut girer
 * (dışarıdan değişen dosya eski içerikle yanıtlanmaz). Yazma/komut/MCP çağrısı hepsini temizler. En çok 100 giriş.
 */
function createToolCache(statFn) {
  const m = new Map();
  let hits = 0;
  const keyOf = (tool, input, root) => {
    let extra = '';
    if (tool === 'read_file' || tool === 'list_dir') {
      try { const st = statFn(path.resolve(root, String(input.path || '.'))); extra = `${st.mtimeMs}:${st.size}`; } catch { return null; }
    }
    let j = ''; try { j = JSON.stringify(input); } catch { return null; }
    return `${tool}|${root}|${j.slice(0, 800)}|${extra}`;
  };
  return {
    get hits() { return hits; },
    get size() { return m.size; },
    get(tool, input, root) {
      if (!CACHEABLE.has(tool)) return undefined;
      const k = keyOf(tool, input || {}, root);
      if (!k || !m.has(k)) return undefined;
      hits++;
      return m.get(k);
    },
    set(tool, input, root, value) {
      if (!CACHEABLE.has(tool) || typeof value !== 'string') return;
      const k = keyOf(tool, input || {}, root);
      if (!k) return;
      if (m.size >= 100) m.delete(m.keys().next().value);
      m.set(k, value);
    },
    /** Yazma, komut ya da MCP çağrısından sonra. */
    invalidate() { m.clear(); },
    isCacheable: (tool) => CACHEABLE.has(tool)
  };
}

// ---------- Döngü bekçisi: aynı çağrı, aynı sonuç ----------
/**
 * Model aynı aracı aynı girdiyle ve aynı sonuçla üst üste çağırıyorsa (gerçek qwen2.5-coder:7b denemesinde görüldü: hata mesajını okuyup aynı çağrıyı 6 kez yineledi),
 * `limit`. çağrı ÇALIŞTIRILMAZ (onay penceresi de açılmaz); model farklı yaklaşım denemeye yönlendirilir. Dosya yazan araç/komut sonucu değiştirebileceğinden
 * `reset()` ile sayaçlar temizlenir. Yalnız aynı imza + birebir aynı çıktı sayılır; farklı sonuç veren tekrar (ör. testin düzeldiği) sayaca girmez.
 */
function createLoopGuard(limit = 3) {
  const seen = new Map(); // imza -> { out, n }
  const sig = (tool, input) => { let j = ''; try { j = JSON.stringify(input || {}); } catch { j = '?'; } return `${tool}|${j.slice(0, 1200)}`; };
  return {
    check(tool, input) {
      const e = seen.get(sig(tool, input));
      if (!e || e.n < limit - 1) return null;
      return `Döngü uyarısı: ${tool} aracını aynı girdiyle ${e.n} kez çağırdın ve hep aynı sonucu aldın; bu çağrı tekrar çalıştırılmadı. Sonucu dikkatle oku (hata/uyarı metni ne diyor?), girdiyi değiştir ya da farklı bir araç/yaklaşım dene; çözemiyorsan kullanıcıya sor. / Loop warning: ${tool} was called ${e.n} times with identical input and output; not re-run. Change the input or approach, or ask the user.`;
    },
    record(tool, input, out) {
      const k = sig(tool, input); const e = seen.get(k);
      if (e && e.out === out) e.n++; else seen.set(k, { out, n: 1 });
      if (seen.size > 50) seen.delete(seen.keys().next().value);
    },
    reset() { seen.clear(); },
    get size() { return seen.size; }
  };
}

// ---------- Doğrulama komutlarını bulma (G5) ----------
const SCRIPT_ORDER = ['typecheck', 'type-check', 'lint', 'test'];
/**
 * Projenin kendi doğrulama komutlarını bulur (en çok 3). Yalnız otonom izin listesindeki biçimlerde komut üretir: kullanıcı betiği
 * package.json'da tanımladıysa `npm run <ad>`; Cargo/go/pytest işaret dosyalarına göre standart komutlar.
 * deps: { readText(rel) → string|null, exists(rel) → bool }.
 */
function detectVerifyCommands(deps) {
  const out = [];
  const pkgText = deps.readText('package.json');
  if (pkgText) {
    let scripts = {};
    try { const j = JSON.parse(pkgText); if (j && typeof j.scripts === 'object' && j.scripts) scripts = j.scripts; } catch { /* bozuk package.json */ }
    for (const n of SCRIPT_ORDER) if (typeof scripts[n] === 'string' && /^[\w-]+$/.test(n)) out.push(`npm run ${n}`);
  }
  if (!out.length && deps.exists('tsconfig.json')) out.push('npx tsc --noEmit');
  if (deps.exists('Cargo.toml')) out.push('cargo check');
  if (deps.exists('go.mod')) out.push('go vet ./...');
  if (deps.exists('pytest.ini') || deps.exists('pyproject.toml') || deps.exists('tox.ini')) out.push('pytest');
  return [...new Set(out)].slice(0, 3);
}

/** Doğrulama sonuçlarından modele giden mesaj. results: [{cmd, ok, text}] */
function buildVerifyMessage(results) {
  const bad = results.filter((r) => !r.ok);
  const body = results.map((r) => `### ${r.cmd} → ${r.ok ? 'BAŞARILI' : 'BAŞARISIZ'}\n${String(r.text || '').slice(0, 1500)}`).join('\n\n');
  return bad.length
    ? `Otomatik doğrulama başarısız oldu. Hataları düzelt, sonra yaptığını kısaca özetle.\n\n${body}`
    : `Otomatik doğrulama başarılı. Yaptığın değişiklikleri iki cümleyle özetle.\n\n${body}`;
}

// ---------- Adım özeti (G8 tek adım kipi) ----------
/** Onay kartı için: bu turda çalışan araçların kısa listesi. calls: [{name, target}] */
function stepSummary(calls) {
  return calls.slice(0, 8).map((c) => `${c.name}${c.target ? ' ' + String(c.target).replace(/[\u0000-\u001f]/g, ' ').slice(0, 80) : ''}`).join('\n');
}

module.exports = { createLoopGuard, createToolCache, detectVerifyCommands, buildVerifyMessage, stepSummary, CACHEABLE };
