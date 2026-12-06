'use strict';
// Satır içi kod tamamlama (FIM) motoru: yalnız yerel Ollama'ya gider (ai.cjs'ten ayrıldı, davranış aynı).
const { SECRET_FILE } = require('../security/secret-files.cjs');
// safeBase/isLoopback ai.cjs'ten enjekte edilir (döngüsel içe aktarma olmasın diye).
function create({ safeBase, isLoopback }) {
  // ---------- Satır içi kod tamamlama (FIM) ----------
  // İmleçten önceki/sonraki kod yalnız YEREL Ollama'ya (127.0.0.1) gider; üçüncü tarafa veri çıkmaz. Gizli dosyalar (.env, anahtar) gönderilmez.
  const COMPLETION_MODEL = 'qwen2.5-coder:7b';
  const FIM_STOP = ['<|fim_pad|>', '<|endoftext|>', '<|fim_prefix|>', '<|fim_suffix|>', '<|fim_middle|>', '<|file_sep|>', '<|repo_name|>'];
  const completions = new Map(); // id -> AbortController (aynı anda tek istek: yenisi eskisini iptal eder)
  // Dil kimliği -> uzantı (adsız dosyada modele dosya türünü söylemek için)
  const LANG_EXT = { javascript: 'js', typescript: 'ts', javascriptreact: 'jsx', typescriptreact: 'tsx', python: 'py', java: 'java', c: 'c', cpp: 'cpp', csharp: 'cs', go: 'go', rust: 'rs', php: 'php', ruby: 'rb', swift: 'swift', kotlin: 'kt', scala: 'scala', dart: 'dart', html: 'html', css: 'css', scss: 'scss', less: 'less', json: 'json', jsonc: 'json', yaml: 'yml', markdown: 'md', shell: 'sh', powershell: 'ps1', bat: 'bat', sql: 'sql', lua: 'lua', perl: 'pl', r: 'r', xml: 'xml', vue: 'vue', svelte: 'svelte', dockerfile: 'Dockerfile', toml: 'toml', ini: 'ini', graphql: 'graphql', 'objective-c': 'm' };

  // Modele dosya adı/türü bilgisi: Qwen2.5-Coder'ın <|file_sep|> biçimi. Yalnız dosya ADI (klasör yolu değil) gider; adsız dosyada dilden üretilir.
  function fileHeader(fileName, languageId) {
    let name = String(fileName || '').replace(/\\/g, '/').split('/').pop().replace(/[\u0000-\u001f]/g, '').replace(/<\||\|>/g, '').slice(0, 80);
    if (!name) {
      const ext = /^[a-z0-9+#.-]{1,30}$/i.test(String(languageId || '')) ? LANG_EXT[String(languageId).toLowerCase()] : '';
      name = ext ? (ext === 'Dockerfile' ? 'Dockerfile' : `untitled.${ext}`) : '';
    }
    return name ? `<|file_sep|>${name}\n` : '';
  }

  const COMPLETION_KEEP_ALIVE = '30m'; // model boşta bile 30 dk bellekte kalır
  const COMPLETION_GEN_TIMEOUT_MS = 30000; // yalnız üretim (model zaten yüklü)
  const COMPLETION_LOAD_TIMEOUT_MS = 180000; // modeli belleğe yükleme (6 GB GPU'da bile ~6-20 sn)
  // Isıtma ve üretim AYNI num_ctx'i kullanmalı: Ollama farklı num_ctx görünce modeli yeniden yükler.
  const COMPLETION_NUM_CTX = 4096;
  const ABORTED = Symbol('aborted');

  // Yalnız Qwen2.5-Coder ailesi (FIM jetonları buna göre): boyut seçilebilir (0.5b/1.5b/3b/7b/14b/32b). Küçük model = kat kat hızlı.
  const MODEL_RE = /^qwen2\.5-coder(?::[a-z0-9._-]{1,30})?$/i;
  const pickModel = (m) => { const v = String(m || '').trim(); return MODEL_RE.test(v) ? v : COMPLETION_MODEL; };

  // Modeli belleğe yükleme: iptalden BAĞIMSIZ, (taban adres + model) başına tek ortak işlem. Neden: yazarken her tuş vuruşu isteği iptal ediyordu;
  // model yüklenirken istemci bağlantısı kapanınca Ollama yüklemeyi yarıda bırakıp baştan başlatıyor ve model hiç yüklenemiyordu.
  const pendingLoads = new Map(); // anahtar -> Promise<{success, error?}>
  const readyUntil = new Map(); // anahtar -> ms (bu ana kadar yüklü sayılır)

  function ensureCompletionModel(base, model = COMPLETION_MODEL) {
    const key = base + '|' + model;
    if ((readyUntil.get(key) || 0) > Date.now()) return Promise.resolve({ success: true });
    const running = pendingLoads.get(key);
    if (running) return running;
    const p = (async () => {
      try {
        const res = await fetch(base + '/api/generate', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          signal: AbortSignal.timeout(COMPLETION_LOAD_TIMEOUT_MS),
          body: JSON.stringify({ model, prompt: '', stream: false, keep_alive: COMPLETION_KEEP_ALIVE, options: { num_ctx: COMPLETION_NUM_CTX } })
        });
        if (!res.ok) return { success: false, error: `http-${res.status}` };
        readyUntil.set(key, Date.now() + 25 * 60 * 1000);
        return { success: true };
      } catch (err) {
        return { success: false, error: err && err.name === 'TimeoutError' ? 'timeout' : 'unavailable' };
      } finally {
        pendingLoads.delete(key);
      }
    })();
    pendingLoads.set(key, p);
    return p;
  }

  // Beklemeyi iptal sinyaliyle kes; ama altta çalışan yüklemeye dokunma.
  function raceAbort(promise, signal) {
    return new Promise((resolve) => {
      if (signal.aborted) return resolve(ABORTED);
      const onAbort = () => resolve(ABORTED);
      signal.addEventListener('abort', onAbort, { once: true });
      promise.then((v) => { signal.removeEventListener('abort', onAbort); resolve(v); });
    });
  }

  // Açılışta/etkinleştirmede/model değişince çağrılır: ilk öneri gecikmesin. Yalnız yerel Ollama'ya gider, kullanıcı kodu gönderilmez.
  async function warmCompletion(model) {
    const base = safeBase('ollama').replace(/\/v1$/, '');
    if (!isLoopback(base)) return { success: false, error: 'not-local' };
    return ensureCompletionModel(base, pickModel(model));
  }

  // Tek satır modu için akışlı okuma: ilk boş olmayan satır tamamlanır tamamlanmaz bırakır (kalan üretim iptal edilir) → tam yanıtı beklemeden öneri.
  const hasFirstLine = (t) => /\S[^\n]*\n/.test(t);
  async function readFirstLine(res, abortRest) {
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    let text = '';
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          let j;
          try { j = JSON.parse(line); } catch { continue; }
          if (typeof j.response === 'string') text += j.response;
          if (j.done) return text;
          if (hasFirstLine(text)) { abortRest(); return text; }
        }
      }
      return text;
    } catch (err) {
      if (hasFirstLine(text)) return text;
      throw err;
    } finally {
      reader.cancel().catch(() => {});
    }
  }

  const clampNum = (v, lo, hi, d) => Math.min(hi, Math.max(lo, Number.isFinite(Number(v)) ? Number(v) : d));

  async function completeCode(req, signal) {
    if (!req || typeof req.prefix !== 'string' || typeof req.suffix !== 'string') return { success: false, error: 'invalid' };
    if (SECRET_FILE.test(String(req.fileName || ''))) return { success: true, text: '', alternatives: [], skipped: 'secret' };
    const base = safeBase('ollama', req.baseUrl).replace(/\/v1$/, '');
    if (!isLoopback(base)) return { success: false, error: 'not-local' };
    // Kullanıcı ayarları (menüden): sınırlar ana süreçte de uygulanır
    const maxTokens = clampNum(req.maxTokens, 16, 256, 80);
    const temperature = clampNum(req.temperature, 0, 1, 0.1);
    const count = Math.round(clampNum(req.count, 1, 3, 1));
    const prefix = req.prefix.slice(-Math.round(clampNum(req.prefixChars, 200, 12000, 6000)));
    const suffix = req.suffix.slice(0, Math.round(clampNum(req.suffixChars, 0, 4000, 2000)));
    if (!prefix.trim() && !suffix.trim()) return { success: true, text: '', alternatives: [] };
    const model = pickModel(req.model);
    const key = base + '|' + model;
    // Model yüklü değilse önce yüklenir; iptal yalnız bu bekleyişi keser, yüklemeyi değil
    const loaded = await raceAbort(ensureCompletionModel(base, model), signal);
    if (loaded === ABORTED) return { success: false, error: 'aborted' };
    if (!loaded.success) return { success: false, error: loaded.error };
    const header = fileHeader(req.fileName, req.languageId);
    // Satır ortasında ilk satırda, blok modunda ilk boş satırda dur: daha az token, daha hızlı öneri
    const stop = req.singleLine ? [...FIM_STOP, '\n'] : req.stopAtBlank ? [...FIM_STOP, '\n\n'] : FIM_STOP;
    // Tek satır modu (imleç satır sonunda): akışla ilk satır gelir gelmez bitir
    const lineMode = req.lineMode === true;
    const alternatives = [];
    let truncated = false; // ilk önerinin kaynağı token sınırında mı kesildi (yarım son satır olabilir)
    for (let i = 0; i < count; i++) {
      if (signal.aborted) break;
      const inner = new AbortController();
      let res;
      let text = '';
      try {
        res = await fetch(base + '/api/generate', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          signal: AbortSignal.any([signal, inner.signal, AbortSignal.timeout(COMPLETION_GEN_TIMEOUT_MS)]),
          body: JSON.stringify({
            model,
            prompt: `${header}<|fim_prefix|>${prefix}<|fim_suffix|>${suffix}<|fim_middle|>`,
            raw: true,
            stream: lineMode,
            keep_alive: COMPLETION_KEEP_ALIVE,
            // Ek alternatifler daha yüksek sıcaklıkla üretilir ki ilkinden farklı olsun
            options: { temperature: i === 0 ? temperature : Math.min(1, Math.max(temperature, 0.5) + 0.2 * (i - 1)), top_p: 0.9, num_predict: maxTokens, num_ctx: COMPLETION_NUM_CTX, stop }
          })
        });
        if (res.ok) {
          if (lineMode) text = await readFirstLine(res, () => inner.abort());
          else { const json = await res.json(); text = typeof json.response === 'string' ? json.response : ''; if (i === 0) truncated = json.done_reason === 'length'; }
        }
      } catch (err) {
        // İptal dışındaki bağlantı hatası (Ollama yeniden başlamış olabilir): yüklü sayma, sonraki istek yeniden yükletsin
        if (!signal.aborted) readyUntil.delete(key);
        throw err;
      }
      if (!res.ok) { readyUntil.delete(key); if (i === 0) return { success: false, error: `http-${res.status}` }; break; }
      for (const st of FIM_STOP) { const k = text.indexOf(st); if (k >= 0) text = text.slice(0, k); }
      text = text.replace(/\r/g, '').slice(0, 2500);
      if (text.trim() && !alternatives.includes(text)) alternatives.push(text);
    }
    return { success: true, text: alternatives[0] || '', alternatives, truncated };
  }
  return { COMPLETION_MODEL, completions, COMPLETION_KEEP_ALIVE, COMPLETION_NUM_CTX, pickModel, ensureCompletionModel, warmCompletion, completeCode };
}

module.exports = { create };
