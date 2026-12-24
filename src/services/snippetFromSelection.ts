// Seçili kodu snippet taslağına çevirir (VS Code snippet biçimi). Saf işlevler; olay köprüsü yalnız pencere içi (ağ yok, veri cihazda kalır).
// Kural: docs/brain/actions/text-buffer.md. Kaydetme/doğrulama ana süreçte (snippets.cjs) yapılır; burada yalnız taslak metni üretilir.
export const SNIPPET_DRAFT_EVENT = 'nova:snippet-draft';
export const MAX_SELECTION = 20000;

export interface SnippetEntry { prefix: string; body: string[]; description: string; language?: string }

/** Gövdede özel anlamı olan karakterleri kaçırır: \ → \\, $ → \$, } → \} (VS Code snippet sözdizimi). */
export function escapeBody(line: string): string {
  return line.replace(/[\\$}]/g, (c) => `\\${c}`);
}

/** İlk anlamlı sözcükten kısa, küçük harfli önek (≤12): "function add()" → "function"; sözcük yoksa "snip". */
export function derivePrefix(text: string): string {
  const w = /[A-Za-z][A-Za-z0-9]*/.exec(text)?.[0] ?? '';
  return (w.toLowerCase().slice(0, 12)) || 'snip';
}

/** Ad (anahtar): ilk dolu satırın kırpılmış hali; boşsa "Snippet". Anahtarı bozacak karakter kalmaz (JSON.stringify zaten kaçırır). */
export function deriveName(text: string): string {
  const first = text.split('\n').map((l) => l.trim()).find(Boolean) ?? '';
  return first.slice(0, 32) || 'Snippet';
}

/** Seçimden taslak girdi; boş/çok büyük seçimde null. Girintiler korunur, satır sonları normalleştirilir. */
export function buildSnippet(selection: string, language: string): { name: string; entry: SnippetEntry } | null {
  const text = selection.replace(/\r\n?/g, '\n');
  if (!text.trim() || text.length > MAX_SELECTION) return null;
  const lines = text.replace(/\n+$/, '').split('\n');
  const entry: SnippetEntry = { prefix: derivePrefix(text), body: lines.map(escapeBody), description: deriveName(text) };
  if (/^[a-z0-9_+-]{1,30}$/i.test(language) && language !== 'plaintext') entry.language = language;
  return { name: deriveName(text), entry };
}

/** Var olan snippet JSON metnine taslağı ekler (ad çakışırsa " 2", " 3" …); metin geçersizse/örnekse yalnız yeni nesne. */
export function mergeDraft(existing: string, name: string, entry: SnippetEntry, sample = ''): string {
  let obj: Record<string, unknown> = {};
  if (existing.trim() && existing !== sample) {
    try { const j: unknown = JSON.parse(existing); if (j && typeof j === 'object' && !Array.isArray(j)) obj = j as Record<string, unknown>; } catch { /* geçersiz: yalnız yeni girdi */ }
  }
  let key = name, n = 2;
  while (Object.prototype.hasOwnProperty.call(obj, key)) key = `${name} ${n++}`;
  obj[key] = entry;
  return JSON.stringify(obj, null, 2) + '\n';
}

/** Düzenleyiciden uygulamaya: taslak isteği (App dinler ve Snippet penceresini açar). */
export function requestSnippetDraft(selection: string, language: string): boolean {
  const b = buildSnippet(selection, language);
  if (!b) return false;
  window.dispatchEvent(new CustomEvent(SNIPPET_DRAFT_EVENT, { detail: b }));
  return true;
}
