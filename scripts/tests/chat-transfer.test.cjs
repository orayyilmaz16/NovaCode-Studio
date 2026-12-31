// Sohbet JSON dışa/içe aktarma (G43): src/services/chatTransfer.ts + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-transfer.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const T = await vite.ssrLoadModule('/src/services/chatTransfer.ts');
    const tok = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
    const s = { id: 'x', title: 'Hata', mode: 'agent', createdAt: 1700000000000, updatedAt: 1, messages: [
      { id: '1', role: 'user', text: 'merhaba ' + tok, imageCount: 2 },
      { id: '2', role: 'assistant', text: 'cevap', tools: [{ id: 't', name: 'read_file', status: 'ok', result: 'GİZLİ-ÇIKTI' }], approvals: [{ id: 'a' }], usage: { in: 1, out: 1 } },
      { id: '3', role: 'assistant', text: '' }] };
    const out = T.exportJson(s);
    const j = JSON.parse(out);
    ok(j.format === 'nova-chat' && j.version === 1 && j.mode === 'agent' && j.messages.length === 2, 'dışa aktarma: biçim, sürüm, boş ileti atılır');
    ok(!out.includes(tok) && j.messages[0].text.includes('«gizli»') && j.messages[0].text.startsWith('merhaba'), 'sır benzeri değer maskelenir', j.messages[0].text);
    ok(!out.includes('GİZLİ-ÇIKTI') && !out.includes('read_file') && !/imageCount|approvals|usage/.test(out), 'araç çıktıları, onaylar, görsel/kullanım sayaçları dışarı çıkmaz');
    const back = T.parseImport(out);
    ok(back.ok && back.session.messages.length === 2 && back.session.mode === 'agent' && back.session.title === 'Hata' && back.session.createdAt === 1700000000000 && back.session.id !== 'x' && back.session.titleLocked, 'gidiş-dönüş: yeni kimlik, başlık kilitli');
    ok(back.session.messages.every((m) => m.id && m.id !== '1' && m.id !== '2'), 'ileti kimlikleri yenilenir');
    const bad = (raw) => T.parseImport(raw).error;
    ok(bad('{') === 'bad-json' && bad('[]') === 'bad-format' && bad('null') === 'bad-format' && bad('"x"') === 'bad-format', 'bozuk JSON/biçim reddedilir');
    ok(bad(JSON.stringify({ format: 'baska', version: 1, messages: [] })) === 'bad-format' && bad(JSON.stringify({ format: 'nova-chat', version: 1 })) === 'bad-format', 'yanlış biçim adı / iletisiz reddedilir');
    ok(bad(JSON.stringify({ format: 'nova-chat', version: 2, messages: [{ role: 'user', text: 'a' }] })) === 'bad-version', 'bilinmeyen sürüm reddedilir');
    ok(bad(JSON.stringify({ format: 'nova-chat', version: 1, messages: [{ role: 'system', text: 'a' }, { role: 'user', text: '  ' }, 5, null] })) === 'empty', 'geçersiz roller/boş metin elenir; hiç ileti kalmazsa empty');
    ok(bad('x'.repeat(2_000_001)) === 'too-big', 'boyut sınırı');
    const many = { format: 'nova-chat', version: 1, messages: Array.from({ length: 600 }, (_, i) => ({ role: 'user', text: 'm' + i })) };
    const r = T.parseImport(JSON.stringify(many));
    ok(r.ok && r.session.messages.length === 500 && r.skipped === 100, 'en çok 500 ileti', JSON.stringify([r.ok && r.session.messages.length, r.skipped]));
    const r2 = T.parseImport(JSON.stringify({ format: 'nova-chat', version: 1, title: 'a\nb\u0000c', mode: 'hack', createdAt: 9e15, messages: [{ role: 'assistant', text: 'z'.repeat(60000) + '\u0000', tools: [{ evil: 1 }], __proto__: { polluted: 1 } }] }));
    ok(r2.ok && r2.session.title === 'a b c', 'başlık tek satıra iner, NUL atılır', r2.session && r2.session.title)
    ok(r2.session.mode === 'ask' && r2.session.createdAt <= Date.now() && r2.session.messages[0].text.length === 50000 && !('tools' in r2.session.messages[0]) && !({}).polluted, 'bilinmeyen kip → ask, gelecek tarih atılır, 50.000 karakter sınırı, ek alanlar ve prototip kirliliği yok');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/const imp = \{ \.\.\.r\.session, mode \}/.test(ai) && /file\.size > MAX_IMPORT_BYTES/.test(ai) && /parseImport\(raw\)/.test(ai), 'arayüz: boyut önkontrolü, doğrulama, etkin kipe ekleme');
  const cs = rd('src/components/ChatSessions.tsx');
  ok(/data-chat-import/.test(cs) && /accept="application\/json,\.json"/.test(cs) && /onExportJson\(s\.id\)/.test(cs), 'liste: JSON dışa aktar düğmesi ve içe aktarma girişi');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiExportJson', 'aiImportChat', 'aiImportOk', 'aiImportBad'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nchat-transfer testleri geçti');
})();
