// .env dosyalarında değerleri maskeler (G73): editörde değer kısmı gri çubukla kapanır; ekran paylaşımında/omuz üstünden sızmayı azaltır.
// YALNIZ görsel: seçim/kopyalama değeri yine verir; dosya içeriği, diske yazılan metin ve ajan/model yolu DEĞİŞMEZ (gizli dosyalar zaten
// modele hiç gitmez, aiContext.SECRET_FILE_RE). Açma/kapama oturum içidir, varsayılan MASKELİ; kalıcı saklanmaz. Test: env-mask.test.cjs
export interface EnvRange { line: number; start: number; end: number } // 1 tabanlı satır; start dahil, end hariç sütun

/** Dosya adı .env ya da .env.* / *.env mi (büyük/küçük harf duyarsız). */
export const isEnvFile = (p: string): boolean => /(^|[\\/])(\.env(\.[^\\/]*)?|[^\\/]+\.env)$/i.test(p);

/** Her `ANAHTAR=değer` satırında değer aralığı; yorum, boş değer ve `=` olmayan satırlar atlanır. Tırnaklı değerde tırnaklar da kapanır. */
export function envValueRanges(text: string): EnvRange[] {
  const out: EnvRange[] = [];
  const lines = text.split(/\r\n|\r|\n/);
  for (let i = 0; i < lines.length && i < 20000; i++) {
    const ln = lines[i];
    if (ln.length > 5000) continue;
    const m = /^(\s*(?:export\s+)?[\w.-]+\s*=\s*)(.*)$/.exec(ln);
    if (!m) continue;
    let value = m[2];
    // satır sonu boşlukları ve tırnaksız değerdeki ' #yorum' maskeye girmez
    if (!/^["']/.test(value)) value = value.replace(/\s+#.*$/, '');
    value = value.replace(/\s+$/, '');
    if (!value) continue;
    out.push({ line: i + 1, start: m[1].length + 1, end: m[1].length + 1 + value.length });
  }
  return out;
}

let revealed = false;
const listeners = new Set<() => void>();
export const isRevealed = (): boolean => revealed;
export function toggleReveal(): boolean { revealed = !revealed; listeners.forEach((l) => l()); return revealed; }
/** Test için: oturum durumunu sıfırlar. */
export function resetReveal(): void { revealed = false; }

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Monaco'ya bağlar: .env modelinde değerleri süsler; içerik/model/açma durumu değişince yeniler. */
export function attachEnvMask(ed: any): void {
  const coll = ed.createDecorationsCollection?.();
  if (!coll) return;
  const render = () => {
    const m = ed.getModel?.();
    if (!m || revealed || !isEnvFile(String(m.uri?.path ?? m.uri ?? ''))) { coll.set([]); return; }
    coll.set(envValueRanges(m.getValue()).map((r) => ({
      range: { startLineNumber: r.line, endLineNumber: r.line, startColumn: r.start, endColumn: r.end },
      options: { inlineClassName: 'nova-env-masked', stickiness: 1 },
    })));
  };
  render();
  let timer: number | undefined;
  ed.onDidChangeModel?.(render);
  ed.onDidChangeModelContent?.(() => { window.clearTimeout(timer); timer = window.setTimeout(render, 120); });
  listeners.add(render);
  ed.onDidDispose?.(() => { listeners.delete(render); window.clearTimeout(timer); });
}
