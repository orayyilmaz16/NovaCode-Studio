'use strict';
// Sohbet bağlamı için çalışma ağacı farkı (@diff): gizli dosyaların blokları atılır, toplam boyut sınırlanır. Saf; git çağrısı git.cjs'tedir.
// Kural: docs/brain/details/ai-baglam-anmalari.md
const MAX_CHARS = 60 * 1024;

/** `git diff` çıktısından gizli dosya bloklarını çıkarır ve keser. secretRe: yol deseni (security/secret-files). -> { text, files, dropped, truncated } */
function filterDiff(raw, secretRe, max = MAX_CHARS) {
  const blocks = String(raw || '').split(/^(?=diff --git )/m).filter((b) => b.startsWith('diff --git '));
  const keep = [];
  let dropped = 0;
  for (const b of blocks) {
    const m = /^diff --git a\/(.+?) b\/(.+)$/m.exec(b.split('\n', 1)[0]);
    const names = m ? [m[1], m[2]] : [];
    if (!m || names.some((n) => secretRe.test(n) || /(^|\/)\.git(\/|$)/.test(n))) { dropped++; continue; }
    keep.push({ name: m[2], text: b });
  }
  let text = '';
  let truncated = false;
  for (const k of keep) {
    if (text.length + k.text.length > max) { truncated = true; text += k.text.slice(0, Math.max(0, max - text.length)); break; }
    text += k.text;
  }
  return { text, files: keep.length, dropped, truncated };
}
module.exports = { filterDiff, MAX_CHARS };
