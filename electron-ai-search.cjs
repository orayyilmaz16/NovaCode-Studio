// Yapay zekâ destekli arama: doğal dil sorgusunu kod aramasına uygun terimlere genişletir (ana süreç, yalnız yerel Ollama).
// Veri: yalnızca kullanıcının yazdığı arama metni (en çok 300 karakter, gizli değer kalıplarından temizlenmiş). Dosya içeriği, yol ya da
// sonuç HİÇ gönderilmez. Amaç: arama terimi üretmek. Yer: yalnız bu bilgisayar (loopback; çağıran taban adresi doğrular), saklanmaz, 3. tarafa gitmez.
// Arama kendisi yerelde yapılır (search:smart); model yalnız "hangi sözcükleri arayayım" sorusunu yanıtlar.

const { pickCommitModel } = require('./electron-ai-commit.cjs');

const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:\/-]{0,99}$/;
const TERM_RE = /^[\p{L}\p{N}_.$\/-][\p{L}\p{N}_.$\/ -]{0,58}[\p{L}\p{N}_.$\/-]$/u;
const MAX_QUERY = 300;
const MAX_TERMS = 8;
const GEN_TIMEOUT_MS = 25000;

function buildPrompt(query) {
  return [
    "You turn a developer's question about a codebase into search terms for grep.",
    'Reply with ONLY a JSON object: {"terms":["..."]}.',
    `Give 3 to ${MAX_TERMS} short terms (identifiers, function/class/file name fragments, English technical words, common variants such as camelCase and snake_case).`,
    'Translate non-English words into English code vocabulary. No explanations, no regex, no sentences.',
    '',
    'Question: ' + query,
    'JSON:'
  ].join('\n');
}

/** Model çıktısından güvenli terim listesi çıkarır: JSON (kod çiti/ön yazı olsa da) ya da virgül/satır listesi; yinelenmez, sınırlıdır. */
function parseTerms(raw) {
  const text = String(raw || '').trim();
  if (!text) return [];
  let list = null;
  const obj = /\{[\s\S]*\}/.exec(text);
  if (obj) {
    try { const j = JSON.parse(obj[0]); if (j && Array.isArray(j.terms)) list = j.terms; } catch { /* düz listeye düşer */ }
  }
  if (!list) {
    const arr = /\[[\s\S]*\]/.exec(text);
    if (arr) { try { const j = JSON.parse(arr[0]); if (Array.isArray(j)) list = j; } catch { /* düz liste */ } }
  }
  if (!list) list = text.replace(/```[a-z]*/gi, '').split(/[\n,;]+/).map((s) => s.replace(/^[\s\-*\d.)"'`]+|["'`\s]+$/g, ''));
  const seen = new Set();
  const out = [];
  for (const x of list) {
    if (typeof x !== 'string') continue;
    const t = x.trim();
    if (t.length < 2 || t.length > 60 || !TERM_RE.test(t)) continue;
    const k = t.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(t);
    if (out.length >= MAX_TERMS) break;
  }
  return out;
}

/**
 * Hatalar: invalid, ollama-down, no-model, timeout, aborted, empty, http-<kod>.
 * Başarı: { success: true, terms, model }.
 */
async function expandQuery({ base, query, model, signal, scrub = (s) => s, fetchImpl = fetch }) {
  const q = scrub(String(query == null ? '' : query)).trim();
  if (q.length < 3 || q.length > MAX_QUERY) return { success: false, error: 'invalid' };
  let m = MODEL_RE.test(String(model || '')) ? String(model) : '';
  if (!m) {
    let tags;
    try {
      const r = await fetchImpl(base + '/api/tags', { signal: AbortSignal.any([signal, AbortSignal.timeout(4000)].filter(Boolean)) });
      tags = r.ok ? await r.json() : null;
    } catch {
      return { success: false, error: signal && signal.aborted ? 'aborted' : 'ollama-down' };
    }
    m = pickCommitModel(tags && tags.models) || '';
    if (!m) return { success: false, error: 'no-model' };
  }
  let res;
  try {
    res = await fetchImpl(base + '/api/generate', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.any([signal, AbortSignal.timeout(GEN_TIMEOUT_MS)].filter(Boolean)),
      body: JSON.stringify({
        model: m,
        prompt: buildPrompt(q),
        stream: false,
        format: 'json',
        keep_alive: '10m',
        options: { temperature: 0.1, top_p: 0.9, num_predict: 160, num_ctx: 2048 }
      })
    });
  } catch (err) {
    if (signal && signal.aborted) return { success: false, error: 'aborted' };
    if (err && err.name === 'TimeoutError') return { success: false, error: 'timeout' };
    return { success: false, error: 'ollama-down' };
  }
  if (res.status === 404) return { success: false, error: 'no-model', model: m };
  if (!res.ok) return { success: false, error: `http-${res.status}` };
  let json;
  try { json = await res.json(); } catch { return { success: false, error: 'empty' }; }
  const terms = parseTerms(json && json.response);
  if (!terms.length) return { success: false, error: 'empty' };
  return { success: true, terms, model: m };
}

module.exports = { buildPrompt, parseTerms, expandQuery, MAX_TERMS };
