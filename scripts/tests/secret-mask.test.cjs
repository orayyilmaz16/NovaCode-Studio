// Sır maskeleme (src/services/secretMask.ts) ve sohbet Markdown dışa aktarma (aiClient.sessionToMarkdown).
// Sahte sır değerleri çalışma anında üretilir (kaynakta sabit sır biçimi yok: gizli anahtar taraması temiz kalır).
// Çalışma: node scripts/tests/secret-mask.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rep = (c, n) => c.repeat(n);
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/secretMask.ts');
    const A = await vite.ssrLoadModule('/src/services/aiClient.ts');
    const sk = ['s', 'k', '-'].join('') + rep('a1', 12);
    const gh = ['gh', 'p_'].join('') + rep('Ab1', 8);
    const aws = ['AK', 'IA'].join('') + rep('Z9', 8);
    const jwt = ['eyJ', rep('a', 12)].join('') + '.' + rep('b', 12) + '.' + rep('c', 12);
    const pem = ['-----BEGIN RSA PRIVATE', ' KEY-----'].join('') + '\nMIIBVwIBADANBg\n' + ['-----END RSA PRIVATE', ' KEY-----'].join('');
    const r1 = M.maskSecrets(`anahtar ${sk} ve ${gh} ve ${aws}`);
    ok(!r1.text.includes(sk) && !r1.text.includes(gh) && !r1.text.includes(aws) && r1.count === 3, 'bilinen belirteç biçimleri maskelenir (3)', r1.text);
    const r2 = M.maskSecrets(`Authorization: Bearer ${rep('Qw3', 8)} ve jwt ${jwt}`);
    ok(/Bearer «gizli»/.test(r2.text) && !r2.text.includes(jwt) && r2.count === 2, 'Bearer ve JWT maskelenir, "Bearer" sözcüğü korunur', r2.text);
    const r3 = M.maskSecrets(`önce\n${pem}\nsonra`);
    ok(!r3.text.includes('MIIB') && r3.text.includes('önce') && r3.text.includes('sonra') && r3.count === 1, 'özel anahtar bloğu tümüyle maskelenir, çevresi korunur', r3.text);
    const r4 = M.maskSecrets(`api_key = "${rep('x7', 6)}"\nDB_PASSWORD: ${rep('p9', 5)}\nconst token = '${rep('t5', 6)}';`);
    ok(r4.count === 3 && !/x7x7|p9p9|t5t5/.test(r4.text) && /api_key = "«gizli»"/.test(r4.text) && /DB_PASSWORD: «gizli»/.test(r4.text), 'ad = değer atamaları maskelenir (tırnak ve ad korunur)', r4.text);
    const r5 = M.maskSecrets('token sayısı 5 ve password alanı boş: password: \nsecret=abc');
    ok(r5.count === 0 && r5.text.includes('secret=abc'), 'kısa/boş değerler ve düz yazı maskelenmez (yanlış pozitif yok)', r5.text);
    ok(M.maskSecrets(r4.text).count === 0, 'iki kez maskeleme sayıyı artırmaz (idempotent)');
    ok(M.maskSecrets('').text === '' && M.maskSecrets('merhaba dünya').text === 'merhaba dünya', 'boş ve sıradan metin değişmez');
    const sess = { title: 'Deneme', createdAt: 0, messages: [{ role: 'user', text: `anahtarım ${sk}` }, { role: 'assistant', text: `tamam, password=${rep('k3', 5)} gizli kalsın` }] };
    const md = A.sessionToMarkdown(sess, 'Sen', 'Nova');
    ok(!md.includes(sk) && !md.includes(rep('k3', 5)) && md.includes('«gizli»') && md.includes('# Deneme') && md.includes('## Sen'), 'sohbet Markdown dışa aktarmada sırlar maskeli, yapı korunur', md);
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nsecret-mask testleri geçti');
})();
