// Prettier'ı arayüz iş parçacığının dışında çalıştırır; kod yalnız bu cihazda işlenir, dışarı gitmez.
import { formatLocal, type FormatOptions } from '../services/prettierCore';

self.onmessage = async (e: MessageEvent<{ id: number; text: string; fileName: string; o: FormatOptions }>) => {
  const { id, text, fileName, o } = e.data;
  const out = await formatLocal(text, fileName, o);
  (self as unknown as Worker).postMessage({ id, out });
};
