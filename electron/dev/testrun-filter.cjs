'use strict';
// "Yalnız başarısızları çalıştır" (HD3): başarısız test adlarından çalıştırıcıya özel süzgeçli komut kurar. Komutu ANA SÜREÇ kurar (renderer komut göndermez).
// Test adları test çıktısından gelir (güvenilmez): yalnız harf, rakam, boşluk, _ . - kalır; diğer her karakter `.` olur (regex'te "herhangi bir karakter").
// Böylece komuta kabuk metakarakteri (" ' ` $ % & | ; < > ^ \ ( )) giremez. Kural: docs/brain/actions/testing.md
const RUNNERS = new Set(['jest', 'vitest', 'node', 'pytest']);
const MAX_NAMES = 20;
const MAX_NAME_LEN = 120;

const safePattern = (name) => String(name).trim().slice(0, MAX_NAME_LEN).replace(/[^\p{L}\p{N} _.-]/gu, '.').replace(/\s+/g, ' ');

/** filter: { runner, names[] }; geçersiz/desteklenmeyen ise null (ana komut değişmeden çalışır, çağıran reddeder). */
function failedOnlyCommand(command, filter) {
  if (typeof command !== 'string' || !command.trim() || !filter || typeof filter !== 'object') return null;
  if (!RUNNERS.has(filter.runner) || !Array.isArray(filter.names)) return null;
  const pats = [...new Set(filter.names.filter((n) => typeof n === 'string').map(safePattern).filter((p) => p.replace(/[.\s]/g, '') !== ''))].slice(0, MAX_NAMES);
  const base = command.trim();
  if (filter.runner === 'pytest') return `${base} --lf`;
  if (pats.length === 0) return null;
  const sep = /^(npm|pnpm|yarn|bun)\b/.test(base) && !/\s--(\s|$)/.test(base) ? ' --' : '';
  const joined = pats.join('|');
  return filter.runner === 'node' ? `${base}${sep} --test-name-pattern="${joined}"` : `${base}${sep} -t "${joined}"`;
}

module.exports = { failedOnlyCommand, safePattern, RUNNERS };
