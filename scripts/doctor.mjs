#!/usr/bin/env node
// Geliştirme ortamı denetimi (GD2): Node sürümü, bağımlılıklar, Electron ikilisi, Git, boş port, izlenen gizli dosya.
// Yalnız okur; hiçbir şeyi değiştirmez, ağa çıkmaz (port denemesi yalnız 127.0.0.1). Gizli DEĞER okunmaz/yazılmaz: yalnız dosya adı ve var/yok.
// Kullanım: npm run doctor   (çıkış kodu: hata varsa 1, yalnız uyarı varsa 0). Kural: docs/brain/actions/audit.md
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

/** ">=24" gibi alt sınırı sayıya çevirir (yalnız >=N biçimi). */
export function minMajor(range) { const m = /^>=\s*(\d+)/.exec(String(range || '')); return m ? Number(m[1]) : 0; }

export function checkNode(version, range) {
  const major = Number(String(version).replace(/^v/, '').split('.')[0]);
  const need = minMajor(range);
  return major >= need ? { ok: true, text: `Node ${version} (gerekli ${range})` } : { ok: false, text: `Node ${version} çok eski, gerekli ${range}` };
}

/** Git'in izlediği dosya adları içinde gizli dosya var mı (değerlerine bakılmaz). */
export function trackedSecretNames(names) {
  return names.filter((n) => /(^|\/)(\.env(\.[^/]+)?|id_rsa|id_ed25519|.*\.pem|.*\.p12|.*\.pfx|credentials\.json)$/i.test(n) && !/\.(example|sample|template)$/i.test(n));
}

const run = (cmd, args) => { try { return execFileSync(cmd, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true }).trim(); } catch { return null; } };
const portFree = (port) => new Promise((res) => { const s = net.createServer(); s.once('error', () => res(false)); s.once('listening', () => s.close(() => res(true))); s.listen(port, '127.0.0.1'); });

export async function main() {
  const out = [];
  const add = (level, text) => out.push({ level, text });
  const n = checkNode(process.version, pkg.engines?.node);
  add(n.ok ? 'ok' : 'hata', n.text);
  const npmV = process.platform === 'win32' ? run('cmd.exe', ['/d', '/s', '/c', 'npm --version']) : run('npm', ['--version']); // Windows'ta npm bir .cmd dosyasıdır; argüman sabit
  add(npmV ? 'ok' : 'uyarı', npmV ? `npm ${npmV}` : 'npm bulunamadı (PATH)');
  const gitV = run('git', ['--version']);
  add(gitV ? 'ok' : 'hata', gitV || 'git bulunamadı (PATH)');
  add(fs.existsSync(path.join(root, 'node_modules')) ? 'ok' : 'hata', fs.existsSync(path.join(root, 'node_modules')) ? 'bağımlılıklar kurulu (node_modules)' : 'node_modules yok: npm ci çalıştır');
  const missing = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).filter((d) => !fs.existsSync(path.join(root, 'node_modules', ...d.split('/'))));
  if (fs.existsSync(path.join(root, 'node_modules'))) add(missing.length ? 'hata' : 'ok', missing.length ? `eksik paket: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ' …' : ''} (npm ci)` : 'package.json paketlerinin hepsi kurulu');
  let electronOk = false;
  try { electronOk = fs.existsSync(path.join(root, 'node_modules', 'electron', 'path.txt')); } catch { /* yok */ }
  add(electronOk ? 'ok' : 'uyarı', electronOk ? 'Electron ikilisi indirilmiş' : 'Electron ikilisi bulunamadı (masaüstü çalıştırma için npm ci / electron kurulumu)');
  add(fs.existsSync(path.join(root, 'dist', 'index.html')) ? 'ok' : 'uyarı', fs.existsSync(path.join(root, 'dist', 'index.html')) ? 'dist/ hazır' : 'dist/ yok (npm run build; e2e:live ve paketleme için gerekir)');
  for (const p of [5173]) add((await portFree(p)) ? 'ok' : 'uyarı', (await portFree(p)) ? `127.0.0.1:${p} boş` : `127.0.0.1:${p} dolu (geliştirme sunucusu açık olabilir; E2E_PORT kullan)`);
  const tracked = run('git', ['ls-files']);
  if (tracked !== null) {
    const bad = trackedSecretNames(tracked.split(/\r?\n/));
    add(bad.length ? 'hata' : 'ok', bad.length ? `Git'in izlediği gizli dosya adı: ${bad.slice(0, 5).join(', ')} (içerik gösterilmez)` : 'izlenen dosyalarda gizli dosya adı yok');
  }
  const icon = { ok: '✓', uyarı: '!', hata: '✗' };
  for (const r of out) console.log(`${icon[r.level]} ${r.text}`);
  const errs = out.filter((r) => r.level === 'hata').length, warns = out.filter((r) => r.level === 'uyarı').length;
  console.log(errs ? `\n${errs} hata, ${warns} uyarı` : warns ? `\nHata yok, ${warns} uyarı` : '\nHer şey yolunda');
  return errs ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().then((c) => process.exit(c));
