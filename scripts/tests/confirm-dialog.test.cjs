// Uygulama içi onay penceresi (window.confirm yerine): src/components/ConfirmDialog.tsx + taşınan çağrılar + 8 dil.
// Çalıştırma: node scripts/tests/confirm-dialog.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const U = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    U.setUiLang('tr');
    const { ConfirmDialog } = await vite.ssrLoadModule('/src/components/ConfirmDialog.tsx');
    const html = renderToStaticMarkup(React.createElement(ConfirmDialog, { message: 'Silinsin mi?\n<b>x</b>', danger: true, onResult: () => {} }));
    ok(/role="alertdialog"/.test(html) && /aria-modal="true"/.test(html) && /aria-labelledby=/.test(html) && /aria-describedby=/.test(html), 'alertdialog + aria-modal + başlık/açıklama bağı');
    ok(!/role="(status|alert)"/.test(html), 'canlı bölge (status/alert) yok');
    ok(/Onay gerekli/.test(html) && /Onayla/.test(html) && /Vazgeç/.test(html), 'varsayılan Türkçe metinler');
    ok(/&lt;b&gt;x&lt;\/b&gt;/.test(html) && !/<b>x/.test(html), 'mesaj düz metin (HTML basılmaz)');
    ok(/data-autofocus[^>]*>Vazgeç/.test(html), 'varsayılan odak Vazgeç düğmesinde (yıkıcı işlem yanlışlıkla onaylanmaz)');
    ok(/bg-rose-600/.test(html), 'danger: onay düğmesi uyarı renginde');
    const html2 = renderToStaticMarkup(React.createElement(ConfirmDialog, { message: 'm', confirmLabel: 'Evet', cancelLabel: 'Hayır', onResult: () => {} }));
    ok(/>Evet</.test(html2) && />Hayır</.test(html2) && !/bg-rose-600/.test(html2), 'özel etiketler, danger yok');

    const src = rd('src/components/ConfirmDialog.tsx');
    ok(/useFocusTrap\(ref, true, \(\) => onResult\(false\)\)/.test(src), 'odak tuzağı + Esc = vazgeç + odak geri verme (useFocusTrap)');
    ok(/cur\.current\?\.\(false\)/.test(src), 'bileşen kapanınca / yeni soru gelince bekleyen soru vazgeç sayılır');
    ok(!/dangerouslySetInnerHTML|window\.confirm\(/.test(src), 'HTML basmaz, window.confirm kullanmaz');

    // Bu alanın dosyaları window.confirm kullanmaz, ortak bileşene taşındı
    for (const f of ['PromptLibrary', 'SaveAsTemplate', 'SettingsPage', 'ThinkingMenu', 'TimelinePanel']) {
      const c = rd(`src/components/${f}.tsx`);
      ok(!/window\.confirm\(/.test(c) && /useConfirm\(\)/.test(c) && /\{dialog\}/.test(c), `${f}: onay uygulama içi pencereden`);
    }
    // Bileşenli dosyalar: useConfirm + {dialog}; düz servisler: ortak köprü (window.confirm yok, onaysız yıkıcı işlem yok)
    for (const f of ['AgentCommitBar', 'BranchPicker']) {
      const c = rd(`src/components/${f}.tsx`);
      ok(!/window\.confirm\(/.test(c) && /useConfirm\(\)/.test(c) && /\{dialog\}/.test(c), `${f}: onay uygulama içi pencereden`);
    }
    for (const f of ['src/services/tasks.ts', 'src/services/testRunStore.ts', 'src/services/useDevContainer.ts', 'src/services/fileOps.ts', 'src/services/useFileOperations.ts', 'src/components/FileTree.tsx', 'src/components/SearchPanel.tsx']) {
      ok(!/window\.confirm\(/.test(rd(f)), `${f}: window.confirm yok`);
    }
    for (const f of ['src/services/tasks.ts', 'src/services/testRunStore.ts', 'src/services/useDevContainer.ts', 'src/services/useFileOperations.ts', 'src/components/FileTree.tsx', 'src/components/SearchPanel.tsx']) {
      ok(/askConfirm\(/.test(rd(f)) && /confirmBridge/.test(rd(f)), `${f}: onay köprüsünden (askConfirm)`);
    }
    ok(/<ConfirmHost \/>/.test(rd('src/components/HelpLayer.tsx')) && /setConfirmHandler\(confirm\)/.test(rd('src/components/ConfirmHost.tsx')), 'ConfirmHost kökte (HelpLayer) köprüyü bağlar');
    const B = await vite.ssrLoadModule('/src/services/confirmBridge.ts');
    ok((await B.askConfirm('x')) === false, 'işleyici yokken onay VERİLMEZ (güvenli varsayılan)');
    const seen = [];
    const off = B.setConfirmHandler(async (m, o) => { seen.push([m, !!(o && o.danger)]); return true; });
    ok((await B.askConfirm('sil?', { danger: true })) === true && seen[0][0] === 'sil?' && seen[0][1] === true, 'işleyici varken soru iletilir');
    off();
    ok((await B.askConfirm('x')) === false, 'kayıt kaldırılınca yine onay verilmez');
    const offOld = B.setConfirmHandler(async () => true); const offNew = B.setConfirmHandler(async () => false);
    offOld(); ok((await B.askConfirm('x')) === false, 'eski kaydı kaldırmak yeni işleyiciyi silmez'); offNew();
    ok(/!pending && box\.current/.test(rd('src/components/PromptLibrary.tsx')) && /e\.key === 'Escape' && !pending/.test(rd('src/components/PromptLibrary.tsx')), 'PromptLibrary: onay açıkken açılır pencere dış tık/Esc ile kapanmaz');

    // 8 dil
    for (const k of ['aipConfirmTitle', 'aipConfirmOk', 'aipConfirmCancel']) {
      const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
      const m = await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts');
      ok(langs.every((l) => typeof m.AIP_TEXT[k][l] === 'string' && m.AIP_TEXT[k][l].length > 0), `${k}: 8 dil dolu`);
    }
  } finally { await vite.close(); }
  console.log(fails ? `${fails} test başarısız` : 'confirm-dialog testleri geçti');
  process.exit(fails ? 1 : 0);
})();
