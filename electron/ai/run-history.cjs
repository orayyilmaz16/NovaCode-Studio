'use strict';
// Ajan panosu geçmişi (İSTEĞE BAĞLI, varsayılan KAPALI). Saf modül: dosya yolu ve saat dışarıdan verilir, testlidir.
// Veri: biten ajan çalıştırmasının kısa etiketi (sohbet başlığı, ≤60 karakter), durum, adım, süre, çalışma klasörüne GÖRELİ
//   dosya yolları (en çok 50) ve adım çizelgesi (en çok 60 araç çağrısı: YALNIZ güvenli araç adı, başlangıç kayması, süre, başarı;
//   araç girdisi/çıktısı, yol ve içerik yoktur). İstem, yanıt ve dosya İÇERİĞİ yoktur. Amaç: kullanıcının geçmiş çalıştırmalarını görmesi.
// Hukuki sebep: kullanıcının açık rızası (ayar açılınca başlar, kapanınca yazma durur ve kayıtlar silinir). Saklama: en çok 30 gün
//   ve 100 kayıt; eskisi otomatik silinir; "Geçmişi sil" hepsini siler. Yalnız userData/agent-history.json (mod 0600), yerel;
//   yurt dışına/analitiğe gitmez. Ayrıntı: docs/brain/actions/agent-board.md
const fs = require('fs');

const MAX_ENTRIES = 100;
const MAX_FILES = 50;
const MAX_STEPS = 60;
const DAY_MS = 24 * 60 * 60 * 1000;
const stepName = (n) => { const s = String(n == null ? '' : n); return /^[a-z][a-z0-9_]{0,31}$/.test(s) ? s : 'other'; };
/** Beyaz liste: yalnız {name, at, ms, ok}; sayılar sınırlı, ad kalıba uymazsa 'other'. */
const cleanSteps = (v) => (Array.isArray(v) ? v : []).slice(0, MAX_STEPS).map((x) => ({
  name: stepName(x && x.name), at: Math.min(DAY_MS, Math.max(0, Number(x && x.at) || 0)), ms: Math.min(DAY_MS, Math.max(0, Number(x && x.ms) || 0)), ok: !!(x && x.ok === true),
}));
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const DONE = new Set(['done', 'error', 'cancelled']);
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

function createHistory({ file, now = () => Date.now(), fsImpl = fs } = {}) {
  let state = null; // { enabled, entries }
  const load = () => {
    if (state) return state;
    state = { enabled: false, entries: [] };
    try {
      const j = JSON.parse(fsImpl.readFileSync(file, 'utf8'));
      if (j && typeof j === 'object') {
        state.enabled = j.enabled === true;
        if (Array.isArray(j.entries)) state.entries = j.entries.filter(valid).slice(-MAX_ENTRIES).map((e) => ({ ...e, steps: cleanSteps(e.steps) })); // eski kayıtta steps yok: boş
      }
    } catch { /* yok ya da bozuk: kapalı ve boş başlar */ }
    return state;
  };
  const valid = (e) => e && typeof e === 'object' && DONE.has(e.status) && Number.isFinite(e.endedAt) && Number.isFinite(e.startedAt);
  const save = () => {
    try { fsImpl.writeFileSync(file, JSON.stringify(state), { mode: 0o600 }); return true; } catch { return false; }
  };
  const prune = () => {
    const s = load(); const limit = now() - RETENTION_MS;
    s.entries = s.entries.filter((e) => e.endedAt >= limit).slice(-MAX_ENTRIES);
  };

  /** Biten bir çalıştırmayı yazar; ayar kapalıysa HİÇBİR ŞEY yazmaz. Yalnız beyaz listedeki alanlar alınır. */
  function record(run) {
    const s = load();
    if (!s.enabled || !run || !DONE.has(run.status)) return false;
    if (s.entries.some((e) => e.runId === String(run.runId))) return false;
    s.entries.push({
      runId: clean(run.runId, 64), label: clean(run.label, 60), status: run.status, step: run.step | 0,
      startedAt: Number(run.startedAt) || 0, endedAt: Number(run.endedAt) || now(),
      files: (Array.isArray(run.files) ? run.files : []).slice(0, MAX_FILES).map((f) => clean(f, 260)),
      error: run.status === 'error' ? clean(run.error, 200) : '',
      steps: cleanSteps(run.steps),
    });
    prune();
    return save();
  }
  /** Ayarı değiştirir. KAPATMAK mevcut kayıtları da siler (rıza geri alınır). */
  function setEnabled(on) {
    const s = load();
    s.enabled = on === true;
    if (!s.enabled) s.entries = [];
    return save();
  }
  function list() { prune(); const s = load(); return { enabled: s.enabled, entries: [...s.entries].reverse(), retentionDays: RETENTION_MS / 86400000 }; }
  function clear() { load().entries = []; return save(); }
  return { record, setEnabled, list, clear };
}

module.exports = { createHistory, MAX_ENTRIES, MAX_FILES, MAX_STEPS, RETENTION_MS, cleanSteps };
