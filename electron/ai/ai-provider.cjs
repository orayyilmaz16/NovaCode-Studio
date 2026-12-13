// Model sağlayıcı bağdaştırıcısı (ai.cjs'den ayrıldı): taban adres doğrulaması, OpenAI uyumlu akış (SSE), takılma bekçisi,
// düz metin araç çağrısı ayrıştırma. Kanonik ileti biçimi Anthropic bloklarıdır; Ollama'nın OpenAI uyumlu uç noktasına çevrilir.
// Güvenlik: taban adres yalnız https:// ya da yerel (localhost/127.0.0.1/[::1]) http:// olabilir.

// Tek sağlayıcı: yerel Ollama (anahtar yok). Yerleşik model, Anthropic ve OpenAI 18.11.2026'da kaldırıldı.
const PROVIDERS = {
  ollama: { base: 'http://localhost:11434/v1', secret: null }
};

function isLoopback(base) {
  try { return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname); } catch { return false; }
}

function safeBase(provider, custom) {
  const def = PROVIDERS[provider];
  if (!def) throw new Error('Bilinmeyen sağlayıcı.');
  const raw = (custom && String(custom).trim()) || def.base;
  let u;
  try { u = new URL(raw); } catch { throw new Error('Taban adres geçersiz.'); }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  if (!(u.protocol === 'https:' || (u.protocol === 'http:' && local))) throw new Error('Taban adres https:// olmalı (yalnız yerel adreste http:// olabilir).');
  return raw.replace(/\/+$/, '');
}

// ---------- SSE ----------
async function* sseLines(res, signal) {
  const dec = new TextDecoder();
  let buf = '';
  for await (const chunk of res.body) {
    if (signal.aborted) return;
    buf += dec.decode(chunk, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).replace(/\r$/, '');
      buf = buf.slice(i + 1);
      if (line.startsWith('data:')) yield line.slice(5).trim();
    }
  }
}

async function httpError(res) {
  let detail = '';
  try { detail = (await res.text()).slice(0, 300); } catch { /* yok */ }
  const code = res.status === 401 || res.status === 403 ? 'auth' : res.status === 429 ? 'rate' : 'http';
  const e = new Error(`${code}:${res.status}${detail ? ' ' + detail : ''}`);
  throw e;
}

// ---------- Sağlayıcı bağdaştırıcısı (kanonik ileti biçimi: Anthropic blokları; Ollama OpenAI uyumlu uç noktası) ----------
function toOpenAIMessages(system, messages) {
  const out = [{ role: 'system', content: system }];
  for (const m of messages) {
    if (typeof m.content === 'string') { out.push({ role: m.role, content: m.content }); continue; }
    if (m.role === 'assistant') {
      const text = m.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
      const calls = m.content.filter((b) => b.type === 'tool_use').map((b) => ({ id: b.id, type: 'function', function: { name: b.name, arguments: JSON.stringify(b.input || {}) } }));
      out.push({ role: 'assistant', content: text || null, ...(calls.length ? { tool_calls: calls } : {}) });
    } else {
      const results = m.content.filter((b) => b.type === 'tool_result');
      for (const r of results) out.push({ role: 'tool', tool_call_id: r.tool_use_id, content: r.content });
      const rest = m.content.filter((b) => b.type !== 'tool_result');
      if (rest.length) {
        out.push({ role: 'user', content: rest.map((b) => (b.type === 'image' ? { type: 'image_url', image_url: { url: `data:${b.source.media_type};base64,${b.source.data}` } } : { type: 'text', text: b.text })) });
      }
    }
  }
  return out;
}

