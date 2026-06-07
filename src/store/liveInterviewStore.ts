'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  InterviewConfig, InterviewMessage, LiveInterviewSession,
  InterviewReport, InterviewPhase, RoomPhase,
  InterviewMemory, SessionAnalytics, AnswerAnalytics,
} from '@/types/live-interview';
import { EMPTY_MEMORY, mergeMemory } from '@/lib/interviewMemory';
import { generateId } from '@/lib/utils';

const INITIAL_SESSION_ANALYTICS: SessionAnalytics = {
  totalFillerWords:  0,
  avgWordsPerMinute: 0,
  avgResponseLength: 0,
  avgConfidence:     0,
  totalSpeakingTime: 0,
  answerCount:       0,
};

interface LiveInterviewStore {
  // Navigation phase
  phase:    InterviewPhase;
  setPhase: (p: InterviewPhase) => void;

  // Config
  config:    InterviewConfig | null;
  setConfig: (c: InterviewConfig) => void;

  // Session
  session:      LiveInterviewSession | null;
  sessionId:    string | null;
  initSession:  (config: InterviewConfig) => string;
  addMessage:   (msg: InterviewMessage) => void;
  clearSession: () => void;

  // Room phase (within the interview room)
  roomPhase:    RoomPhase;
  setRoomPhase: (p: RoomPhase) => void;

  // Media permissions
  micGranted:    boolean;
  camGranted:    boolean;
  setMicGranted: (v: boolean) => void;
  setCamGranted: (v: boolean) => void;

  // Live state
  isAISpeaking:      boolean;
  isUserSpeaking:    boolean;
  liveTranscript:    string;
  questionCount:     number;
  setAISpeaking:     (v: boolean) => void;
  setUserSpeaking:   (v: boolean) => void;
  setLiveTranscript: (t: string) => void;
  incrementQuestion: () => void;

  // Interview memory — built up from candidate answers
  memory:       InterviewMemory;
  updateMemory: (update: Partial<InterviewMemory>) => void;
  resetMemory:  () => void;

  // Session analytics — aggregated from all answers
  sessionAnalytics:       SessionAnalytics;
  updateSessionAnalytics: (a: AnswerAnalytics) => void;
  resetSessionAnalytics:  () => void;

  // Report
  report:    InterviewReport | null;
  setReport: (r: InterviewReport) => void;

  // Premium
  isPremium:    boolean;
  setIsPremium: (v: boolean) => void;
}

export const useLiveInterviewStore = create<LiveInterviewStore>()(
  persist(
    (set, get) => ({
      phase:    'setup',
      setPhase: (phase) => set({ phase }),

      config:    null,
      setConfig: (config) => set({ config }),

      session:   null,
      sessionId: null,
      initSession(config) {
        const id = generateId();
        const session: LiveInterviewSession = {
          id,
          config,
          messages:      [],
          startTime:     Date.now(),
          questionCount: 0,
          sessionPhase:  'intro',
          memory:        { ...EMPTY_MEMORY },
        };
        set({
          session,
          sessionId:        id,
          config,
          questionCount:    0,
          memory:           { ...EMPTY_MEMORY },
          sessionAnalytics: { ...INITIAL_SESSION_ANALYTICS },
        });
        return id;
      },
      addMessage(msg) {
        set(s => ({
          session: s.session
            ? { ...s.session, messages: [...s.session.messages, msg] }
            : null,
        }));
      },
      clearSession() {
        set({
          session:          null,
          sessionId:        null,
          phase:            'setup',
          roomPhase:        'connecting',
          questionCount:    0,
          liveTranscript:   '',
          isAISpeaking:     false,
          isUserSpeaking:   false,
          micGranted:       false,
          camGranted:       false,
          memory:           { ...EMPTY_MEMORY },
          sessionAnalytics: { ...INITIAL_SESSION_ANALYTICS },
        });
      },

      roomPhase:    'connecting',
      setRoomPhase: (roomPhase) => set({ roomPhase }),

      micGranted:    false,
      camGranted:    false,
      setMicGranted: (v) => set({ micGranted: v }),
      setCamGranted: (v) => set({ camGranted: v }),

      isAISpeaking:      false,
      isUserSpeaking:    false,
      liveTranscript:    '',
      questionCount:     0,
      setAISpeaking:     (v) => set({ isAISpeaking: v }),
      setUserSpeaking:   (v) => set({ isUserSpeaking: v }),
      setLiveTranscript: (t) => set({ liveTranscript: t }),
      incrementQuestion: () => set(s => ({ questionCount: s.questionCount + 1 })),

      // Memory
      memory:       { ...EMPTY_MEMORY },
      updateMemory(update) {
        set(s => {
          const merged = mergeMemory(s.memory, update);
          // Also update the session object so it's included in report payload
          const session = s.session
            ? { ...s.session, memory: merged }
            : null;
          return { memory: merged, session };
        });
      },
      resetMemory: () => set({ memory: { ...EMPTY_MEMORY } }),

      // Analytics
      sessionAnalytics: { ...INITIAL_SESSION_ANALYTICS },
      updateSessionAnalytics(a: AnswerAnalytics) {
        set(s => {
          const prev = s.sessionAnalytics;
          const n    = prev.answerCount + 1;
          return {
            sessionAnalytics: {
              totalFillerWords:  prev.totalFillerWords + a.fillerWordCount,
              avgWordsPerMinute: Math.round((prev.avgWordsPerMinute * prev.answerCount + a.wordsPerMinute) / n),
              avgResponseLength: Math.round((prev.avgResponseLength * prev.answerCount + a.wordCount) / n),
              avgConfidence:     Math.round((prev.avgConfidence * prev.answerCount + a.confidenceScore) / n),
              totalSpeakingTime: prev.totalSpeakingTime + a.speakingDuration,
              answerCount:       n,
            },
          };
        });
      },
      resetSessionAnalytics: () => set({ sessionAnalytics: { ...INITIAL_SESSION_ANALYTICS } }),

      report:    null,
      setReport: (report) => set({ report }),

      isPremium:    true, // Open beta — all users have full access
      setIsPremium: (v) => set({ isPremium: v }),
    }),
    {
      name:    'live-interview-store',
      storage: createJSONStorage(() => {
        if (typeof window === 'undefined') return sessionStorage;
        return localStorage;
      }),
      partialize: (s) => ({
        report:    s.report,
        isPremium: s.isPremium,
        config:    s.config,
      }),
    },
  ),
);
