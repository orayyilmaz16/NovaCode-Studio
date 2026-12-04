// Dil bazlı kişiselleştirme notu: "python: tip ipuçları kullan; ts: strict, 2 boşluk" biçimindeki metinden açık dosyanın diline uyan notu seçer.
// Saf mantık (test: scripts/tests/persona-lang.test.cjs). Yalnız eşleşen not (≤200 karakter) modele gider.

const ALIAS: Record<string, string> = {
  js: 'javascript', jsx: 'javascript', javascriptreact: 'javascript', mjs: 'javascript', cjs: 'javascript',
  ts: 'typescript', tsx: 'typescript', typescriptreact: 'typescript',
  py: 'python', rs: 'rust', rb: 'ruby', cs: 'csharp', 'c#': 'csharp', 'c++': 'cpp', golang: 'go',
  kt: 'kotlin', sh: 'shell', bash: 'shell', zsh: 'shell', ps1: 'powershell', yml: 'yaml', md: 'markdown'
};

/** Dil adını/kimliğini tek biçime çevirir (küçük harf, takma ad çözülür). */
export function canonLang(x: string): string {
  const k = String(x || '').trim().toLowerCase().replace(/^\./, '');
  return ALIAS[k] ?? k;
}

/** Notlar "dil: not; dil2: not2" (veya satır sonuyla) ayrılır; açık dosya diline uyan ilk not (≤200) döner, yoksa ''. */
export function pickLangNote(notes: string, languageId?: string, fileName?: string): string {
  const ext = fileName && fileName.includes('.') ? fileName.split('.').pop() || '' : '';
  const wanted = new Set([canonLang(languageId || ''), canonLang(ext)].filter(Boolean));
  if (!wanted.size) return '';
  for (const part of String(notes || '').split(/[;\n]/)) {
    const i = part.indexOf(':');
    if (i < 1) continue;
    const keys = part.slice(0, i).split(/[,/|]/).map(canonLang).filter(Boolean);
    const note = part.slice(i + 1).replace(/\s+/g, ' ').trim();
    if (note && keys.some((k) => wanted.has(k))) return note.slice(0, 200);
  }
  return '';
}
