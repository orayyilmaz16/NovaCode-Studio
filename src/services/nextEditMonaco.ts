import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { derivePattern, findNext, modelContext, parseModelEdit, type NextEdit } from './nextEdit';
import { explain } from './debugAi';

// Sonraki düzenleme tahmini (G32) Monaco bağlantısı. Ayar: localStorage 'nova.nextEdit' = '1' (varsayılan kapalı; model/ağ yok, veri cihazdan çıkmaz).
// Akış: bir satırı değiştirip ~0,7 sn durursan aynı parçanın başka geçtiği yer altı çizilir; Tab = oraya atla (seçer), Tab = uygula ve sıradakine geç, Esc = vazgeç.
export const NEXT_EDIT_KEY = 'nova.nextEdit';
export const NEXT_EDIT_MODEL_KEY = 'nova.nextEditModel'; // isteğe bağlı: kural bulamazsa YEREL modelden öner (varsayılan kapalı)
const modelOn = () => { try { return localStorage.getItem(NEXT_EDIT_MODEL_KEY) === '1'; } catch { return false; } };
const IDLE_MS = 700;
const enabled = () => { try { return localStorage.getItem(NEXT_EDIT_KEY) === '1'; } catch { return false; } };

export function attachNextEdit(ed: any, mon: any) {
  const ctxKey = ed.createContextKey('novaNextEdit', false);
  const deco = ed.createDecorationsCollection([]);
  let cand: NextEdit | null = null;
  let armed = false; // aday seçili (ikinci Tab uygular)
  let base = { line: 0, text: '' }; // imleç bu satıra geldiğinde satırın metni (net değişiklik buna göre)
  let timer: ReturnType<typeof setTimeout> | undefined;
  let applying = false;

  const clear = () => { cand = null; armed = false; ctxKey.set(false); deco.clear(); };
  const rebase = () => { const m = ed.getModel(); const p = ed.getPosition(); base = m && p ? { line: p.lineNumber, text: m.getLineContent(p.lineNumber) } : { line: 0, text: '' }; };
  const show = (c: NextEdit) => {
    cand = c; armed = false; ctxKey.set(true);
    deco.set([{ range: new mon.Range(c.line, c.start + 1, c.line, c.end + 1), options: { inlineClassName: 'nova-next-edit', hoverMessage: { value: t('neHover').replace('{old}', c.oldFrag).replace('{new}', c.newFrag).replace('{n}', String(c.left)) } } }]);
  };
  const compute = () => {
    const m = ed.getModel(); const p = ed.getPosition();
    if (!enabled() || !m || !p || m.isDisposed() || p.lineNumber !== base.line) return clear();
    const pat = derivePattern(base.text, m.getLineContent(p.lineNumber));
    if (!pat) return clear();
    const lines = m.getLinesContent();
    const c = findNext(lines, pat, p.lineNumber);
    if (c) return show(c);
    clear();
    if (!modelOn()) return;
    // Model genellemesi: tek istek uçuşta; yanıt gelince belge/imleç değiştiyse atılır; öneri doğrulanmadan gösterilmez
    const ver = m.getVersionId(); const ln = p.lineNumber;
    void explain('next-edit', modelContext(lines, pat, ln)).then((r) => {
      const mm = ed.getModel(); const pp = ed.getPosition();
      if (!r.ok || !mm || mm.isDisposed() || mm.getVersionId() !== ver || !pp || pp.lineNumber !== ln) return;
      const cand2 = parseModelEdit(r.text, mm.getLinesContent(), ln, pat);
      if (cand2) show(cand2);
    });
  };

  ed.onDidChangeModelContent((e: any) => {
    if (applying || e.isUndoing || e.isRedoing || e.isFlush) return;
    if (armed) clear();
    if (timer) clearTimeout(timer);
    if (enabled()) timer = setTimeout(compute, IDLE_MS);
  });
  ed.onDidChangeCursorPosition((e: any) => {
    if (applying) return;
    if (e.position.lineNumber !== base.line) { clear(); rebase(); }
  });
  ed.onDidChangeModel(() => { clear(); rebase(); });
  rebase();

  const step = () => {
    const m = ed.getModel();
    if (!cand || !m) return clear();
    const c = cand;
    const cur = m.getValueInRange(new mon.Range(c.line, c.start + 1, c.line, c.end + 1));
    if (cur !== c.oldFrag) return clear(); // belge bu arada değişti
    const range = new mon.Range(c.line, c.start + 1, c.line, c.end + 1);
    if (!armed) { applying = true; ed.setSelection(range); ed.revealRangeInCenterIfOutsideViewport(range); armed = true; applying = false; return; }
    applying = true;
    ed.pushUndoStop();
    ed.executeEdits('nova.nextEdit', [{ range, text: c.newFrag, forceMoveMarkers: true }]);
    ed.pushUndoStop();
    base = { line: c.line, text: m.getLineContent(c.line) };
    applying = false;
    deco.clear(); ctxKey.set(false); armed = false;
    const lines = m.getLinesContent();
    const next = findNext(lines, { oldFrag: c.oldFrag, newFrag: c.newFrag }, c.line);
    if (next) show(next); else cand = null;
  };
  const when = 'novaNextEdit && !suggestWidgetVisible && !inlineSuggestionVisible && !inSnippetMode';
  ed.addCommand(mon.KeyCode.Tab, step, when);
  ed.addCommand(mon.KeyCode.Escape, clear, 'novaNextEdit');
}
