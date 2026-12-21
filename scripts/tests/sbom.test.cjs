'use strict';
// SBOM betiği (21.12.2026): yalnız üretim bağımlılıkları, CycloneDX, çıktı git'e girmez, README'de anlatılır.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ' + m); else { fails++; console.log('FAIL ' + m); } };
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const s = pkg.scripts.sbom || '';
ok(/npm sbom/.test(s) && /--sbom-format cyclonedx/.test(s) && /--omit dev/.test(s), 'sbom betiği CycloneDX üretir, dev bağımlılıklarını dışarıda bırakır');
ok(/> sbom\.cdx\.json$/.test(s), 'çıktı sbom.cdx.json dosyasına yazılır');
ok(/^sbom\.cdx\.json$/m.test(fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8')), 'çıktı .gitignore içinde (depoya girmez)');
ok(/npm run sbom/.test(fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8')), 'README komutu anlatır');
console.log(fails ? `\n${fails} test başarısız` : '\nTüm SBOM testleri geçti');
process.exit(fails ? 1 : 0);
