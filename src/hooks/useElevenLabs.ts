'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import type { AvatarPersona } from '@/types/live-interview';

export interface UseElevenLabsReturn {
  speak:      (text: string, persona: AvatarPersona) => Promise<void>;
  stop:       () => void;
  isSpeaking: boolean;
  isLoading:  boolean;
}

// Web Speech API fallback (no ElevenLabs key or API failure)
const FEMALE_PERSONAS: AvatarPersona[] = ['hr-recruiter', 'data-analyst-manager', 'product-manager'];

function webSpeechFallback(
  text:    string,
  persona: AvatarPersona,
  onStart?: () => void,
  onEnd?:   () => void,
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();

  const utt   = new SpeechSynthesisUtterance(text);
  utt.lang    = 'en-US';
  utt.rate    = persona === 'startup-founder' ? 1.08 : persona === 'faang-engineer' ? 0.97 : 0.94;
  utt.pitch   = FEMALE_PERSONAS.includes(persona) ? 1.07 : 0.96;

  const voices  = window.speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
  const isFem   = FEMALE_PERSONAS.includes(persona);
  const matched = voices.find(v =>
    isFem
      ? /female|zira|samantha|victoria|karen|moira/i.test(v.name)
      : /male|david|james|mark|daniel/i.test(v.name),
  ) ?? voices[0];
  if (matched) utt.voice = matched;

  utt.onstart = () => onStart?.();
  utt.onend   = () => onEnd?.();
  utt.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utt);
}

export function useElevenLabs(
  onStart?: () => void,
  onEnd?:   () => void,
): UseElevenLabsReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading,  setIsLoading]  = useState(false);

  const audioCtxRef  = useRef<AudioContext | null>(null);
  const sourceRef    = useRef<AudioBufferSourceNode | null>(null);
  const onStartRef   = useRef(onStart);
  const onEndRef     = useRef(onEnd);

  onStartRef.current = onStart;
  onEndRef.current   = onEnd;

  useEffect(() => {
    return () => {
      try { sourceRef.current?.stop(); } catch { /* already stopped */ }
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const stop = useCallback(() => {
    try { sourceRef.current?.stop(); } catch { /* already stopped */ }
    sourceRef.current = null;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsLoading(false);
  }, []);

  const speak = useCallback(async (text: string, persona: AvatarPersona) => {
    stop();

    const clipped = text.trim().slice(0, 500);
    if (!clipped) { onEndRef.current?.(); return; }

    setIsLoading(true);

    try {
      const res = await fetch('/api/interview/live/tts', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ text: clipped, persona }),
      });

      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);

      const arrayBuffer = await res.arrayBuffer();

      // Lazily create AudioContext (requires a user gesture on some browsers)
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new (
          window.AudioContext ??
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        )();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') await ctx.resume();

      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      const source      = ctx.createBufferSource();
      source.buffer     = audioBuffer;
      source.connect(ctx.destination);
      sourceRef.current = source;

      setIsLoading(false);
      setIsSpeaking(true);
      onStartRef.current?.();

      source.onended = () => {
        setIsSpeaking(false);
        onEndRef.current?.();
      };
      source.start(0);

    } catch {
      // ElevenLabs unavailable — fall back to browser TTS
      setIsLoading(false);
      setIsSpeaking(true);
      onStartRef.current?.();

      webSpeechFallback(clipped, persona, undefined, () => {
        setIsSpeaking(false);
        onEndRef.current?.();
      });
    }
  }, [stop]);

  return { speak, stop, isSpeaking, isLoading };
}
