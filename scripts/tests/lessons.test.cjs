// Başarısız oturumdan ders (G9): src/services/lessons.ts, ana süreç appendLesson (gerçek geçici klasör), IPC onay koşulu, arayüz bağlantısı, 8 dil.
// Çalıştırma: node scripts/tests/lessons.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { setTimeout, clearTimeout };
    const L = await vite.ssrLoadModule('/src/services/lessons.ts');
    const m = (role, text, extra) => ({ id: Math.random().toString(36), role, text, ...extra });
    ok(!L.hasFailureSignal([m('user', 'a'), m('assistant', 'b')]) && !L.hasFailureSignal(undefined), 'hatasız/kısa oturumda ders düğmesi yok');
    const bad = [m('user', 'testi düzelt'), m('assistant', 'deniyorum', { tools: [{ id: '1', name: 'run_command', input: {}, status: 'error', result: 'exit 1: boom' }] }), m('assistant', 'olmadı', { error: 'model hatası' })];
    ok(L.hasFailureSignal(bad), 'ileti hatası ya da araç hatası başarısızlık sayılır');
    const tok = 'gh' + 'p_' + 'A'.repeat(36);
    const inp = L.buildLessonInput([m('user', `token ${tok} ile dene`), ...bad.slice(1)]);
    ok(inp && !inp.includes(tok) && /TOOL run_command -> error: exit 1: boom/.test(inp) && /ERROR: model hatası/.test(inp), 'günlük: araç hatası ve hata satırı var, sır maskeli', inp);
    ok(L.buildLessonInput([m('user', '   ')]) === null, 'boş günlükte null');
    ok(L.buildLessonInput(Array.from({ length: 40 }, (_, i) => m('user', 'x'.repeat(500) + i))).length <= L.LESSON_IN_MAX, 'girdi sınırlı');
    ok(L.parseLessons('Giriş\n- bir\n* iki\nsıradan satır\n• üç\n- 4\n- 5\n- 6') === '- bir\n- iki\n- üç\n- 4\n- 5', 'yalnız madde satırları, en çok 5');
    ok(L.parseLessons('madde yok') === '', 'madde yoksa boş');
    const s = await L.suggestLessons(bad, async () => ({ ok: true, text: '- npm test yerine node scripts/x.test.cjs kullan' }));
    ok(s === '- npm test yerine node scripts/x.test.cjs kullan', 'öneri üretilir');
    ok(await L.suggestLessons(bad, async () => ({ ok: false, error: 'failed' })) === null && await L.suggestLessons(bad, async () => ({ ok: true, text: 'düz yazı' })) === null, 'model düşerse ya da madde yoksa null');
  } finally { await vite.close(); }
  const P = require(path.join(root, 'electron/ai/project-memory.cjs'));
  const { findProjectInstructions, buildExplainPrompt, CODE_ASK } = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-lesson-'));
  try {
    const scrub = (x) => x.replace(/gh[ps]_[A-Za-z0-9]{20,}/g, '«gizli»');
    const r1 = P.appendLesson(dir, '- ilk ders ' + 'gh' + 'p_' + 'B'.repeat(30), findProjectInstructions, scrub, '26.12.2026');
    const f = path.join(dir, 'NOVA.md');
    ok(r1.success && r1.file === 'NOVA.md' && fs.existsSync(f), 'dosya yoksa NOVA.md oluşturulur');
    const t1 = fs.readFileSync(f, 'utf8');
    ok(/^# Proje hafızası/.test(t1) && /## Ders \(26\.12\.2026\)/.test(t1) && /«gizli»/.test(t1) && !/ghp_/.test(t1), 'başlık, tarih; sır temizlenir');
    const r2 = P.appendLesson(dir, '- ikinci', findProjectInstructions, scrub, '27.12.2026');
    const t2 = fs.readFileSync(f, 'utf8');
    ok(r2.success && t2.startsWith(t1) && /## Ders \(27\.12\.2026\)\n- ikinci/.test(t2), 'var olan dosyanın sonuna eklenir, öncesine dokunulmaz');
    fs.writeFileSync(path.join(dir, 'NOVA.md'), 'x'.repeat(8100));
    ok(P.appendLesson(dir, '- a', findProjectInstructions, scrub, 'd').error === 'too-big' && fs.statSync(f).size === 8100, 'dosya 8000 karakteri aştıysa eklenmez');
    ok(P.appendLesson(dir, '   ', findProjectInstructions, scrub, 'd').error === 'empty' && P.appendLesson(dir, 5, findProjectInstructions, scrub, 'd').error === 'invalid' && P.appendLesson('', 'a', findProjectInstructions).error === 'invalid', 'boş/geçersiz girdi reddedilir');
    ok(P.appendLesson(dir, 'y'.repeat(5000), () => ({ rel: 'AGENTS.md' }), scrub, 'd').success && fs.readFileSync(path.join(dir, 'AGENTS.md'), 'utf8').length < P.LESSON_MAX + 100, 'metin 1200 karakterle sınırlanır');
    ok(P.appendLesson(dir, 'a', () => ({ rel: '../dis.md' }), scrub, 'd').error === 'invalid' && !fs.existsSync(path.join(dir, '..', 'dis.md')), 'kök dışına yazılmaz');
    let linked = false;
    try { fs.mkdirSync(path.join(dir, 'real')); fs.writeFileSync(path.join(dir, 'real', 'h.md'), 'hedef'); fs.symlinkSync(path.join(dir, 'real', 'h.md'), path.join(dir, 'link.md')); linked = true; } catch { /* Windows'ta yetki yok */ }
    if (linked) ok(P.appendLesson(dir, 'a', () => ({ rel: 'link.md' }), scrub, 'd').error === 'invalid' && fs.readFileSync(path.join(dir, 'real', 'h.md'), 'utf8') === 'hedef', 'sembolik bağ izlenmez');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const ai = rd('electron/ai/ai.cjs');
  ok(/ai:appendLesson', \(_e, req\)/.test(ai) && /o\.confirmed !== true\) return \{ success: false, error: 'not-confirmed'/.test(ai) && /typeof o\.text === 'string'/.test(ai), 'IPC: onay (confirmed===true) ve typeof doğrulaması');
  ok(Object.prototype.hasOwnProperty.call(CODE_ASK, 'lesson') && /never invent/.test(buildExplainPrompt('lesson', 'tr')), "'lesson' istemi: uydurma yasağı");
  const card = rd('src/components/LessonCard.tsx');
  ok(/confirm\(t\('lsConfirm'\)\)/.test(card) && /confirmed: true/.test(card) && /hasFailureSignal\(session\.messages\)/.test(rd('src/components/AIAssistant.tsx')), 'arayüz: onay penceresi, yalnız başarısız oturumda görünür');
  const txt = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  const keys = ['lsAsk', 'lsBusy', 'lsFailed', 'lsTitle', 'lsAdd', 'lsConfirm', 'lsAdded', 'lsTooBig', 'lsAddFailed', 'lsClose', 'lsNote'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nlessons testleri geçti');
})();
