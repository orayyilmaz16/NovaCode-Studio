// Alt görev devri (G27): ana ajan delegate_tasks ile böler; plan onayı, eşzamanlılık, derinlik 1, özet dönüşü (gerçek ai:run döngüsü, sahte model).
// Çalıştırma: node scripts/tests/agent-delegate.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const handlers = {};
const sent = [];
const lenient = new Proxy(function () {}, { get: () => lenient, apply: () => lenient });
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return new Proxy({ ipcMain: { handle: (c, f) => { handlers[c] = f; }, on: () => {} }, app: { getPath: () => os.tmpdir() } }, { get: (t, k) => (k in t ? t[k] : lenient) });
  return origLoad.call(this, req, ...rest);
};
const ROOT = path.join(__dirname, '..', '..');
const ai = require(path.join(ROOT, 'electron/ai/ai.cjs'));
const F = require(path.join(ROOT, 'electron/ai/agent-flow.cjs'));
const tools = require(path.join(ROOT, 'electron/ai/ai-tools.cjs'));
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

// --- sahte pencere + sahte model (OpenAI uyumlu SSE) ---
let currentRoot = '';
let decideReason; // ret gerekçesi (ai:approve 5. argüman)
let decide = () => true; // onay kararı (info) => bool
const win = { isDestroyed: () => false, webContents: { send: (ch, p) => { sent.push([ch, p]); if (ch === 'ai:event' && p.type === 'approval') setImmediate(() => handlers['ai:approve']({}, p.runId, p.id, decide(p), decideReason)); } } };
ai.register({ getWindow: () => win, getRoot: () => currentRoot, runGit: async () => ({}), github: {}, isValidPath: () => true, getMcp: () => null });
let script = []; let fetchCalls = 0;
const sse = (chunks) => new Response(chunks.map((c) => `data: ${c === '[DONE]' ? c : JSON.stringify(c)}\n\n`).join(''), { status: 200, headers: { 'content-type': 'text/event-stream' } });
const toolTurn = (name, args, id = 'c1') => sse([{ choices: [{ delta: { tool_calls: [{ index: 0, id, function: { name, arguments: JSON.stringify(args) } }] }, finish_reason: 'tool_calls' }], usage: { prompt_tokens: 5, completion_tokens: 5 } }, '[DONE]']);
const textTurn = (text) => sse([{ choices: [{ delta: { content: text }, finish_reason: 'stop' }], usage: { prompt_tokens: 5, completion_tokens: 5 } }, '[DONE]']);
const reqs = [];
globalThis.fetch = async (_u, init) => {
  const body = JSON.parse(init.body); reqs.push(body);
  const names = (body.tools || []).map((t) => t.function && t.function.name);
  if (names.includes('delegate_tasks')) return body.messages.some((m) => m.role === 'tool') ? textTurn('ana bitti') : toolTurn('delegate_tasks', { tasks: [{ title: 'Birinci', instruction: 'a görevini yap' }, { title: 'İkinci', instruction: 'b görevini yap' }] });
  return textTurn('alt çıktı: ' + String(body.messages[body.messages.length - 1].content).slice(0, 20));
};
let rid = 0;
async function run(root, req, steps, dec) {
  currentRoot = root; script = steps; fetchCalls = 0; sent.length = 0; decide = dec || (() => true);
  const runId = 'r' + ++rid;
  const r = await handlers['ai:run']({}, { runId, mode: 'agent', model: 'm', provider: 'ollama', lang: 'tr', messages: [{ role: 'user', text: 'x' }], allowCommands: true, ...req });
  const ev = sent.filter((s) => s[0] === 'ai:event').map((s) => s[1]);
  return { r, ev, runId, text: ev.filter((e) => e.type === 'text').map((e) => e.text).join(''), results: ev.filter((e) => e.type === 'tool_result') };
}
const mkRoot = (files = {}) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-flow-')); for (const [k, v] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(d, k)), { recursive: true }); fs.writeFileSync(path.join(d, k), v); } return d; };
(async () => {
  const root = mkRoot({ 'a.txt': 'x\n' });
  const names = (b) => (b.tools || []).map((t) => t.function && t.function.name);
  // kapalı: araç görünmez
  let o = await run(root, { delegateMax: 0 }, []);
  ok(reqs.length && reqs.every((b) => !names(b).includes('delegate_tasks')), 'delegateMax=0: araç modele sunulmaz');
  reqs.length = 0;
  o = await run(root, { delegateMax: 2, profile: { mode: 'readonly' } }, []);
  ok(reqs.every((b) => !names(b).includes('delegate_tasks')), 'salt okunur profilde araç yok');
  // reddedilen plan
  reqs.length = 0;
  o = await run(root, { delegateMax: 2 }, [], (info) => info.tool !== 'delegate');
  const ap = o.ev.find((e) => e.type === 'approval' && e.tool === 'delegate');
  ok(ap && /2/.test(ap.summary) && /Birinci/.test(ap.preview) && /İkinci/.test(ap.preview), 'plan onay kartında alt görevler listelenir');
  ok(o.results.some((r) => /reddetti/.test(String(r.output || r.result || r.text || JSON.stringify(r)))) && reqs.filter((b) => !names(b).includes('delegate_tasks')).length === 0, 'plan reddedilirse alt ajan hiç başlamaz');
  // onaylı plan
  reqs.length = 0;
  o = await run(root, { delegateMax: 2 }, []);
  const subReqs = reqs.filter((b) => !names(b).includes('delegate_tasks'));
  ok(subReqs.length === 2, 'iki alt ajan koştu', String(subReqs.length));
  ok(subReqs.every((b) => !names(b).includes('delegate_tasks') && names(b).includes('read_file')), 'alt ajan delegate aracını görmez (derinlik 1) ama normal araçları görür');
  // G27: alt ajan ana hedefin özetini ve ortak bağlamı alır (sır maskeli), sohbetin geri kalanını görmez
  const lastText = (b) => String(b.messages[b.messages.length - 1].content);
  const withCtx = subReqs.map(lastText);
  ok(withCtx.every((t) => /\[Ana görev \(özet\)\] x/.test(t) && /\[Senin alt görevin\]/.test(t)), 'alt ajan ana görev özetini + kendi talimatını alır');
  reqs.length = 0;
  const secret = 'gh' + 'p_' + 'B'.repeat(36);
  o = await run(root, { delegateMax: 2, messages: [{ role: 'user', text: 'eski soru' }, { role: 'assistant', text: 'eski yanıt gizli-cevap' }, { role: 'user', text: 'anahtarım ' + secret + ' ile ' + 'u'.repeat(900) }] }, []);
  const sub2 = reqs.filter((b) => !names(b).includes('delegate_tasks')).map((b) => JSON.stringify(b.messages));
  ok(sub2.length === 2 && sub2.every((t) => !t.includes(secret) && !/eski soru|gizli-cevap/.test(t) && /<REDACTED>/.test(t)), 'alt ajan: sır maskelenir, eski sohbet geçmişi aktarılmaz');
  ok(sub2.every((t) => { const m = /\[Ana görev \(özet\)\] ([^\\]*)/.exec(t); return m && m[1].length <= 600 && m[1].length > 400; }), 'ana görev özeti 600 karakterle sınırlı');
  const res = JSON.stringify(o.results);
  ok(/Birinci/.test(res) && /İkinci/.test(res) && /alt çıktı/.test(res), 'ana ajana her alt görevin özeti döner');
  ok(o.text.includes('ana bitti'), 'ana ajan özetle devam edip bitirir');
  ok(o.ev.every((e) => e.runId === o.runId), 'alt görev olayları sohbete sızmaz (yalnız ana runId)');
  ok(!JSON.stringify(sent.filter((x) => x[0] === 'ai:event')).includes('"runId":"sub-'), 'sohbet olay kanalına alt çalıştırma olayı gitmez (yalnız pano)');
  // pano: alt görevler etiketle görünür
  const snaps = sent.filter((s) => s[0] === 'ai:runs').map((s) => s[1]);
  ok(snaps.some((sn) => sn.some((r) => /^↳ Birinci/.test(r.label))) && snaps.some((sn) => sn.some((r) => /^↳ İkinci/.test(r.label))), 'alt görevler panoda "↳ başlık" etiketiyle görünür');
  // sınırlar
  const src = fs.readFileSync(path.join(ROOT, 'electron/ai/ai.cjs'), 'utf8');
  ok(/slice\(0, 4\)/.test(src) && /Math\.min\(4, Math\.max\(1, Math\.round\(Number\(req\.delegateMax\)\)/.test(src), 'en çok 4 alt görev ve 1–4 eşzamanlılık sınırı');
  ok(/ctx\.profile\.mode === 'full'/.test(src) && /agent && !sub &&/.test(src), 'yalnız tam profilde ve yalnız ana ajanda');
  const i = src.indexOf('  delegatePlan: {'); ok(['tr','en','de','ru','ar','es','fr','az'].every((x) => new RegExp('\\b' + x + ':').test(src.slice(i, src.indexOf('\n', i)))), 'plan metni 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-delegate testleri geçti');
})();
