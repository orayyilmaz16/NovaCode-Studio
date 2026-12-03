'use strict';
// MCP OAuth token deposu: tek şifreli dosya (Electron safeStorage). Düz metin diske yazılmaz; şifreleme yoksa kaydetme reddedilir
// (token yalnız bellekte kalır, uygulama kapanınca yeniden giriş gerekir). Renderer'a hiçbir zaman token verilmez.
const fs = require('fs');
const path = require('path');

/** `app`/`safeStorage` dışarıdan verilir (test edilebilir). */
function createStore({ app, safeStorage, file }) {
  const target = () => file || path.join(app.getPath('userData'), 'secret-mcp-oauth.bin');
  let mem = null; // yüklü harita
  const canEncrypt = async () => { try { return await safeStorage.isAsyncEncryptionAvailable(); } catch { return false; } };

  async function load() {
    if (mem) return mem;
    mem = {};
    try {
      if ((await canEncrypt()) && fs.existsSync(target())) {
        const { result } = await safeStorage.decryptStringAsync(fs.readFileSync(target()));
        const j = JSON.parse(result);
        if (j && typeof j === 'object' && !Array.isArray(j)) mem = j;
      }
    } catch { mem = {}; }
    return mem;
  }

  async function persist() {
    if (!(await canEncrypt())) return; // düz metin yedek yok
    const tmp = target() + '.tmp';
    fs.writeFileSync(tmp, await safeStorage.encryptStringAsync(JSON.stringify(mem)), { mode: 0o600 });
    fs.renameSync(tmp, target());
  }

  return {
    async get(key) { return (await load())[key] || null; },
    async set(key, value) { (await load())[key] = value; await persist(); },
    async del(key) { const m = await load(); if (key in m) { delete m[key]; await persist(); } }
  };
}

module.exports = { createStore };
