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
  // D7
  const kv = rd('docs/brain/details/kvkk-veri-envanteri-taslak.md');
  ok(/status: taslak/.test(kv) && /hukuk/i.test(kv) && ['Veri türü', 'Önerilen hukuki sebep', 'Saklama', 'Yurt dışı'].every((h) => kv.includes(h)), 'D7: KVKK envanteri taslak olarak işaretli ve tüm sütunları içerir');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
