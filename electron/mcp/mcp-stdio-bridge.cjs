#!/usr/bin/env node
'use strict';
// stdio köprüsü (G60): stdio konuşan yerel MCP istemcileri için, NovaCode'un loopback MCP sunucusuna satır satır JSON-RPC iletir.
// Kullanım (istemci yapılandırması): command `node`, args [".../mcp-stdio-bridge.cjs"], env NOVA_MCP_URL=http://127.0.0.1:<port>/mcp, NOVA_MCP_TOKEN=<belirteç>
// (Ayarlar > Yapay zekâ > IDE MCP'den kopyala). Güvenlik: yalnız http://127.0.0.1|localhost:<port>/mcp adresine bağlanır (başka adres reddedilir); belirteç yalnız ortamdan okunur, günlüğe yazılmaz.
const http = require('http');
const readline = require('readline');

function validUrl(u) {
  try { const x = new URL(String(u)); return x.protocol === 'http:' && (x.hostname === '127.0.0.1' || x.hostname === 'localhost') && !!x.port && x.pathname === '/mcp' && !x.username && !x.password; } catch { return false; }
}
function forward(url, token, line) {
  return new Promise((resolve) => {
    const u = new URL(url);
    const rq = http.request({ hostname: u.hostname, port: u.port, path: '/mcp', method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, 'Content-Length': Buffer.byteLength(line) }, timeout: 130000 }, (rs) => {
      let b = ''; rs.setEncoding('utf8'); rs.on('data', (c) => { b += c; if (b.length > 512 * 1024) rq.destroy(); }); rs.on('end', () => resolve({ status: rs.statusCode, body: b }));
    });
    rq.on('error', () => resolve({ status: 0, body: '' })); rq.on('timeout', () => rq.destroy());
    rq.end(line);
  });
}
function run(env = process.env, input = process.stdin, output = process.stdout) {
  const url = env.NOVA_MCP_URL; const token = env.NOVA_MCP_TOKEN;
  if (!validUrl(url) || !token) { process.stderr.write('NOVA_MCP_URL (http://127.0.0.1:<port>/mcp) ve NOVA_MCP_TOKEN gerekli.\n'); return Promise.resolve(2); }
  const rl = readline.createInterface({ input });
  const jobs = [];
  rl.on('line', (line) => {
    if (!line.trim()) return;
    jobs.push(forward(url, token, line).then((r) => {
      let id = null; try { id = JSON.parse(line).id ?? null; } catch { /* */ }
      if (r.status === 200 && r.body) output.write(r.body + '\n');
      else if (r.status !== 202 && id !== null) output.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code: -32000, message: 'NovaCode MCP unreachable or refused (' + r.status + ')' } }) + '\n');
    }));
  });
  return new Promise((res) => rl.on('close', () => Promise.all(jobs).then(() => res(0))));
}
if (require.main === module) run().then((c) => process.exit(c));
module.exports = { validUrl, forward, run };
