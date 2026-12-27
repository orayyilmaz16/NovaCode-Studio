// Açılış paketi koruması: App.tsx'in statik içe aktardığı sözlükler vite.config.mts'teki "i18n" (açılış) parçasında olmalı;
// geri kalan sözlükler ("i18n-later" ya da kendi parçası) açılışta inmemeli. Aksi hâlde ~250 KB gereksiz gzip açılışa binerdi (14.12.2026 ölçümü).
const { appSource } = require('./_app-src.cjs');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const cfg = fs.readFileSync(path.join(root, 'vite.config.mts'), 'utf8');
const app = appSource();

const startup = /\[\\\/\]i18n\[\\\/\]\(([^)]*)\)\\\.ts\$\/\.test\(id\)\) return 'i18n';/.exec(cfg);
ok(!!startup, "vite.config.mts: açılış sözlükleri 'i18n' parçasına açıkça atanmış");
const startupSet = new Set(startup[1].split('|'));
ok(startupSet.has('uiText'), 'çekirdek uiText açılış parçasında');

const staticDicts = [...app.matchAll(/^import '\.\/i18n\/(uiText[A-Za-z]*)';/gm)].map((m) => m[1]);
ok(staticDicts.length >= 4, 'App.tsx statik sözlük içe aktarımları bulundu: ' + staticDicts.join(', '));
const missing = staticDicts.filter((d) => !startupSet.has(d) && !/^uiText(Theme|Ai)$/.test(d));
ok(missing.length === 0, "App.tsx'in statik içe aktardığı her sözlük açılış parçasında (eksik: " + (missing.join(', ') || 'yok') + ')');

const lazyNames = ['uiTextAgentWin', 'uiTextMcp', 'uiTextMcpDetail', 'uiTextMcpDx', 'uiTextConnectors', 'uiTextCustom', 'uiTextHabits', 'uiTextHelp'];
ok(lazyNames.every((n) => !startupSet.has(n)), 'Agent Window/MCP/bağlayıcı/özelleştirme/alışkanlık sözlükleri açılış parçasında değil');
ok(/return 'i18n-later'/.test(cfg), "kalan sözlükler 'i18n-later' parçasında");
console.log('tüm testler geçti');
