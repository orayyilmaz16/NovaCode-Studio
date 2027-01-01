'use strict';
// Gizli bilgi tarayıcısı (GV3): commit öncesi sahnelenmiş değişikliklerde EKLENEN satırlarda bilinen anahtar/token kalıplarını arar.
// Yalnız YEREL çalışır, ağa çıkmaz. Sonuç hiçbir zaman gizli DEĞERİ içermez: yalnız dosya, satır numarası ve kural adı döner
// (değer günlüğe, IPC yanıtına, arayüze girmez). Yanlış pozitif olabilir: kullanıcı uyarıyı görüp "yine de commit" diyebilir.
// Kural: docs/brain/actions/security-kvkk.md

const RULES = [
  { id: 'private-key', re: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/ },
  { id: 'aws-access-key', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { id: 'github-token', re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}\b/ },
  { id: 'slack-token', re: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { id: 'google-api-key', re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { id: 'stripe-key', re: /\b(?:sk|rk)_live_[0-9A-Za-z]{16,}\b/ },
  { id: 'jwt', re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/ },
  // Genel atama: api_key / secret / token / password içeren ad (SECRET_KEY, access_token, DB_PASSWORD dahil) = "uzun, yer tutucu olmayan değer"
  { id: 'generic-secret', re: /(?:^|[^A-Za-z0-9])(?:[A-Za-z0-9]+[_-])*(?:api[_-]?key|secret|token|passwd|password|access[_-]?key)(?:[_-][A-Za-z0-9]+)*["']?\s*[:=]\s*["']([A-Za-z0-9/+_=.-]{16,})["']/i, value: 1 },
  // Tırnaksız env biçimi (.env, shell): BÜYÜK_HARF_AD=uzundeğer
  { id: 'env-secret', re: /^\s*(?:export\s+)?[A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|PASSWD|API_?KEY|ACCESS_?KEY|PRIVATE_?KEY)[A-Z0-9_]*\s*=\s*([^\s"'#$]{16,})\s*$/, value: 1 },
];
const PLACEHOLDER = /^(?:<.*>|\$\{.*\}|x{4,}|\*{4,}|your[_-].*|example.*|changeme|placeholder.*|test.*|dummy.*|process\.env.*)$/i;
const MAX_FINDINGS = 50;
const SKIP_FILE = /(?:^|\/)(?:package-lock\.json|yarn\.lock|pnpm-lock\.yaml|.*\.(?:png|jpe?g|gif|ico|woff2?|ttf|lock|min\.js|map|svg))$/i;
const MAX_LINE = 100000; // çok uzun (ör. küçültülmüş) satırlarda regex maliyetini sınırlar; üstü taranmaz

/** Git'in tırnaklı yolunu çözer ("b/\303\274.txt" → b/ü.txt); tırnaksızsa olduğu gibi (sondaki sekme atılır). */
function decodeGitPath(p) {
  p = p.replace(/\t.*$/, '').replace(/\r$/, '');
  if (!(p.startsWith('"') && p.endsWith('"') && p.length >= 2)) return p;
  const bytes = [];
  const body = p.slice(1, -1);
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '\\' && i + 1 < body.length) {
      const n = body[i + 1];
      if (/[0-7]/.test(n)) { const oct = /^[0-7]{1,3}/.exec(body.slice(i + 1))[0]; bytes.push(parseInt(oct, 8) & 255); i += oct.length; continue; }
      const map = { n: 10, t: 9, r: 13, '"': 34, '\\': 92 };
      bytes.push(map[n] ?? n.charCodeAt(0)); i++; continue;
    }
    for (const b of Buffer.from(c, 'utf8')) bytes.push(b);
  }
  return Buffer.from(bytes).toString('utf8');
}

/** `git diff -U0` çıktısındaki eklenen satırları tarar. Döner: [{ file, line, rule }] (değer YOK).
 *  Dosya başlığı (`--- `/`+++ `) yalnız `diff --git` ile bir parça (@@) arasında geçerlidir; içerik satırı "++ x" başlık sayılmaz. */
function scanDiff(diff) {
  const out = [];
  let file = null;
  let line = 0;
  let inHeader = false;
  for (const raw of String(diff).split('\n')) {
    if (raw.startsWith('diff --git ')) { inHeader = true; file = null; continue; }
    if (inHeader) {
      if (raw.startsWith('+++ ')) {
        const p = decodeGitPath(raw.slice(4));
        file = p === '/dev/null' ? null : p.replace(/^b\//, '');
      } else if (raw.startsWith('@@')) inHeader = false; // içerik parçası başlıyor (aşağıda işlenir)
      else continue;
      if (raw.startsWith('+++ ')) continue;
    }
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
    if (h) { line = Number(h[1]); continue; }
    if (!file || SKIP_FILE.test(file)) continue;
    if (raw.startsWith('+')) {
      const text = raw.slice(1, 1 + MAX_LINE);
      for (const r of RULES) {
        const m = r.re.exec(text);
        if (!m) continue;
        if (r.value && PLACEHOLDER.test(m[r.value])) continue;
        out.push({ file, line, rule: r.id });
        break; // satır başına tek bulgu
      }
      line++;
      if (out.length >= MAX_FINDINGS) return out;
    } else if (!raw.startsWith('-') && !raw.startsWith('\\')) line++;
  }
  return out;
}

/** İzlenmeyen (yeni) dosyanın metnini, tarayıcının okuyacağı "hepsi eklendi" farkına çevirir; ikili görünen içerik boş döner. */
function syntheticAddedDiff(relPath, text) {
  if (text.includes('\u0000')) return '';
  const lines = text.split('\n');
  return `diff --git a/${relPath} b/${relPath}\n--- /dev/null\n+++ b/${relPath}\n@@ -0,0 +1,${lines.length} @@\n` + lines.map((l) => `+${l}`).join('\n') + '\n';
}

module.exports = { scanDiff, syntheticAddedDiff, decodeGitPath, RULES, MAX_FINDINGS };
