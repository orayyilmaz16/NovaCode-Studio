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
  { name: 'grow', description: 'Listeye araç ekler ve list_changed yollar', inputSchema: { type: 'object', properties: {} } }
];
let extra = [];
const send = (o) => process.stdout.write(JSON.stringify(o) + '\n');

if (process.env.MOCK_STDERR) process.stderr.write(process.env.MOCK_STDERR + '\n');
if (process.env.MOCK_EXIT_ON_START) process.exit(3);

const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  let m;
  try { m = JSON.parse(line); } catch { return; }
  const reply = (result) => send({ jsonrpc: '2.0', id: m.id, result });
  switch (m.method) {
    case 'initialize':
      if (process.env.MOCK_NOISE) process.stdout.write('merhaba bu JSON değil\n');
      return reply({ protocolVersion: '2025-06-18', capabilities: { tools: { listChanged: true } }, serverInfo: { name: 'mock', version: '9.9.9' }, instructions: 'sahte' });
    case 'tools/list': {
      const all = [...tools, ...extra];
      // sayfalama: ilk sayfa 3 araç
      if (!m.params || !m.params.cursor) return reply({ tools: all.slice(0, 3), nextCursor: 'p2' });
      return reply({ tools: all.slice(3) });
    }
    case 'tools/call': {
      const n = m.params.name;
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
      if (n === 'slow') return; // yanıt yok
      return send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'bilinmeyen araç' } });
    }
    case 'ping': return reply({});
    default:
      if (m.id !== undefined) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'yok' } });
  }
});
