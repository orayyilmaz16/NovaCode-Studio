// Terminalde doğal dilden komut önerisi (G71): "# büyük dosyaları bul" → tek satırlık komut. Ana süreç, yalnız yerel Ollama.
// Veri: kullanıcının yazdığı istek (en çok 300 karakter, gizli değer kalıplarından temizlenmiş) + kabuk türü (powershell/bash...). Dosya içeriği, yol,
// terminal çıktısı HİÇ gönderilmez. Saklanmaz, 3. tarafa gitmez (çağıran taban adresin loopback olduğunu doğrular).
// Öneri ASLA çalıştırılmaz: arayüz yalnız komut satırına yazar (Enter'a kullanıcı basar) ve risk etiketi gösterir (agent-guard.classifyCommand).
const { pickCommitModel } = require('./ai-commit.cjs');
const { classifyCommand } = require('./agent-guard.cjs');

const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:\/-]{0,99}$/;
const SHELLS = new Set(['powershell', 'pwsh', 'cmd', 'bash', 'zsh', 'sh', 'fish']);
const MAX_REQUEST = 300;
const MAX_COMMAND = 300;
const GEN_TIMEOUT_MS = 25000;

const shellOf = (s) => {
  const k = String(s || '').toLowerCase();
  if (/pwsh|powershell/.test(k)) return 'powershell';
  if (/\bcmd\b|command prompt|komut istemi/.test(k)) return 'cmd';
  const w = /\b(zsh|fish|bash|sh)\b/.exec(k);
  return w && SHELLS.has(w[1]) ? w[1] : 'bash';
};

function buildPrompt(request, shell) {
  return [
    `You turn a developer's request into ONE ${shell} command line.`,
    'Reply with ONLY a JSON object: {"command":"..."}. A single line, no pipes to destructive commands unless asked, no explanations, no markdown.',
    'Prefer read-only, safe commands. Never invent file names; use the current directory.',
    '',
    'Request: ' + request,
    'JSON:'
  ].join('\n');
}

/**
 * Model çıktısından tek satırlık, güvenli komut çıkarır; yoksa ''. Kod çiti/JSON/düz metin kabul edilir.
 * Reddedilen: denetim karakterleri (ESC, CR, backspace...), çok satır, boş, 300 karakterden uzun, "#" ile başlayan (yorum).
 */
function parseCommand(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  let cmd = '';
  let parsed = false;
  const obj = /\{[\s\S]*\}/.exec(text);
  if (obj) { try { const j = JSON.parse(obj[0]); if (j && typeof j.command === 'string') { cmd = j.command; parsed = true; } } catch { /* düz metne düşer */ } }
  if (!parsed) cmd = text.replace(/```[a-z]*/gi, '').split('\n').map((s) => s.trim()).find((s) => s) || '';
  cmd = cmd.replace(/^[`$>]+\s*|`+$/g, '').trim();
  if (!cmd || cmd.length > MAX_COMMAND || /[\u0000-\u001f\u007f\u2028\u2029]/.test(cmd) || cmd.startsWith('#')) return '';
  return cmd;
}

/** Hatalar: invalid, ollama-down, no-model, timeout, aborted, empty, http-<kod>. Başarı: { success, command, risk, model }. */
async function suggestCommand({ base, request, shell, model, signal, scrub = (s) => s, fetchImpl = fetch }) {
  const q = scrub(String(request == null ? '' : request)).trim();
  if (q.length < 3 || q.length > MAX_REQUEST || /[\u0000-\u001f\u007f]/.test(q)) return { success: false, error: 'invalid' };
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
      body: JSON.stringify({ model: m, prompt: buildPrompt(q, shellOf(shell)), stream: false, format: 'json', keep_alive: '10m', options: { temperature: 0.1, top_p: 0.9, num_predict: 160, num_ctx: 2048 } })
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
  const command = parseCommand(json && json.response);
  if (!command) return { success: false, error: 'empty' };
  return { success: true, command, risk: classifyCommand(command), model: m };
}

module.exports = { buildPrompt, parseCommand, suggestCommand, shellOf, MAX_COMMAND };
