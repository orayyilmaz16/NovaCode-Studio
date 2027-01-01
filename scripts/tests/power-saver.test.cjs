// Güç tasarrufu modu (PF6): pilde ya da elle açıkken animasyon/geçişler kapanır; yalnız ikili güç durumu okunur.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const sc = JSON.parse(rd('src/services/settingsSchema.json'));
const all = Array.isArray(sc) ? sc : (sc.settings || sc.items || Object.values(sc).find(Array.isArray) || []);
const s = all.find((x) => x.id === 'powerSaver');
ok(s && s.type === 'select' && s.default === 'auto' && s.options.map((o) => o.value).join() === 'auto,on,off', 'ayar: auto (varsayılan) / on / off');
const css = rd('src/style.css');
ok(/html\[data-power-save="1"\] \*[\s\S]{0,300}animation: none !important; transition: none !important/.test(css) && !/data-power-save[^}]*\d+m?s\b/.test(css), 'CSS: animasyon ve geçişler kapanır (sabit süre yok, jeton kuralı)');
const eff = rd('src/services/useAppEffects.ts');
ok(/mode === 'on' \|\| \(mode === 'auto' && battery\)/.test(eff) && /removeAttribute\('data-power-save'\)/.test(eff), 'kanca: on ya da (auto + pilde); temizlik öznitelği kaldırır');
const ipc = rd('electron/app/shell-ipc.cjs');
ok(/app:onBattery', \(e\) => \{ if \(!fromMain\(e\)\) return false;/.test(ipc) && /on-battery/.test(ipc) && /on-ac/.test(ipc), 'ana süreç: yalnız ana pencereye pil durumu, değişim olayları');
ok(/isOnBatteryPower\(\)/.test(ipc) && !/getCurrentThermalState|getSystemIdleTime/.test(ipc), 'yalnız ikili pil bilgisi okunur');
console.log(`power-saver: ${n} denetim geçti`);
