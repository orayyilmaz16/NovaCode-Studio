// Senkron sunucusu: oda başına toplam güncelleme sınırı (NOVA_SYNC_MAX_DOC_BYTES) aşılınca bağlantı 1009 ile kapanır; sınır altında normal çalışır.
const { spawn } = require('child_process');
const path = require('path');
const WebSocket = require('ws');
const PORT = 20000 + Math.floor(Math.random() * 20000);
const TOKEN = 'test-token-' + Math.random().toString(36).slice(2);
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const Y = await import('yjs');
  const sp = await import('y-protocols/sync');
  const enc = await import('lib0/encoding');
  const child = spawn(process.execPath, [path.join(__dirname, '..', '..', 'server', 'sync-server.mjs')], {
    env: { ...process.env, PORT: String(PORT), NOVA_SYNC_TOKEN: TOKEN, NOVA_SYNC_MAX_DOC_BYTES: '3000', NOVA_SYNC_MAX_COMMENTS: '3' }, stdio: 'ignore' });
  try {
    await sleep(1200);
    const w = new WebSocket(`ws://127.0.0.1:${PORT}/room-docsize`, ['nova-sync', 'nova-auth.' + Buffer.from(TOKEN).toString('base64url')]);
    await new Promise((res, rej) => { w.on('open', res); w.on('error', rej); });
    let code = 0; w.on('close', (c) => { code = c; });
    const doc = new Y.Doc(); const t = doc.getText('x');
    const frames = [];
    doc.on('update', (u) => { const e = enc.createEncoder(); enc.writeVarUint(e, 0); sp.writeUpdate(e, u); frames.push(enc.toUint8Array(e)); });
    t.insert(0, 'a'.repeat(1000)); w.send(frames.shift());
    await sleep(300);
    ok(code === 0 && w.readyState === WebSocket.OPEN, 'sınır altında bağlantı açık kalır');
    for (let i = 0; i < 4; i++) { t.insert(0, String.fromCharCode(98 + i).repeat(1000)); }
    for (const f of frames) { try { w.send(f); } catch { /* kapandı */ } }
    await sleep(500);
    ok(code === 1009, `sınır aşılınca bağlantı 1009 ile kapanır (kod: ${code})`);
    // yorum sayısı sınırı: yeni bağlantıda 5 yorum (sınır 3) yollayan bağlantı 1009 ile kapanır
    const w2 = new WebSocket(`ws://127.0.0.1:${PORT}/room-comments`, ['nova-sync', 'nova-auth.' + Buffer.from(TOKEN).toString('base64url')]);
    await new Promise((res, rej) => { w2.on('open', res); w2.on('error', rej); });
    let code2 = 0; w2.on('close', (c) => { code2 = c; });
    const d2 = new Y.Doc(); const fr2 = [];
    d2.on('update', (u) => { const e = enc.createEncoder(); enc.writeVarUint(e, 0); sp.writeUpdate(e, u); fr2.push(enc.toUint8Array(e)); });
    const arr = d2.getArray('nova-comments');
    for (let i = 0; i < 5; i++) arr.push([{ id: 'c' + i, by: 'octocat', text: 'x', at: i }]);
    for (const f of fr2) { try { w2.send(f); } catch { /* kapandı */ } }
    await sleep(500);
    ok(code2 === 1009, `yorum sayısı sınırı aşılınca bağlantı 1009 ile kapanır (kod: ${code2})`);
  } finally { child.kill(); }
})().catch((e) => { console.log('FAIL', e.message); process.exitCode = 1; });
