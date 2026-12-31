// Ana pencere CSP'si (index.html): görsel kaynağı yalnız bilinen konaklar; düz `https:` ve joker yok; temel kilitler yerinde.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
const m = /Content-Security-Policy"\s+content="([^"]+)"/.exec(html);
ok(!!m, 'index.html meta CSP var');
const csp = Object.fromEntries((m ? m[1] : '').split(';').map((x) => x.trim()).filter(Boolean).map((x) => { const [k, ...v] = x.split(/\s+/); return [k, v]; }));
const img = csp['img-src'] || [];
const imgSet = new Set(img);
ok(!img.includes('https:') && !img.includes('http:') && !img.includes('*'), 'img-src düz https:/http:/joker içermez: ' + img.join(' '));
ok(imgSet.has('https://open-vsx.org') && imgSet.has('https://avatars.githubusercontent.com'), 'img-src eklenti simgesi ve GitHub avatarı konaklarını içerir');
ok((csp['object-src'] || [])[0] === "'none'", "object-src 'none'");
ok((csp['base-uri'] || [])[0] === "'self'" && (csp['form-action'] || [])[0] === "'none'", "base-uri 'self', form-action 'none'");
ok(!(csp['script-src'] || []).some((x) => /unsafe-/.test(x)), 'script-src unsafe-* içermez');
process.exit(fails ? 1 : 0);
