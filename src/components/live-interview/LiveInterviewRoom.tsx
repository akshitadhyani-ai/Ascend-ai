'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Video, VideoOff, PhoneOff,
  Send, ChevronRight, Loader2, AlertCircle, Wifi,
  Brain, BarChart2, MessageSquare,
} from 'lucide-react';
import type { SpeakingState, InterviewMessage, AnswerAnalytics } from '@/types/live-interview';
import { PERSONA_META } from '@/types/live-interview';
import { useLiveInterviewStore } from '@/store/liveInterviewStore';
import { useResumeStore } from '@/store/resumeStore';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useElevenLabs } from '@/hooks/useElevenLabs';
import { useInterviewAnalytics } from '@/hooks/useInterviewAnalytics';
import { extractMemoryFromAnswer } from '@/lib/interviewMemory';
import { generateId } from '@/lib/utils';
import { cn } from '@/lib/utils';
import AIAvatar from './AIAvatar';
import UserVideoFeed from './UserVideoFeed';
import LiveTranscript from './LiveTranscript';
import AnalyticsPanel from './AnalyticsPanel';

type RoomState = 'connecting' | 'intro' | 'listening' | 'processing' | 'ai-speaking' | 'closing' | 'complete';
type SilenceStage = 'none' | 'reminder' | 'timeout';

const SILENCE_AUTO_SUBMIT_MS = 3000; // silence after speaking → auto-submit
const SILENCE_REMINDER_MS    = 7000; // silence from start of listening → gentle reminder
const SILENCE_TIMEOUT_MS     = 20000; // silence from start of listening → skip question

