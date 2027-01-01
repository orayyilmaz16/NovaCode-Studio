'use strict';
// Kesme noktası koşulu / günlük noktası (HD1): kullanıcının yazdığı metni CDP `condition` ifadesine çevirir.
//  - düz metin  → koşul (doğruysa durur), ör. `i > 3`
//  - `log: ...` → günlük noktası: durmadan mesajı `console.log` ile yazar; `{ifade}` kısımları değerlendirilir, ör. `log: i={i}`
// Metin kullanıcının KENDİ hata ayıkladığı süreçte, konsoldaki ifade değerlendirmesiyle aynı yetkiyle çalışır (renderer'dan ana sürece kod çalıştırma yetkisi yok).
// Yine de uzunluk, satır sonu ve ifade sayısı sınırlıdır; günlük şablonu JS şablon dizgesine KAÇIŞLANARAK çevrilir. Kural: docs/brain/actions/debugging.md
const MAX_LEN = 500;
const MAX_EXPR = 10;

/** Boş/geçersizse undefined; aksi halde CDP `condition` dizgesi. */
function toCondition(text) {
  if (typeof text !== 'string') return undefined;
  const t = text.replace(/[\r\n\u2028\u2029]+/g, ' ').trim().slice(0, MAX_LEN);
  if (!t) return undefined;
  const m = /^log:\s*(.*)$/is.exec(t);
  if (!m) return t;
  const msg = m[1];
  let out = '';
  let n = 0;
  for (let i = 0; i < msg.length; i++) {
    const c = msg[i];
    if (c === '{') {
      const end = msg.indexOf('}', i + 1);
      if (end > i + 1 && n < MAX_EXPR) { out += '${' + msg.slice(i + 1, end) + '}'; n++; i = end; continue; }
    }
    out += c === '`' || c === '\\' || c === '$' ? '\\' + c : c;
  }
  // console.log sonucu undefined; virgülle false döner: durmadan devam eder
  return '(console.log(`' + out + '`), false)';
}

module.exports = { toCondition, MAX_LEN, MAX_EXPR };
