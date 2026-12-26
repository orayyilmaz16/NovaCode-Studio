'use strict';
// Çoklu ajan panosu: aynı anda çalışan ajan çalıştırmalarının durumu ve DOSYA ÇAKIŞMASI tespiti.
// Saf durum makinesi (Electron'a bağlı değil, testli): ai.cjs başlangıç/durum/dosya/bitiş olaylarını buraya bildirir, pano anlık görüntü üretir.
// Gizlilik: kullanıcının istemi/yanıtı burada TUTULMAZ; yalnız kısa etiket (sohbet başlığı, ≤60 karakter), durum, adım sayısı ve
// ÇALIŞMA KLASÖRÜNE GÖRELİ değişen dosya yolları. Yalnız bellekte durur, diske yazılmaz, oturum bitince silinir.
// Adım çizelgesi (21.12.2026): her araç çağrısı için YALNIZ araç adı (güvenli ad kalıbı; MCP araçları 'mcp'), başlangıç kayması, süre, başarı.
// Araç girdisi/çıktısı, yol ve içerik tutulmaz. Canlı anlık görüntüde (snapshot) görünmez; yalnız get() ile geçmişe yazılırken verilir.
// Ayrıntı: docs/brain/actions/agent-board.md
const path = require('path');

const MAX_LABEL = 60;
const MAX_FILES = 200;
const STATUSES = new Set(['running', 'queued', 'approval', 'done', 'error', 'cancelled']); // queued: klasör yazma kilidi başka ajanda, sırası bekleniyor (G4)
const MAX_TOOLS = 60;
/** Güvenli araç adı: küçük harf/rakam/alt çizgi, ≤32; MCP araçları sunucu adını sızdırmasın diye 'mcp'; başka her şey 'other'. */
const toolName = (n) => { const s = String(n == null ? '' : n); if (/^mcp/i.test(s)) return 'mcp'; return /^[a-z][a-z0-9_]{0,31}$/.test(s) ? s : 'other'; };
const norm = (p) => (process.platform === 'win32' ? String(p).toLowerCase() : String(p));

function createBoard({ now = () => Date.now(), keepFinished = 20 } = {}) {
  const runs = new Map(); // runId -> kayıt (bitenler de kısa süre kalır)
  const rel = (root, file) => {
    const r = path.relative(root || '', String(file));
    return r && !r.startsWith('..') && !path.isAbsolute(r) ? r.split(path.sep).join('/') : path.basename(String(file));
  };
  const label = (v) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, MAX_LABEL);

  function start(runId, { label: l = '', root = '' } = {}) {
    runs.set(String(runId), { runId: String(runId), label: label(l), root, status: 'running', step: 0, startedAt: now(), endedAt: 0, files: new Map(), error: '', tools: [] });
    prune();
  }
  function setStatus(runId, status, extra = {}) {
    const r = runs.get(String(runId));
    if (!r || !STATUSES.has(status)) return false;
    // bitmiş kayıt geri açılmaz
    if (r.endedAt && (status === 'running' || status === 'queued' || status === 'approval')) return false;
    r.status = status;
    const ending = status === 'done' || status === 'error' || status === 'cancelled';
    if (ending) r.endedAt = now();
    if (typeof extra.step === 'number') r.step = extra.step;
    if (typeof extra.error === 'string') r.error = extra.error.slice(0, 200);
    if (ending) prune();
    return true;
  }
  /** Bir araç çağrısını çizelgeye ekler: t0 = çağrı başlangıç saati (ms), ms = süre, ok = başarılı mı. */
  function tool(runId, name, t0, ms, ok) {
    const r = runs.get(String(runId));
    if (!r || r.endedAt || r.tools.length >= MAX_TOOLS) return;
    r.tools.push({ name: toolName(name), at: Math.max(0, (Number(t0) || 0) - r.startedAt), ms: Math.max(0, Number(ms) || 0), ok: ok === true });
  }
  function step(runId, n) { const r = runs.get(String(runId)); if (r && !r.endedAt) r.step = Math.max(r.step, n | 0); }
  /** Çalıştırmanın bir dosyayı değiştirdiğini bildirir; başka ÇALIŞAN bir çalıştırma da dokunduysa çakışma doğar. */
  function touch(runId, file) {
    const r = runs.get(String(runId));
    if (!r || !file || r.files.size >= MAX_FILES) return;
    const key = norm(rel(r.root, file));
    if (!r.files.has(key)) r.files.set(key, { path: rel(r.root, file), at: now() });
  }
  function prune() {
    const done = [...runs.values()].filter((r) => r.endedAt).sort((a, b) => a.endedAt - b.endedAt);
    while (done.length > keepFinished) runs.delete(done.shift().runId);
  }
  /** Anlık görüntü: yeni → eski. conflicts: bu çalıştırmanın dokunduğu ve BAŞKA bir çalıştırmanın da dokunduğu dosyalar (yalnız biri hâlâ çalışıyorsa). */
  function snapshot() {
    const list = [...runs.values()];
    return list.sort((a, b) => b.startedAt - a.startedAt).map((r) => {
      const conflicts = [];
      for (const [key, f] of r.files) {
        const clash = list.some((o) => o !== r && o.files.has(key) && (!o.endedAt || !r.endedAt));
        if (clash) conflicts.push(f.path);
      }
      return {
        runId: r.runId, label: r.label, status: r.status, step: r.step, startedAt: r.startedAt, endedAt: r.endedAt,
        files: [...r.files.values()].map((f) => f.path), conflicts, error: r.error,
        commands: r.tools.filter((x) => x.name === 'run_command').length,
      };
    });
  }
  /** Başka ÇALIŞAN bir ajan bu dosyayı zaten değiştirdiyse onun etiketini döndürür (yazma kilidi); yoksa null. */
  function holder(runId, file) {
    const key = norm(rel((runs.get(String(runId)) || {}).root, file));
    for (const o of runs.values()) if (o.runId !== String(runId) && !o.endedAt && o.files.has(key)) return o.label || o.runId;
    return null;
  }
  /** Klasör yazma kilidi (G4): aynı çalışma klasöründe aynı anda tek ajan DOSYA YAZAR. Başka çalışan bir ajan kilidi tutuyorsa onun etiketini döndürür; yoksa kilidi bu çalıştırmaya alır ve null döner. Kilit çalıştırma bitince kendiliğinden düşer. */
  function claimWriter(runId) {
    const me = runs.get(String(runId));
    if (!me) return null;
    const key = norm(me.root || '');
    for (const o of runs.values()) if (o !== me && !o.endedAt && o.writer && norm(o.root || '') === key) return o.label || o.runId;
    me.writer = true;
    return null;
  }
  const active = () => [...runs.values()].filter((r) => !r.endedAt).length;
  function clearFinished() { for (const [id, r] of runs) if (r.endedAt) runs.delete(id); }
  /** Tek çalıştırmanın anlık görüntüsü (geçmişe yazmak için); yoksa null. */
  const get = (runId) => { const s = snapshot().find((r) => r.runId === String(runId)); const r = runs.get(String(runId)); return s ? { ...s, steps: r ? r.tools.map((x) => ({ ...x })) : [] } : null; };
  return { start, setStatus, step, tool, touch, holder, claimWriter, snapshot, active, clearFinished, get };
}

module.exports = { createBoard, MAX_LABEL, MAX_FILES, MAX_TOOLS, toolName };
