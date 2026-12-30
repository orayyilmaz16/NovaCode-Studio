// Docker imajı bağımlılık kilidi: server/deploy/package.json sürümleri kök package.json ile aynı kalmalı, imaj digest'e sabitlenmiş olmalı, .dockerignore kilit dosyalarını geçirmeli.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
const root = path.join(__dirname, "..", "..");
const rd = (p) => fs.readFileSync(path.join(root, p), "utf8").replace(/\r\n/g, "\n");
const main = JSON.parse(rd("package.json")), srv = JSON.parse(rd("server/deploy/package.json")), lock = JSON.parse(rd("server/deploy/package-lock.json"));
const rootVer = (n) => (main.dependencies || {})[n] || (main.devDependencies || {})[n];
for (const [n, v] of Object.entries(srv.dependencies)) {
  ok(rootVer(n) === v, `server/deploy/package.json ${n} ${v} kök package.json ile aynı (${rootVer(n)})`);
  ok(lock.packages["node_modules/" + n] && lock.packages["node_modules/" + n].version === v, `kilit dosyası ${n} sürümü ${v}`);
}
for (const f of ["server/deploy/Dockerfile", "server/analytics-deploy/Dockerfile"]) ok(/^FROM node:[\w.-]+@sha256:[0-9a-f]{64}$/m.test(rd(f)), `${f}: temel imaj digest ile sabit`);
ok(/npm ci --omit=dev/.test(rd("server/deploy/Dockerfile")), "senkron imajı kilitli kurulum (npm ci) kullanır");
const di = rd(".dockerignore");
ok(di.includes("!server/deploy/package.json") && di.includes("!server/deploy/package-lock.json"), ".dockerignore kilit dosyalarını geçirir");
ok(!/curl[^\n]*\|\s*sh/.test(rd("server/deploy/install.sh") + rd("server/analytics-deploy/install.sh")), "kurulum betikleri indir-ve-çalıştır (curl | sh) kullanmaz");
