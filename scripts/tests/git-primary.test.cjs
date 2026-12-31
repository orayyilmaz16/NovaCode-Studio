// Git ana düğmesi ("akıllı düğme") testleri: karar tablosu (tüm girdi kombinasyonları), gerçek akış, bileşen çıktısı, CSS ve panel bağlantısı.
// Vite SSR ile gerçek .ts/.tsx dosyaları yüklenir. Çalıştırma: node scripts/tests/git-primary.test.cjs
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
    const S = await vite.ssrLoadModule('/src/services/gitPrimaryAction.ts');
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    await vite.ssrLoadModule('/src/i18n/uiTextTheme.ts');
    const Scm = await vite.ssrLoadModule('/src/i18n/uiTextScm.ts');
    const Comp = await vite.ssrLoadModule('/src/components/GitPrimaryButton.tsx');
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const t = Ui.t;

    const base = { staged: 0, unstaged: 0, conflicts: 0, merging: false, hasMessage: false, hasRemote: true, hasUpstream: true, detached: false, hasBranch: true, ahead: 0, behind: 0 };
    const pa = (o) => S.primaryAction({ ...base, ...o });

    // ---------- Gerçek akış: commit → yayınla → gönder ----------
    const s1 = pa({ unstaged: 2, hasUpstream: false, hasMessage: true });
    ok(s1.kind === 'commit' && !s1.disabled && s1.suffix === ' (2)', 'değişiklik + mesaj var → Commit (2), aktif');
    ok(pa({ unstaged: 2, hasUpstream: false }).kind === 'commit' && pa({ unstaged: 2, hasUpstream: false }).disabled, 'değişiklik var ama mesaj yok → Commit pasif (yayınla/gönder önerilmez)');
    ok(pa({ staged: 3, unstaged: 1, hasMessage: true }).suffix === ' (3)', 'sahnelenmiş varsa sayı sahnelenenler (3)');
    const s2 = pa({ hasUpstream: false });
    ok(s2.kind === 'publish' && !s2.disabled && s2.labelKey === 'scmPublishBranch' && s2.tipKey === 'scmPublishBranchTip', 'commit sonrası, dal yayınlanmamış → "Dalı yayınla", aktif');
    ok(pa({ hasUpstream: false, hasMessage: true }).kind === 'publish', 'commit sonrası mesaj kutusu dolu kalsa da yayınla gösterilir (commit edilecek bir şey yok)');
    const s3 = pa({ hasUpstream: true, ahead: 1 });
    ok(s3.kind === 'push' && s3.suffix === ' ↑1' && s3.labelKey === 'scmPrimaryPush' && s3.tipKey === 'gitPush', 'yayınlanmış dalda 1 commit önde → "Gönder ↑1"');
    ok(pa({ ahead: 3 }).suffix === ' ↑3', 'önde 3 → ↑3');
    const s4 = pa({ behind: 2 });
    ok(s4.kind === 'pull' && s4.suffix === ' ↓2' && s4.tipKey === 'gitPull', 'yalnız geride → "Çek ↓2"');
    const s5 = pa({ ahead: 1, behind: 2 });
    ok(s5.kind === 'sync' && s5.suffix === ' ↑1 ↓2' && s5.tipKey === 'gitSync', 'hem önde hem geride → "Eşzamanla ↑1 ↓2"');
    const s6 = pa({});
    ok(s6.kind === 'commit' && s6.disabled && s6.suffix === ' (0)', 'her şey güncel, değişiklik yok → pasif Commit (0)');
    // Akış: bekleyen iş bitince sıradaki adıma geçer
    const flow = [
      pa({ unstaged: 1, hasMessage: true, hasUpstream: false }).kind, // yazıyor
      pa({ hasUpstream: false }).kind, // commit atıldı
      pa({ hasUpstream: true, ahead: 0 }).kind, // yayınlandı
      pa({ unstaged: 1, hasMessage: true, hasUpstream: true }).kind, // yeni değişiklik
      pa({ hasUpstream: true, ahead: 1 }).kind, // commit atıldı
      pa({ hasUpstream: true, ahead: 0 }).kind // gönderildi
    ];
    ok(flow.join('>') === 'commit>publish>commit>commit>push>commit', 'akış: commit > yayınla > (güncel) > commit > gönder > (güncel): ' + flow.join('>'));

    // ---------- Bekleyen iş varken başka eylem önerilmez ----------
    ok(pa({ unstaged: 1, ahead: 2, behind: 1 }).kind === 'commit', 'değişiklik varken önde/geride olsa da Commit kalır');
    ok(pa({ conflicts: 1, ahead: 2 }).kind === 'commit' && pa({ conflicts: 1, ahead: 2 }).disabled, 'çakışma varken Commit (pasif); gönder önerilmez');
    ok(pa({ merging: true, ahead: 2 }).kind === 'commit', 'birleştirme sürerken Commit kalır');
    ok(pa({ hasRemote: false, hasUpstream: false }).kind === 'commit', 'uzak depo yoksa yayınla önerilmez');
    ok(pa({ detached: true, hasUpstream: false, ahead: 1 }).kind === 'commit', 'ayrık HEAD\'de yayınla/gönder önerilmez');
    ok(pa({ hasUpstream: false, hasBranch: false }).kind === 'commit', 'dal adı yoksa yayınla önerilmez');
    ok(pa({ conflicts: 2, unstaged: 0, staged: 0, hasMessage: true }).disabled, 'çakışma varken mesaj olsa da Commit pasif (sahnelemeden commit kapalı)');

    // ---------- Tüm kombinasyonlar (2048) ----------
    let n = 0; let bad = 0;
    const B = [false, true];
    for (const staged of [0, 2]) for (const unstaged of [0, 3]) for (const conflicts of [0, 1]) for (const merging of B) for (const hasMessage of B) for (const hasRemote of B) for (const hasUpstream of B) for (const detached of B) for (const hasBranch of B) for (const ahead of [0, 2]) for (const behind of [0, 3]) {
      const i = { staged, unstaged, conflicts, merging, hasMessage, hasRemote, hasUpstream, detached, hasBranch, ahead, behind };
      const r = S.primaryAction(i);
      n++;
      const pending = staged + unstaged > 0 || conflicts > 0 || merging || !hasRemote || detached;
      const canSmart = staged === 0 && unstaged > 0 && conflicts === 0;
      let wantKind = 'commit';
      if (!pending) {
        if (!hasUpstream) wantKind = hasBranch ? 'publish' : 'commit';
        else if (ahead > 0 && behind > 0) wantKind = 'sync';
        else if (ahead > 0) wantKind = 'push';
        else if (behind > 0) wantKind = 'pull';
      }
      const wantDisabledCommit = !(hasMessage && (staged > 0 || canSmart));
      const fine =
        r.kind === wantKind &&
        (r.kind === 'commit' ? r.disabled === wantDisabledCommit : r.disabled === false) &&
        (r.kind !== 'push' || r.suffix === ` ↑${ahead}`) &&
        (r.kind !== 'pull' || r.suffix === ` ↓${behind}`) &&
        (r.kind !== 'sync' || r.suffix === ` ↑${ahead} ↓${behind}`) &&
        (r.kind !== 'publish' || r.suffix === '');
      if (!fine) { bad++; if (bad <= 3) console.log('  hatalı:', JSON.stringify(i), '→', r.kind, r.disabled); }
    }
    ok(n === 2048 && bad === 0, `${n} girdi kombinasyonunun hepsinde karar kuralları tutuyor (hatalı: ${bad})`);

    // ---------- Meşgul eşlemesi ----------
    ok(S.isPrimaryBusy('commit', 'commit') && S.isPrimaryBusy('publish', 'publish-branch') && S.isPrimaryBusy('push', 'push') && S.isPrimaryBusy('pull', 'pull') && S.isPrimaryBusy('sync', 'sync'), 'her eylem kendi meşgul etiketiyle dönen simge gösterir');
    ok(S.isPrimaryBusy('commit', 'push') && S.isPrimaryBusy('commit', 'sync'), 'commit + gönder/eşzamanla zincirinde ana düğme dönmeye devam eder');
    ok(!S.isPrimaryBusy('push', 'pull') && !S.isPrimaryBusy('publish', 'commit') && !S.isPrimaryBusy('commit', null) && !S.isPrimaryBusy('commit', 'stage'), 'başka eylemin meşgulü bu düğmeyi döndürmez');

    // ---------- Metinler ----------
    const SCM = Scm.SCM_TEXT;
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    ok(['scmPrimaryPush', 'scmPrimaryPull', 'scmPrimarySync', 'scmPublishBranch', 'scmPublishBranchTip'].every((k) => SCM[k] && langs.every((l) => typeof SCM[k][l] === 'string' && SCM[k][l].length > 0)), 'ana düğme metinleri 8 dilde dolu');
    ok(['gitCommit', 'gitPush', 'gitPull', 'gitSync'].every((k) => typeof t(k) === 'string' && t(k) !== k), 'commit/push/pull/sync metin anahtarları çözümleniyor');

    // ---------- Bileşen çıktısı ----------
    const html = (st, extra = {}) => renderToStaticMarkup(React.createElement(Comp.GitPrimaryButton, { state: st, working: false, otherBusy: false, onClick() {}, ...extra }));
    const attr = (h, name) => { const m = new RegExp(`${name}="([^"]*)"`).exec(h); return m ? m[1] : null; };
    const has = (h, name) => new RegExp(`(^|[\\s<])${name}(=|\\s|>)`).test(h);
    const rows = [['commit', s1], ['publish', s2], ['push', s3], ['pull', s4], ['sync', s5]];
    for (const [kind, st] of rows) {
      const h = html(st);
      const label = `${t(st.labelKey)}${st.suffix}`;
      ok(attr(h, 'data-kind') === kind, `bileşen (${kind}): data-kind`);
      ok(attr(h, 'type') === (kind === 'commit' ? 'submit' : 'button'), `bileşen (${kind}): type=${kind === 'commit' ? 'submit (formu gönderir)' : 'button (form göndermez)'}`);
      ok(attr(h, 'aria-label') === label && h.includes(`>${label}<`), `bileşen (${kind}): görünen metin ve aria-label "${label}"`);
      ok(!has(h, 'disabled') && attr(h, 'aria-busy') === 'false', `bileşen (${kind}): aktif ve meşgul değil`);
      ok(attr(h, 'title') === t(st.tipKey), `bileşen (${kind}): ipucu eylemin kendi metni`);
      ok(h.includes('git-primary-in') && h.includes('git-primary') && h.includes('motion-press'), `bileşen (${kind}): geçiş ve basma sınıfları`);
    }
    ok(has(html(s6), 'disabled') && attr(html(s6), 'type') === 'submit', 'bileşen: pasif Commit (0) disabled');
    ok(has(html(s2, { otherBusy: true }), 'disabled'), 'bileşen: başka işlem sürerken eylem pasif');
    const w = html(s3, { working: true });
    ok(attr(w, 'aria-busy') === 'true' && w.includes('animate-spin'), 'bileşen: çalışırken aria-busy=true ve dönen simge');
    ok(html(s3, { title: 'özel ipucu' }).includes('title="özel ipucu"'), 'bileşen: özel ipucu (akıllı commit) verilebilir');
    ok(attr(html(s1), 'title') === t('gitCommit'), 'bileşen: commit varsayılan ipucu');

    // ---------- CSS ----------
    const css = read('src/style.css');
    const i0 = css.indexOf('/* ---- Git ana düğmesi');
    ok(i0 > 0, 'CSS: ana düğme bloğu var');
    const block = css.slice(i0);
    ok(/\.git-primary-in \{ animation: gitPrimaryIn var\(--dur-base\) var\(--ease-out-soft\) backwards; \}/.test(block), 'CSS: geçiş jetonlarla ve backwards dolguyla (basma geri bildirimi ezilmez)');
    ok(!/\b\d+(\.\d+)?ms\b/.test(block) && !/cubic-bezier\(/.test(block), 'CSS: sabit süre ve eğri yok');
    const kf = /@keyframes gitPrimaryIn \{([\s\S]*?)\}\s*\}/.exec(block);
    const props = kf ? [...kf[1].matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]).filter((p) => !['from', 'to'].includes(p)) : ['?'];
    ok(props.length > 0 && props.every((p) => ['opacity', 'transform'].includes(p)), 'CSS: animasyon yalnız opacity ve transform (' + props.join(',') + ')');
    ok(/prefers-reduced-motion:\s*reduce[\s\S]*animation-duration:\s*0\.01ms !important/.test(css), 'CSS: azaltılmış hareket kuralı animasyonu da kapatıyor');

    // ---------- Panel bağlantısı ----------
    const panel = read('src/components/GitPanel.tsx');
    ok(/import \{ GitPrimaryButton \} from '\.\/GitPrimaryButton'/.test(panel) && /<GitPrimaryButton[\s\S]*?state=\{primary\}[\s\S]*?working=\{isPrimaryBusy\(primary\.kind, busy\)\}[\s\S]*?otherBusy=\{isBusy\}/.test(panel), 'panel: akıllı düğme bağlı (state, working, otherBusy)');
    ok(/const primary = primaryAction\(\{[\s\S]*?staged: staged\.length,[\s\S]*?hasUpstream: !!status\.hasUpstream,[\s\S]*?ahead: status\.ahead \?\? 0,[\s\S]*?behind: status\.behind \?\? 0/.test(panel), 'panel: karar girdileri durumdan (sahne, yukarı akış, önde/geride) besleniyor');
    ok(/case 'publish': await doPublishBranch\(\)/.test(panel) && /case 'push': await pushGuarded\(\)/.test(panel) && /case 'pull': await run\('pull'/.test(panel) && /case 'sync': await run\('sync'/.test(panel), 'panel: dört eylem de doğru işlevi çağırıyor');
    ok(!/<span>\s*\{t\('gitCommit'\)\} \(\{staged\.length > 0/.test(panel), 'panel: eski sabit "Commit (N)" düğmesi kalmadı');
    ok(/void doCommit\(\)/.test(panel) && /onSubmit=\{\(e\) => void doCommit\(e\)\}/.test(panel), 'panel: Ctrl+Enter ve form gönderimi hâlâ yalnız commit atar (düğme dönüşse de yanlışlıkla gönderme yapmaz)');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm Git ana düğmesi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
