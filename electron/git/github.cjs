// GitHub kimlik doğrulama (OAuth Device Flow) ve canlı GitHub verisi.
// - Client secret gerekmez; masaüstü uygulamaları için GitHub'ın önerdiği akıştır.
// - Erişim token'ı yalnız ana süreçte tutulur, Electron safeStorage ile şifrelenip diske yazılır.
//   Renderer'a token ASLA gönderilmez; yalnız profil (login, ad, avatar) gider.
// - Ağ istekleri yalnız github.com ve api.github.com adreslerine yapılır.
const { app, clipboard, ipcMain, safeStorage, shell } = require('electron');
const path = require('path');
const { safeHttpsUrl } = require('../security/external-url.cjs');
const fs = require('fs');
const prFmt = require('./github-pr.cjs');

// Kapsam notu (S-18): 'repo', özel depolara git push/clone (HTTPS) ve özel depo listesi için GitHub OAuth'unun sunduğu TEK kapsamdır;
// 'public_repo' özel depoları bozar. Daha dar yetki yalnız ince ayarlı GitHub App kurulumuyla mümkündür (ayrı bir ürün kararı), bu yüzden düşürülmedi.
const GITHUB_SCOPES = 'repo read:user';
const ALLOWED_OPEN_HOSTS = ['github.com', 'docs.github.com', 'github.dev'];

// token: erişim token'ı; refresh: yenileme token'ı (süreli token verilirse); expiresAt: erişim token'ının bitiş zamanı (ms, 0 = süresiz)
let session = { token: null, refresh: null, expiresAt: 0, profile: null };
let pendingUserCode = ''; // cihaz akışındaki bekleyen kod (yalnız bunu panoya kopyalarız)
let pollAbort = null;

const tokenFile = () => path.join(app.getPath('userData'), 'github-token.bin');
const configFile = () => path.join(app.getPath('userData'), 'github-config.json');

// ---- Client ID: ortam değişkeni veya kullanıcının kaydettiği değer (koda gömülmez) ----
function getClientId() {
  if (process.env.NOVA_GITHUB_CLIENT_ID) return process.env.NOVA_GITHUB_CLIENT_ID.trim();
  try {
    const cfg = JSON.parse(fs.readFileSync(configFile(), 'utf8'));
    if (typeof cfg.clientId === 'string' && cfg.clientId.trim()) return cfg.clientId.trim();
  } catch { /* yapılandırma yok */ }
  // Uygulama sahibi, herkese açık (gizli olmayan) Client ID'yi package.json içine bir kez yazar.
  try {
    const id = require('../../package.json').novaGithubClientId;
    return typeof id === 'string' ? id.trim() : '';
  } catch {
    return '';
  }
}

function saveClientId(id) {
  fs.writeFileSync(configFile(), JSON.stringify({ clientId: id }), { mode: 0o600 });
}

// ---- Token saklama (şifreli) ----
async function canEncrypt() {
  try {
    return await safeStorage.isAsyncEncryptionAvailable();
  } catch {
    return false;
  }
}

// Oturum (erişim + yenileme token'ı + bitiş zamanı) tek şifreli JSON olarak yazılır.
async function persistSession() {
  if (!(await canEncrypt())) return false; // şifreleyemiyorsak diske yazmayız
  const payload = JSON.stringify({ access: session.token, refresh: session.refresh, expiresAt: session.expiresAt });
  fs.writeFileSync(tokenFile(), await safeStorage.encryptStringAsync(payload), { mode: 0o600 });
  return true;
}

async function loadSession() {
  try {
    if (!(await canEncrypt()) || !fs.existsSync(tokenFile())) return null;
    const { result } = await safeStorage.decryptStringAsync(fs.readFileSync(tokenFile()));
    try {
      const o = JSON.parse(result);
      if (o && typeof o.access === 'string') return { token: o.access, refresh: o.refresh || null, expiresAt: Number(o.expiresAt) || 0 };
    } catch { /* eski biçim: düz erişim token'ı */ }
    return { token: result, refresh: null, expiresAt: 0 };
  } catch {
    return null;
  }
}

