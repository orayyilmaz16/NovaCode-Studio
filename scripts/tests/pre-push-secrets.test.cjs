// pre-push gizli bilgi kapısı (PROJE-YOL-HARITASI C6): eklenen satırlarda anahtar varsa bulgu verir; değer yazılmaz; testler ve silinen satırlar sayılmaz.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const { addedLines, keyFindings } = await import(pathToFileURL(path.join(__dirname, '..', 'pre-push.mjs')).href);
  let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
  const fake = 'gh' + 'p_' + 'A'.repeat(36); // çalışma anında birleşir: depoda gerçek görünümlü sabit yok
  const diff = [
    'diff --git a/src/a.ts b/src/a.ts', '--- a/src/a.ts', '+++ b/src/a.ts', '@@ -1,2 +10,3 @@',
    ' bağlam', `+const t = '${fake}';`, '+const ok = 1;', '-const eski = 2;',
    'diff --git a/scripts/tests/x.cjs b/scripts/tests/x.cjs', '--- a/scripts/tests/x.cjs', '+++ b/scripts/tests/x.cjs', '@@ -0,0 +1 @@', `+'${fake}'`
  ].join('\n');
  const added = addedLines(diff);
  ok(added.length === 3 && added[0].file === 'src/a.ts' && added[0].line === 10, 'eklenen satırlar dosya ve satır numarasıyla çıkar; silinen/bağlam yok');
  const hits = keyFindings(added);
  ok(hits.length === 1 && hits[0].file === 'src/a.ts' && hits[0].kind === 'GitHub token', 'uygulama kodundaki token bulunur, test dosyası atlanır');
  ok(!JSON.stringify(hits).includes(fake) && /…$/.test(hits[0].hint), 'bulgu değeri yazmaz, yalnız kısa ön ek');
  const okLine = addedLines(['+++ b/a.md', '@@ -0,0 +1 @@', `+örnek ${fake} gizli-izin`].join('\n'));
  ok(keyFindings(okLine).length === 0, '`gizli-izin` işaretli satır geçer');
  ok(keyFindings(addedLines(['+++ b/a.md', '@@ -0,0 +1 @@', '+Authorization: Bearer <API_KEY>'].join('\n'))).length === 0, 'yer tutucu geçer');
  console.log(`pre-push-secrets: ${n} denetim geçti`);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
