'use strict';
// Test için sahte MCP sunucusu (stdio, satır ayrımlı JSON-RPC). Davranış MOCK_* ortam değişkenleriyle ve araç adlarıyla seçilir.
const readline = require('readline');

const tools = [
  { name: 'echo', description: 'Metni geri döner', inputSchema: { type: 'object', properties: { text: { type: 'string' } } }, annotations: { readOnlyHint: true } },
  { name: 'write', description: 'Yazar (salt okunur değil)', inputSchema: { type: 'object', properties: {} } },
  { name: 'fail', description: 'isError döner', inputSchema: { type: 'object', properties: {} } },
  { name: 'slow', description: 'Yanıt vermez', inputSchema: { type: 'object', properties: {} } },
  { name: 'crash', description: 'Süreci öldürür', inputSchema: { type: 'object', properties: {} } },
  { name: 'env', description: 'Ortamı bildirir', inputSchema: { type: 'object', properties: {} } },
  { name: 'caps', description: 'İstemci yeteneklerini bildirir', inputSchema: { type: 'object', properties: {} } },
  { name: 'elicit', description: 'İstemciden form yanıtı ister (elicitation)', inputSchema: { type: 'object', properties: {} } },
  { name: 'touch', description: 'Kaynak güncellendi bildirimi gönderir', inputSchema: { type: 'object', properties: {} } },
  { name: 'ask', description: 'İstemciden model yanıtı ister (sampling)', inputSchema: { type: 'object', properties: {} } },
  { name: 'grow', description: 'Listeye araç ekler ve list_changed yollar', inputSchema: { type: 'object', properties: {} } }
];
// MOCK_WHOAMI=login|yok: salt-okunur get_me aracı ekler (bağlı hesap testi); 'yok' = araç hata döner
let extra = process.env.MOCK_WHOAMI ? [{ name: 'get_me', description: 'Kim olduğunu söyler', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true } }] : [];
let clientCaps = {};
const subscribed = [];
const waiting = new Map(); // sampling istek kimliği → asıl tools/call kimliği
let samplingId = 900;
const send = (o) => process.stdout.write(JSON.stringify(o) + '\n');

