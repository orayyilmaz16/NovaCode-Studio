// Kabul listesi yeniden inceleme (scripts/vault-lib.mjs dueForReview): 180 günü aşan, tarihsiz ya da bozuk tarihli kayıtlar yakalanır.
// Çalıştırma: node scripts/tests/accept-review.test.cjs
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const { dueForReview, ACCEPT_REVIEW_DAYS } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'vault-lib.mjs')).href);
  const now = new Date(Date.UTC(2026, 11, 18)); // 18.12.2026
  ok(ACCEPT_REVIEW_DAYS === 180, 'eşik 180 gün');
  ok(dueForReview([{ label: 'a', on: '18.12.2026' }, { label: 'b', on: '01.01.2026' }], now).map((x) => x.label).join() === 'b', 'yeni kayıt geçer, 350 günlük kayıt incelemeye düşer');
  const edge = new Date(Date.UTC(2026, 5, 21)); // 18.12.2026'dan tam 180 gün önce
  ok(dueForReview([{ label: 'e', on: '21.06.2026' }], now).length === 0 && dueForReview([{ label: 'e', on: '20.06.2026' }], now).length === 1, 'sınır: 180. gün geçer, 181. gün düşer', String(edge));
  ok(dueForReview([{ label: 't', on: '' }, { label: 'u' }, { label: 'x', on: '2026-12-18' }, { label: 'y', on: '31.02.2026x' }], now).length === 4, 'tarihsiz ve bozuk biçimli kayıt da incelemeye düşer (sessizce kalıcılaşmaz)');
  ok(dueForReview([{ label: 'g', on: '19.12.2026' }], now).length === 0, 'gelecek tarihli kayıt (saat farkı) hata sayılmaz');
  // gerçek depo: ipc-reviewed.json inceleme tarihi geçerli biçimde
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'ipc-reviewed.json'), 'utf8'));
  ok(/^\d{2}\.\d{2}\.\d{4}$/.test(j._inceleme || ''), 'ipc-reviewed.json "_inceleme" tarihi GG.AA.YYYY biçiminde');
  // Her kabul kaydı inceleyenini bildirir (agent ya da kurucu); biri yoksa "kim onayladı" belirsiz kalır
{
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'audit-scan.mjs'), 'utf8');
  const block = src.slice(src.indexOf('const VERIFIED = ['), src.indexOf('];', src.indexOf('const VERIFIED = [')));
  const rows = block.split('\n').filter((l) => /\{ id: "/.test(l));
  ok(rows.length >= 10 && rows.every((l) => /by: "(agent|kurucu)"/.test(l)), `kabul kayıtlarının hepsi inceleyeni bildirir (${rows.length})`, rows.filter((l) => !/by: "(agent|kurucu)"/.test(l)).join(' | ').slice(0, 160));
}
console.log(fails ? `\n${fails} hata` : '\naccept-review testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
