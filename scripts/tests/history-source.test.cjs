// Yerel geçmiş kaynak etiketi (G68): sürümün yerine geçen değişikliği kullanıcı / ajan / silme olarak etiketler; ajan yazması anlık görüntü alır.
// Çalıştırma: node scripts/tests/history-source.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root0 = path.join(__dirname, '..', '..');
const H = require(path.join(root0, 'electron/workspace/history.cjs'));
const T = require(path.join(root0, 'electron/ai/ai-tools.cjs'));
const rd = (f) => fs.readFileSync(path.join(root0, f), 'utf8');
(async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-hsrc-'));
  const root = path.join(base, 'ws'); fs.mkdirSync(root);
  const file = path.join(root, 'a.txt');
  const h = H.create({ userDataDir: path.join(base, 'ud'), getRoot: () => root, isInside: (p) => path.resolve(p).startsWith(root) });
  fs.writeFileSync(file, 'v1'); await h.snapshot(file, 'v2');                // varsayılan: user
  fs.writeFileSync(file, 'v2'); await h.snapshot(file, 'v3', 'agent');
  fs.writeFileSync(file, 'v3'); await h.snapshot(file, 'v4', 'sahte-kaynak'); // bilinmeyen değer user olur
  fs.writeFileSync(file, 'v4'); await h.snapshot(file, undefined, 'delete');
  const l = (await h.list(file)).sort((a, b) => a.time - b.time);
  ok(l.map((v) => v.source).join() === 'user,agent,user,delete', 'kaynaklar: varsayılan user, agent, bilinmeyen→user, delete', l.map((v) => v.source).join());
  // eski sürümler (sources.json yok) user görünür
  const dir = path.dirname(path.join(base, 'ud', 'x')); void dir;
  let removed = 0;
  for (const d of fs.readdirSync(path.join(base, 'ud'), { recursive: true })) if (String(d).endsWith('sources.json')) { fs.unlinkSync(path.join(base, 'ud', String(d))); removed++; }
  ok(removed === 1 && (await h.list(file)).every((v) => v.source === 'user'), 'sources.json yoksa (eski kayıt) hepsi user');
  const metaRel = fs.readdirSync(path.join(base, 'ud'), { recursive: true }).map(String).find((d) => d.endsWith('meta.json'));
  const badFile = path.join(base, 'ud', metaRel.replace('meta.json', 'sources.json'));
  fs.writeFileSync(badFile, '{bozuk');
  ok((await h.list(file)).length === 4, 'bozuk sources.json listeyi bozmaz');
  fs.unlinkSync(badFile);
  // budama: eski kayıtlar sources.json'dan da silinir
  const f2 = path.join(root, 'b.txt');
  for (let i = 0; i < 34; i++) { fs.writeFileSync(f2, 'c' + i); await h.snapshot(f2, 'c' + (i + 1), i % 2 ? 'agent' : 'user'); }
  const l2 = await h.list(f2);
  ok(l2.length === 30 && l2.some((v) => v.source === 'agent') && l2.some((v) => v.source === 'user'), 'budamadan sonra 30 sürüm, etiketler korunur', String(l2.length));
  const sf = fs.readdirSync(path.join(base, 'ud'), { recursive: true }).map(String).filter((d) => d.endsWith('sources.json')).map((d) => JSON.parse(fs.readFileSync(path.join(base, 'ud', d), 'utf8')));
  ok(sf.some((m) => Object.keys(m).length === 30), 'sources.json budanan sürümleri tutmaz (30 kayıt)', JSON.stringify(sf.map((m) => Object.keys(m).length)));
  // ajan aracı yazmadan önce ctx.snap çağırır (gerçek runTool)
  const ws = path.join(base, 'ag'); fs.mkdirSync(ws);
  fs.writeFileSync(path.join(ws, 'x.js'), 'eski\n');
  const snaps = [];
  const ctx = { root: ws, autoApproveEdits: true, changed: new Set(), cache: null, profile: null, snap: async (f) => { snaps.push([path.basename(f), fs.readFileSync(f, 'utf8')]); }, approve: async () => true, trusted: true };
  let err = null;
  try { await T.runTool('write_file', { path: 'x.js', content: 'yeni\n' }, ctx); } catch (e) { err = e; }
  ok(!err && snaps.length === 1 && snaps[0][1] === 'eski\n' && fs.readFileSync(path.join(ws, 'x.js'), 'utf8') === 'yeni\n', 'write_file: yazmadan ÖNCE eski içerikle snap çağrılır', String(err));
  const tools = rd('electron/ai/ai-tools.cjs');
  ok((tools.match(/if \(ctx\.snap\) await ctx\.snap\(file\)/g) || []).length === 3, 'üç yazma yolunun (write/edit/replace) hepsi snap çağırır');
  ok(/localHistory\.snapshot\(file, undefined, 'agent'\)/.test(rd('electron/ai/ai.cjs')) && /getMcp: \(\) => mcpManager, localHistory/.test(rd('electron-main.cjs')), 'ai.register localHistory alır, kaynak agent');
  ok(/snapshot\(targetPath, undefined, 'delete'\)/.test(rd('electron/workspace/fs-ipc.cjs')), 'silme kaynağı delete');
  ok(/srcFilter/.test(rd('src/components/TimelinePanel.tsx')) && /tlSrcNote/.test(rd('src/components/TimelinePanel.tsx')), 'zaman çizelgesi süzgeç ve etiket');
  const dev = rd('src/i18n/uiTextDev.ts');
  ok(['tlSrcAll', 'tlSrcUser', 'tlSrcAgent', 'tlSrcDelete', 'tlSrcNote'].every((k) => { const i = dev.indexOf(`  ${k}: {`); if (i < 0) return false; const b = dev.slice(i, dev.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  try { fs.rmSync(base, { recursive: true, force: true }); } catch { /* */ }
  console.log(fails ? `\n${fails} test başarısız` : '\nhistory-source testleri geçti');
})();
