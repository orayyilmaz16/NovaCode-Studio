#!/usr/bin/env node
// Senkron sunucusu yük testi (D1): server/sync-server.mjs'i YEREL, rastgele portta başlatır (üretim sunucusuna bağlanmaz), N eşzamanlı istemciyi
// R odaya dağıtır; bağlantı süresi, oda içi yayılım gecikmesi (A yazar → B alır) ve sunucu bellek/hata sayaçlarını ölçer.
//   npm run perf:sync [-- --clients 150 --rooms 30 --check]      --check: tavan aşılırsa çıkış 1. Sonuç iş özetine (GITHUB_STEP_SUMMARY) yazılır.
// Gizlilik: yalnız sahte oda/belge verisi, geçici rastgele token; kişisel veri yok. Kural: docs/brain/actions/sync-deploy.md
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import * as Y from "yjs";
import * as syncProtocol from "y-protocols/sync";
import * as encoding from "lib0/encoding";
import * as decoding from "lib0/decoding";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// Tavanlar (CI runner'ı yavaş olabilir; gerçek gerileme 3-5 kat sapar). Bilinçli değişiklikte docs/brain/actions/sync-deploy.md'ye yaz.
export const CEILING = { connectP95Ms: 1500, fanoutP95Ms: 750, rssMb: 400 };

export function percentile(xs, p) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))];
}
/** Ölçüm → ihlal listesi (saf, testli). */
export function violations(m, ceil = CEILING) {
  const v = [];
  if (m.connectP95 > ceil.connectP95Ms) v.push(`bağlantı p95 ${m.connectP95} ms > ${ceil.connectP95Ms}`);
  if (m.fanoutP95 > ceil.fanoutP95Ms) v.push(`yayılım p95 ${m.fanoutP95} ms > ${ceil.fanoutP95Ms}`);
  if (m.rssMb > ceil.rssMb) v.push(`sunucu RSS ${m.rssMb} MB > ${ceil.rssMb}`);
  if (m.failed > 0) v.push(`${m.failed} bağlantı kurulamadı`);
  if (m.missed > 0) v.push(`${m.missed} güncelleme ulaşmadı`);
  return v;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const opt = (a, k, d) => { const i = a.indexOf(k); return i >= 0 ? Number(a[i + 1]) : d; };

async function main(argv) {
  const clients = opt(argv, "--clients", 150), rooms = opt(argv, "--rooms", 30), check = argv.includes("--check");
  const port = 20000 + Math.floor(Math.random() * 20000);
  const token = randomBytes(16).toString("hex");
  const child = spawn(process.execPath, [join(ROOT, "server", "sync-server.mjs")], {
    env: { ...process.env, PORT: String(port), NOVA_SYNC_TOKEN: token, NOVA_SYNC_MAX_CONNS: String(clients + 50), NOVA_SYNC_MAX_CONNS_PER_IP: String(clients + 50), NOVA_SYNC_MAX_ROOMS: String(rooms + 10) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let logs = "";
  child.stdout.on("data", (d) => { logs += d; }); child.stderr.on("data", (d) => { logs += d; });
  const proto = ["nova-sync", "nova-auth." + Buffer.from(token).toString("base64url")];
  try {
    for (let i = 0; i < 100 && !logs.includes("dinliyor"); i++) await sleep(100);
    if (!logs.includes("dinliyor")) throw new Error("sunucu başlamadı: " + logs.slice(0, 200));

    const connect = [], conns = []; let failed = 0;
    await Promise.all(Array.from({ length: clients }, async (_, i) => {
      const room = "yuk-" + (i % rooms), doc = new Y.Doc(), t0 = performance.now();
      const ws = new WebSocket(`ws://127.0.0.1:${port}/${room}`, proto);
      ws.binaryType = "arraybuffer";
      const c = { ws, doc, room, got: new Map() };
      ws.on("message", (data) => {
        const dec = decoding.createDecoder(new Uint8Array(data));
        if (decoding.readVarUint(dec) !== 0) return; // yalnız sync mesajları (0)
        const enc = encoding.createEncoder(); encoding.writeVarUint(enc, 0);
        syncProtocol.readSyncMessage(dec, enc, doc, "uzak");
        if (encoding.length(enc) > 1) ws.send(encoding.toUint8Array(enc));
      });
      doc.on("update", (u, origin) => {
        if (origin === "uzak") { const k = doc.getText("t").toString(); for (const [mark, f] of c.got) if (k.includes(mark)) { f(performance.now()); c.got.delete(mark); } return; }
        const enc = encoding.createEncoder(); encoding.writeVarUint(enc, 0); syncProtocol.writeUpdate(enc, u); if (ws.readyState === 1) ws.send(encoding.toUint8Array(enc));
      });
      await new Promise((res) => {
        ws.on("open", () => { connect.push(performance.now() - t0); conns.push(c); res(); });
        ws.on("error", () => { failed++; res(); }); ws.on("unexpected-response", () => { failed++; res(); });
      });
    }));
    await sleep(500);

    // Yayılım: her odada ilk istemci yazar, ikinci istemci alana kadar süre.
    const fan = []; let missed = 0;
    const byRoom = new Map(); for (const c of conns) { if (!byRoom.has(c.room)) byRoom.set(c.room, []); byRoom.get(c.room).push(c); }
    await Promise.all([...byRoom.values()].filter((g) => g.length >= 2).map(async (g, i) => {
      const [a, b] = g, mark = `m${i}-${Math.random().toString(36).slice(2, 8)}`;
      const got = new Promise((res) => { const to = setTimeout(() => { missed++; res(); }, 5000); b.got.set(mark, (t) => { clearTimeout(to); res(t); }); });
      const t0 = performance.now(); a.doc.getText("t").insert(0, mark);
      const t1 = await got; if (t1) fan.push(t1 - t0);
    }));

    const metrics = await fetch(`http://127.0.0.1:${port}/metrics`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.text());
    const num = (n) => Number((new RegExp(`^${n} (\\d+)`, "m").exec(metrics) || [])[1] || 0);
    const m = { clients: conns.length, rooms, failed, missed, connectP50: Math.round(percentile(connect, 50)), connectP95: Math.round(percentile(connect, 95)),
      fanoutP50: Math.round(percentile(fan, 50)), fanoutP95: Math.round(percentile(fan, 95)), rssMb: Math.round(num("nova_sync_memory_rss_bytes") / 1048576), errors: num("nova_sync_errors_total") };
    for (const c of conns) c.ws.close();
    const bad = violations(m);
    const line = `Senkron sunucusu yükü: ${m.clients} istemci/${m.rooms} oda · bağlantı p50 ${m.connectP50} / p95 ${m.connectP95} ms · yayılım p50 ${m.fanoutP50} / p95 ${m.fanoutP95} ms · RSS ${m.rssMb} MB · sunucu hatası ${m.errors}${bad.length ? " · İHLAL: " + bad.join("; ") : ""}`;
    console.log(line);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${line}\n`);
    if (bad.length && check) process.exitCode = 1;
  } finally { child.kill(); }
}
if (process.argv[1] && /sync-load\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2)).then(() => process.exit(process.exitCode || 0), (e) => { console.error(e); process.exit(1); });
