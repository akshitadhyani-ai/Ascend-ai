'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface ISpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [i: number]: { isFinal: boolean; [j: number]: { transcript: string } };
  };
}
interface ISpeechRecognition {
  lang:           string;
  continuous:     boolean;
  interimResults: boolean;
  onresult: ((e: ISpeechRecognitionEvent) => void) | null;
  onerror:  ((e: { error: string }) => void) | null;
  onend:    (() => void) | null;
  start():  void;
  stop():   void;
  abort():  void;
}
type SpeechRecognitionCtor = new () => ISpeechRecognition;

function getSR(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?:       SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface UseSpeechRecognitionOptions {
  onResult?:   (text: string, isFinal: boolean) => void;
  onEnd?:      (finalText: string) => void;
  onError?:    (err: string) => void;
  language?:   string;
}

export interface UseSpeechRecognitionReturn {
  isListening:  boolean;
  transcript:   string;
  interimText:  string;
  isSupported:  boolean;
  start:        () => void;
  stop:         () => void;
  reset:        () => void;
}

export function useSpeechRecognition({
  onResult,
  onEnd,
  onError,
  language = 'en-US',
}: UseSpeechRecognitionOptions = {}): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [transcript,  setTranscript]  = useState('');
  const [interimText, setInterimText] = useState('');
  const isSupported = !!getSR();

  const recRef        = useRef<ISpeechRecognition | null>(null);
  const finalRef      = useRef('');
  const onResultRef   = useRef(onResult);
  const onEndRef      = useRef(onEnd);
  onResultRef.current = onResult;
  onEndRef.current    = onEnd;

  useEffect(() => {
    const SR = getSR();
    if (!SR) return;

    const rec          = new SR();
    rec.lang           = language;
    rec.continuous     = true;
    rec.interimResults = true;

    rec.onresult = (e: ISpeechRecognitionEvent) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          finalRef.current += r[0].transcript + ' ';
          setTranscript(finalRef.current);
          setInterimText('');
          onResultRef.current?.(finalRef.current.trim(), true);
        } else {
          interim += r[0].transcript;
          setInterimText(interim);
          onResultRef.current?.(interim, false);
        }
      }
    };

    rec.onerror = (e: { error: string }) => {
      if (e.error !== 'no-speech' && e.error !== 'aborted') {
        onError?.(e.error);
      }
    };

    rec.onend = () => {
      setIsListening(false);
      setInterimText('');
      onEndRef.current?.(finalRef.current.trim());
    };

    recRef.current = rec;
    return () => rec.abort();
  }, [language, onError]);

  const start = useCallback(() => {
    if (!recRef.current || isListening) return;
    finalRef.current = '';
    setTranscript('');
    setInterimText('');
    try {
      recRef.current.start();
      setIsListening(true);
    } catch { /* already started */ }
  }, [isListening]);

  const stop = useCallback(() => {
    if (!recRef.current) return;
    try { recRef.current.stop(); } catch { /* already stopped */ }
    setIsListening(false);
  }, []);

  const reset = useCallback(() => {
    finalRef.current = '';
    setTranscript('');
    setInterimText('');
  }, []);

  return { isListening, transcript, interimText, isSupported, start, stop, reset };
}
