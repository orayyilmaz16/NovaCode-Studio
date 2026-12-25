'use strict';
// LSP WorkspaceEdit → renderer için güvenli, sınırlı düzenleme listesi (saf; dosya erişimi yok). Yol çevirimi ve kök denetimi çağırandan gelir.
// Kural: docs/brain/actions/editor-tools.md (Çalışma alanı yeniden adlandırma önizlemesi)
const MAX_FILES = 200;
const MAX_EDITS = 5000;
const MAX_TEXT = 10000;
const MAX_NAME = 200;

/** Yeni ad: boş olamaz, tek satır, NUL/denetim karakteri yok, ≤200 karakter. */
const validNewName = (s) => typeof s === 'string' && s.length > 0 && s.length <= MAX_NAME && !/[\u0000-\u001f\u007f\s]/.test(s);

const isPos = (p) => p && Number.isInteger(p.line) && Number.isInteger(p.character) && p.line >= 0 && p.character >= 0 && p.line < 1e7 && p.character < 1e7;

/**
 * result: sunucunun yanıtı ({changes:{uri:TextEdit[]}} ya da {documentChanges:[{textDocument:{uri},edits}]}).
 * deps: { toPath(uri) → yol|null, insideRoot(yol) → yol|null }.
 * Dönüş: { ok:true, files:[{path, edits:[{sl,sc,el,ec,text}]}], dropped } | { ok:false, reason }.
 * Dosya oluşturma/silme/yeniden adlandırma işlemleri desteklenmez ('resource-ops'); kök dışı yollar atılır ve sayılır; sınır aşımında 'too-many'.
 */
function mapWorkspaceEdit(result, deps) {
  if (!result || typeof result !== 'object') return { ok: false, reason: 'empty' };
  const groups = [];
  if (result.changes && typeof result.changes === 'object') {
    for (const uri of Object.keys(result.changes)) groups.push([uri, result.changes[uri]]);
  }
  if (Array.isArray(result.documentChanges)) {
    for (const d of result.documentChanges) {
      if (!d || typeof d !== 'object') continue;
      if (d.kind) return { ok: false, reason: 'resource-ops' }; // create / rename / delete
      if (d.textDocument && typeof d.textDocument.uri === 'string') groups.push([d.textDocument.uri, d.edits]);
    }
  }
  const byPath = new Map();
  let dropped = 0, total = 0;
  for (const [uri, edits] of groups) {
    const p = deps.toPath(uri);
    const safe = p ? deps.insideRoot(p) : null;
    if (!safe || !Array.isArray(edits)) { dropped++; continue; }
    const list = byPath.get(safe) || [];
    for (const e of edits) {
      const r = e && e.range;
      if (!r || !isPos(r.start) || !isPos(r.end) || typeof e.newText !== 'string' || e.newText.length > MAX_TEXT || e.newText.includes('\u0000')) return { ok: false, reason: 'invalid-edit' };
      if (++total > MAX_EDITS) return { ok: false, reason: 'too-many' };
      list.push({ sl: r.start.line, sc: r.start.character, el: r.end.line, ec: r.end.character, text: e.newText });
    }
    byPath.set(safe, list);
  }
  if (byPath.size > MAX_FILES) return { ok: false, reason: 'too-many' };
  const files = [...byPath].filter(([, e]) => e.length).map(([path, edits]) => ({ path, edits }));
  if (!files.length) return { ok: false, reason: 'empty' };
  return { ok: true, files, dropped };
}

module.exports = { mapWorkspaceEdit, validNewName, MAX_FILES, MAX_EDITS, MAX_TEXT, MAX_NAME };
