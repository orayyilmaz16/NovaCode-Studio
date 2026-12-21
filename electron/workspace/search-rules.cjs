'use strict';
// Yerel ve uzak (SSH) aramanın ortak kuralları: atlanan klasörler, ikili uzantılar, gizli dosya adları.
// Electron'a bağlı değildir (uzak arama modülü ve testler doğrudan yükler).
const IGNORED = new Set(['.git', 'node_modules', 'dist', 'release', '.vscode', '.idea', '.venv', '__pycache__', '.next', 'coverage']);
const BINARY_EXT = /\.(png|jpe?g|gif|webp|ico|bmp|pdf|zip|gz|7z|rar|exe|dll|bin|woff2?|ttf|otf|mp[34]|mov|avi|wasm|node|lock)$/i;
const SECRET = /(^|[\\/])(\.env(\..*)?|.*\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)|\.npmrc|\.netrc|\.pypirc|\.git-credentials|\.docker[\\/]config\.json|\.aws[\\/].*|\.ssh[\\/].*)$/i;
module.exports = { IGNORED, BINARY_EXT, SECRET };
