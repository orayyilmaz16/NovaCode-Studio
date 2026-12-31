// Yerel kullanım istatistikleri (G77): src/services/usageStats.ts + kancalar + panel. Çalıştırma: node scripts/tests/usage-stats.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const U = await vite.ssrLoadModule('/src/services/usageStats.ts');
    let s = U.emptyStats(1000);
    ok(Object.entries(s).every(([k, v]) => k === 'since' ? v === 1000 : v === 0), 'boş durum: tüm sayaçlar 0');
    const sm0 = U.summarize(s);
    ok(sm0.avgRunSec === null && sm0.apprRate === null && sm0.inlRate === null, 'veri yokken oranlar null (bölme yok)');
    s = U.addRun(s, 4000, 100, 50); s = U.addRun(s, 2000, 10, 5);
    ok(s.runs === 2 && s.runMs === 6000 && s.tokIn === 110 && s.tokOut === 55 && U.summarize(s).avgRunSec === 3, 'ajan çalıştırma: sayı, süre, token, ortalama');
    s = U.addApproval(U.addApproval(U.addApproval(s, true), true), false);
    ok(s.apprYes === 2 && s.apprNo === 1 && U.summarize(s).apprRate === 67, 'onay kabul oranı %67');
    s = U.addInline(U.addInline(s, true), false);
    ok(U.summarize(s).inlRate === 50, 'satır içi düzenleme oranı');
    const bad = U.addRun(U.emptyStats(1), -5, NaN, Infinity);
    ok(bad.runs === 1 && bad.runMs === 0 && bad.tokIn === 0 && bad.tokOut === 0, 'negatif/NaN/Infinity değerler 0 sayılır');
    const n = U.normalizeStats({ runs: 3.9, runMs: -1, tokIn: '9', apprYes: 5, since: 5, evil: 1, __proto__: { x: 1 } }, 100);
    ok(n.runs === 3 && n.runMs === 0 && n.tokIn === 0 && n.apprYes === 5 && n.since === 5 && !('evil' in n) && !({}).x, 'normalize: yalnız bilinen sayısal alanlar, tam sayıya yuvarlama');
    ok(U.normalizeStats({ since: 999999 }, 100).since === 100 && U.normalizeStats(null).runs === 0 && U.normalizeStats([]).runs === 0 && U.normalizeStats('x').runs === 0, 'gelecek tarih/yanlış tür güvenli');
    const store = {};
    globalThis.window = { localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } } };
    U.trackRun(1000, 1, 2); U.trackApproval(true); U.trackApproval(false); U.trackInline(true);
    const L = U.loadStats();
    ok(L.runs === 1 && L.tokOut === 2 && L.apprYes === 1 && L.apprNo === 1 && L.inlYes === 1, 'kayıt işlevleri depoya yazar');
    const raw = store[U.STATS_KEY];
    ok(/^\{("[a-zA-Z]+":\d+,?)+\}$/.test(raw), 'depolanan veri yalnız sayaçlardır (içerik/metin/kimlik yok)', raw);
    ok(U.resetStats().runs === 0 && U.loadStats().apprYes === 0, 'sıfırla');
    store[U.STATS_KEY] = '{x'; ok(U.loadStats().runs === 0, 'bozuk JSON → boş');
    globalThis.window = { localStorage: { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('y'); } } };
    let threw = false; try { U.trackRun(1, 1, 1); U.trackApproval(true); U.trackInline(false); } catch { threw = true; }
    ok(!threw, 'depolama hatası ana akışı bozmaz');
    delete globalThis.window;
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/trackRun\(Date\.now\(\) - runT0\.current, ev\.usage\?\.in \?\? 0, ev\.usage\?\.out \?\? 0\)/.test(ai) && /trackApproval\(Array\.isArray\(allow\)/.test(ai), 'sohbet: çalıştırma bitişi ve onay kararı sayılır');
  const ie = rd('src/components/InlineEditCard.tsx');
  ok(/trackInline\(true\)/.test(ie) && /trackInline\(false\)/.test(ie), 'satır içi düzenleme: kabul ve ret sayılır');
  ok(/<OllamaManager \/><LibraryPanel \/><SemIndexPanel \/><AgentWorktreePanel \/><NextEditPanel \/><AgentContainerPanel \/><EvalPanel \/><DepAuditPanel \/><IdeMcpPanel \/><UsageStatsPanel \/>/.test(rd('src/components/SettingsPage.tsx')) && /resetStats\(\)/.test(rd('src/components/UsageStatsPanel.tsx')), 'Ayarlar > Yapay zekâ: panel ve sıfırla');
  ok(!/fetch|XMLHttp|sendBeacon|analytics/i.test(rd('src/services/usageStats.ts') + rd('src/components/UsageStatsPanel.tsx')), 'ağ/analitik çağrısı yok');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['usTitle', 'usNote', 'usRuns', 'usAvgRun', 'usTokens', 'usApprRate', 'usInlRate', 'usReset'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nusage-stats testleri geçti');
})();
