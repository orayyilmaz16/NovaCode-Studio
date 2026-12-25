// Sesli yanıt okuma (G44): tarayıcının/işletim sisteminin YEREL konuşma sentezi (speechSynthesis). Yalnız cihazda üretilen (localService) seslerle
// konuşur; yerel ses yoksa okumaz (bulut sesi kullanılıp metin dışarı gitmesin). Kod blokları, düşünme izi ve bağlantılar okunmaz. Ağ yok, kayıt yok.
// Test: speak.test.cjs
import { stripThink } from './thinkTrace';

export const SPEAK_MAX = 4000;

/** Markdown → okunacak düz metin: düşünme izi, kod blokları, satır içi kod, bağlantı adresleri ve işaretler atılır. */
export function speechText(md: string): string {
  let s = stripThink(String(md ?? ''));
  s = s.replace(/```[\s\S]*?(?:```|$)/g, ' ').replace(/`[^`\n]*`/g, ' ');
  s = s.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, ' ');
  s = s.replace(/^\s{0,3}#{1,6}\s+/gm, '').replace(/^\s*[-*+]\s+/gm, '').replace(/^\s*\d+[.)]\s+/gm, '').replace(/^\s*>\s?/gm, '');
  s = s.replace(/[*_~|#]+/g, ' ').replace(/\u0000/g, '').replace(/\s+/g, ' ').trim();
  return s.slice(0, SPEAK_MAX);
}

/** Arayüz dili → BCP-47 ön eki. */
export const langTag = (ui: string): string => ({ tr: 'tr', en: 'en', de: 'de', ru: 'ru', ar: 'ar', es: 'es', fr: 'fr', az: 'az' } as Record<string, string>)[ui] ?? 'en';

interface VoiceLike { lang: string; localService: boolean; name: string }
/** Yalnız yerel seslerden, dile uyanı seçer (tam eşleşme > ön ek eşleşmesi); yoksa null. */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], ui: string): T | null {
  const tag = langTag(ui);
  const local = voices.filter((v) => v.localService);
  return local.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(tag + '-')) ?? local.find((v) => v.lang.toLowerCase() === tag) ?? null;
}

export const speechSupported = (): boolean => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

let speaking = false;
const listeners = new Set<() => void>();
export const isSpeaking = () => speaking;
export const subscribeSpeaking = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const set = (v: boolean) => { speaking = v; listeners.forEach((l) => l()); };

export function stopSpeaking(): void { if (speechSupported()) window.speechSynthesis.cancel(); set(false); }

/** Okumayı başlatır (öncekini keser). 'no-voice': dile uyan yerel ses yok, 'empty': okunacak metin yok, 'unsupported'. */
export function speak(md: string, ui: string): 'ok' | 'no-voice' | 'empty' | 'unsupported' {
  if (!speechSupported()) return 'unsupported';
  const text = speechText(md);
  if (!text) return 'empty';
  const voice = pickVoice(window.speechSynthesis.getVoices(), ui);
  if (!voice) return 'no-voice';
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice as unknown as SpeechSynthesisVoice; u.lang = voice.lang;
  u.onend = () => set(false); u.onerror = () => set(false);
  set(true);
  window.speechSynthesis.speak(u);
  return 'ok';
}
