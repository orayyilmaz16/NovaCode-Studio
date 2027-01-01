// Hex görünümü (GR7): ana süreç bayt okuyucusu (sınırlar, yalnız dosya), biçimleyici ve IPC yol kuralları.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { readBytes, MAX_BYTES } = require('../../electron/workspace/bytes-read.cjs');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-hex-'));
  const f = path.join(dir, 'a.bin');
  fs.writeFileSync(f, Buffer.from(Array.from({ length: 10000 }, (_, i) => i % 256)));
  const r = await readBytes(f, 0, 999999);
  ok(r.success && r.size === 10000 && Buffer.from(r.b64, 'base64').length === MAX_BYTES, 'istenen uzunluk üst sınıra (4096) çekilir');
  const r2 = await readBytes(f, 9990, 4096);
  ok(r2.success && Buffer.from(r2.b64, 'base64').length === 10 && r2.start === 9990, 'dosya sonunda kalan kadar okunur');
  const r3 = await readBytes(f, -50, 'x');
  ok(r3.success && r3.start === 0, 'negatif/bozuk sayı güvenli varsayılana düşer');
  ok((await readBytes(dir, 0, 16)).success === false && (await readBytes(path.join(dir, 'yok'), 0, 16)).success === false, 'klasör ve olmayan dosya hata döner');
  const e = path.join(dir, 'e.bin'); fs.writeFileSync(e, '');
  ok((await readBytes(e, 0, 16)).b64 === '', 'boş dosya boş yanıt');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const H = await vite.ssrLoadModule('/src/services/hexDump.ts');
    const rows = H.formatHexRows(Uint8Array.from([0x48, 0x69, 0x00, 0xff, ...Array(14).fill(0x41)]), 0x10);
    ok(rows.length === 2 && rows[0].startsWith('00000010  48 69 00 ff 41 41 41 41  41 41 41 41 41 41 41 41  |Hi..AAAAAAAAAAAA|') && rows[1].includes('|AA|'), 'satır biçimi: ofset, hex, metin (yazdırılamayan nokta)');
    ok(H.b64ToBytes(Buffer.from([1, 2, 255]).toString('base64')).join() === '1,2,255', 'base64 → bayt');
  } finally { await vite.close(); }
  const fsx = fs.readFileSync(path.join(root, 'electron/workspace/fs-ipc.cjs'), 'utf8');
  const blk = fsx.slice(fsx.indexOf("'fs:readBytes'"), fsx.indexOf("'fs:readBytes'") + 700);
  ok(/isRemote/.test(blk) && /withinWorkspace\(filePath\)/.test(blk) && /approvedFiles/.test(blk) && !/writeFile/.test(blk), 'IPC: uzak dosya yok, çalışma alanı/onaylı dosya şartı, yazma yok');
  ok(/openHex/.test(fs.readFileSync(path.join(root, 'src/services/appMenus.ts'), 'utf8')) && /<HexView /.test(fs.readFileSync(path.join(root, 'src/components/AppFloatingPanels.tsx'), 'utf8')), 'palet komutu ve pencere bağlı');
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`hex-view: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
