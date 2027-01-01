// GT1: dal silinince geri getirme ipucu (son commit kısa kodu git çıktısından okunur).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'src/components/BranchPicker.tsx'), 'utf8');
const re = /\(was ([0-9a-f]{7,40})\)/;
ok(re.exec('Deleted branch feat/x (was a1b2c3d).')[1] === 'a1b2c3d', 'git çıktısından kısa kod okunur');
ok(re.exec('Deleted branch x.') === null && re.exec('(was zzzzzzz)') === null, 'kod yoksa/bozuksa ipucu çıkmaz');
ok(src.includes('(was ([0-9a-f]{7,40})\\)') && /scmBranchDeletedRestore/.test(src) && /: t\('scmBranchDeleted'\)/.test(src), 'seçici silme sonrası ipucu gösterir, yoksa eski metne döner');
const git = fs.readFileSync(path.join(root, 'electron/git/git.cjs'), 'utf8');
ok(/git:deleteBranch[\s\S]{0,300}branchOk\(repoPath, name\)/.test(git), 'silme IPC ad doğrulaması korunur');
console.log(`branch-restore-hint: ${n} denetim geçti`);
