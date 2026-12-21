'use strict';
// Ajan geçmişi: varsayılan KAPALI, açık rıza, 30 gün/100 kayıt, beyaz liste alanlar, kapatınca silme, bozuk dosya, bağlantılar.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { createHistory, MAX_ENTRIES, RETENTION_MS } = require('../../electron/ai/run-history.cjs');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m, d) => { if (c) console.log('ok  ' + m); else { fails++; console.log('FAIL ' + m + (d ? ' :: ' + d : '')); } };

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-hist-'));
const file = path.join(dir, 'h.json');
let t = 1_000_000_000_000;
const mk = () => createHistory({ file, now: () => t });
const run = (id, extra = {}) => ({ runId: id, label: 'Sohbet ' + id, status: 'done', step: 3, startedAt: t - 5000, endedAt: t, files: ['src/a.ts'], error: '', ...extra });

let h = mk();
ok(h.list().enabled === false && h.list().entries.length === 0, 'varsayılan KAPALI ve boş');
ok(h.record(run('1')) === false && !fs.existsSync(file), 'kapalıyken kayıt YAZILMAZ ve dosya oluşmaz');
h.setEnabled(true);
ok(h.record(run('1')) === true && h.list().entries.length === 1, 'açıkken biten çalıştırma kaydedilir');
ok(h.record(run('1')) === false, 'aynı runId ikinci kez eklenmez');
ok(h.record(run('2', { status: 'running' })) === false, 'bitmemiş çalıştırma kaydedilmez');

// Beyaz liste: istem/yanıt gibi ek alanlar saklanmaz; etiket/dosya/hata sınırlı
h.record(run('3', { prompt: 'GİZLİ İSTEM', messages: ['x'], apiKey: 'k', label: 'a'.repeat(200) + '\n', files: Array.from({ length: 80 }, (_, i) => 'f' + i), status: 'error', error: 'e'.repeat(500) }));
const raw = fs.readFileSync(file, 'utf8');
ok(!/GİZLİ İSTEM|messages|apiKey/.test(raw), 'istem/mesaj/anahtar alanı diske yazılmaz');
const e3 = h.list().entries.find((e) => e.runId === '3');
ok(e3.label.length === 60 && e3.files.length === 50 && e3.error.length === 200 && !/\n/.test(e3.label), 'etiket 60, dosya 50, hata 200 ile sınırlı; denetim karakteri temizlenir');
ok(h.list().entries[0].runId === '3', 'liste yeni → eski');
ok((fs.statSync(file).mode & 0o077) === 0 || process.platform === 'win32', 'dosya yalnız sahibine açık (0600; Windows hariç)');

// Yeniden başlatma: ayar ve kayıtlar kalır
h = mk();
ok(h.list().enabled === true && h.list().entries.length === 2, 'yeniden yüklenince ayar ve kayıtlar durur');

// Saklama süresi: 30 günden eski silinir
t += RETENTION_MS + 1000;
ok(h.list().entries.length === 0, '30 günü geçen kayıtlar otomatik silinir');

// Üst sınır
t = 2_000_000_000_000;
h = mk(); h.setEnabled(true);
for (let i = 0; i < MAX_ENTRIES + 20; i++) h.record(run('r' + i));
ok(h.list().entries.length === MAX_ENTRIES && h.list().entries[0].runId === 'r' + (MAX_ENTRIES + 19), 'en çok ' + MAX_ENTRIES + ' kayıt, en eskiler atılır');

// Silme ve kapatma
h.clear();
ok(h.list().entries.length === 0 && h.list().enabled === true, 'geçmişi sil: kayıtlar gider, ayar kalır');
h.record(run('x'));
h.setEnabled(false);
ok(h.list().enabled === false && h.list().entries.length === 0 && !/"label"/.test(fs.readFileSync(file, 'utf8')), 'KAPATMAK kayıtları da siler (rıza geri alınır) ve diskte iz bırakmaz');
ok(h.record(run('y')) === false, 'kapatıldıktan sonra yazılmaz');

// Bozuk/yabancı dosya
fs.writeFileSync(file, '{bozuk');
ok(mk().list().enabled === false, 'bozuk dosya: kapalı ve boş başlar, çökmez');
fs.writeFileSync(file, JSON.stringify({ enabled: true, entries: [{ status: 'running', startedAt: 1, endedAt: 2 }, { evil: 1 }, null, 'x'] }));
ok(mk().list().entries.length === 0, 'geçersiz kayıtlar yüklemede elenir');
ok(createHistory({ file: path.join(dir, 'yok', 'h.json') }).setEnabled(true) === false, 'yazılamazsa false döner, çökmez');

// Bağlantılar
const ai = fs.readFileSync(path.join(ROOT, 'electron', 'ai', 'ai.cjs'), 'utf8');
ok(/getHistory\(\)\.record\(fin\)/.test(ai) && /req\.mode === 'agent'/.test(ai.split('getHistory().record(fin)')[0].slice(-120)), "ai.cjs: yalnız ajan kipi biten çalıştırmayı geçmişe verir");
ok(/ai:history'/.test(ai) && /ai:historyEnable/.test(ai) && /ai:historyClear/.test(ai), 'üç IPC kanalı kayıtlı');
const pre = fs.readFileSync(path.join(ROOT, 'electron-preload.cjs'), 'utf8');
ok(/historyEnable: \(on\) => ipcRenderer\.invoke\('ai:historyEnable', on === true\)/.test(pre), 'preload: ayar yalnız boolean olarak gönderilir');
const i18n = fs.readFileSync(path.join(ROOT, 'src', 'i18n', 'uiTextAgentBoard.ts'), 'utf8');
for (const k of ['abHistory', 'abHistoryOn', 'abHistoryInfo', 'abHistoryClear', 'abHistoryEmpty']) {
  const m = new RegExp("'" + k + "': \\{\\n    (.+),\\n  \\},").exec(i18n);
  ok(m && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp('\\b' + l + ': "').test(m[1])), k + ' 8 dilde');
}
const ui = fs.readFileSync(path.join(ROOT, 'src', 'components', 'AgentBoardPane.tsx'), 'utf8');
ok(/checked=\{d\.enabled\}/.test(ui) && /hist\.clear/.test(ui) && /abHistoryInfo/.test(ui), 'arayüz: açma/kapama kutusu, silme düğmesi ve bilgilendirme metni');

fs.rmSync(dir, { recursive: true, force: true });
console.log(fails ? `\n${fails} test başarısız` : '\nTüm geçmiş testleri geçti');
process.exit(fails ? 1 : 0);
