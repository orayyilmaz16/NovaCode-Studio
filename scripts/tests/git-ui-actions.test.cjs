// Git panelindeki yeni eylemlerin (dalı yayınla, görünür merge, revert, cherry-pick) arayüz bağlantısı, hata iletileri ve 8 dil testi.
// Vite SSR ile gerçek .ts dosyaları yüklenir; panel bileşeni (GitHub girişi, çok sayıda kanca) sunucuda çizilmez, bu yüzden bağlantı
// kaynak üzerinden denetlenir. Çalıştırma: node scripts/tests/git-ui-actions.test.cjs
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
    const Ex = await vite.ssrLoadModule('/src/services/gitExplain.ts');
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    const Scm = await vite.ssrLoadModule('/src/i18n/uiTextScm.ts');
    const t = Ui.t;

    // ---------- Hata iletileri: ham kod yerine okunur metin ----------
    const codeToKey = {
      detached: 'scmGitDetached', dirty: 'scmGitDirty', conflict: 'scmGitConflictAborted', empty: 'scmGitEmptyPick',
      'merge-commit': 'scmGitMergeCommit', 'operation-in-progress': 'scmGitOpInProgress', 'no-commits': 'scmGitNoCommits',
      'no-remote': 'gitNoRemote', 'invalid-ref': 'gitFailed', 'invalid-branch': 'gitFailed',
      conflicts: 'scmCommitAllConflicts', 'has-staged': 'scmCommitAllHasStaged', 'nothing-to-commit': 'scmCommitAllNothing', 'trust-required': 'scmHunkTrust'
    };
    let mapOk = true;
    for (const [code, key] of Object.entries(codeToKey)) {
      const got = Ex.explainGit({ stderr: code });
      if (got !== t(key) || got === code) { mapOk = false; console.log('  hatalı eşleme:', code, '→', got); }
    }
    ok(mapOk, 'her yeni hata kodu okunur ve çevrilmiş metne eşleniyor (ham kod kullanıcıya gösterilmez)');
    ok(Ex.explainGit({ stderr: 'fatal: bir git iletisi' }) === 'fatal: bir git iletisi', 'bilinmeyen kısa git iletisi aynen gösterilir (eski davranış korundu)');
    ok(Ex.explainGit({ stderr: '' }) === t('gitFailed') && Ex.explainGit({}) === t('gitFailed'), 'boş hata → genel hata metni');

    // ---------- 8 dil ----------
    const SCM = Scm.SCM_TEXT;
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const keys = ['scmPublishBranch', 'scmPublishBranchTip', 'scmPublishDone', 'scmRevert', 'scmRevertTip', 'scmRevertConfirm', 'scmRevertDone', 'scmCherryPick', 'scmCherryPickTip', 'scmCherryConfirm', 'scmCherryDone', 'scmGitDetached', 'scmGitDirty', 'scmGitConflictAborted', 'scmGitEmptyPick', 'scmGitMergeCommit', 'scmGitOpInProgress', 'scmGitNoCommits'];
    ok(keys.every((k) => SCM[k] && langs.every((l) => typeof SCM[k][l] === 'string' && SCM[k][l].length > 0)), `${keys.length} yeni metin 8 dilde dolu`);
    const ph = (k) => (SCM[k].tr.match(/\{\w+\}/g) || []).sort().join(',');
    ok(['scmRevertConfirm', 'scmCherryConfirm'].every((k) => langs.every((l) => (SCM[k][l].match(/\{\w+\}/g) || []).sort().join(',') === ph(k))), 'onay metinlerinde {s}/{b} yer tutucuları her dilde aynı');
    ok(langs.every((l) => !/\{[a-z]\}/.test(SCM.scmGitDirty[l]) && !/\{[a-z]\}/.test(SCM.scmPublishBranch[l])), 'yer tutucusuz metinlerde kalıntı yok');

    // ---------- Panel bağlantısı (kaynak) ----------
    const panel = read('src/components/GitPanel.tsx');
    ok(/const canPublishBranch = hasRemote === true && !status\.hasUpstream && !status\.detached && !!status\.branch;/.test(panel), 'yayınla koşulu: uzak var, yukarı akış yok, ayrık HEAD değil, dal adı var');
    ok(/\{canPublishBranch && primary\.kind !== 'publish' && \([\s\S]*?doPublishBranch\(\)[\s\S]*?t\('scmPublishBranch'\)/.test(panel), 'dal bölümünde "Dalı yayınla" düğmesi canPublishBranch ile görünür (ana düğme zaten yayınla ise tekrarlanmaz)');
    ok(/label: t\('scmPublishBranch'\)[^\n]*disabled: !canPublishBranch/.test(panel), '⋯ menüsünde "Dalı yayınla" öğesi, yayınlanmışsa pasif');
    ok(/title=\{t\('scmMerge'\)\}[^\n]*onClick=\{\(\) => onPicker\('merge'\)\}/.test(panel), 'merge, dal bölümünde görünür simge düğmesi olarak eklendi (yalnız ⋯ menüsünde gizli değil)');
    ok(/api\.gitPublishBranch\(repo\)/.test(panel) && /api\.gitRevert\(repo, c\.hash, \{ keepConflicts: true \}\)/.test(panel) && /api\.gitCherryPick\(repo, c\.hash, \{ keepConflicts: true \}\)/.test(panel), 'üç eylem ilgili IPC işlevlerini çağırıyor');
    ok(/await confirm\(confirmText\)/.test(panel) && !/window\.confirm/.test(panel) && /scmRevertConfirm/.test(panel) && /scmCherryConfirm/.test(panel), 'revert ve cherry-pick onay ister (commit konusu ve dal adıyla)');
    ok(/const trackedDirty = files\.some\(\(f\) => !f\.untracked\)/.test(panel) && /const opOff = isBusy \|\| isMerge \|\| trackedDirty;/.test(panel), 'revert/cherry-pick baştan pasif: meşgul, birleştirme commit\'i ya da takip edilen dosyada değişiklik');
    ok(/const isMerge = \(c\?\.parents\?\.length \?\? 0\) > 1;/.test(panel), 'birleştirme commit\'i parents sayısından anlaşılıyor');
    ok(/\{commitFileRows\(h\)\}/.test(panel) && /const commitFileRows = /.test(panel), 'dosya satırları çıkarıldı ve eylem satırının altında gösteriliyor');
    ok(!/renderFilesLegacy|data-unused-marker/.test(panel), 'geçici/artık kod kalmadı');

    // ---------- IPC zinciri: ana süreç ↔ preload ↔ tipler ----------
    const main = read('electron/git/git.cjs');
    const preload = read('electron-preload.cjs');
    const types = read('src/types.ts');
    const chans = [['git:publishBranch', 'gitPublishBranch'], ['git:revert', 'gitRevert'], ['git:cherryPick', 'gitCherryPick']];
    ok(chans.every(([c]) => main.includes(`ipcMain.handle('${c}'`)), 'ana süreçte üç kanal kayıtlı');
    ok(chans.every(([c, f]) => preload.includes(`${f}: (`) && preload.includes(`'${c}'`)), 'preload üç işlevi dışa açıyor');
    ok(chans.every(([, f]) => new RegExp(`${f}: \\(repoPath: string`).test(types)), 'tip tanımları üç işlevi içeriyor');
    ok(/guard\(async \(repoPath\) => \{[\s\S]*?'git:publishBranch'|ipcMain\.handle\('git:publishBranch', guard\(/.test(main) && /ipcMain\.handle\('git:revert', guard\(/.test(main) && /ipcMain\.handle\('git:cherryPick', guard\(/.test(main), 'üç kanal da guard() ile (GitHub kilidi ve yol doğrulaması) sarılı');
    ok(/'--no-edit', full\.stdout\]/.test(main) && /\['cherry-pick', '-x', full\.stdout\]/.test(main), 'revert/cherry-pick tam (çözümlenmiş) hash ile çağrılıyor, kullanıcı girdisi doğrudan git\'e gitmiyor');
    ok(!/'rebase'|'reset', '--hard'|'--force'|'-f'\]/.test(main.slice(main.indexOf('Dalı yayınla'), main.indexOf('Uzak depo: push'))), 'yeni kodda rebase / reset --hard / force yok (geçmiş yeniden yazılmaz)');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm Git arayüz eylemi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
