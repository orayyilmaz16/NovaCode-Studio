// Toplu yeniden düzenleme tarifleri (G35): .nova/recipes doğrulama, yerleşikler, önizleme akışına uyum, güvenlik, arayüz, 8 dil. Çalıştırma: node scripts/tests/recipes.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const R = require(path.join(root, 'electron/workspace/recipes.cjs'));
const S = require(path.join(root, 'electron/workspace/search.cjs'));
(async () => {
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-rc-')));
  const dir = path.join(tmp, '.nova', 'recipes'); fs.mkdirSync(dir, { recursive: true });
  const w = (n, o) => fs.writeFileSync(path.join(dir, n), typeof o === 'string' ? o : JSON.stringify(o));
  w('a-tarif.json', { name: 'Log temizle', description: 'console.log sil', search: { query: 'console\\.log\\(.*\\);?', replacement: '', regex: true, include: 'src/**/*.js', exclude: 'vendor/**' } });
  w('b-ajan.json', { name: 'Ajan işi', prompt: 'Her X için Y yap.' });
  w('c-bozuk.json', '{bozuk');
  w('d-bos.json', { name: 'x', search: { query: '', replacement: 'y' } });
  w('e-kaçış.json', { name: 'kapsam', search: { query: 'a', replacement: 'b', include: '../dışarı/**', exclude: 'C:/Windows' } });
  w('f-ikisi.json', { name: 'çift', search: { query: 'a', replacement: 'b' }, prompt: 'p' });
  w('g-buyuk.json', JSON.stringify({ name: 'x', prompt: 'a'.repeat(9000) }));
  w('h-tur.json', { name: 'tür', search: { query: 5, replacement: 'b' } });
  w('i-kontrol.json', { name: 'ad\u202eters\u0007', prompt: 'ok' });
  fs.writeFileSync(path.join(dir, 'ihmal.txt'), 'json değil');
  const l = R.load(tmp);
  ok(l.recipes.length === 4 && l.errors === 5, 'geçerli 4 tarif okunur, 5 geçersiz (bozuk/boş/çift tür/büyük/tür hatası) atlanır', JSON.stringify([l.recipes.length, l.errors]));
  const a = l.recipes.find((r) => r.id === 'file:a-tarif.json');
  ok(a.kind === 'search' && a.search.regex === true && a.search.caseSensitive === false && a.search.include === 'src/**/*.js' && a.search.exclude === 'vendor/**', 'arama tarifi alanları doğru okunur (varsayılan boolean false)');
  const e = R.normalize({ name: 'k', search: { query: 'a', replacement: 'b', include: '../dışarı/**', exclude: 'C:/Windows' } }, 'f');
  ok(e.search.include === '' && e.search.exclude === '', 'kök dışına işaret eden kapsam (.., mutlak, sürücü) boşaltılır');
  ok(!/[\u202e\u0007]/.test(l.recipes.find((r) => r.id === 'file:i-kontrol.json').name), 'ad bidi/denetim karakterlerinden arındırılır');
  ok(R.load(path.join(tmp, 'yok')).recipes.length === 0 && R.load('').errors === 0 && R.load(null).recipes.length === 0, 'tarif klasörü/kök yoksa boş döner');
  // klasör bağlantısı kaçışı
  const out = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-rc-out-'))); fs.writeFileSync(path.join(out, 'x.json'), JSON.stringify({ name: 'dış', prompt: 'p' }));
  const tmp2 = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-rc2-'))); fs.mkdirSync(path.join(tmp2, '.nova'));
  let linked = true; try { fs.symlinkSync(out, path.join(tmp2, '.nova', 'recipes'), 'junction'); } catch { linked = false; }
  if (linked) { const lr = R.load(tmp2); ok(lr.recipes.length === 0, 'kök dışına bağlanan tarif klasörü okunmaz'); } else ok(true, 'bağlantı kurulamadı, atlandı');
  const bi = R.builtins();
  ok(bi.length === 3 && bi.every((b) => b.source === 'builtin') && bi.filter((b) => b.kind === 'prompt').every((b) => /approval/.test(b.prompt)), 'yerleşikler: 1 arama + 2 ajan tarifi; ajan istemleri onay ister');
  // yerleşik arama tarifi gerçek önizleme akışından geçer, diske dokunmaz
  fs.mkdirSync(path.join(tmp, 'src'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'src', 'a.js'), 'let a = 1;   \nlet b = 2;\nlet c = 3;\t\n');
  const ws = bi.find((b) => b.id === 'builtin:trailing-ws').search;
  const prev = await S.previewReplace(tmp, { mode: 'preview', ...ws }, undefined);
  const before = fs.readFileSync(path.join(tmp, 'src', 'a.js'), 'utf8');
  ok(!prev.error && prev.results.length === 2 && prev.results.every((r) => !/\s$/.test(r.after)) && before === 'let a = 1;   \nlet b = 2;\nlet c = 3;\t\n', 'yerleşik tarif: yalnız boşluklu 2 satır önizlenir, dosyaya dokunulmaz');
  const ai = fs.readFileSync(path.join(root, 'electron/workspace/search.cjs'), 'utf8');
  ok(/ipcMain\.handle\('search:recipes', \(\) =>/.test(ai) && !/search:recipes'[^\n]*writeFile/.test(ai), 'IPC argümansız ve salt okunur');
  // yapısal tarif (G35 → G64)
  const st = R.normalize({ name: 'eq', structural: { pattern: '$A == $B', replacement: '$A === $B' } }, 'f');
  ok(st && st.kind === 'structural' && st.structural.pattern === '$A == $B' && st.structural.replacement === '$A === $B', 'yapısal tarif kabul edilir');
  ok(R.normalize({ structural: { pattern: '' } }, 'f') === null && R.normalize({ structural: 5 }, 'f') === null && R.normalize({ structural: { pattern: 'a' }, prompt: 'x' }, 'f') === null && R.normalize({ structural: { pattern: 'a' }, search: { query: 'a', replacement: 'b' } }, 'f').kind === 'search', 'boş/biçimsiz yapısal tarif ve çakışan alanlar reddedilir (search önceliklidir)');
  ok(R.normalize({ structural: { pattern: 'x'.repeat(900), replacement: 'y'.repeat(3000) } }, 'f').structural.pattern.length === 400 && R.normalize({ structural: { pattern: 'x'.repeat(900), replacement: 'y'.repeat(3000) } }, 'f').structural.replacement.length === 2000, 'yapısal tarif alanları sınırlanır');
  const sp = fs.readFileSync(path.join(root, 'src/components/SearchPanel.tsx'), 'utf8'); const ss = fs.readFileSync(path.join(root, 'src/components/StructuralSearch.tsx'), 'utf8');
  ok(/onStructural\(r\.structural\)/.test(fs.readFileSync(path.join(root, 'src/components/RecipePicker.tsx'), 'utf8')) && /seed=\{structSeed\}/.test(sp) && /setReplacement\(seed\.replacement\)/.test(ss), 'yapısal tarif yalnız Yapısal arama alanlarını doldurur (uygulama onaylı önizlemede)');
  const pk = fs.readFileSync(path.join(root, 'src/components/RecipePicker.tsx'), 'utf8');
  ok(/onFill\(r\.search\)/.test(pk) && /askAssistant\(r\.prompt, 'agent'\)/.test(pk) && !/api\.replace|mode: 'apply'/.test(pk), 'seçici yalnız alanları doldurur / ajana gönderir; kendisi uygulamaz');
  ok(/<RecipePicker onStructural=\{[^\n]*onFill=/.test(fs.readFileSync(path.join(root, 'src/components/SearchPanel.tsx'), 'utf8')) && /srReplaceAll/.test(fs.readFileSync(path.join(root, 'src/components/SearchPanel.tsx'), 'utf8')), 'arama panelinin Değiştir alanında; uygulama önizleme akışında kalır');
  const txt = fs.readFileSync(path.join(root, 'src/i18n/uiTextAiPreview.ts'), 'utf8');
  ok(['rcLabel', 'rcChoose', 'rcSearchHint', 'rcAgent', 'rcAgentNote', 'rcErrors', 'rcWs', 'rcVar', 'rcCb'].every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  for (const d of [tmp, tmp2, out]) fs.rmSync(d, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\nrecipes testleri geçti');
})();
