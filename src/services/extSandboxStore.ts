// Yerel eklenti çalışma ortamının arayüz durumu (modül düzeyi, useSyncExternalStore): palet komutları, onay isteği, kısa bildirim.
// Politika/çerçeve kodu burada YOK (yalnız ayar açıkken gecikmeli yüklenen extSandboxRuntime.ts kullanır): kapalıyken ana pakete maliyeti yok.
import { useSyncExternalStore } from 'react';
import type { ExtSigInfo } from './extSignature';

export interface ExtCommandItem { id: string; label: string; run: () => void }
export interface ExtConsentRequest { dir: string; name: string; version: string; permissions: string[]; digest: string; sig?: ExtSigInfo }
export interface ExtNoticeAction { label: string; run: () => void }
interface State { commands: ExtCommandItem[]; consent: ExtConsentRequest | null; notice: { id: number; text: string; action?: ExtNoticeAction } | null; template: boolean }

let state: State = { commands: [], consent: null, notice: null, template: false };
let noticeSeq = 0;
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const get = () => state;

export const setExtCommands = (commands: ExtCommandItem[]) => set({ commands });
export const openExtConsent = (consent: ExtConsentRequest) => set({ consent });
export const closeExtConsent = () => set({ consent: null });
/** Kısa bildirim; isteğe bağlı tek eylem düğmesi (ör. "yavaş uyarısını kapat"). */
export const pushExtNotice = (text: string, action?: ExtNoticeAction) => set({ notice: { id: ++noticeSeq, text: text.slice(0, 600), action } });
export const openExtTemplate = () => set({ template: true });
export const closeExtTemplate = () => set({ template: false });
export const clearExtNotice = () => set({ notice: null });
export const useExtSandboxState = () => useSyncExternalStore(subscribe, get, get);
export const getExtCommands = () => state.commands;
