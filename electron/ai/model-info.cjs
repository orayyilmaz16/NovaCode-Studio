'use strict';
// Yerel model bilgisi (Ollama /api/show): modelin bildirdiği en büyük bağlam penceresi. Yalnız loopback'e istek; veri saklanmaz.
const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,99}$/;

/** /api/show yanıtından `<mimari>.context_length` değerini okur (makul aralık dışı → null). */
function parseContextLength(json) {
  const mi = json && typeof json === 'object' ? json.model_info : null;
  if (!mi || typeof mi !== 'object') return null;
  for (const k of Object.keys(mi)) {
    if (/\.context_length$/.test(k)) {
      const n = Number(mi[k]);
      if (Number.isInteger(n) && n >= 256 && n <= 16_777_216) return n;
    }
  }
  return null;
}

async function modelContext({ base, model, fetchImpl = fetch, signal }) {
  if (typeof model !== 'string' || !MODEL_RE.test(model)) return { success: false, error: 'invalid-model' };
  try {
    const res = await fetchImpl(`${base}/api/show`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model }), signal });
    if (!res.ok) return { success: false, error: 'unavailable' };
    return { success: true, context: parseContextLength(await res.json()) };
  } catch { return { success: false, error: 'unavailable' }; }
}

module.exports = { parseContextLength, modelContext, MODEL_RE };
