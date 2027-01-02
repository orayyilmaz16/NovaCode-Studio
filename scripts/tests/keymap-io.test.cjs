// src/services/keymapIo.ts (KS8): kısayol haritası dışa/içe aktarma, içe aktarmada süzme.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const K = await vite.ssrLoadModule('/src/services/keybindings.ts');
    const IO = await vite.ssrLoadModule('/src/services/keymapIo.ts');
    const id = K.COMMAND_IDS[0]; const id2 = K.COMMAND_IDS[1];
    const txt = IO.exportKeymap({ [id]: 'Ctrl+Alt+9', [id2]: null, yok: 'Ctrl+1' });
    const j = JSON.parse(txt);
    ok(j.kind === 'keymap' && j.overrides[id] === 'Ctrl+Alt+9' && j.overrides[id2] === null && j.overrides.yok === undefined, 'dışa aktarma: tür işareti, yalnız geçerli komutlar');
    const back = IO.parseKeymap(txt);
    ok(back && back[id] === 'Ctrl+Alt+9' && back[id2] === null, 'dışa aktarılan dosya geri alınır');
    const dirty = JSON.stringify({ kind: 'keymap', overrides: { [id]: 'Ctrl+C', [id2]: 'abc', bilinmeyen: 'Ctrl+Alt+1', [K.COMMAND_IDS[2]]: 5 } });
    ok(Object.keys(IO.parseKeymap(dirty)).length === 0, 'ayrılmış tuş, geçersiz tuş, bilinmeyen komut ve yanlış tür süzülür');
    ok(IO.parseKeymap('{bozuk') === null && IO.parseKeymap('[]') === null && IO.parseKeymap(JSON.stringify({ kind: 'baska', overrides: {} })) === null && IO.parseKeymap(JSON.stringify({ kind: 'keymap' })) === null && IO.parseKeymap('') === null, 'bozuk/başka türde/eksik dosya null');
    ok(IO.parseKeymap(' '.repeat(IO.MAX_KEYMAP_BYTES + 1)) === null && JSON.stringify(IO.parseKeymap('\uFEFF' + txt)) !== undefined && IO.parseKeymap('\uFEFF' + txt) !== null, 'boyut sınırı; BOM kabul edilir');
    const ed = fs.readFileSync(path.join(root, 'src/components/KeybindingsEditor.tsx'), 'utf8');
    ok(/exportKeymap\(getOverrides\(\)\)/.test(ed) && /parseKeymap\(txt\)/.test(ed) && /setUndo\(getOverrides\(\)\)/.test(ed), 'arayüz: dışa aktar, içe aktar ve geri al bağlı');
    console.log(`keymap-io: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
