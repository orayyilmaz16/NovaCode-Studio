// Erişilebilirlik denetimi (axe-core, scripts/smoke-ui.cjs --a11y): kurulum yapısı ve düzeltilen ihlallerin bozulmaması. Gerçek axe koşusu CI'da (cizim işi, xvfb) çalışır.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const read = (p) => fs.readFileSync(path.join(__dirname, '..', '..', p), 'utf8');
const pkg = JSON.parse(read('package.json'));
ok(pkg.devDependencies && pkg.devDependencies['axe-core'] && !(pkg.dependencies && pkg.dependencies['axe-core']), 'axe-core yalnız devDependencies (uygulama paketine girmez)');
ok(/^\d+\.\d+\.\d+$/.test(pkg.devDependencies['axe-core']), 'axe-core sürümü sabit (tam sürüm, aralık yok)');
ok(pkg.scripts['smoke:a11y'] && /--a11y/.test(pkg.scripts['smoke:a11y']), 'npm run smoke:a11y tanımlı');
const smoke = read('scripts/smoke-ui.cjs');
ok(/--a11y-strict/.test(smoke) && /runOnly[^}]*wcag2a[^}]*wcag2aa/.test(smoke), 'smoke-ui: axe WCAG 2.x A/AA etiketleriyle, katı kip bayrağıyla');
ok(/KNOWN = new Set\(\['label-content-name-mismatch'\]\)/.test(smoke), 'bilinen istisna listesi tek ve gerekçeli (yeni ihlaller kapıyı kırar)');
ok(/\/\^\(file\|devtools\|data\|blob\):\//.test(smoke), 'duman testi ağa çıkmaz (yalnız yerel dosya)');
ok(/smoke-ui\.cjs --a11y-strict/.test(read('.github/workflows/ci-cd.yml')), 'CI cizim işi erişilebilirlik kapısını çalıştırır');
const rh = read('src/components/ResizeHandle.tsx');
ok(/role="separator"/.test(rh) && /aria-valuenow=\{pct\}/.test(rh) && /aria-valuemin=\{0\}/.test(rh) && /aria-valuemax=\{100\}/.test(rh), 'ResizeHandle: odaklanabilir ayırıcı aria-valuenow/min/max taşır');
ok(/role=\{tree\.length > 0 \? 'tree' : undefined\}/.test(read('src/components/FileTree.tsx')), 'FileTree: öğesiz durumda tree rolü yok (aria-required-children)');
