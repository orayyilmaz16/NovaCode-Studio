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
  // Genel atama: api_key / secret / token / password = "uzun, yer tutucu olmayan değer"
  { id: 'generic-secret', re: /\b(?:api[_-]?key|secret|token|passwd|password|access[_-]?key)\b["']?\s*[:=]\s*["']([A-Za-z0-9/+_=.-]{16,})["']/i, value: 1 },
];
const PLACEHOLDER = /^(?:<.*>|\$\{.*\}|x{4,}|\*{4,}|your[_-].*|example.*|changeme|placeholder.*|test.*|dummy.*|process\.env.*)$/i;
const MAX_FINDINGS = 50;
const SKIP_FILE = /(?:^|\/)(?:package-lock\.json|yarn\.lock|pnpm-lock\.yaml|.*\.(?:png|jpe?g|gif|ico|woff2?|ttf|lock|min\.js|map|svg))$/i;
const MAX_LINE = 2000;

/** `git diff --cached -U0` çıktısındaki eklenen satırları tarar. Döner: [{ file, line, rule }] (değer YOK). */
function scanDiff(diff) {
  const out = [];
  let file = null;
  let line = 0;
  for (const raw of String(diff).split('\n')) {
    if (raw.startsWith('+++ ')) { const m = /^\+\+\+ (?:b\/)?(.*)$/.exec(raw); file = m && m[1] !== '/dev/null' ? m[1].replace(/\r$/, '') : null; continue; }
    if (raw.startsWith('--- ') || raw.startsWith('diff ')) continue;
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

module.exports = { scanDiff, RULES, MAX_FINDINGS };
