#!/usr/bin/env node
// nova-ext: eklenti imzalama aracı (ÇEVRİMDIŞI, yerel). Ağ isteği yapmaz, hiçbir şey göndermez.
//   npm run nova-ext -- keygen <özel-anahtar-dosyası>
//   npm run nova-ext -- sign <eklenti-klasörü> --key <özel-anahtar-dosyası> --publisher <ad> [--min-app 1.0.0]
//   npm run nova-ext -- verify <eklenti-klasörü> [--app-version 1.36.0]
// Özel anahtar YALNIZ senin seçtiğin dosyaya yazılır (0600, var olan dosyanın üzerine yazılmaz); uygulama verisine, loga ya da ekrana yazılmaz.
// Yazdığımız tek şey genel anahtarın parmak izi (keyId). Çekirdek: electron/workspace/ext-signature.cjs (uygulamayla aynı doğrulama kodu).
// İmza yayımcıyı ve içeriğin değişmediğini gösterir; zararsız olduğunu göstermez (bkz. docs/brain/details/eklenti-imza-magaza-tasarimi.md).
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const sig = require('../electron/workspace/ext-signature.cjs');

const REASONS = {
  missing: 'klasör bulunamadı', link: 'sembolik bağ/junction var', 'bad-file-type': 'özel dosya türü var', 'too-many-files': `en çok ${sig.LIMITS.maxFiles} dosya`,
  'too-large': 'dosya/paket boyut sınırı aşıldı', 'too-deep': 'klasör derinliği aşıldı', 'no-signature': 'SIGNATURE.json yok', 'sig-too-large': 'SIGNATURE.json çok büyük',
  'sig-json': 'SIGNATURE.json ayrıştırılamadı', 'sig-schema': 'SIGNATURE.json şeması geçersiz', 'path-unsafe': 'güvensiz dosya yolu', 'file-missing': 'listedeki dosya yok',
  'file-extra': 'listede olmayan dosya var', 'file-mismatch': 'dosya içeriği imzadan sonra değişmiş', 'manifest-mismatch': 'extension.json imzayla uyuşmuyor', 'bad-key': 'anahtar parmak izi uyuşmuyor',
  'untrusted-key': 'güvenilmeyen anahtar', 'sig-invalid': 'imza geçersiz', downgrade: 'sürüm düşürme', 'app-too-old': 'uygulama sürümü çok eski', read: 'okunamadı',
  'bad-private-key': 'özel anahtar dosyası geçerli bir Ed25519 anahtarı değil', 'bad-publisher': 'yayımcı adı geçersiz (harf/rakam/boşluk/._@+-, en çok 60)', 'bad-min-app': 'minAppVersion geçersiz (örn. 1.0.0)', 'no-files': 'klasörde dosya yok',
};
const why = (code) => REASONS[code] || code;

/** Bayrakları ayrıştırır: ["a","--k","v","--f"] → { _: ["a"], k: "v", f: true }. */
export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) { out[key] = next; i++; } else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

/** Komutu çalıştırır. Dönüş: { code, lines } (testte kullanılır; yalnız anahtarın parmak izi yazdırılır). */
export function run(argv, env = {}) {
  const a = parseArgs(argv);
  const [cmd, target] = a._;
  const lines = [];
  const say = (s) => lines.push(s);
  try {
    if (cmd === 'keygen') {
      if (!target) return { code: 2, lines: ['Kullanım: nova-ext keygen <özel-anahtar-dosyası>'] };
      const file = resolve(target);
      if (existsSync(file)) return { code: 1, lines: ['Hata: bu dosya zaten var; üzerine yazılmaz (anahtar kaybını önlemek için).'] };
      mkdirSync(dirname(file), { recursive: true });
      const { privateKeyPem, keyId } = sig.generateKeyPair();
      writeFileSync(file, privateKeyPem, { mode: 0o600, flag: 'wx' });
      say('Özel anahtar yazıldı (yalnız bu dosyada; kimseyle paylaşma, yedeğini güvenli yerde tut).');
      say(`Yazar parmak izi (keyId): ${keyId}`);
      return { code: 0, lines };
    }
    if (cmd === 'sign') {
      const keyFile = typeof a.key === 'string' ? a.key : env.NOVA_EXT_KEY_FILE;
      if (!target || !keyFile || typeof a.publisher !== 'string') return { code: 2, lines: ['Kullanım: nova-ext sign <klasör> --key <özel-anahtar-dosyası> --publisher <ad> [--min-app 1.0.0]'] };
      if (process.platform !== 'win32' && (statSync(keyFile).mode & 0o077) !== 0) say('Uyarı: özel anahtar dosyası başkalarınca okunabilir; izinleri 0600 yap.');
      const { doc, keyId } = sig.signPackage(resolve(target), readFileSync(keyFile, 'utf8'), { publisher: a.publisher, minAppVersion: typeof a['min-app'] === 'string' ? a['min-app'] : undefined });
      say(`İmzalandı: ${doc.name}@${doc.version}, ${Object.keys(doc.files).length} dosya, SIGNATURE.json yazıldı.`);
      say(`Yazar parmak izi (keyId): ${keyId}`);
      say('Not: dosya eklersen/değiştirirsen yeniden imzala; imzalı pakette listede olmayan dosya çalışmayı engeller.');
      return { code: 0, lines };
    }
    if (cmd === 'verify') {
      if (!target) return { code: 2, lines: ['Kullanım: nova-ext verify <klasör> [--app-version 1.36.0]'] };
      const dir = resolve(target);
      const r = sig.verifyPackage(dir, { appVersion: typeof a['app-version'] === 'string' ? a['app-version'] : undefined });
      if (!r.ok) return { code: 1, lines: [`GEÇERSİZ: ${why(r.code)} (${r.code})`] };
      const i = r.info;
      say(`GEÇERLİ: ${i.name}@${i.version}, yayımcı "${i.publisher}", ${i.fileCount} dosya, imza tarihi ${i.signedAt}.`);
      say(`Yazar parmak izi (keyId): ${i.keyId}`);
      return { code: 0, lines };
    }
  } catch (err) {
    const code = err && err.code ? err.code : 'read';
    return { code: 1, lines: [`Hata: ${why(code)}`] };
  }
  return { code: 2, lines: ['Komutlar: keygen | sign | verify (ayrıntı: dosyanın başındaki açıklama)'] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = run(process.argv.slice(2), process.env);
  console.log(r.lines.join('\n'));
  process.exit(r.code);
}