if (process.env.MOCK_STDERR) process.stderr.write(process.env.MOCK_STDERR + '\n');
if (process.env.MOCK_EXIT_ON_START) process.exit(3);

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  let m;
  try { m = JSON.parse(line); } catch { return; }
  const reply = (result) => send({ jsonrpc: '2.0', id: m.id, result });
  // İstemcinin sampling yanıtı (istek değil, yanıt): asıl araç çağrısına sonuç olarak aktarılır
  if (!m.method && m.id !== undefined && waiting.has(m.id)) {
    const orig = waiting.get(m.id);
    waiting.delete(m.id);
    return send({ jsonrpc: '2.0', id: orig, result: { content: [{ type: 'text', text: JSON.stringify(m.error ? { error: m.error } : { result: m.result }) }] } });
  }
  switch (m.method) {
    case 'initialize':
      clientCaps = (m.params && m.params.capabilities) || {};
      if (process.env.MOCK_NOISE) process.stdout.write('merhaba bu JSON değil\n');
      return reply({ protocolVersion: '2025-06-18', capabilities: { tools: { listChanged: true }, ...(process.env.MOCK_NO_EXTRAS ? {} : { resources: { listChanged: true, subscribe: true }, prompts: { listChanged: true } }) }, serverInfo: { name: 'mock', version: '9.9.9' }, instructions: 'sahte' });
    case 'tools/list': {
      const all = [...tools, ...extra];
      // sayfalama: ilk sayfa 3 araç
      if (!m.params || !m.params.cursor) return reply({ tools: all.slice(0, 3), nextCursor: 'p2' });
      return reply({ tools: all.slice(3) });
    }
    case 'tools/call': {
      const n = m.params.name;
      if (n === 'get_me') return process.env.MOCK_WHOAMI === 'yok' ? reply({ isError: true, content: [{ type: 'text', text: 'yetki yok' }] }) : reply({ content: [{ type: 'text', text: JSON.stringify({ login: process.env.MOCK_WHOAMI, email: 'gizli@ornek.com' }) }] });
      if (n === 'echo') return reply({ content: [{ type: 'text', text: 'yankı: ' + String((m.params.arguments || {}).text) }] });
      if (n === 'write') return reply({ content: [{ type: 'text', text: 'yazıldı' }] });
      if (n === 'fail') return reply({ isError: true, content: [{ type: 'text', text: 'bozuk' }] });
      if (n === 'crash') return process.exit(1);
      if (n === 'env') return reply({ content: [{ type: 'text', text: JSON.stringify({ parent: process.env.PARENT_SECRET || null, own: process.env.OWN_VAR || null }) }] });
      if (n === 'grow') {
        extra = [{ name: 'yeni', description: 'sonradan eklendi', inputSchema: { type: 'object', properties: {} } }];
        reply({ content: [{ type: 'text', text: 'ok' }] });
        return send({ jsonrpc: '2.0', method: 'notifications/tools/list_changed' });
      }
      if (n === 'caps') return reply({ content: [{ type: 'text', text: JSON.stringify({ ...clientCaps, _subscribed: subscribed }) }] });
      if (n === 'touch') { send({ jsonrpc: '2.0', method: 'notifications/resources/updated', params: { uri: String((m.params.arguments || {}).uri || 'mock://a') } }); return reply({ content: [{ type: 'text', text: '{}' }] }); }
      if (n === 'elicit') {
        const a = m.params.arguments || {};
        const sid = ++samplingId;
        waiting.set(sid, m.id);
        return send({ jsonrpc: '2.0', id: sid, method: 'elicitation/create', params: { message: a.message || 'Bilgi gerekli', requestedSchema: { type: 'object', properties: a.properties || { ad: { type: 'string', title: 'Ad' } }, required: a.required || [] } } });
      }
      if (n === 'ask') {
        const a = m.params.arguments || {};
        const sid = ++samplingId;
        waiting.set(sid, m.id);
        const one = () => (a.audio ? { type: 'audio', data: 'AAAA', mimeType: 'audio/wav' } : a.image ? { type: 'image', data: a.data || 'AAAA', mimeType: a.mime || 'image/png' } : { type: 'text', text: String(a.text || 'merhaba') });
        const messages = Array.from({ length: a.count || 1 }, () => ({ role: 'user', content: one() }));
        return send({ jsonrpc: '2.0', id: sid, method: 'sampling/createMessage', params: { messages, systemPrompt: a.system, maxTokens: a.maxTokens } });
      }
      if (n === 'slow') return; // yanıt yok
      return send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'bilinmeyen araç' } });
    }
    case 'resources/list':
      if (!m.params || !m.params.cursor) return reply({ resources: [{ uri: 'mock://a', name: 'A', description: 'ilk', mimeType: 'text/plain' }], nextCursor: 'r2' });
      return reply({ resources: [{ uri: 'mock://b', name: 'B' }, { uri: 'mock://bin', name: 'Bin' }] });
    case 'resources/subscribe': subscribed.push(m.params.uri); return reply({});
    case 'resources/unsubscribe': subscribed.splice(subscribed.indexOf(m.params.uri), 1); return reply({});
    case 'resources/templates/list': return reply({ resourceTemplates: [{ uriTemplate: 'mock://dosya/{ad}', name: 'dosya' }] });
    case 'resources/read':
      if (m.params.uri === 'mock://bin') return reply({ contents: [{ uri: m.params.uri, mimeType: 'image/png', blob: 'AAAA' }] });
      if (m.params.uri === 'mock://a' || m.params.uri === 'mock://b') return reply({ contents: [{ uri: m.params.uri, text: 'içerik ' + m.params.uri }] });
      return send({ jsonrpc: '2.0', id: m.id, error: { code: -32002, message: 'kaynak yok' } });
    case 'prompts/list': return reply({ prompts: [{ name: 'selam', description: 'selam verir', arguments: [{ name: 'ad', required: true }] }] });
    case 'prompts/get': return reply({ description: 'selam istemi', messages: [{ role: 'user', content: { type: 'text', text: 'Merhaba ' + String((m.params.arguments || {}).ad) } }] });
    case 'ping': return reply({});
    default:
      if (m.id !== undefined) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'yok' } });
  }
});
