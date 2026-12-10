// Test yardımcısı: sync-server'ın GitHub çağrısını (api.github.com/user) sahte yanıtla değiştirir. Üretim koduna ayar eklenmez.
// Her çağrı stderr'e "GHCALL <token>" yazar (önbellek denetimi için).
const USERS = { 'good-ann': 'Ann', 'good-bob': 'bob' };
globalThis.fetch = async (url, init) => {
  const h = (init && init.headers) || {};
  const token = String(h.Authorization || '').replace(/^Bearer /, '');
  console.error(`GHCALL ${token}`);
  if (String(url) !== 'https://api.github.com/user') return new Response('{}', { status: 404 });
  if (USERS[token]) return new Response(JSON.stringify({ login: USERS[token] }), { status: 200 });
  if (token === 'flaky') return new Response('{}', { status: 500 });
  return new Response('{"message":"Bad credentials"}', { status: 401 });
};
