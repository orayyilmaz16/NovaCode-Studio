// Yerel Git arayüz bağlantıları: oturumsuz panel, uzak eylemlerin kapalı sayılması, geçmiş sayfalama, satır seçimi ve HEAD karşılaştırma kablolaması.
// Vite SSR ile gerçek .ts dosyaları yüklenir; bileşen kaynağı da metin olarak denetlenir. Çalıştırma: node scripts/tests/git-local-ui.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const store = new Map();
    globalThis.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }, setTimeout, clearTimeout };
    globalThis.localStorage = globalThis.window.localStorage;
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    await vite.ssrLoadModule('/src/i18n/uiTextGitLocal.ts');
    Ui.setUiLang('tr');
    const t = Ui.t;
    const Pg = await vite.ssrLoadModule('/src/services/useGitHistoryPages.ts');

    // ---------- Sayfa birleştirme ----------
    const c = (h) => ({ hash: h, author: 'a', when: 'x', subject: 's' });
    ok(Pg.mergeCommitPages([c('a'), c('b')], []).length === 2, 'eski sayfa yokken ilk sayfa aynen döner');
    ok(Pg.mergeCommitPages([c('a'), c('b')], [c('c'), c('d')]).map((x) => x.hash).join('') === 'abcd', 'eski sayfa sona eklenir, sıra korunur');
    ok(Pg.mergeCommitPages([c('a'), c('b')], [c('b'), c('c'), c('c')]).map((x) => x.hash).join('') === 'abc', 'yinelenen karmalar atılır (sayfa kaydığında çift satır olmaz)');
    ok(Pg.HISTORY_PAGE === 100 && Pg.HISTORY_MAX === 20000, 'sayfa boyutu 100, bellek üst sınırı 20000');

    // ---------- Metinler: yeni sözlük, 8 dil, kilit metni uzak işlemlere daraltıldı ----------
    ok(t('gitLocked').includes('Gönder') && !t('gitLocked').includes('commit'), 'gitLocked yalnız uzak işlemleri söyler (commit/değişiklik değil)');
    ok(t('glCompareHead') === 'Git HEAD ile karşılaştır' && t('glStageSel') === 'Seçili satırları sahnele', 'yeni metinler Türkçe çözülür');
    ok(t('glSelCount').includes('{n}') && t('glDiscardConfirm').includes('{n}') && t('glMoreLoaded').includes('{n}'), 'yer tutucular korunur');

    // ---------- Kablolama (kaynak denetimi) ----------
    const panel = read('src/components/GitPanel.tsx');
    ok(!/status\.locked/.test(panel) && !/!auth\.connected \|\|/.test(panel), 'GitPanel artık oturum/kilit durumuna göre ekranı kapatmıyor');
    ok(/const hasRemote = !!status\.hasRemote && auth\.connected/.test(panel), 'uzak eylemler oturum yokken kapalı sayılır (hasRemote oturuma bağlı)');
    ok(/remoteLocked/.test(panel) && /glRemoteNeedsAccount/.test(panel), 'oturum yokken uzak eylem ipucu gösterilir');
    ok(/status\.hasRemote === false && auth\.connected/.test(panel), '"GitHub\'a yayınla" yalnız oturumluyken önerilir');
    ok(/useGitHistoryPages/.test(panel) && /glMore/.test(panel), 'geçmişte "Daha fazla yükle" bağlı');
    const fh = read('src/components/GitFileHistory.tsx');
    ok(/worktree: true/.test(fh) && /glCompareWork/.test(fh) && /<GitFileHistory/.test(panel), 'dosya geçmişinden "güncel dosyayla karşılaştır" bağlı');
    ok(/useHeadCompareRequest/.test(panel) && /ref: 'HEAD', worktree: true/.test(panel), 'gezgin HEAD karşılaştırma isteği panelde işlenir');
    const tree = read('src/components/FileTree.tsx');
    ok(/glCompareHead/.test(tree) && /onFileHistory\?\.\(item, 'head'\)/.test(tree), 'gezgin sağ tık menüsünde "Git HEAD ile karşılaştır"');
    const app = appSource();
    ok(/requestHeadCompare\(rel\)/.test(app) && /mode\?: 'head'/.test(app), 'App.tsx eFileHistory head kipini köprüye iletir');
    ok(require('./_app-src.cjs').appLines() <= 2030, 'App.tsx satır bütçesi aşılmadı', String(require('./_app-src.cjs').appLines()));
    const hunks = read('src/components/DiffHunks.tsx');
    ok(/gitApplyLines/.test(hunks) && /input[\s\S]{0,80}data-line/.test(hunks) && /aria-expanded=\{lineOpen === i\}/.test(hunks), 'satır seçimi: onay kutuları, aria-expanded, gitApplyLines');
    ok(/e\.ctrlKey \|\| e\.metaKey/.test(hunks) && /ArrowDown/.test(hunks) && /Escape/.test(hunks), 'satır seçimi klavyeyle sürülür (Ctrl+Enter, oklar, Esc)');
    ok(/confirm\(t\('glDiscardConfirm'\)/.test(hunks) && !/window\.confirm/.test(hunks), 'geri al (discard) onay ister (ortak onay penceresi, window.confirm yok)');
    const pre = read('electron-preload.cjs');
    ok(/gitApplyLines: \(repoPath, opts\) => ipcRenderer\.invoke\('git:applyLines'/.test(pre) && /gitLog: \(repoPath, limit, all, skip, opts\)/.test(pre), 'preload: gitApplyLines ve gitLog(skip)');
    const types = read('src/types.ts');
    ok(/gitApplyLines:/.test(types) && /worktree\?: boolean/.test(types) && /skip\?: number/.test(types), 'types: gitApplyLines, worktree, skip');
    const main = read('electron/git/git-history.cjs');
    ok(/MAX_SKIP = 20000/.test(main) && /Math\.min\(v, MAX_SKIP\)/.test(main), 'git:log skip üst sınırlı (20000, arayüz bellek sınırıyla aynı)');
    const sec = read('src/services/gitExplain.ts');
    ok(/github-required/.test(sec), 'uzak işlem kilidi hata çevirisi duruyor');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})();
