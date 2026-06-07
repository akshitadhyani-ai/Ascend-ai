'use client';

import { useState, useRef, useCallback } from 'react';
import type { AnswerAnalytics, SessionAnalytics } from '@/types/live-interview';

// Common filler words / phrases detected in spoken English
const FILLER_PATTERNS = [
  /\bum\b/g,
  /\buh\b/g,
  /\ber\b/g,
  /\bah\b/g,
  /\bhmm\b/g,
  /\blike\b/g,                  // only counts when used as a filler (crude but good enough)
  /\byou know\b/g,
  /\bi mean\b/g,
  /\bbasically\b/g,
  /\bactually\b/g,
  /\bliterally\b/g,
  /\bkind of\b/g,
  /\bsort of\b/g,
  /\bso uh\b/g,
  /\band uh\b/g,
  /\bright\??\b/g,
  /\bhonestly\b/g,
  /\byou see\b/g,
];

const FILLER_LABELS: string[] = [
  'um', 'uh', 'er', 'ah', 'hmm', 'like', 'you know', 'i mean',
  'basically', 'actually', 'literally', 'kind of', 'sort of',
  'so uh', 'and uh', 'right', 'honestly', 'you see',
];

function detectFillers(text: string): { count: number; unique: string[] } {
  const lower   = text.toLowerCase();
  const found   = new Map<string, number>();
  let   total   = 0;

  FILLER_PATTERNS.forEach((re, i) => {
    re.lastIndex = 0;
    const matches = lower.match(re);
    if (matches?.length) {
      found.set(FILLER_LABELS[i], (found.get(FILLER_LABELS[i]) ?? 0) + matches.length);
      total += matches.length;
    }
  });

  return { count: total, unique: Array.from(found.keys()) };
}

function calcWPM(wordCount: number, durationSecs: number): number {
  if (durationSecs < 2 || wordCount === 0) return 0;
  return Math.round((wordCount / durationSecs) * 60);
}

// Ideal spoken English: 130–160 WPM; interviews benefit from 120–150
function scoreConfidence(wpm: number, fillerRatio: number, wordCount: number): number {
  let score = 62;

  if (wpm >= 120 && wpm <= 160) score += 22;
  else if (wpm >= 100 && wpm <= 180) score += 12;
  else if (wpm >= 80  && wpm <= 200) score += 4;
  else if (wpm > 0)                  score -= 14;

  // Filler word penalty: max -28 pts
  score -= Math.min(28, Math.round(fillerRatio * 180));

  // Response length scoring
  if      (wordCount >= 60  && wordCount <= 220) score += 14;
  else if (wordCount >= 30  && wordCount <  60)  score += 6;
  else if (wordCount < 15)                        score -= 18;
  else if (wordCount > 280)                       score -= 6;

  return Math.max(10, Math.min(100, score));
}

function scorePacing(wpm: number): number {
  if (wpm === 0) return 50;
  const ideal     = 140;
  const deviation = Math.abs(wpm - ideal);
  return Math.max(20, 100 - Math.round(deviation * 0.85));
}

function scoreClarity(fillerRatio: number, wordCount: number): number {
  let score = 92;
  score -= Math.min(45, Math.round(fillerRatio * 220));
  if (wordCount < 20) score -= 18;
  return Math.max(15, score);
}

export function useInterviewAnalytics() {
  const startTimeRef = useRef<number>(Date.now());

  const [lastAnswerAnalytics, setLastAnswerAnalytics] = useState<AnswerAnalytics | null>(null);

  const [sessionStats, setSessionStats] = useState<SessionAnalytics>({
    totalFillerWords:  0,
    avgWordsPerMinute: 0,
    avgResponseLength: 0,
    avgConfidence:     0,
    totalSpeakingTime: 0,
    answerCount:       0,
  });

  const startTracking = useCallback(() => {
    startTimeRef.current = Date.now();
  }, []);

  const analyzeAnswer = useCallback((text: string): AnswerAnalytics => {
    const durationSecs = Math.max(1, (Date.now() - startTimeRef.current) / 1000);
    const words        = text.trim().split(/\s+/).filter(Boolean);
    const wordCount    = words.length;
    const { count: fillerCount, unique: fillerWords } = detectFillers(text);
    const fillerRatio  = wordCount > 0 ? fillerCount / wordCount : 0;
    const wpm          = calcWPM(wordCount, durationSecs);
    const confidence   = scoreConfidence(wpm, fillerRatio, wordCount);
    const pacing       = scorePacing(wpm);
    const clarity      = scoreClarity(fillerRatio, wordCount);

    const analytics: AnswerAnalytics = {
      wordCount,
      wordsPerMinute:   wpm,
      fillerWordCount:  fillerCount,
      fillerWords:      fillerWords.slice(0, 6),
      speakingDuration: Math.round(durationSecs),
      confidenceScore:  confidence,
      pacingScore:      pacing,
      clarityScore:     clarity,
    };

    setLastAnswerAnalytics(analytics);

    setSessionStats(prev => {
      const n = prev.answerCount + 1;
      return {
        totalFillerWords:  prev.totalFillerWords + fillerCount,
        avgWordsPerMinute: Math.round((prev.avgWordsPerMinute * prev.answerCount + wpm) / n),
        avgResponseLength: Math.round((prev.avgResponseLength * prev.answerCount + wordCount) / n),
        avgConfidence:     Math.round((prev.avgConfidence * prev.answerCount + confidence) / n),
        totalSpeakingTime: prev.totalSpeakingTime + Math.round(durationSecs),
        answerCount:       n,
      };
    });

    return analytics;
  }, []);

  const resetAnalytics = useCallback(() => {
    setLastAnswerAnalytics(null);
    setSessionStats({
      totalFillerWords:  0,
      avgWordsPerMinute: 0,
      avgResponseLength: 0,
      avgConfidence:     0,
      totalSpeakingTime: 0,
      answerCount:       0,
    });
  }, []);

  return { startTracking, analyzeAnswer, lastAnswerAnalytics, sessionStats, resetAnalytics };
}
