'use strict';
// MCP OAuth token deposu: tek şifreli dosya (Electron safeStorage). Düz metin diske yazılmaz; şifreleme yoksa kaydetme reddedilir
// (token yalnız bellekte kalır, uygulama kapanınca yeniden giriş gerekir). Renderer'a hiçbir zaman token verilmez.
const fs = require('fs');
const path = require('path');

/** `app`/`safeStorage` dışarıdan verilir (test edilebilir). */
function createStore({ app, safeStorage, file }) {
  const target = () => file || path.join(app.getPath('userData'), 'secret-mcp-oauth.bin');
  let mem = null; // diskten sağlıklı yüklenmiş harita
  const volatile = {}; // disk okunamıyorken yazılanlar; disk okunabilince birleşir
  const canEncrypt = async () => { try { return await safeStorage.isAsyncEncryptionAvailable(); } catch { return false; } };

  // Okuma başarısızsa boş harita dosyanın üstüne YAZILMAZ: aksi halde tek bir geçici hata
  // (safeStorage hazır değil, çözme hatası) günlerce açık duran tüm oturumları siler.
  async function load() {
    if (mem) return mem;
    if (!fs.existsSync(target())) { mem = { ...volatile }; return mem; }
    if (!(await canEncrypt())) return null; // dosya var ama şu an okunamıyor: önbelleğe alma, diske dokunma
    let disk = null;
    try {
      const { result } = await safeStorage.decryptStringAsync(fs.readFileSync(target()));
      const j = JSON.parse(result);
      if (j && typeof j === 'object' && !Array.isArray(j)) disk = j;
    } catch { /* bozuk: aşağıda yedeklenir */ }
    if (!disk) { try { fs.copyFileSync(target(), target() + '.bak'); } catch { /* en iyi çaba */ } disk = {}; }
    mem = { ...disk, ...volatile };
    return mem;
  }

  async function persist(m) {
    if (!(await canEncrypt())) return; // düz metin yedek yok
    const tmp = target() + '.tmp';
    fs.writeFileSync(tmp, await safeStorage.encryptStringAsync(JSON.stringify(m)), { mode: 0o600 });
    fs.renameSync(tmp, target());
  }

  return {
    async get(key) { const m = await load(); return (m || volatile)[key] || null; },
    async set(key, value) {
      const m = await load();
      if (!m) { volatile[key] = value; return; } // okunamayan dosyanın üstüne yazma
      m[key] = value; await persist(m);
    },
    async del(key) {
      delete volatile[key];
      const m = await load();
      if (m && key in m) { delete m[key]; await persist(m); }
    }
  };
}

module.exports = { createStore };
