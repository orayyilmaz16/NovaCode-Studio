// Ajan düzenleme onayında satır satır kabul/ret: ana süreç mantığı (electron/ai/partial-edit.cjs + ai-tools.cjs runTool), IPC temizliği,
// renderer saf mantığı (src/services/partialApproval.ts) ve arayüz bağı (ApprovalLines.tsx, AIAssistant.tsx). Çalıştırma: node scripts/tests/partial-edit.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const PE = require('../../electron/ai/partial-edit.cjs');
const { runTool } = require('../../electron/ai/ai-tools.cjs');
(async () => {
  // --- saf işlemler ---
  const ops = PE.diffOps(['a', 'b', 'c'], ['a', 'B', 'c']);
  ok(ops.map((o) => o.t).join() === 'ctx,del,add,ctx' && ops[1].text === 'b' && ops[2].text === 'B', 'diffOps: ortak satırlar ctx, değişen satır del+add');
  ok(PE.countChanges(ops) === 2, 'countChanges: yalnız del/add sayılır');
  ok(PE.applyOps(ops, null).join('|') === 'a|B|c', 'applyOps: hepsi kabul → yeni metin');
  ok(PE.applyOps(ops, new Set()).join('|') === 'a|b|c', 'applyOps: hiçbiri → eski metin');
  ok(PE.applyOps(ops, new Set([0])).join('|') === 'a|c', 'applyOps: yalnız silme kabul → satır silinir');
  ok(PE.applyOps(ops, new Set([1])).join('|') === 'a|b|B|c', 'applyOps: yalnız ekleme kabul → eski satır kalır, yenisi eklenir');
  const o2 = PE.diffOps(['x', 'y'], ['x', 'y', 'z']);
  ok(PE.countChanges(o2) === 1 && PE.applyOps(o2, new Set()).join('|') === 'x|y', 'yalnız eklemede ret → değişmez');
  ok(PE.diffOps([], ['a', 'b']).every((o) => o.t === 'add') && PE.diffOps(['a'], []).every((o) => o.t === 'del'), 'boş taraflı farklar');
  const big = PE.diffOps(Array.from({ length: 700 }, (_, i) => 'o' + i), Array.from({ length: 700 }, (_, i) => 'n' + i));
  ok(big.length === 1400 && big.every((o) => o.t !== 'ctx'), 'çok büyük orta kısım: güvenli geri dönüş (hepsi sil + hepsi ekle)');
  const d = PE.displayOps(PE.diffOps(Array.from({ length: 20 }, (_, i) => 'l' + i), Array.from({ length: 20 }, (_, i) => (i === 10 ? 'X' : 'l' + i))), 0, 2);
  ok(d.some((o) => o.t === 'gap' && o.n === 8) && d.filter((o) => o.t === 'del' || o.t === 'add').map((o) => o.i).join() === '0,1' && d.length < 20, 'displayOps: uzun bağlam gap ile kısalır, sıra numaraları 0,1');
  ok(PE.resolveDecision(true, 3).ok && PE.resolveDecision(true, 3).accepted === null && PE.resolveDecision(false, 3).ok === false && PE.resolveDecision(undefined, 3).ok === false, 'resolveDecision: true=hepsi, false/undefined=ret');
  const rp = PE.resolveDecision([0, 2, 99, -1, 1.5, '1'], 3);
  ok(rp.ok && rp.partial && rp.picked === 2 && rp.accepted.has(0) && rp.accepted.has(2) && !rp.accepted.has(1), 'resolveDecision: geçersiz sıra numaraları atılır, kısmi seçim');
  ok(PE.resolveDecision([], 3).ok === false && PE.resolveDecision([99], 3).ok === false, 'resolveDecision: boş/geçersiz seçim = ret');
  ok(PE.resolveDecision([0, 1, 2], 3).partial === false && PE.resolveDecision([0, 1, 2], 3).accepted === null, 'resolveDecision: hepsi seçili = tam onay');
  ok(JSON.stringify(PE.cleanApproval([1, 'x', -2, 3.5, 4])) === '[1,4]' && PE.cleanApproval('true') === false && PE.cleanApproval(true) === true && PE.cleanApproval({ a: 1 }) === false && PE.cleanApproval(Array.from({ length: 5000 }, (_, i) => i)).length === PE.MAX_PICK, 'cleanApproval: IPC girdisi boolean ya da sınırlı tamsayı dizisi');

  // --- runTool: edit_lines / replace_in_file (gerçek geçici klasör) ---
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pe-'));
  try {
    const mk = (decision) => { const seen = []; return { seen, ctx: { root: ws, approve: async (info) => { seen.push(info); return typeof decision === 'function' ? decision(info) : decision; }, autoApproveEdits: false, changed: new Set(), allowCommands: false } }; };
    const file = path.join(ws, 'a.txt');
    const reset = () => fs.writeFileSync(file, 'l1\nl2\nl3\nl4\nl5\nl6\n', 'utf8');
    reset();
    // edit_lines: iki parça, her biri satır satır
    const input = { path: 'a.txt', edits: [{ start_line: 2, end_line: 3, text: 'L2\nl3b' }, { start_line: 5, end_line: 5, text: 'L5' }] };
    let m = mk(true);
    let out = await runTool('edit_lines', input, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'l1\nL2\nl3b\nl4\nL5\nl6\n' && /Düzenlendi/.test(out) && !/yalnız/.test(out), 'edit_lines: tam onay eskisi gibi çalışır');
    ok(m.seen[0].total === 6 && Array.isArray(m.seen[0].ops) && m.seen[0].ops.some((o) => o.t === 'hunk') && typeof m.seen[0].preview === 'string' && /@@ satır 2-3 @@/.test(m.seen[0].preview), 'edit_lines: onayda ops + total + eski önizleme metni gönderilir');
    reset();
    m = mk([0, 1]); // ilk parçanın yalnız l2→L2 değişimi (del l2 =0, add L2 =1); diğerleri reddedilir
    out = await runTool('edit_lines', input, m.ctx);
    const t1 = fs.readFileSync(file, 'utf8');
    ok(t1 === 'l1\nL2\nl3\nl4\nl5\nl6\n' && /yalnız 2\/6/.test(out), 'edit_lines: yalnız seçilen satırlar yazılır, sonuç modele kısmi olduğunu söyler', JSON.stringify(t1));
    reset();
    m = mk([5]); // yalnız son parçanın eklenen satırı
    out = await runTool('edit_lines', input, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'l1\nl2\nl3\nl4\nl5\nL5\nl6\n', 'edit_lines: yalnız ekleme seçilirse eski satır kalır');
    reset();
    m = mk([]);
    out = await runTool('edit_lines', input, m.ctx);
    ok(out === 'Kullanıcı reddetti.' && fs.readFileSync(file, 'utf8') === 'l1\nl2\nl3\nl4\nl5\nl6\n', 'edit_lines: boş seçim = ret, dosya değişmez');
    m = mk(false);
    out = await runTool('edit_lines', input, m.ctx);
    ok(out === 'Kullanıcı reddetti.', 'edit_lines: false = ret');
    m = mk([999, -1]);
    out = await runTool('edit_lines', input, m.ctx);
    ok(out === 'Kullanıcı reddetti.' && fs.readFileSync(file, 'utf8') === 'l1\nl2\nl3\nl4\nl5\nl6\n', 'edit_lines: tümü geçersiz sıra numarası = ret');
    m = mk([0, 1, 2, 3, 4, 5]);
    out = await runTool('edit_lines', input, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'l1\nL2\nl3b\nl4\nL5\nl6\n' && !/yalnız/.test(out), 'edit_lines: tüm sıra numaraları seçili = tam onay');
    reset();
    m = { ctx: { root: ws, approve: async () => { throw new Error('sorulmamalı'); }, autoApproveEdits: true, changed: new Set() } };
    out = await runTool('edit_lines', input, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'l1\nL2\nl3b\nl4\nL5\nl6\n', 'edit_lines: otonom modda soru sorulmadan tam uygulanır');
    // insertion + delete
    reset();
    m = mk([0]);
    out = await runTool('edit_lines', { path: 'a.txt', edits: [{ start_line: 2, end_line: 2, text: '' }] }, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'l1\nl3\nl4\nl5\nl6\n', 'edit_lines: silme düzenlemesi seçilince satır gider');

    // replace_in_file
    reset();
    const rin = { path: 'a.txt', old: 'l2\nl3', new: 'L2\nl3\nl3x' };
    m = mk(true);
    out = await runTool('replace_in_file', rin, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'l1\nL2\nl3\nl3x\nl4\nl5\nl6\n', 'replace_in_file: tam onay eskisi gibi');
    ok(m.seen[0].total === 3 && m.seen[0].ops.filter((o) => o.t === 'add' || o.t === 'del').length === 3, 'replace_in_file: ops (del l2, add L2, add l3x) ve total=3');
    reset();
    m = mk([2]); // yalnız l3x eklensin (l2→L2 değişmesin)
    out = await runTool('replace_in_file', rin, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'l1\nl2\nl3\nl3x\nl4\nl5\nl6\n' && /yalnız 1\/3/.test(out), 'replace_in_file: yalnız seçilen satır uygulanır');
    reset();
    m = mk([]);
    out = await runTool('replace_in_file', rin, m.ctx);
    ok(out === 'Kullanıcı reddetti.' && fs.readFileSync(file, 'utf8') === 'l1\nl2\nl3\nl4\nl5\nl6\n', 'replace_in_file: boş seçim = ret');
    // CRLF dosya: kısmi seçimde satır sonu korunur
    fs.writeFileSync(file, 'a\r\nb\r\nc\r\n', 'utf8');
    m = mk([2]);
    await runTool('replace_in_file', { path: 'a.txt', old: 'a\r\nb', new: 'A\r\nb\r\nz' }, m.ctx);
    ok(fs.readFileSync(file, 'utf8') === 'a\r\nb\r\nz\r\nc\r\n', 'replace_in_file: CRLF dosyada kısmi seçim satır sonunu korur', JSON.stringify(fs.readFileSync(file, 'utf8')));
    // yol kaçışı hâlâ engelli
    m = mk(true);
    let threw = false; try { await runTool('edit_lines', { path: '../x.txt', edits: [{ start_line: 1, end_line: 1, text: 'x' }] }, m.ctx); } catch { threw = true; }
    ok(threw, 'yol doğrulaması bu değişiklikle gevşemedi (resolveInRoot aynı)');
  } finally { fs.rmSync(ws, { recursive: true, force: true }); }

  // --- IPC bağı ---
  const ai = rd('electron/ai/ai.cjs');
  ok(/resolve\(cleanApproval\(allow\)\)/.test(ai) && /require\('\.\/partial-edit\.cjs'\)/.test(ai), 'ai:approve girdiyi cleanApproval ile temizler');
  ok(/ops: lineOps, total: totalChanges/.test(rd('electron/ai/ai-tools.cjs')) && /resolveDecision\(dec, totalChanges\)/.test(rd('electron/ai/ai-tools.cjs')), 'ai-tools: onay isteği ops/total taşır, karar resolveDecision ile çözülür');
  ok(/allow: boolean \| number\[\]/.test(rd('src/types.ts')) && /ops\?: unknown; total\?: number/.test(rd('src/types.ts')), 'tipler: approve(boolean | number[]) ve onay olayında ops/total');

  // --- renderer saf mantığı + bileşen ---
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/partialApproval.ts');
    const good = [{ t: 'hunk', text: '@@' }, { t: 'del', i: 0, text: 'a' }, { t: 'add', i: 1, text: 'b' }, { t: 'gap', n: 3 }, { t: 'ctx', text: 'c' }];
    ok(P.sanitizeOps(good).length === 5, 'sanitizeOps: geçerli liste korunur');
    ok(P.sanitizeOps([{ t: 'del', i: -1, text: 'x' }, { t: 'evil', text: 'x' }, null, 5, { t: 'gap', n: 0 }]) === undefined && P.sanitizeOps('x') === undefined && P.sanitizeOps([]) === undefined, 'sanitizeOps: biçimsiz/değişikliksiz → undefined (yalnız hepsi/hiçbiri)');
    ok(P.sanitizeOps([{ t: 'add', i: 5000, text: 'x' }]) === undefined, 'sanitizeOps: aşırı sıra numarası atılır');
    ok(P.sanitizeOps([{ t: 'add', i: 0, text: 'x'.repeat(900) }])[0].text.length === 400, 'sanitizeOps: satır metni 400 karakterle sınırlı');
    const all = P.changeIndexes(good);
    ok(all.join() === '0,1', 'changeIndexes');
    ok(P.decisionFor(new Set([0, 1]), all) === true && P.decisionFor(new Set(), all) === false && JSON.stringify(P.decisionFor(new Set([1]), all)) === '[1]', 'decisionFor: hepsi=true, hiçbiri=false, kısmi=sıralı dizi');
    const s0 = new Set([1]); const s1 = P.toggleIndex(s0, 1); const s2 = P.toggleIndex(s0, 2);
    ok(s0.has(1) && !s1.has(1) && s2.has(1) && s2.has(2), 'toggleIndex: girdi değişmez');

    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const U = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    U.setUiLang('tr');
    const { ApprovalLines } = await vite.ssrLoadModule('/src/components/ApprovalLines.tsx');
    const html = renderToStaticMarkup(React.createElement(ApprovalLines, { ops: good, onApply: () => {} }));
    ok(/aria-expanded="false"/.test(html) && /Satırları seç/.test(html) && !/type="checkbox"/.test(html), 'ApprovalLines: kapalıyken yalnız aç düğmesi (aria-expanded)');
    ok(!/role="(status|alert)"/.test(html), 'ApprovalLines: canlı bölge yok');
    const src = rd('src/components/ApprovalLines.tsx');
    ok(/type="checkbox"[\s\S]{0,160}aria-label=\{`\$\{kind\}: /.test(src) && /disabled=\{dec === false\}/.test(src) && /aria-controls/.test(src), 'ApprovalLines: onay kutuları adlı, hiçbiri seçili değilse uygula kapalı');
    ok(!/dangerouslySetInnerHTML|innerHTML/.test(src) && !/duration-\d|transition-\[|animate-/.test(src), 'ApprovalLines: HTML basmaz, sabit süre/animasyon yok');
    const aia = rd('src/components/AIAssistant.tsx');
    ok(/<ApprovalLines ops=\{a\.ops\}/.test(aia) && /sanitizeOps\(ev\.ops\)/.test(aia) && /ops: undefined/.test(aia), 'AIAssistant: kart satır seçimi, olay doğrulanır, karar verilince satırlar atılır');
    ok(/\(k, v\) => \(k === 'ops' \? undefined : v\)/.test(rd('src/services/aiClient.ts')), 'aiClient: onay satırları (dosya içeriği) localStorage\'a yazılmaz');
    for (const k of ['aipLinePick', 'aipLineHide', 'aipLineAll', 'aipLineNone', 'aipLineApply', 'aipLineAdded', 'aipLineRemoved', 'aipLineGap', 'aipLinePartial']) {
      const Dict = (await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts')).AIP_TEXT;
      const e = Dict[k];
      if (!e || !['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => typeof e[l] === 'string' && e[l])) ok(false, `8 dilli metin eksik: ${k}`);
    }
    ok(true, 'satır seçimi metinleri 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\npartial-edit testleri geçti');
})();
