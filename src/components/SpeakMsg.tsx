import React, { useSyncExternalStore, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { t, getUiLang } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { announce } from '../services/announcer';
import { isSpeaking, speak, speechSupported, stopSpeaking, subscribeSpeaking } from '../services/speak';

/** Yanıtı yerel konuşma sentezi ile okur/durdurur (G44). Yerel ses yoksa kısa uyarı verir; ağ yok. */
export const SpeakMsg: React.FC<{ text: string }> = ({ text }) => {
  const speaking = useSyncExternalStore(subscribeSpeaking, isSpeaking);
  const [mine, setMine] = useState(false);
  if (!speechSupported()) return null;
  const on = speaking && mine;
  return (
    <button
      type="button" data-speak
      onClick={() => {
        if (on) { stopSpeaking(); setMine(false); return; }
        const r = speak(text, getUiLang());
        if (r === 'ok') setMine(true); else if (r === 'no-voice') announce(t('aiSpeakNoVoice'));
      }}
      title={on ? t('aiSpeakStop') : t('aiSpeak')} aria-label={on ? t('aiSpeakStop') : t('aiSpeak')} aria-pressed={on}
      className="w-5 h-4 rounded flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/10 opacity-0 group-hover/msg:opacity-100 focus-visible:opacity-100"
    >
      {on ? <VolumeX size={11} className="text-indigo-300" /> : <Volume2 size={11} />}
    </button>
  );
};
