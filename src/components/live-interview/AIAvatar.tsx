'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AvatarPersona, SpeakingState } from '@/types/live-interview';
import { PERSONA_META } from '@/types/live-interview';

interface AIAvatarProps {
  persona:       AvatarPersona;
  speakingState: SpeakingState;
  className?:    string;
}

// Waveform bar config
const BARS = 7;

export default function AIAvatar({ persona, speakingState, className = '' }: AIAvatarProps) {
  const meta  = PERSONA_META[persona];
  const [c1, c2] = meta.color;
  const isSpeak   = speakingState === 'speaking';
  const isListen  = speakingState === 'listening';
  const isThink   = speakingState === 'thinking';

  // Mouth animation frame cycling
  const [mouthOpen, setMouthOpen] = useState(0);
  const frameRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isSpeak) {
      frameRef.current = setInterval(() => {
        setMouthOpen(Math.random());
      }, 120);
    } else {
      if (frameRef.current) clearInterval(frameRef.current);
      setMouthOpen(0);
    }
    return () => { if (frameRef.current) clearInterval(frameRef.current); };
  }, [isSpeak]);

  const ringColor  = isSpeak ? c1 : isListen ? '#06b6d4' : isThink ? '#a78bfa' : '#374151';
  const ringOpacity = isSpeak || isListen ? 1 : 0.3;
  const mouthY     = 148 + mouthOpen * 14; // 148–162

  return (
    <div className={`flex flex-col items-center gap-4 ${className}`}>
      {/* Avatar frame */}
      <div className="relative">
        {/* Outer glow ring */}
        <motion.div
          animate={{
            boxShadow: isSpeak
              ? [`0 0 0 3px ${c1}60, 0 0 30px ${c1}40`, `0 0 0 6px ${c1}40, 0 0 50px ${c1}30`]
              : isListen
              ? `0 0 0 3px #06b6d460, 0 0 20px #06b6d430`
              : `0 0 0 2px ${c1}20`,
          }}
          transition={{ duration: 0.6, repeat: isSpeak ? Infinity : 0, repeatType: 'reverse' }}
          className="rounded-full"
          style={{ padding: 4 }}
        >
          {/* Avatar circle */}
          <div
            className="relative h-52 w-52 rounded-full overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${c1}22 0%, ${c2}22 100%)`, border: `3px solid ${c1}40` }}
          >
            {/* Background gradient */}
            <div
              className="absolute inset-0"
              style={{ background: `radial-gradient(ellipse at 40% 35%, ${c1}30 0%, transparent 70%)` }}
            />

            {/* SVG face */}
            <svg viewBox="0 0 200 220" className="absolute inset-0 h-full w-full" style={{ filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))' }}>
              {/* Shoulders / suit */}
              <ellipse cx="100" cy="230" rx="80" ry="50" fill={c1} opacity="0.85" />
              <ellipse cx="100" cy="225" rx="55" ry="35" fill={c2} opacity="0.7" />
              {/* Collar/tie */}
              <polygon points="95,185 105,185 102,210 100,215 98,210" fill="white" opacity="0.9" />
              {/* Neck */}
              <rect x="88" y="168" width="24" height="20" rx="4" fill="#e8c9a0" />
              {/* Head */}
              <ellipse cx="100" cy="130" rx="52" ry="58" fill="#f5d5b0" />
              {/* Hair */}
              <ellipse cx="100" cy="78" rx="52" ry="28" fill={c1} opacity="0.9" />
              <ellipse cx="52"  cy="105" rx="12" ry="20" fill={c1} opacity="0.9" />
              <ellipse cx="148" cy="105" rx="12" ry="20" fill={c1} opacity="0.9" />
              {/* Eyes */}
              <ellipse cx="80"  cy="118" rx="8" ry="9"  fill="white" />
              <ellipse cx="120" cy="118" rx="8" ry="9"  fill="white" />
              <ellipse cx="81"  cy="119" rx="5" ry="6"  fill="#1e293b" />
              <ellipse cx="121" cy="119" rx="5" ry="6"  fill="#1e293b" />
              {/* Pupils */}
              <circle cx="82" cy="118" r="2" fill="white" />
              <circle cx="122" cy="118" r="2" fill="white" />
              {/* Eyebrows */}
              <path d="M 70 106 Q 80 102 90 106" stroke="#7c5c3a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <path d="M 110 106 Q 120 102 130 106" stroke="#7c5c3a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              {/* Nose */}
              <path d="M 98 128 Q 95 140 98 143 Q 102 145 105 143 Q 108 140 102 128" fill="#ddb592" />
              {/* Mouth - animated */}
              <motion.path
                d={`M 84 ${mouthY} Q 100 ${mouthY + mouthOpen * 10} 116 ${mouthY}`}
                stroke="#c47a5a"
                strokeWidth="2.5"
                fill={isSpeak ? `hsl(10,60%,75%)` : 'none'}
                strokeLinecap="round"
                transition={{ duration: 0.05 }}
              />
              {/* Subtle smile lines when not speaking */}
              {!isSpeak && (
                <>
                  <path d="M 78 148 Q 80 152 84 150" stroke="#ddb592" strokeWidth="1.5" fill="none" />
                  <path d="M 122 148 Q 120 152 116 150" stroke="#ddb592" strokeWidth="1.5" fill="none" />
                </>
              )}
            </svg>

            {/* Thinking spinner overlay */}
            <AnimatePresence>
              {isThink && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm"
                >
                  <div className="h-8 w-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Status badge */}
        <div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white"
          style={{ background: ringColor, opacity: ringOpacity }}
        >
          {isSpeak ? 'Speaking' : isListen ? 'Listening' : isThink ? 'Thinking…' : 'Ready'}
        </div>
      </div>

      {/* Waveform */}
      <div className="flex items-end gap-[3px] h-8">
        {Array.from({ length: BARS }).map((_, i) => (
          <motion.div
            key={i}
            className="w-1.5 rounded-full"
            style={{ backgroundColor: c1, opacity: isSpeak ? 0.9 : 0.2 }}
            animate={isSpeak ? {
              height: ['6px', `${16 + Math.sin(i * 1.3) * 14}px`, '6px'],
              opacity: [0.5, 1, 0.5],
            } : { height: '4px', opacity: 0.2 }}
            transition={isSpeak ? {
              duration: 0.5 + i * 0.08,
              repeat: Infinity,
              repeatType: 'reverse',
              ease: 'easeInOut',
            } : { duration: 0.3 }}
          />
        ))}
      </div>

      {/* Name + title */}
      <div className="text-center">
        <div className="text-[15px] font-bold text-white">{meta.name}</div>
        <div className="text-[11px] text-white/50">{meta.title} · {meta.company}</div>
      </div>
    </div>
  );
}
