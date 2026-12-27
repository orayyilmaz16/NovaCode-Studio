// App.tsx boyut bütçesi: bölme işi geri dönmesin. Dosya büyüdükçe yeni mantık kancaya/bileşene taşınır (bütçe elle yükseltilmez, önce taşı).
// Çalıştırma: node scripts/tests/app-size.test.cjs
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const lines = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').split(/\r?\n/).length;

const BUDGET = 1200; // 27.12.2026: 1196 satır (başlangıç 2511; JSX bölümleri src/components/App*.tsx, bağımsız efektler useAppEffects.ts'e taşındı); her bölmede aşağı çekilir
const n = lines('src/App.tsx');
ok(n <= BUDGET, `App.tsx ${n} satır, bütçe ${BUDGET}`, `bütçe aşıldı: yeni mantığı src/services/use*.ts kancasına ya da src/components/ bileşenine taşı`);

// Çıkarılan modüller gerçekten App.tsx'ten kullanılıyor (ölü dosya bırakılmaz)
const app = require('./_app-src.cjs').appSource();
for (const [file, sym] of [['src/components/ActivityBar.tsx', 'ActivityBar'], ['src/services/usePanelActions.ts', 'usePanelActions'], ['src/services/useShellListeners.ts', 'useZenShortcuts'], ['src/services/shortcutHandler.ts', 'createShortcutHandler'], ['src/services/useFileOperations.ts', 'useFileOperations'], ['src/services/useWorkspaceOpen.ts', 'useWorkspaceOpen'], ['src/services/useSaveFile.ts', 'useSaveFile'], ['src/services/useTabGroups.ts', 'useTabGroups']]) {
  ok(fs.existsSync(path.join(ROOT, file)) && new RegExp(`\\b${sym}\\b`).test(app), `${file} App.tsx'ten kullanılıyor (${sym})`);
}
// Çıkarılan dosyalar da makul boyutta kalır
for (const f of ['src/components/ActivityBar.tsx', 'src/services/usePanelActions.ts', 'src/services/useShellListeners.ts', 'src/services/useFileOperations.ts', 'src/services/useWorkspaceOpen.ts', 'src/services/useSaveFile.ts', 'src/services/useTabGroups.ts']) ok(lines(f) <= 400, `${f} ≤ 400 satır`, String(lines(f)));
console.log(fails ? `${fails} başarısız` : 'app-size tamam');
