// Ollama model yöneticisi: yüklü modelleri listele, model çek (ilerlemeli), model sil. YALNIZ yerel (loopback) Ollama uç noktası:
// adres sabit (safeBase('ollama'), renderer adres veremez), loopback değilse hiçbir şey yapılmaz. Model adı sıkı doğrulanır
// ([ad-alanı/]ad[:etiket]; özel kayıt sunucusu adresi içeremez). İndirmeyi yerel Ollama yapar (Ollama'nın kendi kayıt sunucusuna bağlanır):
// bu NovaCode'dan dışarıya veri göndermez ama internet indirmesi başlatır, bu yüzden renderer onay alır ve ana süreç `confirmed === true` ister.
// Aynı anda tek indirme. Test: scripts/tests/ollama-manager.test.cjs
const NAME_RE = /^[a-z0-9][a-z0-9._-]{0,63}(?:\/[a-z0-9][a-z0-9._-]{0,63})?(?::[A-Za-z0-9][A-Za-z0-9._-]{0,63})?$/i;
const MAX_MODELS = 200;

/** İlk bölüm nokta/iki nokta içeren tek parçalı bir "kayıt sunucusu" gibi görünmemeli (ad-alanı/ad biçimi kuralı NAME_RE'de). */
function validModelName(name) {
  if (typeof name !== 'string' || name.length < 1 || name.length > 130 || !NAME_RE.test(name)) return false;
  const first = name.split('/')[0];
  return !(name.includes('/') && first.includes('.')); // "host.örnek/ad" özel kayıt sunucusu: reddedilir
}

const fmtErr = (e) => (e && e.name === 'AbortError' ? 'aborted' : e && e.name === 'TimeoutError' ? 'timeout' : 'unavailable');

function create({ safeBase, isLoopback, fetchImpl = fetch }) {
  let pulling = null; // { name, abort }

  const baseOf = () => {
    const b = safeBase('ollama').replace(/\/v1$/, '');
    return isLoopback(b) ? b : null;
  };

  async function list() {
    const base = baseOf();
    if (!base) return { success: false, error: 'not-local', models: [] };
    try {
      const res = await fetchImpl(base + '/api/tags', { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return { success: false, error: 'http', models: [] };
      const json = await res.json();
      const models = (Array.isArray(json && json.models) ? json.models : []).slice(0, MAX_MODELS).map((m) => ({
        name: String((m && (m.name || m.model)) || '').slice(0, 130),
        size: Number.isFinite(Number(m && m.size)) ? Math.max(0, Number(m.size)) : 0,
        modified: typeof (m && m.modified_at) === 'string' ? m.modified_at.slice(0, 40) : '',
        params: String((m && m.details && m.details.parameter_size) || '').slice(0, 20),
      })).filter((m) => m.name);
      return { success: true, models };
    } catch (e) {
      return { success: false, error: fmtErr(e), models: [] };
    }
  }

  /** NDJSON satırını ilerleme olayına çevirir (saf; test edilir). */
  function parseProgress(line) {
    let j;
    try { j = JSON.parse(line); } catch { return null; }
    if (!j || typeof j !== 'object' || Array.isArray(j)) return null;
    if (typeof j.error === 'string') return { error: String(j.error).slice(0, 200) };
    const total = Number(j.total), done = Number(j.completed);
    const percent = Number.isFinite(total) && total > 0 && Number.isFinite(done) ? Math.min(100, Math.max(0, Math.round((done / total) * 100))) : null;
    return { status: String(j.status || '').slice(0, 80), percent, total: Number.isFinite(total) ? total : 0, completed: Number.isFinite(done) ? done : 0, done: j.status === 'success' };
  }

  async function pull(name, onProgress) {
    if (!validModelName(name)) return { success: false, error: 'bad-name' };
    const base = baseOf();
    if (!base) return { success: false, error: 'not-local' };
    if (pulling) return { success: false, error: 'busy' };
    const abort = new AbortController();
    pulling = { name, abort };
    try {
      const res = await fetchImpl(base + '/api/pull', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model: name, name, stream: true }), signal: abort.signal });
      if (!res.ok || !res.body) return { success: false, error: 'http' };
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = '', last = 0, ok = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        if (buf.length > 1 << 20) return { success: false, error: 'bad-stream' };
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const ev = parseProgress(line);
          if (!ev) continue;
          if (ev.error) return { success: false, error: 'pull-failed', message: ev.error };
          if (ev.done) ok = true;
          const now = Date.now();
          if (ev.done || now - last > 250) { last = now; try { onProgress && onProgress({ name, ...ev }); } catch { /* dinleyici hatası indirmeyi bozmaz */ } }
        }
      }
      return ok ? { success: true } : { success: false, error: abort.signal.aborted ? 'aborted' : 'incomplete' };
    } catch (e) {
      return { success: false, error: fmtErr(e) };
    } finally {
      pulling = null;
    }
  }

  function cancel() { if (pulling) { pulling.abort.abort(); return true; } return false; }

  async function remove(name) {
    if (!validModelName(name)) return { success: false, error: 'bad-name' };
    const base = baseOf();
    if (!base) return { success: false, error: 'not-local' };
    if (pulling && pulling.name === name) return { success: false, error: 'busy' };
    try {
      const res = await fetchImpl(base + '/api/delete', { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ model: name, name }), signal: AbortSignal.timeout(15000) });
      if (res.status === 404) return { success: false, error: 'not-found' };
      return res.ok ? { success: true } : { success: false, error: 'http' };
    } catch (e) {
      return { success: false, error: fmtErr(e) };
    }
  }

  return { list, pull, cancel, remove, parseProgress, isPulling: () => !!pulling };
}

module.exports = { create, validModelName, NAME_RE };
