// GT7: ana dala doğrudan push öncesi onay (GitPanel.pushGuarded). Kaynak metni denetler.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'components', 'GitPanel.tsx'), 'utf8');
const body = /const pushGuarded = async \(\) => \{([\s\S]*?)\n  \};/.exec(src);
ok(!!body, 'pushGuarded tanımlı');
ok(/status\.detached/.test(body[1]) && /defaultBranch/.test(body[1]) && /'main'/.test(body[1]) && /'master'/.test(body[1]), 'varsayılan dal / main / master ve ayrık HEAD ayrımı yapar');
ok(/await confirm\(t\('scmPushDefaultAsk'\)/.test(body[1]) && /\{n\}/.test(fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'i18n', 'uiTextScm.ts'), 'utf8')), 'onay metni dal adı ve commit sayısını gösterir');
ok(/return;\s*\n?\s*await run\('push'/.test(body[1]) || /\)\)\) return;\s*\n\s*await run\('push'/.test(body[1]), 'vazgeçilirse push çalışmaz');
const direct = (src.match(/api\.gitPush\(repo\)/g) || []).length;
ok(direct === 1, `yalnız koruma içinde doğrudan gitPush var (${direct})`);
ok((src.match(/pushGuarded\(\)/g) || []).length >= 4, 'push düğmeleri ve "commit+push" korumadan geçer');
console.log(`push-guard: ${n} denetim geçti`);
