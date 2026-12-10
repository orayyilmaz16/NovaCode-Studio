'use strict';
// SSH port tüneli (yerel yönlendirme): 127.0.0.1:<yerel> -> bağlı SSH oturumunun görebildiği <ana>:<uzak>.
// Yalnız 127.0.0.1'e dinler (ağdaki başkaları bağlanamaz); trafik SSH oturumundan geçer, saklanmaz/kaydedilmez. Hata ayrıntısı sızmaz (yalnız kod).
// `getClient(hostId)` bağlı ssh2 istemcisini (forwardOut'lu) ya da null döner; test sahte istemciyle çalışır.
const net = require('net');
const core = require('./ssh-core.cjs');

const MAX_TUNNELS = 8;
const MAX_SOCKETS = 64;

function createTunnels({ getClient, hostName }) {
  const tunnels = new Map(); // id -> { id, hostId, localPort, remoteHost, remotePort, server, sockets:Set }
  const pub = (t) => ({ id: t.id, hostId: t.hostId, hostName: (hostName && hostName(t.hostId)) || '', localPort: t.localPort, remoteHost: t.remoteHost, remotePort: t.remotePort });
  const kill = (s) => { try { s.destroy(); } catch { /* kapalı */ } };

  function close(id) {
    const t = tunnels.get(id);
    if (!t) return;
    tunnels.delete(id);
    for (const s of [...t.sockets]) kill(s);
    t.sockets.clear();
    try { t.server.close(); } catch { /* kapalı */ }
  }
  const closeForHost = (hostId) => { for (const t of [...tunnels.values()]) if (t.hostId === hostId) close(t.id); };
  const closeAll = () => { for (const id of [...tunnels.keys()]) close(id); };
  const list = () => [...tunnels.values()].map(pub);

  function open(hostId, raw) {
    if (!getClient(hostId)) return Promise.resolve({ success: false, error: 'not-connected' });
    const spec = core.cleanTunnel(raw);
    if (!spec) return Promise.resolve({ success: false, error: 'bad-tunnel' });
    if (tunnels.size >= MAX_TUNNELS) return Promise.resolve({ success: false, error: 'too-many' });
    for (const t of tunnels.values()) if (spec.localPort && t.localPort === spec.localPort) return Promise.resolve({ success: false, error: 'port-in-use' });
    return new Promise((resolve) => {
      const rec = { id: core.newId(), hostId, localPort: 0, remoteHost: spec.remoteHost, remotePort: spec.remotePort, server: null, sockets: new Set() };
      const server = net.createServer((sock) => {
        const client = getClient(hostId);
        if (!client || rec.sockets.size >= MAX_SOCKETS) { kill(sock); return; }
        rec.sockets.add(sock);
        sock.on('close', () => rec.sockets.delete(sock));
        sock.on('error', () => kill(sock));
        client.forwardOut('127.0.0.1', sock.remotePort || 0, spec.remoteHost, spec.remotePort, (err, stream) => {
          if (err || !stream || sock.destroyed) { if (stream) kill(stream); kill(sock); return; }
          stream.on('error', () => kill(sock));
          stream.on('close', () => kill(sock));
          sock.pipe(stream).pipe(sock);
        });
      });
      rec.server = server;
      server.once('error', (e) => resolve({ success: false, error: e && e.code === 'EADDRINUSE' ? 'port-in-use' : 'listen-failed' }));
      server.listen(spec.localPort, '127.0.0.1', () => {
        const a = server.address();
        rec.localPort = a && typeof a === 'object' ? a.port : spec.localPort;
        server.removeAllListeners('error');
        server.on('error', () => close(rec.id));
        tunnels.set(rec.id, rec);
        resolve({ success: true, tunnel: pub(rec) });
      });
    });
  }

  return { open, close, closeForHost, closeAll, list };
}

module.exports = { createTunnels, MAX_TUNNELS, MAX_SOCKETS };
