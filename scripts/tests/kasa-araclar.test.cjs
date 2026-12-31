// Kasa araçları (Dalga 11): iskele sihirbazı (E8), yıllık arşiv (S2), karar etiketi (P7), STATE'ten taşınan katalog belgeleri (P5/D4/D5), KVKK taslağı (D7).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
const imp = (f) => import(pathToFileURL(path.join(root, f)).href);
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
(async () => {
  const I = await imp('scripts/beyin-iskele.mjs');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-iskele-'));
  try {
    const dry = I.scaffold(tmp);
    ok(dry.ok && dry.planned.length === 5 && !fs.existsSync(path.join(tmp, 'docs')), 'E8: varsayılan deneme hiçbir şey yazmaz');
    const w = I.scaffold(tmp, { apply: true, name: 'Deneme' });
    ok(w.ok && fs.existsSync(path.join(tmp, 'docs/brain/actions/ornek.md')) && /purpose: .{20,}/.test(fs.readFileSync(path.join(tmp, 'docs/brain/actions/ornek.md'), 'utf8')), 'E8: --apply iskeleti yazar (örnek aksiyonun amacı çıtaya uyar)');
    const again = I.scaffold(tmp, { apply: true });
    ok(!again.ok && /zaten var/.test(again.reason), 'E8: docs/brain varsa üzerine yazmaz');
    ok(!I.scaffold(path.join(tmp, 'yok-boyle-klasor')).ok && !I.scaffold('').ok, 'E8: var olmayan hedefte durur');
    ok(!I.plan('x\n# `|y').some((f) => /\n# `\|/.test(f.text.slice(0, 40))), 'E8: ad satır sonu/işaretlerden arındırılır');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  const A = await imp('scripts/kasa-arsiv.mjs');
  const now = new Date(2027, 11, 31);
  ok(A.dueFiles(['karar-2026-11.md', 'karar-2026-12.md', 'karar-2027-01.md', 'x.md'], now).join() === 'karar-2026-11.md', 'S2: 12 aydan eski aylık arşivler seçilir');
  ok(A.dueFiles(['karar-2026-11.md'], new Date(2026, 11, 31)).length === 0, 'S2: yeni arşiv taşınmaz');
  ok(/status: arşiv/.test(A.markArchived('---\ntype: karar\nstatus: güncel\n---\n# x')) && /^---\nstatus: arşiv\n---\n/.test(A.markArchived('# x')), 'S2: taşınan nota status: arşiv yazılır');
  ok(A.run(root).due.length === 0, 'S2: bugün taşınacak arşiv yok (deneme)');
  const K = await imp('scripts/karar-etiket.mjs');
  const r = K.tagText('## 31.12.2026 — Güvenlik açığı kapatıldı\ngövde\n## 30.12.2026 — [kasa] Zaten etiketli\n## 29.12.2026 — Rastgele başlık\nmetin');
  ok(r.changed === 2 && /— \[güvenlik\] Güvenlik/.test(r.text) && /— \[genel\] Rastgele/.test(r.text) && /— \[kasa\] Zaten/.test(r.text), 'P7: etiketsiz başlıklara konu eklenir, etiketliye dokunulmaz');
  ok(K.tagText(r.text).changed === 0, 'P7: ikinci geçiş değişiklik yapmaz (idempotent)');
  const untagged = K.files(root).flatMap((f) => rd(f).split('\n').filter((l) => /^## \d{2}\.\d{2}\.\d{4} — (?!\[)/.test(l)));
  ok(untagged.length === 0, 'P7: karar günlüğünde etiketsiz başlık yok (yenisi eklenince npm run karar:etiket -- --apply)', untagged.slice(0, 2).join(' | '));
  // P5/D4/D5
  const st = fs.statSync(path.join(root, 'docs/brain/STATE.md')).size;
  ok(st <= 30 * 1024, 'P5: STATE.md ≤ 30 KB', `${st}`);
  const ipc = rd('docs/brain/katalog/IPC-REFERANS.md'), set = rd('docs/brain/katalog/AYARLAR.md');
  ok(/`ai:/.test(ipc) && ipc.length > 4000, 'D4: IPC referansı katalogda (kanallar gruplu)');
  ok(/\| Kategori/.test(set) || /\| K/.test(set), 'D5: ayar tablosu katalogda');
  // G2, T3, S1, kb, D11
  const S = await imp('scripts/kasa-sema.mjs');
  ok(S.validateFm({ tags: ['kasa', 'testing', 'uydurma-etiket'] }).length === 0 && S.validateFm({ tags: ['Büyük Harf'] }).length === 1, 'G2: tags kapalı sözlükte ya da aksiyon adı biçiminde olmalı');
  ok(/\d+ sayfa çifti/.test(rd('docs/brain/katalog/WIKI-ESLERI.md')), 'T3: wiki TR↔EN eş kataloğu üretilir');
  const Sk = await imp('scripts/kasa-skor.mjs');
  const a1 = Sk.addRow('', new Date(2026, 11, 31), 90, [['x', 10]]);
  ok(a1.added && /\| 2026-H53 \| 31\.12\.2026 \| 90 \|/.test(a1.text) && !Sk.addRow(a1.text, new Date(2026, 11, 30), 95, []).added, 'S1: haftada tek satır eklenir');
  ok(Sk.addRow(a1.text, new Date(2027, 0, 8), 80, []).prev === 90, 'S1: önceki skor okunur (düşüş uyarısı için)');
  const V = await imp('scripts/vault.mjs');
  ok(V.health(root).near.length === 0 && V.healthScore(V.health(root)).score >= Sk.TARGET, `S1: kasa skoru hedefte (≥ ${Sk.TARGET})`, JSON.stringify(V.healthScore(V.health(root))));
  const St = await imp('scripts/kasa-stil.mjs');
  ok(Array.isArray(St.glossaryCandidates(root)), 'D11: sözlük adayları hesaplanır');
  // S5, P9, T1
  const PS = await imp('scripts/pr-summary.mjs');
  const wm = new Map([['ci-cd', ['.github/workflows/', 'scripts/a.mjs']], ['testing', ['scripts/run-tests.mjs']]]);
  ok(PS.actionsFor(['.github/workflows/x.yml', 'scripts/run-tests.mjs', 'src/z.ts'], wm).map((x) => x[0]).sort().join() === 'ci-cd,testing' && PS.actionsFor(['src/z.ts'], wm).length === 0, 'S5: değişen kodu izleyen aksiyonlar bulunur');
  const diff = 'diff --git a/electron/git/x.cjs b/electron/git/x.cjs\n--- a/electron/git/x.cjs\n+++ b/electron/git/x.cjs\n@@ -1,1 +1,2 @@\n+const a = 1;\n';
  ok(PS.analyze(diff, new Map([['git-github', ['electron/git/']]])).some((x) => /Güncellenmesi gereken notlar/.test(x.title) && /git-github/.test(x.detail)), 'S5: PR özeti güncellenecek notları bilgi olarak yazar');
  ok(/kasa-split\.mjs \$\{p\.name\} --apply/.test(fs.readFileSync(path.join(root, 'scripts/kasa-bekci.mjs'), 'utf8')), 'P9: bekçi raporu hazır bölme komutunu yazar');
  ok(/\| Tarih \| Not \| Alan \| Açık iş \| Doğrulama \|/.test(rd('docs/brain/katalog/ACIK-ISLER.md')), 'T1: açık işler kataloğu üretilir');
  ok(/--surum/.test(fs.readFileSync(path.join(root, 'scripts/obsidian-live.mjs'), 'utf8')) && /\.kasa-ekran\//.test(rd('.gitignore')), 'C8: ekran görüntüsü arşivi yerel ve .gitignore\'da');
  ok(/g4-5/.test(rd('docs/brain/AKIS.canvas')) && /Ajan araç zinciri/.test(rd('docs/brain/AKIS.canvas')), 'C4: AKIS tuvalinde ajan araç zinciri sütunu var');
  // D7
  const kv = rd('docs/brain/details/kvkk-veri-envanteri-taslak.md');
  ok(/status: taslak/.test(kv) && /hukuk/i.test(kv) && ['Veri türü', 'Önerilen hukuki sebep', 'Saklama', 'Yurt dışı'].every((h) => kv.includes(h)), 'D7: KVKK envanteri taslak olarak işaretli ve tüm sütunları içerir');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
