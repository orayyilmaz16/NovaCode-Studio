// Ortak çalışma daveti testleri: kurma/ayrıştırma gidiş-dönüşü, belirteç ve sunucu güvenliği, 8 dil.
// Çalıştırma: node scripts/tests/collab-invite.test.cjs
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const file = path.join(ROOT, 'src', 'services', 'collabRoom.ts');
  // collabRoom.ts, collabPeers.ts'i içe aktarır: bağıl içe aktarma çözülsün diye Vite SSR ile yüklenir
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  globalThis.window = globalThis.window || { localStorage: { getItem: () => null, setItem() {} } };
  const m = await vite.ssrLoadModule('/src/services/collabRoom.ts');
  const { buildCollabInvite, parseCollabInvite, isValidCollabServer } = m;

  const room = '3f2a9c1e-7b44-4d0a-9e51-0c8a1b2d3e4f';
  const inv = buildCollabInvite(room, 'wss://sync.ornek.com/nova/');
  ok(typeof inv === 'string' && inv.startsWith('nova-collab://join?v=1&'), 'davet kurulur', String(inv));
  const back = parseCollabInvite(inv);
  ok(back && back.roomId === room && back.server === 'wss://sync.ornek.com/nova' && back.host === 'sync.ornek.com', 'gidiş-dönüş: oda, sunucu (sondaki / atılır), ana makine', JSON.stringify(back));
  ok(!/token|auth|password|secret/i.test(inv), 'davette belirteç/parola alanı yok');

  // Kurma reddi
  ok(buildCollabInvite('kisa', 'wss://a.com') === null, 'kısa oda kimliği reddedilir');
  ok(buildCollabInvite(room, '') === null, 'boş sunucu reddedilir');
  ok(buildCollabInvite(room, 'ws://uzak.com') === null, 'şifresiz ws:// uzak sunucu reddedilir');
  ok(buildCollabInvite(room, 'https://a.com') === null, 'http(s) sunucu reddedilir');
  ok(buildCollabInvite(room, 'ws://localhost:1234') !== null, 'yerel ws://localhost kabul edilir');

  // Ayrıştırma: saldırgan davetleri
  const bad = {
    'token ekli': inv + '&token=gizli',
    'kullanıcı:parola@': `nova-collab://join?v=1&room=${room}&server=${encodeURIComponent('wss://a:b@x.com')}`,
    'sürüm 2': inv.replace('v=1', 'v=2'),
    'ek parametre': inv + '&x=1',
    'eksik sunucu': `nova-collab://join?v=1&room=${room}`,
    'başka şema': inv.replace('nova-collab://', 'https://'),
    'js sunucu': `nova-collab://join?v=1&room=${room}&server=${encodeURIComponent('javascript:alert(1)')}`,
    'boşluklu oda': `nova-collab://join?v=1&room=${encodeURIComponent('abc def ghi jkl')}&server=${encodeURIComponent('wss://a.com')}`,
    'çok uzun': inv + 'a'.repeat(700),
    'ws uzak': `nova-collab://join?v=1&room=${room}&server=${encodeURIComponent('ws://evil.com')}`,
    'HTML': `nova-collab://join?v=1&room=${room}&server=${encodeURIComponent('wss://a.com/<script>')}`,
    'boş': '',
  };
  for (const [k, v] of Object.entries(bad)) ok(parseCollabInvite(v) === null, 'reddedilir: ' + k);
  ok(parseCollabInvite(null) === null && parseCollabInvite(42) === null, 'metin olmayan girdi reddedilir');
  ok(isValidCollabServer('wss://a.b-c.com:8443/yol') && !isValidCollabServer('wss://a b.com'), 'sunucu doğrulayıcı');

  // Arayüz: katılmadan önce ana makine gösterilir; belirteç davete girmez
  const ui = fs.readFileSync(path.join(ROOT, 'src', 'components', 'SettingsPage.tsx'), 'utf8');
  ok(/pending\.host/.test(ui) && /onClick=\{join\}/.test(ui), 'arayüz: onay metni sunucu adını gösterir, "Katıl" ayrı düğme');
  ok(!/setCollabRoomId\(root, parseCollabInvite/.test(ui), 'arayüz: davet ayrıştırılınca otomatik uygulanmaz');

  // 8 dil
  const i18n = fs.readFileSync(path.join(ROOT, 'src', 'i18n', 'uiTextCollabInvite.ts'), 'utf8');
  const keys = [...i18n.matchAll(/^  '(\w+)': \{\n    (.+),\n  \},/gm)];
  const miss = keys.filter((x) => !['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp('\\b' + l + ': "').test(x[2]))).map((x) => x[1]);
  ok(keys.length === 8 && miss.length === 0, 'metinler 8 dilde (' + keys.length + ' anahtar)', miss.join(','));
  ok(keys.filter((x) => /ciConfirm/.test(x[1])).every((x) => ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(l + ': "[^"]*\\{host\\}').test(x[2]))), 'onay metni her dilde {host} içerir');
  await vite.close();
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm davet testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