// Erişim token'ını ve (varsa) yenileme token'ını oturuma yazar ve diske kaydeder.
async function applyTokens(t) {
  session.token = t.access_token;
  if (t.refresh_token) session.refresh = t.refresh_token; // GitHub yenileme token'ını döndürürse eskisinin yerine geçer
  session.expiresAt = t.expires_in ? Date.now() + t.expires_in * 1000 : 0;
  return persistSession();
}

let refreshing = null;
// Döner: 'ok' | 'bad' (yenileme token'ı geçersiz, oturum silindi) | 'net' (ağ hatası, oturum korunur) | 'none' (yenileme token'ı yok)
function refreshSession() {
  if (!session.refresh) return Promise.resolve('none');
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const tr = await ghFetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: getClientId(), grant_type: 'refresh_token', refresh_token: session.refresh })
      });
      const t = await tr.json();
      if (t.access_token) { await applyTokens(t); return 'ok'; }
      if (t.error === 'bad_refresh_token') { clearToken(); return 'bad'; }
      return 'net';
    } catch {
      return 'net';
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

function clearToken() {
  session = { token: null, refresh: null, expiresAt: 0, profile: null };
  repoCache = { at: 0, list: [], user: '' };
  try { fs.rmSync(tokenFile(), { force: true }); } catch { /* yok */ }
}

// ---- HTTP yardımcıları ----
async function ghFetch(url, init = {}) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || !['github.com', 'api.github.com'].includes(u.hostname)) {
    throw new Error('İzin verilmeyen adres.');
  }
  const res = await fetch(url, {
    ...init,
    headers: { Accept: 'application/json', 'User-Agent': 'NovaCode-Studio', ...(init.headers || {}) },
    signal: init.signal || AbortSignal.timeout(15000)
  });
  return res;
}