/* ── AI Orb ─────────────────────────────────────────────────────── */
function AIOrb({ state, personaColor }: { state: SpeakingState; personaColor: string[] }) {
  const isSpeaking  = state === 'speaking';
  const isThinking  = state === 'thinking';
  const isListening = state === 'listening';

  return (
    <div className="relative flex items-center justify-center">
      {[120, 96, 72].map((size, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width:  size,
            height: size,
            border: `1px solid ${
              isSpeaking  ? 'rgba(124,58,237,0.4)' :
              isListening ? 'rgba(34,211,238,0.35)' :
                            'rgba(255,255,255,0.07)'
            }`,
            animation: (isSpeaking || isListening)
              ? `pulse-ring ${1.4 + i * 0.3}s ease-in-out infinite`
              : 'none',
            animationDelay: `${i * 250}ms`,
            transition:     'border-color 0.3s ease',
          }}
        />
      ))}

      <div
        className="relative h-20 w-20 rounded-full flex items-center justify-center z-10"
        style={{
          background: `linear-gradient(135deg, ${personaColor[0]} 0%, ${personaColor[1] ?? '#22D3EE'} 100%)`,
          boxShadow: isSpeaking
            ? `0 0 40px ${personaColor[0]}60, 0 0 80px ${personaColor[0]}30`
            : isListening
            ? '0 0 40px rgba(34,211,238,0.4), 0 0 80px rgba(34,211,238,0.15)'
            : '0 0 20px rgba(124,58,237,0.3)',
          transition: 'box-shadow 0.5s ease',
        }}
      >
        {isThinking
          ? <Loader2 className="h-8 w-8 text-white animate-spin" />
          : <Brain className="h-8 w-8 text-white" style={{ opacity: isSpeaking ? 1 : 0.8 }} />
        }
      </div>

      {isSpeaking && (
        <div
          className="absolute flex items-end justify-center gap-[3px]"
          style={{ bottom: -28, left: '50%', transform: 'translateX(-50%)' }}
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="w-[3px] rounded-full wave-bar"
              style={{
                height:            20,
                background:        `linear-gradient(to top, ${personaColor[0]}, ${personaColor[1] ?? '#22D3EE'})`,
                opacity:           0.7,
                animationDuration: `${0.65 + (i % 4) * 0.12}s`,
                animationDelay:    `${(i % 5) * 80}ms`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Confidence Ring ─────────────────────────────────────────────── */
function ConfidenceRing({ value }: { value: number }) {
  const r    = 30;
  const circ = 2 * Math.PI * r;
  const fill = circ * (value / 100);
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative h-16 w-16">
        <svg viewBox="0 0 72 72" className="w-full h-full -rotate-90">
          <circle cx="36" cy="36" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
          <circle
            cx="36" cy="36" r={r}
            fill="none"
            stroke="url(#conf-grad)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${fill} ${circ}`}
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
          <defs>
            <linearGradient id="conf-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-white">{value}%</span>
        </div>
      </div>
      <span className="text-[10px] uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.4)' }}>
        Confidence
      </span>
    </div>
  );
}

/* ── Main Component ──────────────────────────────────────────────── */
export default function LiveInterviewRoom() {
  const { form: resume }   = useResumeStore();
  const store              = useLiveInterviewStore();
  const { config, session, addMessage, setPhase, setReport, incrementQuestion, updateMemory, updateSessionAnalytics } = store;
  const persona            = PERSONA_META[config?.avatarPersona ?? 'hr-recruiter'];

  const [roomState,        setRoomState]        = useState<RoomState>('connecting');
  const [speakingState,    setSpeakingState]     = useState<SpeakingState>('idle');
  const [micOn,            setMicOn]             = useState(true);
  const [camOn,            setCamOn]             = useState(true);
  const [transcriptOpen,   setTranscriptOpen]    = useState(true);
  const [analyticsOpen,    setAnalyticsOpen]     = useState(false);
  const [errorMsg,         setErrorMsg]          = useState<string | null>(null);
  const [sessionId,        setSessionId]         = useState<string | null>(null);
  const [totalQuestions,   setTotalQuestions]    = useState(10);
  const [questionNum,      setQuestionNum]       = useState(0);
  const [messages,         setMessages]          = useState<InterviewMessage[]>([]);
  const [interimText,      setInterimText]       = useState('');
  const [pendingAnswer,    setPendingAnswer]      = useState('');
  const [elapsedSecs,      setElapsedSecs]       = useState(0);
  const [mediaStream,      setMediaStream]       = useState<MediaStream | null>(null);
  const [generatingReport, setGeneratingReport]  = useState(false);
  const [confidence,       setConfidence]        = useState(72);
  const [silenceStage,     setSilenceStage]      = useState<SilenceStage>('none');
  const [lastAnalytics,    setLastAnalytics]     = useState<AnswerAnalytics | null>(null);

  // Refs for callback closures
  const roomStateRef       = useRef<RoomState>('connecting');
  const pendingAnswerRef   = useRef('');
  const questionNumRef     = useRef(0);
  const sessionIdRef       = useRef<string | null>(null);
  const startTimeRef       = useRef(Date.now());
  const hasSpokeThisTurn   = useRef(false);      // did user speak at all this listening turn?
  const listeningStartRef  = useRef<number>(0);  // when did we enter listening state?
  const lastSpeechAtRef    = useRef<number>(0);  // when did user last produce interim STT?
  const silenceIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const submitDebounceRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reminderShownRef   = useRef(false);

  roomStateRef.current     = roomState;
  pendingAnswerRef.current = pendingAnswer;
  questionNumRef.current   = questionNum;
  sessionIdRef.current     = sessionId;

  // Analytics hook
  const { startTracking, analyzeAnswer, sessionStats } = useInterviewAnalytics();

  // ── TTS: ElevenLabs with Web Speech fallback ─────────────────────
  const { speak, stop: stopSpeech, isSpeaking, isLoading: ttsLoading } = useElevenLabs(
    () => setSpeakingState('speaking'),
    () => {
      setSpeakingState('listening');
      if (roomStateRef.current !== 'closing' && roomStateRef.current !== 'complete') {
        setRoomState('listening');
        enterListeningState();
        recStart();
      }
    },
  );

  // ── STT: Web Speech API ──────────────────────────────────────────
  const {
    start: recStart,
    stop:  recStop,
    interimText: interimSTT,
    isSupported: sttSupported,
  } = useSpeechRecognition({
    onResult: (text, _isFinal) => {
      setInterimText(text);
      setPendingAnswer(text);
      // User spoke — update tracking
      lastSpeechAtRef.current  = Date.now();
      hasSpokeThisTurn.current = true;
      setSilenceStage('none');
      reminderShownRef.current = false;
      // Clear previous submit debounce
      if (submitDebounceRef.current) clearTimeout(submitDebounceRef.current);
      // 3s after last speech → auto-submit if 5+ words
      submitDebounceRef.current = setTimeout(() => {
        if (
          roomStateRef.current === 'listening' &&
          pendingAnswerRef.current.trim().split(/\s+/).filter(Boolean).length >= 5
        ) {
          handleSubmitAnswer();
        }
      }, SILENCE_AUTO_SUBMIT_MS);
    },
    onEnd: () => {
      setInterimText('');
      setSpeakingState('idle');
    },
  });

  // ── Elapsed timer ─────────────────────────────────────────────────
  useEffect(() => {
    const t = setInterval(() => setElapsedSecs(s => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  // ── Media setup ───────────────────────────────────────────────────
  useEffect(() => {
    async function setupMedia() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setMediaStream(stream);
        store.setMicGranted(true);
        store.setCamGranted(true);
      } catch {
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
          setMediaStream(audioOnly);
          store.setMicGranted(true);
        } catch { /* no media */ }
      }
    }
    setupMedia();
    return () => { mediaStream?.getTracks().forEach(t => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Session init ──────────────────────────────────────────────────
  useEffect(() => { initSession(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Silence detection interval ────────────────────────────────────
  function startSilenceInterval() {
    clearSilenceInterval();
    silenceIntervalRef.current = setInterval(() => {
      if (roomStateRef.current !== 'listening') return;
      const now          = Date.now();
      const sinceStart   = now - listeningStartRef.current;
      const sinceSpeech  = lastSpeechAtRef.current > 0
        ? now - lastSpeechAtRef.current
        : sinceStart;

      // Only apply start-of-turn timers when user hasn't spoken yet
      if (!hasSpokeThisTurn.current) {
        if (sinceStart >= SILENCE_TIMEOUT_MS) {
          clearSilenceInterval();
          setSilenceStage('timeout');
        } else if (sinceStart >= SILENCE_REMINDER_MS && !reminderShownRef.current) {
          reminderShownRef.current = true;
          setSilenceStage('reminder');
        }
      } else if (sinceSpeech >= SILENCE_AUTO_SUBMIT_MS + 500) {
        // Safety net: if the debounce missed somehow, still auto-submit
        const words = pendingAnswerRef.current.trim().split(/\s+/).filter(Boolean).length;
        if (words >= 5 && roomStateRef.current === 'listening') {
          clearSilenceInterval();
          handleSubmitAnswer();
        }
      }
    }, 500);
  }

  function clearSilenceInterval() {
    if (silenceIntervalRef.current) {
      clearInterval(silenceIntervalRef.current);
      silenceIntervalRef.current = null;
    }
  }

  function enterListeningState() {
    listeningStartRef.current  = Date.now();
    lastSpeechAtRef.current    = 0;
    hasSpokeThisTurn.current   = false;
    reminderShownRef.current   = false;
    setSilenceStage('none');
    startTracking(); // begin analytics timing
    startSilenceInterval();
  }

  // ── Session initialization ────────────────────────────────────────
  async function initSession() {
    setRoomState('connecting');
    setSpeakingState('thinking');
    try {
      const res = await fetch('/api/interview/live/session', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ resume, config }),
      });
      if (!res.ok) throw new Error('session init failed');
      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? 'init error');

      const data = json.data;
      setSessionId(data.sessionId);
      setTotalQuestions(data.totalQuestions);
      startTimeRef.current = Date.now();

      const introMsg: InterviewMessage = {
        id:           generateId(),
        role:         'interviewer',
        text:         `${data.greeting} ${data.firstQuestion}`,
        timestamp:    Date.now(),
        questionType: data.questionType,
      };
      addInterviewerMsg(introMsg);
      setQuestionNum(1);
      questionNumRef.current = 1;

      setRoomState('ai-speaking');
      setSpeakingState('speaking');
      speak(`${data.greeting} ${data.firstQuestion}`, config?.avatarPersona ?? 'hr-recruiter');

    } catch {
      setErrorMsg('Failed to start interview. Please refresh and try again.');
      setSpeakingState('idle');
    }
  }

  function addInterviewerMsg(msg: InterviewMessage) {
    setMessages(prev => [...prev, msg]);
    addMessage(msg);
  }

  function addCandidateMsg(text: string, analytics?: AnswerAnalytics, evaluation?: InterviewMessage['evaluation']): InterviewMessage {
    const msg: InterviewMessage = {
      id:        generateId(),
      role:      'candidate',
      text,
      timestamp: Date.now(),
      evaluation,
      analytics,
    };
    setMessages(prev => [...prev, msg]);
    addMessage(msg);
    return msg;
  }

  // ── Submit answer ─────────────────────────────────────────────────
  const handleSubmitAnswer = useCallback(async () => {
    if (roomStateRef.current !== 'listening') return;
    const answer = pendingAnswerRef.current.trim();
    if (!answer) return;

    recStop();
    stopSpeech();
    clearSilenceInterval();
    if (submitDebounceRef.current) clearTimeout(submitDebounceRef.current);
    setInterimText('');
    setPendingAnswer('');
    setSilenceStage('none');
    setRoomState('processing');
    setSpeakingState('thinking');

    // Analytics
    const analytics = analyzeAnswer(answer);
    setLastAnalytics(analytics);
    updateSessionAnalytics(analytics);

    // Confidence display update
    setConfidence(Math.min(98, Math.max(42, analytics.confidenceScore)));

    // Memory extraction
    const memoryUpdate = extractMemoryFromAnswer(answer);
    updateMemory(memoryUpdate);

    addCandidateMsg(answer, analytics);

    const nextQNum = questionNumRef.current + 1;
    setQuestionNum(nextQNum);
    questionNumRef.current = nextQNum;
    incrementQuestion();

    try {
      const currentSession  = useLiveInterviewStore.getState().session;
      const currentMemory   = useLiveInterviewStore.getState().memory;

      const res = await fetch('/api/interview/live/respond', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          userAnswer:     answer,
          history:        currentSession?.messages.slice(-12) ?? [],
          questionNumber: questionNumRef.current - 1,
          totalQuestions,
          config,
          resume,
          memory:         currentMemory,
          analytics:      {
            wordsPerMinute:  analytics.wordsPerMinute,
            fillerWordCount: analytics.fillerWordCount,
            confidenceScore: analytics.confidenceScore,
          },
        }),
      });

      if (!res.ok) throw new Error('respond failed');
      const json = await res.json();
      if (!json.success) throw new Error(json.error ?? 'respond error');

      const data    = json.data;
      const aiText  = data.nextQuestion
        ? `${data.acknowledgment} ${data.nextQuestion}`
        : data.acknowledgment;

      const aiMsg: InterviewMessage = {
        id:           generateId(),
        role:         'interviewer',
        text:         aiText,
        timestamp:    Date.now(),
        questionType: data.isComplete ? undefined : 'follow-up',
      };
      addInterviewerMsg(aiMsg);

      if (data.isComplete) {
        setRoomState('closing');
        setSpeakingState('speaking');
        speak(aiText, config?.avatarPersona ?? 'hr-recruiter');
        const estimatedDuration = Math.max(3000, (aiText.length / 14) * 1000 + 2000);
        setTimeout(() => generateReport(), estimatedDuration);
      } else {
        setRoomState('ai-speaking');
        setSpeakingState('speaking');
        speak(aiText, config?.avatarPersona ?? 'hr-recruiter');
      }

    } catch {
      setErrorMsg('Connection issue — click the mic to continue.');
      setRoomState('listening');
      setSpeakingState('listening');
      enterListeningState();
      recStart();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalQuestions]);

  // ── Skip question (after 20s timeout) ───────────────────────────
  async function handleSkipQuestion() {
    setSilenceStage('none');
    if (pendingAnswer.trim().split(/\s+/).filter(Boolean).length >= 3) {
      handleSubmitAnswer();
    } else {
      // Submit a placeholder and advance
      recStop();
      clearSilenceInterval();
      if (submitDebounceRef.current) clearTimeout(submitDebounceRef.current);
      setPendingAnswer('');
      setInterimText('');
      setRoomState('processing');
      setSpeakingState('thinking');

      const placeholder = '[No answer provided — question skipped]';
      addCandidateMsg(placeholder);

      const nextQNum = questionNumRef.current + 1;
      setQuestionNum(nextQNum);
      questionNumRef.current = nextQNum;
      incrementQuestion();

      try {
        const currentSession = useLiveInterviewStore.getState().session;
        const currentMemory  = useLiveInterviewStore.getState().memory;
        const res = await fetch('/api/interview/live/respond', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({
            userAnswer:     'I need to skip this question.',
            history:        currentSession?.messages.slice(-10) ?? [],
            questionNumber: questionNumRef.current - 1,
            totalQuestions,
            config,
            resume,
            memory:         currentMemory,
          }),
        });

        if (!res.ok) throw new Error('skip failed');
        const json = await res.json();
        if (!json.success) throw new Error(json.error ?? 'skip error');

        const data   = json.data;
        const aiText = data.nextQuestion
          ? `${data.acknowledgment} ${data.nextQuestion}`
          : data.acknowledgment;

        addInterviewerMsg({
          id: generateId(), role: 'interviewer', text: aiText,
          timestamp: Date.now(), questionType: 'follow-up',
        });

        if (data.isComplete) {
          setRoomState('closing');
          setSpeakingState('speaking');
          speak(aiText, config?.avatarPersona ?? 'hr-recruiter');
          setTimeout(() => generateReport(), 4000);
        } else {
          setRoomState('ai-speaking');
          setSpeakingState('speaking');
          speak(aiText, config?.avatarPersona ?? 'hr-recruiter');
        }
      } catch {
        setErrorMsg('Connection issue.');
        setRoomState('listening');
        setSpeakingState('listening');
        enterListeningState();
        recStart();
      }
    }
  }

  // ── Report generation ─────────────────────────────────────────────
  async function generateReport() {
    setRoomState('complete');
    setSpeakingState('idle');
    setGeneratingReport(true);
    try {
      const currentSession   = useLiveInterviewStore.getState().session;
      const currentAnalytics = useLiveInterviewStore.getState().sessionAnalytics;
      const res = await fetch('/api/interview/live/report', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          session:          currentSession,
          resume,
          sessionAnalytics: currentAnalytics,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success) setReport(json.data);
      }
    } catch { /* fallback to partial report */ }
    setGeneratingReport(false);
    setPhase('report');
  }

  function toggleMic() {
    setMicOn(v => {
      const next = !v;
      mediaStream?.getAudioTracks().forEach(t => { t.enabled = next; });
      return next;
    });
  }

  function toggleCam() {
    setCamOn(v => {
      const next = !v;
      mediaStream?.getVideoTracks().forEach(t => { t.enabled = next; });
      return next;
    });
  }

  function handleEndInterview() {
    recStop();
    stopSpeech();
    clearSilenceInterval();
    generateReport();
  }

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const progress       = Math.min(100, ((questionNum - 1) / totalQuestions) * 100);
  const personaColors  = persona.color ?? ['#7C3AED', '#22D3EE'];
  const firstName      = persona.name.split(' ')[0];

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden select-none"
      style={{ background: 'var(--color-bg)' }}
    >
      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between px-6 py-3 shrink-0 z-10"
        style={{
          background:     'rgba(11,16,32,0.85)',
          backdropFilter: 'blur(20px)',
          borderBottom:   '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Left */}
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[13px] font-semibold text-white">{persona.name}</span>
          <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.3)' }}>·</span>
          <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
            {config?.targetRole ?? 'Interview'}
          </span>
          {ttsLoading && (
            <span className="text-[10px] text-amber-400 flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Loading voice…
            </span>
          )}
        </div>

        {/* Center: timer + progress */}
        <div className="flex items-center gap-5">
          <span className="text-[13px] font-mono font-bold" style={{ color: 'rgba(255,255,255,0.6)' }}>
            {formatTime(elapsedSecs)}
          </span>
          <div className="flex items-center gap-2">
            <div className="w-36 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${progress}%`, background: 'var(--grad-primary)' }}
              />
            </div>
            <span className="text-[11px] font-mono" style={{ color: 'rgba(255,255,255,0.35)' }}>
              {Math.max(0, questionNum - 1)}/{totalQuestions}
            </span>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          <ConfidenceRing value={confidence} />
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
            <Wifi className="h-3 w-3" /> Connected
          </div>
        </div>
      </div>

      {/* ── Main area ───────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Center: AI + user video ──────────────────────────────── */}
        <div className="flex-1 flex flex-col items-center justify-center relative p-8">
          {/* Aurora background */}
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute inset-0"
              style={{
                background:  `radial-gradient(ellipse 60% 50% at 50% 40%, ${personaColors[0]}18 0%, transparent 65%)`,
                transition:  'background 0.5s ease',
              }}
            />
            <div className="absolute inset-0 grid-overlay opacity-20" />
          </div>

          {/* AI Avatar + Orb */}
          <div className="relative z-10 flex flex-col items-center gap-12">
            <AIOrb state={speakingState} personaColor={personaColors} />
            <AIAvatar
              persona={config?.avatarPersona ?? 'hr-recruiter'}
              speakingState={speakingState}
              className="relative z-10"
            />
          </div>

          {/* State overlays */}
          <AnimatePresence>
            {roomState === 'connecting' && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-20"
                style={{ background: 'rgba(11,16,32,0.8)', backdropFilter: 'blur(8px)' }}
              >
                <div
                  className="h-12 w-12 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: 'rgba(124,58,237,0.3)', borderTopColor: 'var(--color-accent)' }}
                />
                <p className="text-[14px]" style={{ color: 'rgba(255,255,255,0.6)' }}>
                  Connecting to {firstName}…
                </p>
              </motion.div>
            )}

            {roomState === 'processing' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-5 py-2.5 rounded-2xl z-20"
                style={{
                  background:     'rgba(255,255,255,0.06)',
                  border:         '1px solid rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" style={{ color: 'var(--color-accent-2)' }} />
                <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  {firstName} is thinking…
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* User PiP */}
          <div className="absolute bottom-5 right-5 z-20">
            <UserVideoFeed
              stream={mediaStream}
              micOn={micOn}
              camOn={camOn}
              isSpeaking={roomState === 'listening' && !!interimSTT}
              name="You"
              className="h-32 w-44 sm:h-40 sm:w-56"
            />
          </div>
        </div>

        {/* Transcript panel ─────────────────────────────────────── */}
        <AnimatePresence>
          {transcriptOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="h-full flex flex-col shrink-0 overflow-hidden"
              style={{
                borderLeft:     '1px solid rgba(255,255,255,0.06)',
                background:     'rgba(17,24,39,0.7)',
                backdropFilter: 'blur(20px)',
              }}
            >
              <div
                className="px-5 py-3 text-[10px] font-bold uppercase tracking-widest"
                style={{ color: 'rgba(255,255,255,0.3)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}
              >
                Live Transcript
              </div>
              <LiveTranscript
                messages={messages}
                interimText={interimSTT}
                interviewerName={persona.name}
                className="flex-1 p-4 overflow-y-auto"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Analytics panel ──────────────────────────────────────── */}
        <AnalyticsPanel
          lastAnswer={lastAnalytics}
          session={sessionStats}
          isOpen={analyticsOpen}
        />
      </div>

      {/* ── Silence reminder banner ─────────────────────────────── */}
      <AnimatePresence>
        {roomState === 'listening' && silenceStage === 'reminder' && (
          <motion.div
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 flex items-center gap-2.5 px-5 py-2.5 rounded-2xl z-25"
            style={{
              background:     'rgba(245,158,11,0.12)',
              border:         '1px solid rgba(245,158,11,0.3)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <span className="text-[12px] font-medium" style={{ color: '#fcd34d' }}>
              Take your time — I&apos;m listening whenever you&apos;re ready.
            </span>
          </motion.div>
        )}

        {roomState === 'listening' && silenceStage === 'timeout' && (
          <motion.div
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 flex items-center gap-3 px-5 py-3 rounded-2xl z-25"
            style={{
              background:     'rgba(124,58,237,0.12)',
              border:         '1px solid rgba(124,58,237,0.35)',
              backdropFilter: 'blur(16px)',
            }}
          >
            <span className="text-[12px] font-medium text-white/80">
              No rush — would you like to skip this question?
            </span>
            <button
              onClick={handleSkipQuestion}
              className="px-3 py-1 rounded-lg text-[11px] font-bold text-white transition-all hover:opacity-90"
              style={{ background: 'rgba(124,58,237,0.6)' }}
            >
              Skip →
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Error bar ───────────────────────────────────────────── */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2.5 rounded-xl z-30 text-[12px]"
            style={{
              background: 'rgba(239,68,68,0.15)',
              border:     '1px solid rgba(239,68,68,0.3)',
              color:      '#fca5a5',
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {errorMsg}
            <button onClick={() => setErrorMsg(null)} className="ml-2 opacity-60 hover:opacity-100">✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Answer bar (while listening) ────────────────────────── */}
      <AnimatePresence>
        {roomState === 'listening' && (
          <motion.div
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
            className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-5 py-3.5 rounded-2xl max-w-lg w-[calc(100%-3rem)]"
            style={{
              background:     'rgba(17,24,39,0.85)',
              border:         '1px solid rgba(34,211,238,0.2)',
              backdropFilter: 'blur(20px)',
            }}
          >
            {/* Live waveform indicator */}
            <div className="flex items-center gap-[3px] flex-none">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="w-[2px] rounded-full wave-bar"
                  style={{
                    height:            16,
                    background:        'var(--color-cyan)',
                    opacity:           0.7,
                    animationDuration: `${0.6 + i * 0.15}s`,
                    animationDelay:    `${i * 80}ms`,
                  }}
                />
              ))}
            </div>

            <div className="flex-1 min-w-0">
              <p
                className="text-[10px] font-semibold uppercase tracking-wide mb-0.5"
                style={{ color: 'var(--color-cyan)' }}
              >
                Your answer
              </p>
              <p className="text-[12.5px] truncate" style={{ color: 'rgba(255,255,255,0.8)' }}>
                {interimSTT || pendingAnswer || (
                  <span style={{ color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' }}>
                    Listening… speak now
                  </span>
                )}
              </p>
            </div>

            {(pendingAnswer || interimSTT) && (
              <button
                onClick={handleSubmitAnswer}
                className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 hover:opacity-90 transition-all"
                style={{ background: 'var(--grad-primary)', boxShadow: 'var(--shadow-glow-sm)' }}
              >
                <Send className="h-4 w-4 text-white" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Generating report overlay ────────────────────────────── */}
      <AnimatePresence>
        {generatingReport && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-6 z-40"
            style={{ background: 'rgba(11,16,32,0.9)', backdropFilter: 'blur(12px)' }}
          >
            <div
              className="h-14 w-14 rounded-full border-2 animate-spin"
              style={{ borderColor: 'rgba(124,58,237,0.3)', borderTopColor: 'var(--color-accent)' }}
            />
            <div className="text-center">
              <p className="text-[17px] font-bold text-white">Generating Your Report</p>
              <p className="text-[13px] mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Analyzing performance with GPT-4.1…
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bottom control bar ──────────────────────────────────── */}
      <div
        className="flex items-center justify-center gap-4 px-6 py-4 shrink-0"
        style={{
          background:     'rgba(11,16,32,0.9)',
          backdropFilter: 'blur(20px)',
          borderTop:      '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Mic */}
        <button
          onClick={toggleMic}
          title={micOn ? 'Mute mic' : 'Unmute mic'}
          className="h-11 w-11 rounded-full flex items-center justify-center transition-all"
          style={{
            background: micOn ? 'rgba(255,255,255,0.08)' : 'rgba(239,68,68,0.7)',
            border:     micOn ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(239,68,68,0.5)',
          }}
        >
          {micOn ? <Mic className="h-5 w-5 text-white" /> : <MicOff className="h-5 w-5 text-white" />}
        </button>

        {/* Camera */}
        <button
          onClick={toggleCam}
          title={camOn ? 'Turn off camera' : 'Turn on camera'}
          className="h-11 w-11 rounded-full flex items-center justify-center transition-all"
          style={{
            background: camOn ? 'rgba(255,255,255,0.08)' : 'rgba(239,68,68,0.7)',
            border:     camOn ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(239,68,68,0.5)',
          }}
        >
          {camOn ? <Video className="h-5 w-5 text-white" /> : <VideoOff className="h-5 w-5 text-white" />}
        </button>

        {/* Manual submit */}
        {roomState === 'listening' && (pendingAnswer || interimSTT) && (
          <button
            onClick={handleSubmitAnswer}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-[13px] font-semibold transition-all hover:opacity-90"
            style={{ background: 'var(--grad-primary)', boxShadow: 'var(--shadow-glow-sm)' }}
          >
            <Send className="h-4 w-4" /> Submit Answer
          </button>
        )}

        {/* Transcript toggle */}
        <button
          onClick={() => setTranscriptOpen(v => !v)}
          title="Toggle transcript"
          className={cn(
            'h-11 w-11 rounded-full flex items-center justify-center transition-all',
            transcriptOpen ? 'bg-brand/20 border-brand/40' : 'bg-white/5 border-white/10',
          )}
          style={{ border: '1px solid' }}
        >
          <MessageSquare className="h-5 w-5" style={{ color: transcriptOpen ? 'var(--color-accent)' : 'rgba(255,255,255,0.5)' }} />
        </button>

        {/* Analytics toggle */}
        <button
          onClick={() => setAnalyticsOpen(v => !v)}
          title="Toggle analytics"
          className={cn(
            'h-11 w-11 rounded-full flex items-center justify-center transition-all',
            analyticsOpen ? 'bg-emerald-500/20 border-emerald-500/40' : 'bg-white/5 border-white/10',
          )}
          style={{ border: '1px solid' }}
        >
          <BarChart2 className="h-5 w-5" style={{ color: analyticsOpen ? '#10b981' : 'rgba(255,255,255,0.5)' }} />
        </button>

        {/* End interview */}
        <button
          onClick={handleEndInterview}
          title="End interview"
          className="h-11 w-11 rounded-full flex items-center justify-center transition-all hover:opacity-90"
          style={{ background: '#dc2626', boxShadow: '0 0 20px rgba(220,38,38,0.4)' }}
        >
          <PhoneOff className="h-5 w-5 text-white" />
        </button>
      </div>

      {/* STT unsupported banner */}
      {!sttSupported && (
        <div
          className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-xl flex items-center gap-2 text-[11.5px]"
          style={{
            background: 'rgba(245,158,11,0.15)',
            border:     '1px solid rgba(245,158,11,0.3)',
            color:      '#fcd34d',
          }}
        >
          <AlertCircle className="h-3.5 w-3.5" />
          Voice recognition requires Chrome. Questions will advance automatically.
        </div>
      )}
    </div>
  );
}
