// Devir/karar notu taslağı (scripts/draft-notes.mjs): alan eşlemesi, taslak içeriği (yalnız yol; içerik uydurma yok), yer tutucu denetimi,
// onaylama (durum.d + karar günlüğü) ve gizli dosya/içerik sızmaması. Çalıştırma: node scripts/tests/draft-notes.test.cjs
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');

(async () => {
  const D = await import(pathToFileURL(path.join(root, 'scripts/draft-notes.mjs')).href);

  // ---- alan eşleme
  const acts = [{ name: 'mcp', watches: ['electron/mcp/', 'src/components/McpPanel.tsx'] }, { name: 'testing', watches: ['scripts/run-tests.mjs'] }];
  const m = D.matchAreas(['electron/mcp/a.cjs', 'electron/mcp/b.cjs', 'scripts/run-tests.mjs', 'src/yok.ts'], acts);
  ok(m.areas.join() === 'mcp,testing' && m.none === 1, 'dosyalar izleyen aksiyonlara eşlenir (çok dosya önce), eşleşmeyen sayılır', JSON.stringify(m));

  // ---- taslak içeriği
  const files = [{ path: 'electron/mcp/a.cjs', add: 3, del: 1 }, { path: 'src/yok.ts', add: 0, del: 0 }];
  const d = D.buildDraft({ files, areas: ['mcp'], none: 1, date: '13.12.2026' });
  ok(/^---\ntype: taslak\nareas: \[mcp\]\n---/.test(d) && d.includes('`electron/mcp/a.cjs` +3 −1') && d.includes('Dosyalar (2)'), 'taslak: ön yazı, dosya yolları ve satır sayıları');
  ok((d.match(/<…>/g) || []).length >= 6 && /Ne yapıldı: <…>/.test(d) && /Açık: <…>/.test(d), 'içerik uydurulmaz: ne yapıldı / denenmedi / açık yer tutucudur');
  const p0 = D.parseDraft(d);
  ok(p0.missing.join() === 'Ne yapıldı,Ne DENENMEDİ,Açık' && p0.areas.join() === 'mcp' && p0.decision && /<…>/.test(p0.decision), 'boş taslakta üç alan eksik görünür, karar bölümü yer tutuculu');

  const filled = d.replace('Ne yapıldı: <…>', 'Ne yapıldı: sunucu durdurma düzeltildi.').replace('Ne DENENMEDİ: <…>', 'Ne DENENMEDİ: gerçek sunucu.').replace('Açık: <…>', 'Açık: yok.');
  const p1 = D.parseDraft(filled);
  ok(p1.missing.length === 0 && D.durumText(p1) === 'Alanlar: mcp. Ne yapıldı: sunucu durdurma düzeltildi. Ne DENENMEDİ: gerçek sunucu. Açık: yok.', 'doldurulan taslaktan durum notu metni', D.durumText(p1));
  ok(D.insertDecision('# K\n\nGiriş.\n\n## 01.12.2026 — eski\nx\n', '## 13.12.2026 — yeni\ny') === '# K\n\nGiriş.\n\n## 13.12.2026 — yeni\ny\n\n## 01.12.2026 — eski\nx\n', 'karar kaydı günlüğün en üstüne eklenir');

  // ---- onaylama (geçici kasada)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-draft-'));
  const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  W('docs/brain/actions/mcp.md', '---\naction: mcp\n---\n# M\n');
  W('docs/brain/DECISIONS.md', '# Karar günlüğü\n\nGiriş.\n\n## 01.12.2026 — eski\nx\n');
  const draftFile = `${D.DRAFT_DIR}/20261213-000000-taslak.md`;
  W(draftFile, d);
  let r = D.approve(tmp, draftFile, 'deneme');
  ok(!r.ok && /yer tutucu dolmamış: Ne yapıldı, Ne DENENMEDİ, Açık/.test(r.error) && fs.existsSync(path.join(tmp, draftFile)), 'yer tutucu doluyken onay reddedilir, taslak silinmez', JSON.stringify(r));
  const okDraft = filled.replace(/\n## Karar[\s\S]*?(?=\n## Sürüm notu)/, '');
  W(draftFile, okDraft);
  r = D.approve(tmp, '../../x.md', 'deneme');
  ok(!r.ok && /taslak bulunamadı/.test(r.error), 'taslak klasörü dışındaki yol reddedilir');
  r = D.approve(tmp, draftFile, 'deneme');
  const notes = fs.existsSync(path.join(tmp, 'durum.d')) ? fs.readdirSync(path.join(tmp, 'durum.d')) : [];
  const note = notes.length ? fs.readFileSync(path.join(tmp, 'durum.d', notes[0]), 'utf8') : '';
  ok(r.ok && notes.length === 1 && /Alanlar: mcp\. Ne yapıldı: sunucu durdurma düzeltildi\..* <!-- alan: mcp -->/.test(note) && !r.decision, 'onay: durum.d notu (tarih ve alan işaretiyle) yazılır, karar bölümü silinmişse günlüğe dokunulmaz', JSON.stringify(r) + note);
  ok(!fs.existsSync(path.join(tmp, draftFile)), 'onaydan sonra taslak silinir');
  W(draftFile, filled.replace('## 13.12.2026 — <…>\nKarar: <…> Neden: <…> Sonuç: <…>', '## 13.12.2026 — Gerçek karar\nKarar: a. Neden: b. Sonuç: c.'));
  r = D.approve(tmp, draftFile, 'ikinci');
  ok(r.ok && r.decision && /^# Karar günlüğü\n\nGiriş\.\n\n## 13\.12\.2026 — Gerçek karar/.test(fs.readFileSync(path.join(tmp, 'docs/brain/DECISIONS.md'), 'utf8')), 'dolu karar bölümü karar günlüğüne en üste eklenir', JSON.stringify(r));
  fs.rmSync(tmp, { recursive: true, force: true });

  // ---- üretim: yalnız yollar, gizli dosya ve içerik sızmaz
  const g = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-draft-g-'));
  const W2 = (f, t) => { fs.mkdirSync(path.join(g, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(g, f), t); };
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd: g, stdio: 'ignore' });
  git('init', '-q');
  W2('docs/brain/actions/mcp.md', '---\naction: mcp\npurpose: p\nreads: []\nwrites: []\nwatches: [src/a.ts]\n---\n# M\n');
  W2('src/a.ts', 'export const a = 1;\n');
  git('add', '-A'); git('commit', '-q', '-m', 'ilk');
  W2('src/a.ts', 'export const a = "GIZLI_DEGER_123";\n');
  // sahte değer çalışma anında birleştirilir: kaynakta gerçek anahtar gibi görünen düz metin kalmasın (gitleaks)
  W2('src/.env', ['TO', 'KEN'].join('') + '=' + ['GIZLI', 'ANAHTAR', '456'].join('_') + '\n');
  W2('src/keys/id.pem', 'PEM_ICERIK\n');
  const res = D.generate(g);
  const txt = res.file ? fs.readFileSync(path.join(g, res.file), 'utf8') : '';
  ok(res.file && /`src\/a\.ts` \+1 −1/.test(txt) && /areas: \[mcp\]/.test(txt), 'üretim: değişen dosya yolu, satır sayısı ve alan', txt);
  ok(!/GIZLI|PEM_ICERIK|\.env|id\.pem/.test(txt), 'taslağa dosya içeriği ve gizli dosya yolu girmez (KVKK/gizlilik)');
  fs.rmSync(g, { recursive: true, force: true });
  const none = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-draft-n-'));
  execFileSync('git', ['init', '-q'], { cwd: none });
  ok(D.generate(none).file === null, 'değişen kod dosyası yoksa taslak üretilmez');
  fs.rmSync(none, { recursive: true, force: true });

  // ---- bağlantılar: gitignore ve npm komutları
  const ign = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  ok(/docs\/brain\/notlar\/taslaklar\//.test(ign), 'taslak klasörü git dışı (onaysız commit yok)');
  ok(pkg.scripts.taslak === 'node scripts/draft-notes.mjs' && /--approve/.test(pkg.scripts['taslak:onayla']), 'npm run taslak / taslak:onayla tanımlı');

  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm taslak testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
