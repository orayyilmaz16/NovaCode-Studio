// Ajan geçmişi araması (src/services/historyFilter.ts): sözcük VE, büyük/küçük harf, Türkçe İ, boş sorgu, arayüz bağı, 8 dil.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
(async () => {
  const file = path.join(ROOT, 'src', 'services', 'historyFilter.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const e = [{ label: 'Hata ayıklama', status: 'done' }, { label: 'İkon düzeltmesi', status: 'failed' }, { label: 'Test yaz', status: 'done' }];
  ok(m.filterHistory(e, '').length === 3 && m.filterHistory(e, '   ').length === 3, 'boş sorgu hepsini döndürür');
  ok(m.filterHistory(e, 'TEST').length === 1, 'büyük/küçük harf yok sayılır');
  ok(m.filterHistory(e, 'ikon').length === 1 && m.filterHistory(e, 'İKON').length === 1, 'Türkçe İ/i eşleşir');
  ok(m.filterHistory(e, 'done').length === 2 && m.filterHistory(e, 'test done').length === 1, 'durumda arar; sözcükler birlikte (VE) aranır');
  ok(m.filterHistory(e, 'yok yok').length === 0 && m.filterHistory([{}], 'a').length === 0, 'eşleşme yoksa ya da alan eksikse boş, hata vermez');
  ok(m.HISTORY_SEARCH_MIN === 6, 'arama kutusu 6 kayıttan sonra görünür');
  const pane = fs.readFileSync(path.join(ROOT, 'src/components/AgentBoardPane.tsx'), 'utf8');
  ok(/filterHistory\(d\.entries, q\)/.test(pane) && /d\.entries\.length >= HISTORY_SEARCH_MIN/.test(pane) && /shown\.map\(/.test(pane), 'panel süzülmüş listeyi çizer, kutu yalnız uzun listede');
  const txt = fs.readFileSync(path.join(ROOT, 'src/i18n/uiTextAgentBoard.ts'), 'utf8');
  for (const k of ['abHistorySearch', 'abHistoryNoMatch']) {
    const b = new RegExp(`'${k}': \\{([\\s\\S]*?)\\n  \\},`).exec(txt);
    ok(b && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}: "`).test(b[1])), `${k}: 8 dilde`);
  }
  console.log(fails ? `\n${fails} hata` : '\nhistory-filter testleri geçti');
})();
