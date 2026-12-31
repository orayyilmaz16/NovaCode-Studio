// Yerel depo anahtar kaydı (PROJE-YOL-HARITASI G4): src/ içindeki her `nova.*` depolama anahtarı scripts/storage-keys.json'da sınıflı olmalı.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const reg = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'storage-keys.json'), 'utf8'));
const found = new Set();
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name)) {
      const s = fs.readFileSync(p, 'utf8');
      if (!/localStorage|sessionStorage|loadStoredNumber|localStore|storage/i.test(s)) continue;
      for (const m of s.matchAll(/['"`](nova\.[A-Za-z0-9_.-]+)['"`]/g)) found.add(m[1]);
    }
  }
})(path.join(root, 'src'));
const keys = Object.keys(reg).filter((k) => !k.startsWith('_'));
const missing = [...found].filter((k) => !(k in reg));
const stale = keys.filter((k) => !found.has(k));
ok(found.size >= 60, `anahtarlar bulundu (${found.size})`);
ok(missing.length === 0, `kayıtsız anahtar yok${missing.length ? ': ' + missing.join(', ') : ''} (scripts/storage-keys.json'a tur: tercih|icerik ekle)`);
ok(stale.length === 0, `kodda artık geçmeyen kayıt yok${stale.length ? ': ' + stale.join(', ') : ''}`);
ok(keys.every((k) => ['tercih', 'icerik'].includes(reg[k].tur)), 'her kayıtta tur tercih|icerik');
ok(!keys.some((k) => /token|secret|password|apikey/i.test(k) && !/^nova\.collab\.token$/.test(k)), 'anahtar adında gizli bilgi izi yok (collab.token yalnız eski sürüm taşıması)');
process.exit(fails ? 1 : 0);
