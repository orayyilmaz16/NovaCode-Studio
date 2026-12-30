/** Monaco bağımsız editörde `addCommand` kimliği döndürür ama kaydı HİÇ silmez; `addAction` döndürdüğü kaydı da editör kapanınca kendiliğinden bırakmaz.
 *  Komutlar global `CommandsRegistry`de kalır ve kapanışları (editör DOM'unu tutan) sonsuza dek yaşar: her açılan/kapanan sekme ~60 KB + ayrık DOM sızdırır.
 *  Bu yardımcı bir editör örneği için eklenen eylem/komutları izler ve editör atılınca hepsini bırakır. `onMount` içinde, ilk `addCommand`dan ÖNCE çağrılır. */
type Disp = { dispose: () => void };
interface Ed {
  addAction: (d: any) => Disp; // eslint-disable-line @typescript-eslint/no-explicit-any
  addCommand: (keybinding: number, handler: (...a: any[]) => void, context?: string) => string | null; // eslint-disable-line @typescript-eslint/no-explicit-any
  onDidDispose: (cb: () => void) => Disp;
}

let seq = 0;

export function releaseOnDispose(ed: Ed): void {
  const subs: Disp[] = [];
  const addAction = ed.addAction.bind(ed);
  ed.addAction = (d) => { const r = addAction(d); subs.push(r); return r; };
  // addCommand → bırakılabilir bir eylem (menüde görünmez; yalnız kısayol). Kısayol/bağlam aynı kalır.
  ed.addCommand = (keybinding, handler, context) => {
    const id = `nova.kb.${++seq}`;
    subs.push(addAction({ id, label: id, keybindings: [keybinding], precondition: context, run: (_e: unknown, ...a: unknown[]) => handler(...a) }));
    return id;
  };
  ed.onDidDispose(() => { for (const s of subs.splice(0)) { try { s.dispose(); } catch { /* zaten atılmış */ } } });
}
