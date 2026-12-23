// Sohbet bağlamı (src/services/aiContext.ts): gizli dosya asla gönderilmez, boyut/kesme özeti, etiket güvenliği; ana süreçle aynı desen.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) failed++; };

(async () => {
  const file = path.join(root, 'src', 'services', 'aiContext.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(rd('src/services/aiContext.ts'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const { SECRET_FILE } = require(path.join(root, 'electron/security/secret-files.cjs'));

  ok(m.SECRET_FILE_RE.source === SECRET_FILE.source && m.SECRET_FILE_RE.flags === SECRET_FILE.flags, 'renderer deseni ana süreçteki gizli dosya deseniyle birebir aynı');
  for (const n of ['.env', '.env.production', 'C:\\p\\.env.local', 'server.pem', 'id_rsa', '/home/u/.ssh/config', 'credentials.json', '.npmrc', 'a/.aws/credentials']) {
    ok(m.isSecretFileName({ name: n.split(/[\\/]/).pop(), path: n }), `gizli: ${n}`);
  }
  for (const n of ['app.ts', 'environment.ts', 'README.md', 'env.example.txt', 'keyboard.ts']) {
    ok(!m.isSecretFileName({ name: n }), `gizli değil: ${n}`);
  }
  const secret = { name: '.env', path: '/w/.env', content: 'DB_PASSWORD=hunter2' };
  ok(m.buildContextBlock(secret, '') === '' && m.buildContextBlock(secret, 'DB_PASSWORD=hunter2') === '', 'gizli dosya: içerik de seçim de bağlama girmez');
  ok(m.contextInfo(secret, 'x').kind === 'secret', 'gizli dosya: çip türü "secret"');
  const f = { name: 'a.ts', path: '/w/a.ts', language: 'typescript', content: 'const a = 1;' };
  ok(m.buildContextBlock(f, '').includes('const a = 1;') && m.buildContextBlock(f, '').startsWith('<context file="a.ts" language="typescript">'), 'normal dosya: içerik <context> bloğunda');
  ok(m.buildContextBlock(f, 'sec').includes('selection="true"') && m.buildContextBlock(f, 'sec').includes('\nsec\n') && !m.buildContextBlock(f, 'sec').includes('const a'), 'seçim varsa yalnız seçim gider');
  const big = { name: 'b.ts', content: 'x'.repeat(30000) };
  ok(m.contextInfo(big, '').kind === 'truncated' && m.contextInfo(big, '').chars === m.MAX_CONTEXT_CHARS && m.buildContextBlock(big, '').length < 20200, 'büyük dosya: ilk 20.000 karakter, çip "truncated"');
  ok(m.contextInfo({ name: 'c.ts', content: '' }, '').kind === 'empty' && m.buildContextBlock({ name: 'c.ts', content: '' }, '') === '', 'boş dosya: bağlam yok');
  ok(!m.buildContextBlock({ name: 'a"><x', content: 'y' }, '').includes('"><x'), 'dosya adındaki etiket bozan karakterler temizlenir');
  ok(m.formatChars(950) === '950' && /^12[.,]4K$/.test(m.formatChars(12400)), 'formatChars: kısa gösterim');

  const ai = rd('src/components/AIAssistant.tsx');
  ok(/buildContextBlock\(activeFile, getSelectedText\(\)\)/.test(ai) && /ctxInfo\.kind !== 'secret'/.test(ai), 'AIAssistant bağlamı aiContext.ts üzerinden kurar, gizli dosyada çip kilitli');

  if (failed) { console.error(`${failed} denetim BAŞARISIZ`); process.exit(1); }
  console.log('AI bağlam testleri geçti');
})();
