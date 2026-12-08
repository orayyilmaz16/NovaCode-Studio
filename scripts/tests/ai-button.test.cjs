// Yapay zekâ commit düğmesi testleri: durum mantığı, bileşenin her durumdaki çıktısı (sunucuda render), hata eşlemesi ve
// hareket (CSS) sözleşmesi. Vite SSR ile gerçek .ts/.tsx dosyaları yüklenir; jsdom yoktur, bu yüzden tarayıcıdaki zamanlayıcı
// (onay işareti) yalnız saf işlevden doğrulanır. Çalıştırma: node scripts/tests/ai-button.test.cjs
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
    const S = await vite.ssrLoadModule('/src/services/aiCommitButton.ts');
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    const Scm = await vite.ssrLoadModule('/src/i18n/uiTextScm.ts');
    const Comp = await vite.ssrLoadModule('/src/components/AiCommitButton.tsx');
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const t = Ui.t;

    // ---------- Durum mantığı ----------
    const base = { available: true, busy: false, gitBusy: false, staged: 0, unstaged: 0 };
    const st = (o) => S.aiButtonState({ ...base, ...o });
    ok(st({ staged: 2 }).kind === 'ready' && !st({ staged: 2 }).disabled, 'sahnelenmiş değişiklik var → ready, aktif');
    ok(st({ unstaged: 3 }).kind === 'ready' && !st({ unstaged: 3 }).disabled, 'yalnız sahnelenmemiş değişiklik var → ready, aktif');
    ok(st({ staged: 1, unstaged: 1 }).kind === 'ready', 'ikisi birden → ready');
    ok(st({}).kind === 'empty' && st({}).disabled && st({}).tipKey === 'scmAiNoChanges', 'değişiklik yok → empty, pasif, "değişiklik yok" ipucu');
    ok(st({ available: false, staged: 5 }).kind === 'unavailable' && st({ available: false, staged: 5 }).disabled && st({ available: false }).tipKey === 'scmAiUnavailable', 'arka uç yok → unavailable, pasif (değişiklik olsa bile)');
    ok(st({ busy: true, staged: 1 }).kind === 'busy' && !st({ busy: true, staged: 1 }).disabled && st({ busy: true }).tipKey === 'scmAiCancel', 'üretiyor → busy, düğme AÇIK (durdurmak için), ipucu "durdur"');
    ok(st({ busy: true }).kind === 'busy', 'üretirken değişiklik silinse bile busy kalır (durdurulabilir)');
    ok(st({ gitBusy: true, staged: 1 }).kind === 'blocked' && st({ gitBusy: true, staged: 1 }).disabled, 'başka git işlemi sürüyor → blocked, pasif');
    ok(st({ gitBusy: true }).kind === 'empty', 'değişiklik yokken git meşgulse empty (asıl neden değişiklik yok)');
    ok(st({ available: false, busy: true }).kind === 'unavailable', 'arka uç yokken busy işaretlense bile unavailable');
    // Tüm girdi kombinasyonları: pasif ⇔ (unavailable | empty | blocked); aktif ⇔ (ready | busy)
    let comboOk = true;
    for (const available of [true, false]) for (const busy of [true, false]) for (const gitBusy of [true, false]) for (const staged of [0, 2]) for (const unstaged of [0, 3]) {
      const r = S.aiButtonState({ available, busy, gitBusy, staged, unstaged });
      const passive = ['unavailable', 'empty', 'blocked'].includes(r.kind);
      if (r.disabled !== passive) comboOk = false;
      if (r.hasChanges !== (staged + unstaged > 0)) comboOk = false;
      if (r.kind === 'ready' && !(available && !busy && !gitBusy && staged + unstaged > 0)) comboOk = false;
    }
    ok(comboOk, '32 girdi kombinasyonunda pasif/aktif ve hasChanges tutarlı');

    // ---------- Görsel durum (onay işareti) ----------
    ok(S.aiVisualState('ready', true) === 'done' && S.aiVisualState('empty', true) === 'done', 'onay işareti hazır/boş durumda görünür');
    ok(S.aiVisualState('busy', true) === 'busy', 'yeni üretim başlarsa onay yerine busy gösterilir');
    ok(S.aiVisualState('unavailable', true) === 'unavailable', 'arka uç yoksa onay gösterilmez');
    ok(S.aiVisualState('ready', false) === 'ready', 'flash yoksa durum aynen kalır');
    ok(S.AI_DONE_FLASH_MS >= 800 && S.AI_DONE_FLASH_MS <= 2000, 'onay süresi kısa ve görülebilir (' + S.AI_DONE_FLASH_MS + ' ms)');

    // ---------- Hata eşlemesi ----------
    const errMap = { 'no-changes': 'scmAiNoChanges', 'nothing-staged': 'scmAiNoChanges', 'ollama-down': 'scmAiNoOllama', 'no-model': 'scmAiNoModel', timeout: 'scmAiTimeout', empty: 'scmAiEmpty', 'github-required': 'scmAiFail', 'http-500': 'scmAiFail', failed: 'scmAiFail', undefined: 'scmAiFail' };
    let errOk = true;
    for (const [code, key] of Object.entries(errMap)) if (S.aiErrorKey(code === 'undefined' ? undefined : code) !== key) { errOk = false; console.log('  hatalı:', code); }
    ok(errOk, 'her hata kodu doğru metin anahtarına eşleniyor');
    const SCM = Scm.SCM_TEXT;
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const keys = ['scmAiCommit', 'scmAiCancel', 'scmAiNoChanges', 'scmAiUnavailable', 'scmAiNoOllama', 'scmAiNoModel', 'scmAiTimeout', 'scmAiEmpty', 'scmAiFail', 'scmAiWriting', 'scmAiUsed', 'scmAiOverwrite'];
    ok(keys.every((k) => SCM[k] && langs.every((l) => typeof SCM[k][l] === 'string' && SCM[k][l].length > 0)), 'düğmenin tüm metinleri 8 dilde dolu');

    // ---------- Bileşen çıktısı (her durum) ----------
    const html = (p) => renderToStaticMarkup(React.createElement(Comp.AiCommitButton, { available: true, busy: false, gitBusy: false, staged: 0, unstaged: 0, doneToken: 0, onClick() {}, ...p }));
    const attr = (h, name) => { const m = new RegExp(`${name}="([^"]*)"`).exec(h); return m ? m[1] : null; };
    const has = (h, name) => new RegExp(`(^|[\\s<])${name}(=|\\s|>)`).test(h);
    const ready = html({ staged: 1 });
    ok(attr(ready, 'data-state') === 'ready' && !has(ready, 'disabled'), 'bileşen: değişiklik var → data-state=ready ve disabled değil');
    ok(attr(ready, 'title') === t('scmAiCommit') && attr(ready, 'aria-label') === t('scmAiCommit'), 'bileşen: ready ipucu ve aria-label "AI ile yaz"');
    ok(attr(ready, 'aria-busy') === 'false', 'bileşen: ready aria-busy=false');
    const empty = html({});
    ok(attr(empty, 'data-state') === 'empty' && has(empty, 'disabled') && attr(empty, 'title') === t('scmAiNoChanges'), 'bileşen: değişiklik yok → empty, disabled, "değişiklik yok" ipucu');
    const unavail = html({ available: false, staged: 3 });
    ok(attr(unavail, 'data-state') === 'unavailable' && has(unavail, 'disabled') && attr(unavail, 'title') === t('scmAiUnavailable'), 'bileşen: arka uç yok → unavailable, disabled, açıklayıcı ipucu (ikon kaybolmuyor)');
    const busy = html({ busy: true, staged: 1 });
    ok(attr(busy, 'data-state') === 'busy' && !has(busy, 'disabled') && attr(busy, 'aria-busy') === 'true', 'bileşen: üretiyor → busy, disabled DEĞİL, aria-busy=true');
    ok(attr(busy, 'title') === t('scmAiCancel') && attr(busy, 'aria-label') === t('scmAiCancel'), 'bileşen: busy ipucu ve aria-label "durdur"');
    const blocked = html({ staged: 1, gitBusy: true });
    ok(attr(blocked, 'data-state') === 'blocked' && has(blocked, 'disabled'), 'bileşen: git meşgul → blocked, disabled');
    for (const [name, h] of Object.entries({ ready, empty, unavail, busy, blocked })) {
      ok((h.match(/class="ai-icon /g) || []).length === 3 && h.includes('ai-icon-spark') && h.includes('ai-icon-stop') && h.includes('ai-icon-done'), `bileşen (${name}): üç simge katmanı (parıltı, durdur, onay) var`);
      ok(h.includes('type="button"') && h.includes('ai-commit-btn') && h.includes('motion-press'), `bileşen (${name}): type=button (formu göndermez), ai-commit-btn ve motion-press`);
      ok((h.match(/<span class="ai-icon[^"]*" aria-hidden="true"/g) || []).length === 3, `bileşen (${name}): üç simge katmanı ekran okuyucudan gizli (ad yalnız aria-label'dan gelir)`);
    }

    // ---------- Hareket (CSS) sözleşmesi ----------
    const css = read('src/style.css');
    const marker = css.indexOf('/* ---- Yapay zekâ commit düğmesi');
    ok(marker > 0, 'CSS: yapay zekâ düğmesi bloğu var');
    // Blok bir sonraki bölüm başlığında biter (sonradan eklenen başka bölümler bu sözleşmeye dahil değil)
    const afterMarker = css.slice(marker + 10);
    const nextSection = afterMarker.search(/\n\/\* ---- /);
    const block = nextSection < 0 ? css.slice(marker) : css.slice(marker, marker + 10 + nextSection);
    ok(/--dur-loop:\s*\d+ms/.test(css.slice(0, marker)), 'CSS: --dur-loop jetonu :root içinde tanımlı');
    ok(!/\b\d+(\.\d+)?ms\b/.test(block) && !/\b\d+(\.\d+)?s\b(?![a-z-])/.test(block.replace(/rgba?\([^)]*\)/g, '')), 'CSS: blokta sabit süre (ms/s) yok, yalnız jetonlar');
    ok(!/cubic-bezier\(/.test(block), 'CSS: blokta sabit eğri yok, yalnız jetonlar');
    ok(/var\(--dur-loop\)/.test(block) && /var\(--dur-enter\)/.test(block) && /var\(--dur-base\)/.test(block) && /var\(--ease-spring\)/.test(block), 'CSS: loop/enter/base süreleri ve spring eğrisi jetonla kullanılıyor');
    const kfs = [...block.matchAll(/@keyframes (\w+) \{([\s\S]*?)\n?\}\s*(?=\n|$)/g)];
    const kfNames = kfs.map((m) => m[1]);
    ok(['aiReadyPop', 'aiThink', 'aiDonePop', 'aiPulse'].every((n) => kfNames.includes(n)), 'CSS: dört animasyon tanımlı (' + kfNames.join(', ') + ')');
    let propsOk = true;
    for (const m of kfs) {
      const props = [...m[2].matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]).filter((p) => !['from', 'to'].includes(p));
      if (props.some((p) => !['transform', 'opacity'].includes(p))) { propsOk = false; console.log('  izinsiz özellik:', m[1], props.join(',')); }
    }
    ok(propsOk, 'CSS: animasyonlar yalnız transform ve opacity kullanıyor (yerleşim kaymaz)');
    ok(!/translateX|inset-inline|margin-left|left:|right:/.test(block), 'CSS: yatay kayma yok (RTL güvenli)');
    ok(/prefers-reduced-motion:\s*reduce[\s\S]*animation-iteration-count:\s*1 !important/.test(css) && /data-motion="off"\][\s\S]*?animation-iteration-count:\s*1 !important/.test(css), 'CSS: azaltılmış hareket ve "animasyonlar kapalı" kuralları sonsuz döngüleri durduruyor');
    ok(/\.ai-commit-btn\[data-state="busy"\]:focus-visible/.test(block) && /\.ai-commit-btn\[data-state="ready"\]:focus-visible/.test(block), 'CSS: hover ile gelen görünüm klavye odağında da aynı (focus-visible)');
    ok(!/\.ai-commit-btn\[data-state="ready"\][^{]*\{[^}]*animation:[^}]*\bboth\b/.test(block), 'CSS: ready girişi "both" kullanmıyor (basma geri bildirimi ezilmez)');
    // Bileşenin kullandığı sınıfların hepsi CSS'te tanımlı
    const compSrc = read('src/components/AiCommitButton.tsx');
    ok(['ai-commit-btn', 'ai-icon-spark', 'ai-icon-stop', 'ai-icon-done'].every((c) => block.includes('.' + c) && compSrc.includes(c)), 'CSS ↔ bileşen: sınıflar iki tarafta da var');
    ok(block.includes('.ai-field[data-writing="true"]') && read('src/components/GitPanel.tsx').includes('ai-field') && read('src/components/GitPanel.tsx').includes('data-writing={aiBusy}'), 'mesaj kutusu: yazarken sönükleşme sınıfı ve öznitelik bağlı');

    // ---------- Panel bağlantısı ----------
    const panel = read('src/components/GitPanel.tsx');
    ok(panel.includes("import { AiCommitButton } from './AiCommitButton'") && /<AiCommitButton[\s\S]*?staged=\{staged\.length\}[\s\S]*?unstaged=\{unstaged\.length\}[\s\S]*?doneToken=\{aiDone\}/.test(panel), 'panel: bileşen staged/unstaged/doneToken ile bağlı');
    ok(panel.includes('setAiDone((n) => n + 1)') && panel.includes('aiErrorKey(r.error)'), 'panel: başarıda onay tetiklenir, hatalar saf eşlemeden gelir');
    ok(!/<Sparkles/.test(panel), 'panel: eski satır içi düğme kalmadı');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm yapay zekâ düğmesi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