// Takılma bekçisi: model yüklenirken ilk bayt için uzun, sonrasında jetonlar arası kısa süre tanınır; süre dolarsa istek kesilir ve
// kullanıcıya net hata gider (sonsuz "düşünüyor" ve donma olmaz). Kullanıcının kendi iptali ayrı ele alınır.
let STALL_FIRST_MS = 180000; // soğuk model yüklemesi (CPU, büyük model) için
let STALL_NEXT_MS = 60000; // ilk jetondan sonra jetonlar arası
async function callOpenAI(cfg, system, messages, tools, onText, userSignal) {
  const idle = new AbortController();
  let stalled = false;
  let timer;
  const arm = (ms) => { clearTimeout(timer); timer = setTimeout(() => { stalled = true; idle.abort(); }, ms); };
  const signal = AbortSignal.any([userSignal, idle.signal]);
  arm(STALL_FIRST_MS);
  try {
    const out = await callOpenAIInner(cfg, system, messages, tools, onText, signal, () => arm(STALL_NEXT_MS));
    // Akış okuyucu iptalde sessizce döner: bekçi tetiklendiyse yarım sonucu başarı sayma
    if (stalled && !userSignal.aborted) throw new Error('stall');
    return out;
  } catch (err) {
    if (stalled && !userSignal.aborted) throw new Error('stall');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function callOpenAIInner(cfg, system, messages, tools, onText, signal, onProgress) {
  const headers = { 'content-type': 'application/json' };
  if (cfg.key) headers.authorization = 'Bearer ' + cfg.key;
  const res = await fetch(cfg.base + '/chat/completions', {
    method: 'POST', signal, headers,
    body: JSON.stringify({
      model: cfg.model, max_tokens: cfg.maxTokens, stream: true, stream_options: { include_usage: true },
      ...(typeof cfg.temperature === 'number' ? { temperature: cfg.temperature } : {}),
      messages: toOpenAIMessages(system, messages),
      ...(tools ? { tools: tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.input_schema } })) } : {})
    })
  });
  if (!res.ok) await httpError(res);
  let text = '';
  const calls = [];
  let stop = null;
  const usage = { in: 0, out: 0 };
  // Araçlar açıkken: model araç çağrısını düz metin JSON olarak yazmış olabilir (açıklama + ```json bloğu gibi karışık da). Akış, çağrı belirtisi
  // (çit, <tool_call>, {"name":) görüldüğü yerde durur; kalan kısım akış sonunda ayrıştırılır (çağrıysa gösterilmez, değilse olduğu gibi gösterilir).
  // Belirti iki parçaya bölünebilsin diye son 14 karakter akışa son anda verilir.
  const TRIGGER = /```|<tool_call>|\{\s*"name"\s*:/;
  let emitted = 0;
  let held = false;
  for await (const data of sseLines(res, signal)) {
    if (data === '[DONE]') break;
    onProgress(); // veri geldi: takılma süresi yeniden başlar
    let ev; try { ev = JSON.parse(data); } catch { continue; }
    if (ev.usage) { usage.in = ev.usage.prompt_tokens || 0; usage.out = ev.usage.completion_tokens || 0; }
    const ch = ev.choices && ev.choices[0];
    if (!ch) continue;
    if (ch.delta?.content) {
      text += ch.delta.content;
      if (!tools) onText(ch.delta.content);
      else if (!held) {
        const idx = text.search(TRIGGER);
        if (idx >= 0) {
          if (idx > emitted) onText(text.slice(emitted, idx));
          emitted = Math.max(emitted, idx);
          held = true;
        } else {
          const safe = Math.max(emitted, text.length - 14);
          if (safe > emitted) { onText(text.slice(emitted, safe)); emitted = safe; }
        }
      }
    }
    for (const tc of ch.delta?.tool_calls || []) {
      const c = (calls[tc.index] = calls[tc.index] || { id: '', name: '', args: '' });
      if (tc.id) c.id = tc.id;
      if (tc.function?.name) c.name += tc.function.name;
      if (tc.function?.arguments) c.args += tc.function.arguments;
    }
    if (ch.finish_reason) stop = ch.finish_reason;
  }
  const textCalls = [];
  if (tools && emitted < text.length) {
    const tail = text.slice(emitted); // akışa verilmemiş kısım (çağrı belirtisinden sonrası ve son 14 karakter)
    const found = !calls.length ? extractToolCalls(tail, new Set(tools.map((x) => x.name))) : { calls: [], remaining: tail };
    if (found.calls.length) textCalls.push(...found.calls);
    if (found.remaining.trim()) onText(found.remaining); // çağrı değilse metin olduğu gibi, çağrıysa yalnız çağrı dışı açıklama gösterilir
    text = text.slice(0, emitted) + found.remaining;
  }
  const content = [];
  if (text) content.push({ type: 'text', text });
  for (const c of calls.filter(Boolean)) {
    let input = {}; try { input = c.args ? JSON.parse(c.args) : {}; } catch { /* boş */ }
    content.push({ type: 'tool_use', id: c.id || 'call_' + Math.random().toString(36).slice(2, 10), name: c.name, input });
  }
  for (const c of textCalls) content.push({ type: 'tool_use', id: 'call_' + Math.random().toString(36).slice(2, 10), name: c.name, input: c.input });
  return { content, stop: calls.length || textCalls.length ? 'tool_use' : stop, usage };
}

// Bazı yerel modeller (ör. qwen2.5-coder) araç çağrısını yapılandırılmış alan yerine düz metin JSON olarak yazar:
// {"name":"read_file","arguments":{...}} — düz, ```json çitli veya <tool_call> etiketli. Bilinen araç adıyla eşleşenler gerçek çağrıya çevrilir;
// çağrı olmayan JSON (ör. kod örneği) varsa metin olduğu gibi bırakılır.
function extractToolCalls(text, toolNames) {
  const rest = text.replace(/<\/?tool_call>/gi, ' ').replace(/```(?:json)?/gi, ' ');
  const spans = [];
  const out = [];
  let i = 0;
  while (i < rest.length) {
    const start = rest.indexOf('{', i);
    if (start < 0) break;
    let depth = 0, inStr = false, esc = false, end = -1;
    for (let k = start; k < rest.length; k++) {
      const ch = rest[k];
      if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
      if (ch === '"') inStr = true; else if (ch === '{') depth++; else if (ch === '}') { depth--; if (depth === 0) { end = k; break; } }
    }
    if (end < 0) break;
    let obj = null; try { obj = JSON.parse(rest.slice(start, end + 1)); } catch { /* JSON değil */ }
    const args = obj && (obj.arguments ?? obj.parameters ?? obj.input);
    if (obj && typeof obj.name === 'string' && toolNames.has(obj.name) && (args === undefined || (args && typeof args === 'object' && !Array.isArray(args)))) {
      out.push({ name: obj.name, input: args || {} });
      spans.push([start, end + 1]);
    }
    i = end + 1;
  }
  if (!out.length) return { calls: [], remaining: text };
  let remaining = '';
  let pos = 0;
  for (const [a, b] of spans) { remaining += rest.slice(pos, a); pos = b; }
  remaining += rest.slice(pos);
  return { calls: out.slice(0, 4), remaining: remaining.trim() };
}

// Testler takılma sürelerini kısaltır (ai.cjs `_test.setStall`)
const setStall = (first, next) => { STALL_FIRST_MS = first; STALL_NEXT_MS = next; };

module.exports = { PROVIDERS, isLoopback, safeBase, sseLines, httpError, toOpenAIMessages, callOpenAI, extractToolCalls, setStall };
