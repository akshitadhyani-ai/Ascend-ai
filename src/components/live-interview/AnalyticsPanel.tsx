'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, MessageSquare, Zap, Timer, BarChart2 } from 'lucide-react';
import type { AnswerAnalytics, SessionAnalytics } from '@/types/live-interview';

interface AnalyticsPanelProps {
  lastAnswer: AnswerAnalytics | null;
  session:    SessionAnalytics;
  isOpen:     boolean;
}

function ScoreBar({
  label, value, color, max = 100,
}: {
  label: string; value: number; color: string; max?: number;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {label}
        </span>
        <span className="text-[10px] font-bold" style={{ color }}>{value}</span>
      </div>
      <div className="h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, (value / max) * 100)}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function StatRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="h-6 w-6 rounded-md flex items-center justify-center flex-none"
        style={{ background: 'rgba(255,255,255,0.04)' }}
      >
        <Icon className="h-3 w-3" style={{ color: 'rgba(255,255,255,0.3)' }} />
      </div>
      <div className="min-w-0">
        <div className="text-[8.5px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.28)' }}>
          {label}
        </div>
        <div className="text-[11px] font-bold text-white truncate">{value}</div>
      </div>
    </div>
  );
}

function wpmColor(wpm: number): string {
  if (wpm === 0) return '#6b7280';
  if (wpm >= 110 && wpm <= 170) return '#10b981';
  if (wpm >= 85  && wpm <= 200) return '#f59e0b';
  return '#ef4444';
}

export default function AnalyticsPanel({ lastAnswer, session, isOpen }: AnalyticsPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="analytics-panel"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 210, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
          className="h-full flex flex-col shrink-0 overflow-hidden"
          style={{
            borderLeft:      '1px solid rgba(255,255,255,0.06)',
            background:      'rgba(10,14,28,0.92)',
            backdropFilter:  'blur(24px)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center gap-2 px-4 py-3 shrink-0"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            <Activity className="h-3 w-3" style={{ color: 'rgba(255,255,255,0.3)' }} />
            <span className="text-[9.5px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Live Analytics
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">

            {/* Session stats */}
            <section className="flex flex-col gap-3">
              <p className="text-[8.5px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.2)' }}>
                Session
              </p>
              <StatRow icon={MessageSquare} label="Answers"       value={String(session.answerCount)} />
              <StatRow icon={Zap}           label="Avg WPM"       value={session.avgWordsPerMinute > 0 ? String(session.avgWordsPerMinute) : '—'} />
              <StatRow icon={Activity}      label="Filler Words"  value={String(session.totalFillerWords)} />
              <StatRow icon={Timer}         label="Speaking Time" value={session.totalSpeakingTime > 0 ? `${session.totalSpeakingTime}s` : '—'} />
              <StatRow icon={BarChart2}     label="Avg Words"     value={session.avgResponseLength > 0 ? String(session.avgResponseLength) : '—'} />
            </section>

            {/* Last answer breakdown */}
            {lastAnswer && lastAnswer.wordCount > 0 && (
              <section className="flex flex-col gap-3">
                <p className="text-[8.5px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.2)' }}>
                  Last Answer
                </p>

                {/* WPM */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      WPM
                    </span>
                    <span className="text-[10px] font-bold" style={{ color: wpmColor(lastAnswer.wordsPerMinute) }}>
                      {lastAnswer.wordsPerMinute > 0 ? lastAnswer.wordsPerMinute : '—'}
                    </span>
                  </div>
                  <div className="h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: wpmColor(lastAnswer.wordsPerMinute) }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (lastAnswer.wordsPerMinute / 200) * 100)}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                <ScoreBar label="Confidence" value={lastAnswer.confidenceScore} color="#7c3aed" />
                <ScoreBar label="Pacing"     value={lastAnswer.pacingScore}     color="#0891b2" />
                <ScoreBar label="Clarity"    value={lastAnswer.clarityScore}    color="#059669" />

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    Words
                  </span>
                  <span className="text-[11px] font-bold text-white">{lastAnswer.wordCount}</span>
                </div>

                {lastAnswer.fillerWordCount > 0 && (
                  <div>
                    <p className="text-[8.5px] font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'rgba(255,255,255,0.28)' }}>
                      Fillers detected
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {lastAnswer.fillerWords.slice(0, 5).map(f => (
                        <span
                          key={f}
                          className="px-1.5 py-0.5 rounded text-[8px] font-semibold"
                          style={{ background: 'rgba(239,68,68,0.12)', color: '#fca5a5' }}
                        >
                          &ldquo;{f}&rdquo;
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Running confidence bar */}
            {session.answerCount > 0 && (
              <section className="mt-auto pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <ScoreBar
                  label="Avg Confidence"
                  value={session.avgConfidence}
                  color={session.avgConfidence >= 70 ? '#10b981' : session.avgConfidence >= 48 ? '#f59e0b' : '#ef4444'}
                />
              </section>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
