// Girinti çevirme + geri alma eşlemesi (saf; Monaco'ya doğrudan bağlı değil). Kullanan: editorBridge.convertIndent. Test: editor-explorer.test.cjs
import type { IndentInfo } from './indentTools';

/** Girinti çevirmeyi izlemek için gereken en küçük model yüzeyi (Monaco ITextModel'in alt kümesi; testte sahte model verilir). */
export interface IndentModel {
  getOptions: () => IndentInfo;
  updateOptions: (o: Partial<IndentInfo>) => void;
  getAlternativeVersionId: () => number;
  onDidChangeContent: (cb: () => void) => { dispose: () => void };
}

/**
 * "Boşluğa/sekmeye çevir" eylemini çalıştırır ve geri alma ile girinti SEÇENEĞİNİ eşler. Monaco metni çevirince model seçeneğini de
 * (insertSpaces) değiştirir ama Ctrl+Z yalnız metni geri alır; seçenek yeni değerde kalınca Ctrl+S biçimlendiricisi metni sessizce yeniden çeviriyordu.
 * Çözüm: modelin "alternatif sürüm kimliği" geri alma/yineleme ile aynı noktaya dönünce seçenek de o noktadaki değerine döner.
 * Metin değişmediyse (çevrilecek girinti yok) izleme kurulmaz; seçenek kullanıcının tercihi olarak kalır.
 */
export async function trackIndentConversion(model: IndentModel, run: () => unknown): Promise<void> {
  const before = { ...model.getOptions() };
  const vBefore = model.getAlternativeVersionId();
  await run();
  const vAfter = model.getAlternativeVersionId();
  if (vAfter === vBefore) return;
  const after = { ...model.getOptions() };
  if (after.insertSpaces === before.insertSpaces && after.tabSize === before.tabSize) return;
  model.onDidChangeContent(() => {
    const v = model.getAlternativeVersionId();
    const target = v === vBefore ? before : v === vAfter ? after : null;
    if (!target) return;
    const cur = model.getOptions();
    if (cur.insertSpaces !== target.insertSpaces || cur.tabSize !== target.tabSize) model.updateOptions({ insertSpaces: target.insertSpaces, tabSize: target.tabSize });
  });
}
