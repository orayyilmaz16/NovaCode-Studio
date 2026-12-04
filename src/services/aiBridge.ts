// Uygulamanın başka yerlerinden (ör. Test sekmesi) yapay zekâ asistanına istek bırakma köprüsü.
// Asistan tembel yüklenir: istek önce burada bekler, asistan açılınca (ya da zaten açıksa hemen) tüketilir.
export interface AiAsk { text: string; mode: 'ask' | 'agent'; id: number }

let pending: AiAsk | null = null;
let seq = 0;

export function askAssistant(text: string, mode: 'ask' | 'agent') {
  pending = { text, mode, id: ++seq };
  window.dispatchEvent(new Event('nova:ai-ask'));
}
export const peekAsk = (): AiAsk | null => pending;
export const consumeAsk = (id: number) => { if (pending?.id === id) pending = null; };
