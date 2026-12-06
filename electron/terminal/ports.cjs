'use strict';
// Bağlantı noktaları (Ports) sekmesi: bu bilgisayarda dinleyen TCP portlarını listeler, süreci sonlandırır.
// Veri yalnız yerel işletim sistemi araçlarından (netstat/tasklist, ss, lsof) okunur; hiçbir yere gönderilmez, saklanmaz.
// Güvenlik: komutlar sabit argümanlı execFile (kabuk yok); sonlandırma yalnız o anki listede görünen, uygulamanın kendisi olmayan PID'ye yapılır.
const { ipcMain } = require('electron');
const { execFile } = require('child_process');
const { killTree } = require('../security/paths.cjs');

const MAX_ROWS = 400;
const run = (cmd, args) => new Promise((res) => {
  try {
    execFile(cmd, args, { windowsHide: true, timeout: 6000, maxBuffer: 4 * 1024 * 1024 }, (err, out) => res(err && !out ? '' : String(out || '')));
  } catch { res(''); }
});

const validPort = (n) => Number.isInteger(n) && n > 0 && n < 65536;
const isLoopbackAddr = (a) => a === '127.0.0.1' || a === '::1' || a === '[::1]' || a === 'localhost';

/** "0.0.0.0:3000" / "[::]:3000" / "*:3000" / "127.0.0.1:5173" → { addr, port } */
function splitAddr(s) {
  const i = String(s).lastIndexOf(':');
  if (i < 0) return null;
  const port = Number(s.slice(i + 1));
  if (!validPort(port)) return null;
  return { addr: s.slice(0, i).replace(/^\[|\]$/g, '') || '*', port };
}

function finish(map) {
  return [...map.values()].sort((a, b) => a.port - b.port).slice(0, MAX_ROWS);
}
function put(map, port, addr, pid, name) {
  const k = port + ':' + pid;
  const cur = map.get(k);
  const local = isLoopbackAddr(addr);
  if (cur) { cur.local = cur.local && local; return; }
  map.set(k, { port, addr, pid, name: name || '', local });
}

/** Windows: `netstat -ano -p TCP` (+ ayrıca TCPv6) çıktısı. */
function parseNetstat(text, names = new Map()) {
  const map = new Map();
  for (const line of String(text).split(/\r?\n/)) {
    const m = /^\s*TCP\s+(\S+)\s+\S+\s+LISTENING\s+(\d+)\s*$/i.exec(line);
    if (!m) continue;
    const a = splitAddr(m[1]);
    const pid = Number(m[2]);
    if (!a || !pid) continue;
    put(map, a.port, a.addr, pid, names.get(pid));
  }
  return finish(map);
}

/** `tasklist /FO CSV /NH` → pid → ad */
function parseTasklist(text) {
  const out = new Map();
  for (const line of String(text).split(/\r?\n/)) {
    const m = /^"([^"]+)","(\d+)"/.exec(line);
    if (m) out.set(Number(m[2]), m[1].replace(/\.exe$/i, ''));
  }
  return out;
}

/** Linux: `ss -ltnpH` */
function parseSs(text) {
  const map = new Map();
  for (const line of String(text).split(/\r?\n/)) {
    const cols = line.trim().split(/\s+/);
    if (cols.length < 5 || cols[0] !== 'LISTEN') continue;
    const a = splitAddr(cols[3]);
    if (!a) continue;
    const pm = /\("([^"]*)",pid=(\d+)/.exec(line);
    if (!pm) { put(map, a.port, a.addr, 0, ''); continue; }
    put(map, a.port, a.addr, Number(pm[2]), pm[1]);
  }
  return finish(map);
}

/** macOS/Linux: `lsof -nP -iTCP -sTCP:LISTEN -F pcn` */
function parseLsof(text) {
  const map = new Map();
  let pid = 0; let name = '';
  for (const line of String(text).split(/\r?\n/)) {
    const c = line[0]; const v = line.slice(1);
    if (c === 'p') { pid = Number(v) || 0; name = ''; } else if (c === 'c') name = v;
    else if (c === 'n') {
      const a = splitAddr(v.replace(/\s*\(.*\)$/, ''));
      if (a && pid) put(map, a.port, a.addr, pid, name);
    }
  }
  return finish(map);
}

async function listPorts() {
  if (process.platform === 'win32') {
    const [ns, tl] = await Promise.all([run('netstat', ['-ano', '-p', 'TCP']), run('tasklist', ['/FO', 'CSV', '/NH'])]);
    const names = parseTasklist(tl);
    const v6 = await run('netstat', ['-ano', '-p', 'TCPv6']);
    return parseNetstat(ns + '\n' + v6, names);
  }
  if (process.platform === 'linux') {
    const ss = parseSs(await run('ss', ['-ltnpH']));
    if (ss.length) return ss;
  }
  return parseLsof(await run('lsof', ['-nP', '-iTCP', '-sTCP:LISTEN', '-F', 'pcn']));
}

function register() {
  ipcMain.handle('ports:list', async () => {
    try {
      const rows = (await listPorts()).map((r) => ({ ...r, self: r.pid === process.pid }));
      return { success: true, ports: rows };
    } catch {
      return { success: false, error: 'failed', ports: [] };
    }
  });
  ipcMain.handle('ports:kill', async (_e, req) => {
    const pid = Number(req && req.pid);
    const port = Number(req && req.port);
    if (!Number.isInteger(pid) || pid <= 4 || !validPort(port)) return { success: false, error: 'invalid' };
    if (pid === process.pid) return { success: false, error: 'self' };
    // Yalnız şu an gerçekten bu portu dinleyen süreç: yanlış/eski PID'ye dokunulmaz
    const now = await listPorts().catch(() => []);
    if (!now.some((r) => r.pid === pid && r.port === port)) return { success: false, error: 'gone' };
    await killTree(pid);
    return { success: true };
  });
}

module.exports = { register, listPorts, _test: { parseNetstat, parseTasklist, parseSs, parseLsof, splitAddr } };
