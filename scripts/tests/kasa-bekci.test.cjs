// Kasa bekçisi (scripts/kasa-bekci.mjs + .github/workflows/kasa-bekci.yml): karar yaşlanması, bölme taslağı, rapor, iş akışı.
// Çalıştırma: node scripts/tests/kasa-bekci.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');

(async () => {
  const B = await import(pathToFileURL(path.join(root, 'scripts/kasa-bekci.mjs')).href);
  const now = new Date(Date.UTC(2027, 5, 1)); // 01.06.2027

  // ---- karar yaşlanması
  const E = [
    '## 10.11.2026 — Eski karar\nKarar: x.',
    '## 20.05.2027 — Yeni karar\nKarar: y.',
    '## 05.11.2026 — Gözden geçirilmiş karar\nKarar: z. Gözden geçirildi: 15.05.2027',
    '## 06.11.2026 — Kalıcı karar [sabit]\nKarar: k.',
    '## Tarihsiz başlık\nmetin',
    '## 01.12.2026 — Sınırda (182 gün)\nKarar: s.',
  ];
  const aged = B.agedDecisions(E, now, 180);
  ok(aged.map((x) => x.title.split(' — ')[1]).join() === 'Eski karar,Sınırda (182 gün)', 'yaşlanma: 180+ gün eski kayıtlar, en eskiden başlayarak', JSON.stringify(aged));
  ok(aged[0].date === '10.11.2026' && aged[0].age > 180, 'yaşlanma: tarih ve gün sayısı verilir');
  ok(!aged.some((x) => /Gözden geçirilmiş|Kalıcı|Tarihsiz|Yeni/.test(x.title)), 'yaşlanma: "Gözden geçirildi" işareti yaşı sıfırlar, [sabit] ve tarihsiz başlık muaf, yeni karar listelenmez');
  ok(B.agedDecisions(E, now, 400).length === 0, 'yaşlanma: eşik büyükse hiçbiri');

  // ---- bölme taslağı (dosyaya yazmaz)
  const big = (n, kb) => `## ${n}\n${'x'.repeat(kb * 1024)}\n\n`;
  const note = `---\naction: demo\n---\n# Demo\n\n## Mimari\n${'m'.repeat(2048)}\n\n${big('Eski geçmiş', 8)}${big('Ayrıntılı tarihçe', 8)}## Açık işler\nkısa\n\n<!-- vault:links:start -->\n${'l'.repeat(4096)}\n<!-- vault:links:end -->\n`;
  const p = B.splitPlan(note, 'demo');
  ok(p.totalKb > 18 && p.afterKb <= 14 && p.move.length >= 1, 'bölme taslağı: sondaki büyük bölümler hedef boyuta inene dek önerilir', JSON.stringify(p));
  ok(p.move.every((m) => m.target.startsWith('docs/brain/details/demo-') && m.target.endsWith('.md')) && !p.move.some((m) => /Açık işler/.test(m.title)), 'bölme taslağı: hedef yol ayrıntı notu, "Açık işler" ana notta kalır');
  ok(B.splitPlan('# Küçük\n\n## A\nkısa\n', 'k').move.length === 0, 'bölme taslağı: zaten küçük notta öneri yok');
  ok(p.move.map((m) => m.title).join() === 'Eski geçmiş,Ayrıntılı tarihçe' || p.move.length === 1, 'bölme taslağı: özgün sıra korunur');

  // ---- tüm kararlar (canlı + arşiv)
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-bekci-'));
  const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  W('docs/brain/DECISIONS.md', '# K\n\n## 01.02.2027 — Canlı\nx\n');
  W('docs/brain/decisions/karar-2026-11.md', '# Arşiv\n\n## 05.11.2026 — Arşivde\ny\n');
  W('docs/brain/decisions/baska.md', '## 01.01.2020 — Sayılmaz\n');
  ok(B.allDecisions(tmp).length === 2, 'kararlar: canlı günlük ve aylık arşiv okunur, başka dosya sayılmaz');
  fs.rmSync(tmp, { recursive: true, force: true });

  // ---- rapor (sentetik veri)
  const empty = { h: { stale: [], drift: [], wiki: [], split: [], big: [], near: [], enforce: { uncovered: [] } }, plans: [], aged: [], secrets: [], egress: { unknown: [], stale: [] } };
  ok(B.actionable(empty) === 0 && /kasa-bekci:sayi=0/.test(B.toMarkdown(empty, now)), 'rapor: sorun yoksa sayı 0 (issue kapanır)');
  const bad = { ...empty, h: { ...empty.h, stale: [{ f: 'docs/brain/actions/a.md', d: '2027-01-01' }], near: [{ f: 'docs/brain/actions/b.md', kb: 17 }], split: [{ f: 'docs/brain/actions/c.md', kb: 22 }] }, plans: [{ name: 'c', totalKb: 22, afterKb: 12, move: [{ title: 'Geçmiş', kb: 10, target: 'docs/brain/details/c-gecmis.md' }] }], aged,
    secrets: [{ file: 'README.md', line: 3, kind: 'IP adresi', level: 'uyarı', hint: '45.x.x.x' }], egress: { unknown: [{ host: 'yeni.io', files: ['electron/a.cjs'] }], stale: ['eski.io'] } };
  const md = B.toMarkdown(bad, now);
  ok(B.actionable(bad) === 1 + 1 + 2 + 1 + 1 && /kasa-bekci:sayi=6/.test(md), '"yaklaşıyor" iş sayılmaz; bayat, bölünmeli, yaşlı karar, şüphe ve bilinmeyen konak sayılır', md.slice(-60));
  ok(/Bölünmeli:\*\* `c` 22 KB[\s\S]*c-gecmis\.md/.test(md) && /yeni\.io/.test(md) && /README\.md:3/.test(md) && /10\.11\.2026/.test(md), 'rapor: bölme taslağı, bilinmeyen konak, gizli şüphe ve yaşlı karar görünür');
  ok(!/\[\[/.test(md), 'rapor issue\'da okunur: vikibağlantı yok');

  // ---- gerçek depo: çökmez, sayılar tutarlı; CLI dosyaya yazar ve çıkış 0
  const out = path.join(os.tmpdir(), `nova-bekci-${process.pid}.md`);
  const r = spawnSync(process.execPath, [path.join(root, 'scripts/kasa-bekci.mjs'), '--out', out], { cwd: root, encoding: 'utf8', timeout: 120000 });
  ok(r.status === 0 && fs.existsSync(out), 'süreç: gerçek depoda rapor üretilir, çıkış her zaman 0', r.stderr);
  const rep = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  ok(/^# Kasa bekçisi haftalık raporu/.test(rep) && /<!-- kasa-bekci:sayi=\d+ -->$/.test(rep.trim()), 'süreç: rapor başlığı ve sayı işareti var');
  ok(!/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(rep.replace(/\d{2}\.\d{2}\.\d{4}/g, '')), 'rapor ham IP içermez');
  try { fs.unlinkSync(out); } catch { /* yok */ }
  const before = spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).stdout;
  spawnSync(process.execPath, [path.join(root, 'scripts/kasa-bekci.mjs'), '--json'], { cwd: root, encoding: 'utf8', timeout: 120000 });
  ok(spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).stdout === before, 'bekçi hiçbir dosyayı değiştirmez');

  // ---- haftanın özeti (bilgi)
  const wk = B.weekFromGit('A\tdocs/brain/actions/yeni.md\nM\tdocs/brain/actions/eski.md\nA\trelease-notes/v1.0.0.md\nA\tdocs/brain/LOG.md\nR100\tx.md\tdocs/a.md', '+## 30.12.2026 — Yeni karar\n+gövde\n-## 01.01.2020 — eski\n+## başlık tarihsiz');
  ok(wk.added.length === 1 && wk.added[0] === 'docs/brain/actions/yeni.md' && wk.changed === 2 && wk.decisions.length === 1 && wk.decisions[0].startsWith('30.12.2026'), 'haftanın özeti: yeni/değişen not, yeni karar başlıkları (üretilen belgeler ve sürüm notları sayılmaz)');
  const withWeek = B.toMarkdown({ ...empty, week: wk }, now);
  ok(/Haftanın özeti/.test(withWeek) && /yeni karar: 1/.test(withWeek) && /kasa-bekci:sayi=0/.test(withWeek), 'rapor: özet bölümü var ve bakılacak iş sayısını değiştirmez');

  // ---- iş akışı
  const wf = fs.readFileSync(path.join(root, '.github/workflows/kasa-bekci.yml'), 'utf8');
  ok(/cron:\s*"\d+ \d+ \* \* 1"/.test(wf) && /workflow_dispatch/.test(wf), 'iş akışı: haftalık ve elle tetiklenir');
  ok(/permissions:\s*\n\s*contents:\s*read\s*\n\s*issues:\s*write/.test(wf) && !/secrets\./.test(wf) && /persist-credentials:\s*false/.test(wf) && /fetch-depth:\s*0/.test(wf), 'iş akışı: yalnız okuma + issues, gizli anahtar yok, tam geçmiş (bayat hesabı)');
  ok(['checkout', 'github-script'].every((a) => new RegExp(`uses: actions/${a}@[0-9a-f]{40}`).test(wf)) && /uses: \.\/\.github\/actions\/kur-node/.test(wf), 'iş akışı: eylemler tam SHA ile sabitli');
  ok(/kasa-bekci\.mjs --out/.test(wf) && /count === 0/.test(wf) && /state: 'closed'/.test(wf), 'iş akışı: sayı 0 ise issue kapanır');
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm kasa bekçisi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
