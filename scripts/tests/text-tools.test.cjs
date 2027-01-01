// src/services/textTools.ts: seçim kodlama/çözme (ED9).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const T = await vite.ssrLoadModule('/src/services/textTools.ts');
    const a = T.applyTextTool;
    ok(a('urlEncode', 'a b&c=ç') === 'a%20b%26c%3D%C3%A7' && a('urlDecode', 'a%20b%26c%3D%C3%A7') === 'a b&c=ç', 'URL kodla/çöz (UTF-8)');
    ok(a('urlDecode', '%E0%A4%A') === null, 'bozuk URL kodu null (metne dokunulmaz)');
    ok(a('jsonEscape', 'a"b\nc\\') === 'a\\"b\\nc\\\\' && a('jsonUnescape', 'a\\"b\\nc\\\\') === 'a"b\nc\\', 'JSON kaçış/kaçış kaldır');
    ok(a('jsonUnescape', '\\x') === null, 'geçersiz JSON kaçışı null');
    ok(a('base64Encode', 'Merhaba çğ') === 'TWVyaGFiYSDDp8Sf' && a('base64Decode', 'TWVyaGFiYSDDp8Sf') === 'Merhaba çğ', 'Base64 UTF-8 gidiş dönüş');
    ok(a('base64Decode', '@@@') === null && a('base64Decode', '/w==') === null, 'geçersiz Base64 ve geçersiz UTF-8 null');
    ok(a('urlEncode', '') === null && a('urlEncode', 'x'.repeat(T.MAX_TEXT_TOOL_CHARS + 1)) === null && a('nope', 'x') === null, 'boş, aşırı büyük ve bilinmeyen araç null');
    const ea = fs.readFileSync(path.join(root, 'src/components/EditorArea.tsx'), 'utf8');
    ok(/nova\.textTool\./.test(ea) && /editorHasSelection && !editorReadonly/.test(ea) && /out !== null/.test(ea), 'editör: yalnız seçim + yazılabilir, başarısızsa dokunmaz');
    console.log(`text-tools: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
