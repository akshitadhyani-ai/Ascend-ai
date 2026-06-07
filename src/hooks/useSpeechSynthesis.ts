'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { AvatarPersona } from '@/types/live-interview';

const PERSONA_VOICE: Record<AvatarPersona, { rate: number; pitch: number; preferFemale: boolean }> = {
  'hr-recruiter':         { rate: 0.93, pitch: 1.08, preferFemale: true  },
  'startup-founder':      { rate: 1.08, pitch: 1.00, preferFemale: false },
  'faang-engineer':       { rate: 0.97, pitch: 0.95, preferFemale: false },
  'salesforce-architect': { rate: 0.95, pitch: 0.97, preferFemale: false },
  'data-analyst-manager': { rate: 0.96, pitch: 1.04, preferFemale: true  },
  'product-manager':      { rate: 1.00, pitch: 1.02, preferFemale: true  },
};

export interface UseSpeechSynthesisReturn {
  speak:       (text: string, persona?: AvatarPersona) => void;
  stop:        () => void;
  isSpeaking:  boolean;
  isSupported: boolean;
}

export function useSpeechSynthesis(
  onStart?: () => void,
  onEnd?:   () => void,
): UseSpeechSynthesisReturn {
  const [isSpeaking,  setIsSpeaking]  = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices,      setVoices]      = useState<SpeechSynthesisVoice[]>([]);

  const onStartRef   = useRef(onStart);
  const onEndRef     = useRef(onEnd);
  onStartRef.current = onStart;
  onEndRef.current   = onEnd;

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    setIsSupported(true);
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  const speak = useCallback((text: string, persona: AvatarPersona = 'hr-recruiter') => {
    if (!('speechSynthesis' in window)) {
      onEndRef.current?.();
      return;
    }
    window.speechSynthesis.cancel();

    const prefs     = PERSONA_VOICE[persona];
    const enVoices  = voices.filter(v => v.lang.startsWith('en'));
    const preferred = enVoices.find(v =>
      prefs.preferFemale
        ? /female|zira|samantha|victoria|karen|moira/i.test(v.name)
        : /male|david|james|mark|daniel/i.test(v.name),
    ) ?? enVoices[0] ?? voices[0];

    const utt   = new SpeechSynthesisUtterance(text);
    if (preferred) utt.voice = preferred;
    utt.rate  = prefs.rate;
    utt.pitch = prefs.pitch;
    utt.lang  = 'en-US';

    utt.onstart = () => { setIsSpeaking(true);  onStartRef.current?.(); };
    utt.onend   = () => { setIsSpeaking(false); onEndRef.current?.();   };
    utt.onerror = () => { setIsSpeaking(false); onEndRef.current?.();   };

    window.speechSynthesis.speak(utt);
    setIsSpeaking(true);
  }, [voices]);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    onEndRef.current?.();
  }, []);

  return { speak, stop, isSpeaking, isSupported };
}