function apiRaw(pathname, { method = 'GET', body } = {}) {
  return ghFetch(`https://api.github.com${pathname}`, {
    method,
    headers: {
      Authorization: `Bearer ${session.token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
}

async function api(pathname, opts = {}) {
  if (!session.token) throw new Error('GitHub hesabı bağlı değil.');
  // Süresi dolmak üzereyse önce yenile (1 dk pay bırakılır).
  if (session.expiresAt && Date.now() > session.expiresAt - 60000) await refreshSession();
  let res = await apiRaw(pathname, opts);
  if (res.status === 401) {
    const r = await refreshSession();
    if (r === 'ok') res = await apiRaw(pathname, opts);
    else if (r === 'net') throw new Error('GitHub oturumu yenilenemedi (ağ hatası). Tekrar deneyin.');
    else if (r === 'none') clearToken();
    if (res.status === 401) {
      if (session.token) clearToken();
      throw new Error('GitHub oturumu geçersiz. Tekrar bağlanın.');
    }
  }
  if (!res.ok) {
    let detail = '';
    try {
      const j = await res.json();
      detail = [j.message, ...(j.errors || []).map((e) => e.message || e.code)].filter(Boolean).join(' ');
    } catch { /* gövde yok */ }
    const err = new Error(detail || `GitHub API hatası (${res.status}).`);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

async function loadProfile() {
  const u = await api('/user');
  // Ayrıntılar kullanıcının kendi token'ıyla GitHub'dan okunur, yalnız bellekte tutulur (diske yazılmaz); sınırlı uzunlukta metin.
  const s = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  const n = (v) => (Number.isFinite(v) ? v : 0);
  session.profile = {
    login: u.login, name: u.name || '', avatarUrl: u.avatar_url || '',
    bio: s(u.bio, 300), email: s(u.email, 120), blog: s(u.blog, 120), location: s(u.location, 80), company: s(u.company, 80),
    publicRepos: n(u.public_repos), followers: n(u.followers), following: n(u.following), createdAt: s(u.created_at, 30)
  };
  return session.profile;
}

// Git komutlarına geçici kimlik bilgisi: argüman değil ortam değişkeni (süreç listesinde görünmez),
// yalnız github.com adresleri için, diske yazılmaz.
function gitAuthEnv() {
  if (!session.token) return {};
  const basic = Buffer.from(`x-access-token:${session.token}`).toString('base64');
  return {
    GIT_CONFIG_COUNT: '1',
    GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
    GIT_CONFIG_VALUE_0: `Authorization: Basic ${basic}`
  };
}

const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const num = (v) => (Number.isFinite(v) ? v : 0);
const REPO_NAME = /^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/;

// Kullanıcının erişebildiği depolar (sahip, iş birlikçi, kuruluş). Yalnız gösterim alanları döner; token ve ham yanıt renderer'a gitmez.
// 60 sn önbellek (yalnız bellek); { refresh: true } önbelleği atlar ama 15 sn'de bir.
let repoCache = { at: 0, list: [], user: '' };
async function fetchRepos(force) {
  const key = session.profile ? session.profile.login : '';
  const age = Date.now() - repoCache.at;
  if (repoCache.user === key && (age < 15000 || (!force && age < 60000))) return repoCache.list;
  // 100'lük sayfalar, en çok 5 sayfa (500 depo); ilk istek adresi aynı, sonrakilere &page=N eklenir
  let raw = [];
  for (let page = 1; page <= 5; page++) {
    const chunk = await api(`/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member${page > 1 ? `&page=${page}` : ''}`);
    if (!Array.isArray(chunk)) break;
    raw = raw.concat(chunk);
    if (chunk.length < 100) break;
  }
  const list = (Array.isArray(raw) ? raw : []).filter((x) => x && typeof x.full_name === 'string' && REPO_NAME.test(x.full_name) && !x.full_name.split('/').some((p) => p === '.' || p === '..')).map((x) => ({
    fullName: x.full_name, name: str(x.name, 100), owner: str(x.owner && x.owner.login, 60), private: !!x.private, fork: !!x.fork, archived: !!x.archived,
    description: str(x.description, 160), language: str(x.language, 40), stars: num(x.stargazers_count), pushedAt: str(x.pushed_at, 30), defaultBranch: str(x.default_branch, 60)
  }));
  repoCache = { at: Date.now(), list, user: key };
  return list;
}
// Klonlamadan önce: ad biçimi ve kullanıcının kendi listesinde olması şart (rastgele depo klonlanamaz)
async function findRepo(fullName) {
  if (typeof fullName !== 'string' || !REPO_NAME.test(fullName) || !session.token) return null;
  if (fullName.split('/').some((p) => p === '.' || p === '..')) return null; // yol kaçışı: '..' adlı klasör yok
  const list = await fetchRepos(false).catch(() => []);
  return list.find((r) => r.fullName === fullName) || null;
}

function parseRemote(url) {
  const m = /github\.com[:/]([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/.exec(url || '');
  return m ? { owner: m[1], repo: m[2] } : null;
}

function register({ getWindow, getWindows, runGit, isValidPath }) {
  // Oturum değişimi ana pencereye ve (varsa) ayrı Agent Window'a gider; böylece iki pencerede profil eşit kalır.
  const notify = (payload) => {
    const list = new Set([getWindow(), ...(getWindows ? getWindows() : [])]);
    for (const w of list) if (w && !w.isDestroyed()) w.webContents.send('github:auth', payload);
  };

  // Uygulama açılışında kayıtlı oturumu sessizce geri yükle.
  const restore = async () => {
    const saved = await loadSession();
    if (!saved) return;
    session = { ...session, token: saved.token, refresh: saved.refresh, expiresAt: saved.expiresAt };
    // Erişim token'ı süresi dolmuşsa açılışta yenile; ağ yoksa oturum saklı kalır.
    if (session.expiresAt && Date.now() > session.expiresAt - 60000) await refreshSession();
    if (!session.token) return;
    try {
      notify({ state: 'connected', profile: await loadProfile() });
    } catch {
      /* ağ yoksa token saklı kalır; sonraki durum sorgusunda tekrar denenir */
    }
  };
  app.whenReady().then(restore);

  // { refresh: true } profili GitHub'dan yeniden okur (takipçi/takip/depo sayıları canlı kalsın); en fazla 15 sn'de bir, aksi halde önbellek.
  let lastLive = 0;
  ipcMain.handle('github:status', async (_e, opts) => {
    const live = !!opts && opts.refresh === true && Date.now() - lastLive > 15000;
    if (session.token && (!session.profile || live)) {
      if (live) lastLive = Date.now();
      try { await loadProfile(); } catch { /* çevrimdışı: eldeki profil kalır */ }
    }
    return {
      connected: !!session.token && !!session.profile,
      profile: session.profile,
      hasClientId: !!getClientId(),
      canStoreToken: await canEncrypt()
    };
  });

  // Kopyala düğmesi: renderer'daki navigator.clipboard Electron'da izin/odak yüzünden başarısız olabilir; bekleyen kod ana süreçten kopyalanır (rastgele metin yazılamaz).
  // Commit karmasını panoya kopyalar. Renderer'da navigator.clipboard izin politikası yüzünden reddediliyor (setPermissionRequestHandler tüm izinleri kapatır); bu yüzden ana süreçten yazılır. Yalnız kısa, hex metin kabul edilir.
  ipcMain.handle('git:copyHash', (_e, hash) => {
    if (typeof hash !== 'string' || !/^[0-9a-f]{4,40}$/i.test(hash)) return { success: false };
    try { clipboard.writeText(hash); return { success: true }; } catch { return { success: false }; }
  });

  // Ortak düzenleme sunucusu için oturum kanıtı. GitHub token'ı renderer'a GELMEZ: ana süreç token'ı sunucuya yalnız bir kez (POST /auth) gönderir,
  // sunucunun verdiği 12 saatlik imzalı oturum önbelleğe alınır ve renderer yalnız bu oturumu (alt protokol değeri) alır; WebSocket'ten GitHub token'ı geçmez.
  // Token yalnız sunucu GET /auth'a "GitHub girişi isteniyor" (401 + X-Nova-Auth: github) derse gönderilir; GitHub modunda olmayan sunucuya hiç gitmez.
  // Adres yalnız wss:// ya da yerel ws://. Not: bu, "ağ istekleri yalnız GitHub'a" kuralının bilinçli tek istisnasıdır (kullanıcının girdiği sunucu).
  const collabSessions = new Map(); // https tabanı -> { session, exp }
  ipcMain.handle('github:collabProof', async (_e, url) => {
    const m = typeof url === 'string' ? /^(wss|ws):\/\/([^/?#\s]+)/.exec(url.trim()) : null;
    if (!m || (m[1] === 'ws' && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(m[2])) || m[2].includes('@')) return { ok: false, error: 'url' };
    if (!session.token) return { ok: false, error: 'signed-out' };
    const base = `${m[1] === 'wss' ? 'https' : 'http'}://${m[2]}`;
    const hit = collabSessions.get(base);
    if (hit && hit.exp - 5 * 60000 > Date.now()) return { ok: true, proof: 'nova-session.' + hit.session };
    try {
      const probe = await fetch(`${base}/auth`, { method: 'GET', redirect: 'error', signal: AbortSignal.timeout(8000) });
      if (probe.headers.get('x-nova-auth') !== 'github') return { ok: true, proof: '' }; // sunucu GitHub modunda değil: token gönderilmez
      if (session.expiresAt && Date.now() > session.expiresAt - 60000) await refreshSession();
      if (!session.token) return { ok: false, error: 'signed-out' };
      const r = await fetch(`${base}/auth`, { method: 'POST', redirect: 'error', headers: { Authorization: `Bearer ${session.token}` }, signal: AbortSignal.timeout(8000) });
      if (r.status === 401) return { ok: false, error: 'denied' };
      if (r.status === 429) return { ok: false, error: 'busy' };
      if (!r.ok) return { ok: false, error: 'net' };
      const j = await r.json();
      if (!j || typeof j.session !== 'string' || j.session.length > 600 || !/^[\w.-]+$/.test(j.session) || typeof j.expires !== 'number') return { ok: false, error: 'net' };
      collabSessions.set(base, { session: j.session, exp: j.expires });
      return { ok: true, proof: 'nova-session.' + j.session };
    } catch { return { ok: false, error: 'net' }; }
  });

  ipcMain.handle('github:copyCode', () => {
    if (!pendingUserCode) return { success: false };
    try { clipboard.writeText(pendingUserCode); return { success: true }; } catch { return { success: false }; }
  });

  // Cihaz akışı: kod al, tarayıcıyı aç, kullanıcı onaylayana kadar arka planda sorgula.
  ipcMain.handle('github:login', async () => {
    const clientId = getClientId();
    if (!clientId) return { success: false, error: 'client-id-missing' };
    if (pollAbort) pollAbort.abort();
    const abort = (pollAbort = new AbortController());
    try {
      const res = await ghFetch('https://github.com/login/device/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: clientId, scope: GITHUB_SCOPES })
      });
      const d = await res.json();
      if (!res.ok || !d.device_code) return { success: false, error: d.error_description || 'Kod alınamadı.' };

      // Kod önceden doldurulmuş sayfa: oturum yoksa GitHub giriş/kayıt ekranına, varsa doğrudan yetkilendirmeye gider.
      const target = new URL(d.verification_uri);
      // Sunucu yanıtı güvenilmez sayılır: yalnız https://github.com'a açılır
      if (target.protocol !== 'https:' || target.hostname !== 'github.com') return { success: false, error: 'Doğrulama adresi geçersiz.' };
      target.searchParams.set('user_code', d.user_code);
      // Kodu otomatik panoya kopyala (tarayıcı odağı alınca renderer panoya yazamaz, bu yüzden ana süreçte).
      pendingUserCode = String(d.user_code || '');
      try { clipboard.writeText(d.user_code); } catch { /* pano yoksa kod ekranda görünür */ }
      const safeTarget = safeHttpsUrl(target.toString(), ['github.com']);
      if (safeTarget) shell.openExternal(safeTarget).catch(() => {});

      (async () => {
        let interval = Math.max(5, d.interval || 5);
        const deadline = Date.now() + (d.expires_in || 900) * 1000;
        while (!abort.signal.aborted && Date.now() < deadline) {
          await new Promise((r) => setTimeout(r, interval * 1000));
          if (abort.signal.aborted) return;
          try {
            const tr = await ghFetch('https://github.com/login/oauth/access_token', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                client_id: clientId,
                device_code: d.device_code,
                grant_type: 'urn:ietf:params:oauth:grant-type:device_code'
              })
            });
            const t = await tr.json();
            if (t.access_token) {
              const stored = await applyTokens(t);
              notify({ state: 'connected', profile: await loadProfile(), stored });
              return;
            }
            if (t.error === 'slow_down') interval += 5;
            else if (t.error === 'access_denied') return notify({ state: 'error', error: 'denied' });
            else if (t.error === 'expired_token') break;
            else if (t.error && t.error !== 'authorization_pending') return notify({ state: 'error', error: t.error });
          } catch {
            /* geçici ağ hatası: sorgulamaya devam */
          }
        }
        if (!abort.signal.aborted) notify({ state: 'error', error: 'expired' });
      })();

      return { success: true, userCode: d.user_code, verificationUri: d.verification_uri, expiresIn: d.expires_in };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('github:cancel', async () => {
    if (pollAbort) pollAbort.abort();
    return { success: true };
  });

  ipcMain.handle('github:logout', async () => {
    collabSessions.clear();
    if (pollAbort) pollAbort.abort();
    clearToken();
    notify({ state: 'disconnected' });
    return { success: true };
  });

  ipcMain.handle('github:openExternal', async (_e, url) => {
    const safe = safeHttpsUrl(url, ALLOWED_OPEN_HOSTS);
    if (!safe) return { success: false };
    await shell.openExternal(safe);
    return { success: true };
  });

  const NOT_CONNECTED = { success: false, error: 'github-required' };

  // Geçerli dal için Pull Request açar. Önce dalı uzak depoya gönderir.
  ipcMain.handle('github:createPr', async (_e, repoPath, input) => {
    if (!session.token) return NOT_CONNECTED;
    if (!isValidPath(repoPath) || !input || typeof input.title !== 'string') return { success: false, error: 'invalid-input' };
    const title = input.title.trim();
    const body = typeof input.body === 'string' ? input.body : '';
    if (!title || title.length > 256 || body.length > 65536) return { success: false, error: 'invalid-input' };
    const remote = await runGit(['remote', 'get-url', 'origin'], repoPath);
    const parsed = remote.success ? parseRemote(remote.stdout) : null;
    if (!parsed) return { success: false, error: 'no-remote' };
    const branch = (await runGit(['branch', '--show-current'], repoPath)).stdout;
    if (!branch) return { success: false, error: 'detached' };
    try {
      const base = `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`;
      const repo = await api(base);
      if (repo.default_branch === branch) return { success: false, error: 'on-default-branch' };
      const pushed = await runGit(['push', '--set-upstream', 'origin', 'HEAD'], repoPath, { auth: true });
      if (!pushed.success) return { success: false, error: 'push-failed', detail: pushed.stderr };
      const pr = await api(`${base}/pulls`, {
        method: 'POST',
        body: { title, body, head: branch, base: repo.default_branch, draft: !!input.draft }
      });
      return { success: true, url: pr.html_url, number: pr.number };
    } catch (err) {
      return { success: false, error: /already exists/i.test(err.message) ? 'pr-exists' : 'api-failed', detail: err.message };
    }
  });

  // Yerel depoyu GitHub'da yeni bir depo olarak yayınlar (origin ekler ve gönderir).
  ipcMain.handle('github:publishRepo', async (_e, repoPath, input) => {
    if (!session.token) return NOT_CONNECTED;
    if (!isValidPath(repoPath) || !input || typeof input.name !== 'string' || !/^[A-Za-z0-9._-]{1,100}$/.test(input.name)) {
      return { success: false, error: 'invalid-input' };
    }
    const existing = await runGit(['remote', 'get-url', 'origin'], repoPath);
    if (existing.success) return { success: false, error: 'has-remote' };
    const hasCommit = (await runGit(['rev-parse', '--verify', 'HEAD'], repoPath)).success;
    if (!hasCommit) return { success: false, error: 'no-commits' };
    try {
      const repo = await api('/user/repos', { method: 'POST', body: { name: input.name, private: input.isPrivate !== false } });
      await runGit(['remote', 'add', 'origin', repo.clone_url], repoPath);
      const pushed = await runGit(['push', '--set-upstream', 'origin', 'HEAD'], repoPath, { auth: true });
      if (!pushed.success) return { success: false, error: 'push-failed', detail: pushed.stderr, url: repo.html_url };
      return { success: true, url: repo.html_url };
    } catch (err) {
      return { success: false, error: /already exists/i.test(err.message) ? 'repo-exists' : 'api-failed', detail: err.message };
    }
  });

  // Açık deponun GitHub'daki canlı durumu: açık PR sayısı, son Actions koşuları.
  // Commit yazarının GitHub profili (login, avatar, ad). Yalnız bağlı hesapla ve origin GitHub ise; hash doğrulanır.
  ipcMain.handle('github:commitAuthor', async (_e, repoPath, hash) => {
    if (!session.token || !isValidPath(repoPath) || typeof hash !== 'string' || !/^[0-9a-f]{4,40}$/i.test(hash)) return null;
    const remote = await runGit(['remote', 'get-url', 'origin'], repoPath);
    const parsed = remote.success ? parseRemote(remote.stdout) : null;
    if (!parsed) return null;
    try {
      const c = await api(`/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}/commits/${hash}`);
      const u = c?.author;
      return {
        login: u?.login ?? null,
        avatarUrl: u?.avatar_url ?? null,
        profileUrl: u?.html_url ?? null,
        name: c?.commit?.author?.name ?? null
      };
    } catch {
      return null;
    }
  });

  ipcMain.handle('github:listRepos', async (_e, opts) => {
    if (!session.token) return { ok: false, error: 'not-connected' };
    try { return { ok: true, repos: await fetchRepos(!!opts && opts.refresh === true) }; }
    catch (err) { return { ok: false, error: err.status === 401 ? 'unauthorized' : 'failed' }; }
  });

  // Depoyu klonlamadan gözat (Agent Window sağ paneli): klasör yapısı (dosya boyutlarıyla) ve son commit'ler.
  // Depo adı biçim + kullanıcının kendi listesiyle doğrulanır; yalnız gösterim alanları, kısaltılmış uzunluklarla döner. Hiçbir şey diske yazılmaz.
  const fromApp = (e) => [getWindow(), ...(getWindows ? getWindows() : [])].some((w) => w && !w.isDestroyed() && w.webContents === e.sender);
  const repoBase = (r) => { const [o, n] = r.fullName.split('/'); return `/repos/${encodeURIComponent(o)}/${encodeURIComponent(n)}`; };
  const TREE_CAP = 6000;
  ipcMain.handle('github:repoBrowse', async (e, fullName) => {
    if (!fromApp(e)) return { ok: false, error: 'forbidden' };
    const repo = await findRepo(fullName);
    if (!repo) return { ok: false, error: 'unknown-repo' };
    const branch = repo.defaultBranch || 'HEAD';
    try {
      const base = repoBase(repo);
      const [tree, commits] = await Promise.all([
        api(`${base}/git/trees/${encodeURIComponent(branch)}?recursive=1`),
        api(`${base}/commits?per_page=20&sha=${encodeURIComponent(branch)}`).catch(() => [])
      ]);
      const entries = (Array.isArray(tree && tree.tree) ? tree.tree : [])
        .filter((x) => x && (x.type === 'blob' || x.type === 'tree') && typeof x.path === 'string' && x.path.length < 400 && !x.path.split('/').some((p) => p === '..'))
        .slice(0, TREE_CAP).map((x) => ({ path: x.path, dir: x.type === 'tree', size: num(x.size) }));
      return {
        ok: true, fullName: repo.fullName, branch, private: repo.private, truncated: !!(tree && tree.truncated) || (tree && tree.tree && tree.tree.length > TREE_CAP),
        url: `https://github.com/${repo.fullName}`, tree: entries,
        commits: (Array.isArray(commits) ? commits : []).map((c) => ({
          sha: str(c.sha, 40), message: str(c.commit && c.commit.message, 400).split('\n')[0].slice(0, 140),
          author: str((c.commit && c.commit.author && c.commit.author.name) || (c.author && c.author.login), 60), date: str(c.commit && c.commit.author && c.commit.author.date, 30)
        })).filter((c) => /^[0-9a-f]{7,40}$/.test(c.sha))
      };
    } catch (err) { return { ok: false, error: err.status === 404 || err.status === 409 ? 'empty' : 'failed' }; }
  });
  // Depodaki tek dosyanın metni (salt okunur görüntüleyici): yol biçim doğrulamalı, varsayılan dal, en çok 1 MB, ikili dosya reddedilir; diske yazılmaz.
  ipcMain.handle('github:repoFile', async (e, fullName, filePath) => {
    if (!fromApp(e)) return { ok: false, error: 'forbidden' };
    if (typeof filePath !== 'string' || !filePath || filePath.length > 400 || filePath.includes('\0') || filePath.includes('\\') || filePath.startsWith('/')
      || filePath.split('/').some((p) => !p || p === '.' || p === '..')) return { ok: false, error: 'bad-path' };
    const repo = await findRepo(fullName);
    if (!repo) return { ok: false, error: 'unknown-repo' };
    try {
      const enc = filePath.split('/').map(encodeURIComponent).join('/');
      const f = await api(`${repoBase(repo)}/contents/${enc}?ref=${encodeURIComponent(repo.defaultBranch || 'HEAD')}`);
      if (!f || Array.isArray(f) || f.type !== 'file') return { ok: false, error: 'failed' };
      if (num(f.size) > 1048576 || f.encoding !== 'base64' || typeof f.content !== 'string') return { ok: false, error: 'file-too-large' };
      const buf = Buffer.from(f.content, 'base64');
      if (buf.subarray(0, 8000).includes(0)) return { ok: false, error: 'binary-file' };
      return { ok: true, text: buf.toString('utf8') };
    } catch { return { ok: false, error: 'failed' }; }
  });
  ipcMain.handle('github:repoCommit', async (e, fullName, sha) => {
    if (!fromApp(e) || typeof sha !== 'string' || !/^[0-9a-f]{7,40}$/.test(sha)) return { ok: false, error: 'bad-input' };
    const repo = await findRepo(fullName);
    if (!repo) return { ok: false, error: 'unknown-repo' };
    try {
      const c = await api(`${repoBase(repo)}/commits/${sha}`);
      return { ok: true, files: (Array.isArray(c.files) ? c.files : []).slice(0, 100).map((f) => ({ name: str(f.filename, 300), status: str(f.status, 20), add: num(f.additions), del: num(f.deletions) })) };
    } catch { return { ok: false, error: 'failed' }; }
  });

  // Pull request paneli (salt okunur): açık PR'lar ve seçilen PR'ın ayrıntısı (gövde, kontroller, son yorumlar). Belirteç renderer'a gitmez.
  const prBase = async (repoPath) => {
    if (!isValidPath(repoPath)) return null;
    const remote = await runGit(['remote', 'get-url', 'origin'], repoPath);
    const parsed = remote.success ? parseRemote(remote.stdout) : null;
    return parsed ? `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}` : null;
  };
  ipcMain.handle('github:prList', async (_e, repoPath) => {
    if (!session.token) return NOT_CONNECTED;
    const base = await prBase(repoPath);
    if (!base) return { success: false, error: 'no-remote' };
    try {
      const raw = await api(`${base}/pulls?state=open&per_page=${prFmt.CAP.prs}&sort=updated&direction=desc`);
      return { success: true, pulls: prFmt.normalizePulls(raw) };
    } catch (err) { return { success: false, error: 'api-failed', detail: String(err.message).slice(0, 200) }; }
  });
  // Açık issue listesi (GT11, salt okunur): dal adı üretmek için; belirteç renderer'a gitmez.
  ipcMain.handle('github:issueList', async (_e, repoPath) => {
    if (!session.token) return NOT_CONNECTED;
    const base = await prBase(repoPath);
    if (!base) return { success: false, error: 'no-remote' };
    try {
      const raw = await api(`${base}/issues?state=open&per_page=50&sort=updated&direction=desc`);
      return { success: true, issues: prFmt.normalizeIssues(raw) };
    } catch (err) { return { success: false, error: 'api-failed', detail: String(err.message).slice(0, 200) }; }
  });
  ipcMain.handle('github:prDetail', async (_e, repoPath, number) => {
    if (!session.token) return NOT_CONNECTED;
    if (!Number.isInteger(number) || number < 1 || number > 1e9) return { success: false, error: 'invalid-input' };
    const base = await prBase(repoPath);
    if (!base) return { success: false, error: 'no-remote' };
    try {
      const pr = await api(`${base}/pulls/${number}`);
      const sha = pr && pr.head && /^[0-9a-f]{7,64}$/i.test(String(pr.head.sha)) ? pr.head.sha : '';
      const [checks, comments, files] = await Promise.all([
        sha ? api(`${base}/commits/${sha}/check-runs?per_page=${prFmt.CAP.checks}`).catch(() => null) : null,
        api(`${base}/issues/${number}/comments?per_page=${prFmt.CAP.comments}`).catch(() => []),
        api(`${base}/pulls/${number}/files?per_page=${prFmt.CAP.files}`).catch(() => [])
      ]);
      return { success: true, detail: prFmt.normalizeDetail(pr, checks, comments, files) };
    } catch (err) { return { success: false, error: 'api-failed', detail: String(err.message).slice(0, 200) }; }
  });

  ipcMain.handle('github:repoInfo', async (_e, repoPath) => {
    if (!session.token || !isValidPath(repoPath)) return { available: false };
    const remote = await runGit(['remote', 'get-url', 'origin'], repoPath);
    const parsed = remote.success ? parseRemote(remote.stdout) : null;
    if (!parsed) return { available: false };
    try {
      const base = `/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`;
      const [repo, runs, pulls] = await Promise.all([
        api(base),
        api(`${base}/actions/runs?per_page=3`).catch(() => ({ workflow_runs: [] })),
        api(`${base}/pulls?state=open&per_page=5`).catch(() => [])
      ]);
      return {
        available: true,
        fullName: repo.full_name,
        url: repo.html_url,
        defaultBranch: repo.default_branch,
        stars: repo.stargazers_count,
        openIssues: repo.open_issues_count,
        runs: (runs.workflow_runs || []).map((r) => ({
          id: r.id, name: r.name, status: r.status, conclusion: r.conclusion, url: r.html_url, branch: r.head_branch
        })),
        pulls: pulls.map((p) => ({ number: p.number, title: p.title, url: p.html_url, author: p.user?.login }))
      };
    } catch (err) {
      return { available: false, error: err.message };
    }
  });
}

const isConnected = () => !!session.token;

module.exports = { register, gitAuthEnv, isConnected, findRepo };
