'use strict';
// Etkileşimli rebase (ana süreç, saf kısım): plan doğrulama, git-rebase-todo üretimi, yedek dal adı. Git çalıştırmaz, dosya yazmaz.
// Kural: docs/brain/actions/git-github.md (Etkileşimli rebase). IPC kapıları git.cjs içindedir (guard, temiz ağaç, yedek dal).
const ACTIONS = ['pick', 'reword', 'squash', 'fixup', 'drop'];
const MAX_COMMITS = 50;
const MAX_MSG = 5000;
const FULL_HASH = /^[0-9a-f]{40}$/;

/** `git log --format=%H%x1f%s` çıktısı → [{hash, subject}] (HEAD'den geriye, en yeni önce). */
function parseLog(out) {
  const list = [];
  for (const line of String(out || '').split('\n')) {
    const i = line.indexOf('\u001f');
    if (i < 0) continue;
    const hash = line.slice(0, i).trim();
    if (FULL_HASH.test(hash)) list.push({ hash, subject: line.slice(i + 1).replace(/\r$/, '').slice(0, 200) });
  }
  return list;
}

/**
 * Plan: eskiden yeniye sıralı [{hash, action, message?}]. `window`: HEAD'den geriye alınan gerçek commit hash'leri (en yeni önce).
 * Kurallar: kümeler birebir aynı olmalı (ekleme/eksiltme yok, yinelenen yok), eylem beyaz listede, ilk bırakılmayan satır squash/fixup olamaz,
 * reword iletisi boş olamaz, en az bir commit kalmalı, ileti ≤ 5000 karakter ve NUL içermez. Dönüş: { ok:true } | { ok:false, reason }.
 */
function validatePlan(plan, window) {
  if (!Array.isArray(plan) || !Array.isArray(window) || plan.length === 0 || plan.length > MAX_COMMITS) return { ok: false, reason: 'invalid-plan' };
  if (plan.length !== window.length) return { ok: false, reason: 'plan-mismatch' };
  const want = new Set(window);
  const seen = new Set();
  for (const p of plan) {
    if (!p || typeof p.hash !== 'string' || !want.has(p.hash) || seen.has(p.hash)) return { ok: false, reason: 'plan-mismatch' };
    seen.add(p.hash);
    if (!ACTIONS.includes(p.action)) return { ok: false, reason: 'invalid-action' };
    if (p.message !== undefined && (typeof p.message !== 'string' || p.message.length > MAX_MSG || p.message.includes('\u0000'))) return { ok: false, reason: 'invalid-message' };
    if (p.action === 'reword' && !(typeof p.message === 'string' && p.message.trim())) return { ok: false, reason: 'empty-message' };
  }
  const kept = plan.filter((p) => p.action !== 'drop');
  if (!kept.length) return { ok: false, reason: 'nothing-left' };
  if (kept[0].action === 'squash' || kept[0].action === 'fixup') return { ok: false, reason: 'first-cannot-squash' };
  return { ok: true };
}

/**
 * git-rebase-todo metni. Yeni ileti isteyen satırlar (reword, ya da squash/fixup grubunun son satırı için verilen ileti) `exec git commit --amend -F <dosya>`
 * ile uygulanır; `msgPath(hash)` o commit'in ileti dosyası yolunu verir (ileti yoksa null). squash'ın birleşik iletisi core.editor=true ile olduğu gibi kabul edilir.
 */
function buildTodo(plan, msgPath) {
  const lines = [];
  plan.forEach((p, i) => {
    if (p.action === 'drop') { lines.push(`drop ${p.hash}`); return; }
    lines.push(`${p.action === 'reword' ? 'pick' : p.action} ${p.hash}`);
    const next = plan.slice(i + 1).find((q) => q.action !== 'drop');
    const groupEnds = !next || (next.action !== 'squash' && next.action !== 'fixup');
    const f = (p.action === 'reword' || groupEnds) && typeof p.message === 'string' && p.message.trim() ? msgPath(p.hash) : null;
    if (f) lines.push(`exec git commit --amend -F "${String(f).split('\\').join('/')}"`);
  });
  return lines.join('\n') + '\n';
}

const pad = (n) => String(n).padStart(2, '0');
/** Yedek dal adı: nova-backup/<dal>-<yyyymmdd-hhmmss>; dal adındaki güvenli olmayan karakterler `-` olur. */
function backupName(branch, now) {
  const b = String(branch || 'head').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(0, 60) || 'head';
  return `nova-backup/${b}-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

module.exports = { ACTIONS, MAX_COMMITS, MAX_MSG, parseLog, validatePlan, buildTodo, backupName };
