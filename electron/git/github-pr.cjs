'use strict';
// GitHub pull request paneli için saf biçimlendirme (ağ yok): API yanıtını güvenli, kırpılmış, yalnız gerekli alanlara indirger.
// Salt okunur: PR açma dışında yazma yok. Gövde/yorum düz metin olarak çizilir (HTML basılmaz); alan uzunlukları sınırlıdır.
const CAP = { title: 200, body: 4000, comment: 1500, name: 120, comments: 20, checks: 30, prs: 30, files: 50, path: 300 };
const str = (v, n) => (typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, n) : '');
const login = (u) => (u && typeof u.login === 'string' ? u.login.slice(0, 60) : '');
const iso = (v) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : '');
const httpsUrl = (v) => (typeof v === 'string' && /^https:\/\/github\.com\/[^\s]*$/.test(v) ? v.slice(0, 300) : '');

function normalizePulls(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((p) => p && Number.isInteger(p.number)).slice(0, CAP.prs).map((p) => ({
    number: p.number,
    title: str(p.title, CAP.title),
    author: login(p.user),
    draft: !!p.draft,
    head: str(p.head && p.head.ref, CAP.name),
    base: str(p.base && p.base.ref, CAP.name),
    sha: typeof (p.head && p.head.sha) === 'string' && /^[0-9a-f]{7,64}$/i.test(p.head.sha) ? p.head.sha : '',
    updated: iso(p.updated_at),
    url: httpsUrl(p.html_url)
  }));
}

/** check-runs yanıtı → { state: 'success'|'failure'|'pending'|'none', items } ; başarısız > bekleyen > başarılı. */
function normalizeChecks(raw) {
  const runs = raw && Array.isArray(raw.check_runs) ? raw.check_runs.slice(0, CAP.checks) : [];
  const items = runs.map((r) => ({ name: str(r.name, CAP.name), status: str(r.status, 20), conclusion: str(r.conclusion, 20) }));
  const bad = new Set(['failure', 'timed_out', 'cancelled', 'action_required', 'startup_failure']);
  let state = 'none';
  if (items.length) {
    state = items.some((i) => bad.has(i.conclusion)) ? 'failure' : items.some((i) => i.status !== 'completed') ? 'pending' : 'success';
  }
  return { state, items };
}

function normalizeComments(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-CAP.comments).map((c) => ({ author: login(c && c.user), at: iso(c && c.created_at), text: str(c && c.body, CAP.comment) }));
}

/** /pulls/{n}/files yanıtı → ad, durum, +/- sayıları (yama metni alınmaz; yalnız liste). */
function normalizeFiles(raw) {
  if (!Array.isArray(raw)) return [];
  const ok = new Set(['added', 'removed', 'modified', 'renamed', 'copied', 'changed', 'unchanged']);
  return raw.filter((f) => f && typeof f.filename === 'string').slice(0, CAP.files).map((f) => ({
    name: str(f.filename, CAP.path),
    status: ok.has(f.status) ? f.status : 'changed',
    additions: Number.isFinite(f.additions) ? f.additions : 0,
    deletions: Number.isFinite(f.deletions) ? f.deletions : 0
  }));
}

function normalizeDetail(pr, checks, comments, files) {
  return {
    number: Number.isInteger(pr && pr.number) ? pr.number : 0,
    title: str(pr && pr.title, CAP.title),
    body: str(pr && pr.body, CAP.body),
    mergeable: pr && typeof pr.mergeable_state === 'string' ? pr.mergeable_state.slice(0, 20) : '',
    additions: Number.isFinite(pr && pr.additions) ? pr.additions : 0,
    deletions: Number.isFinite(pr && pr.deletions) ? pr.deletions : 0,
    changedFiles: Number.isFinite(pr && pr.changed_files) ? pr.changed_files : 0,
    checks: normalizeChecks(checks),
    comments: normalizeComments(comments),
    files: normalizeFiles(files)
  };
}

/** /issues yanıtı → açık issue'lar (PR'lar süzülür; yalnız numara, başlık, yazar, etiket adları, bağlantı). */
function normalizeIssues(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((i) => i && Number.isInteger(i.number) && !i.pull_request).slice(0, CAP.prs).map((i) => ({
    number: i.number,
    title: str(i.title, CAP.title),
    author: login(i.user),
    labels: (Array.isArray(i.labels) ? i.labels : []).slice(0, 5).map((l) => str(l && l.name, 40)).filter(Boolean),
    url: httpsUrl(i.html_url)
  }));
}

module.exports = { normalizeIssues, normalizeFiles, normalizePulls, normalizeChecks, normalizeComments, normalizeDetail, CAP };
