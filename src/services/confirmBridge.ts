// Düz servis dosyaları (React bileşeni olmayanlar) için onay köprüsü: window.confirm yerine uygulama içi ConfirmDialog.
// Kök bileşendeki <ConfirmHost/> (HelpLayer içinde) işleyiciyi kaydeder. İşleyici yoksa ya da kayıt silindiyse onay VERİLMEZ (false):
// yıkıcı işlem hiçbir zaman onaysız yapılmaz. Metin düz metindir; veri hiçbir yere gönderilmez.
export interface AskOptions { confirmLabel?: string; cancelLabel?: string; danger?: boolean }
export type AskHandler = (message: string, opts?: AskOptions) => Promise<boolean>;

let handler: AskHandler | null = null;

/** ConfirmHost bağlanınca çağırır; dönen işlev kaydı kaldırır (yalnız kendi kaydını). */
export function setConfirmHandler(h: AskHandler): () => void {
  handler = h;
  return () => { if (handler === h) handler = null; };
}

export function askConfirm(message: string, opts?: AskOptions): Promise<boolean> {
  return handler ? handler(message, opts) : Promise.resolve(false);
}
