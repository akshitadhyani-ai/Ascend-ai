'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { InterviewMessage } from '@/types/live-interview';
import { cn } from '@/lib/utils';

interface LiveTranscriptProps {
  messages:      InterviewMessage[];
  interimText:   string;
  interviewerName: string;
  className?:    string;
}

export default function LiveTranscript({ messages, interimText, interviewerName, className = '' }: LiveTranscriptProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, interimText]);

  return (
    <div className={cn('flex flex-col gap-2 overflow-y-auto', className)}>
      <AnimatePresence initial={false}>
        {messages.map(msg => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              'flex gap-2.5',
              msg.role === 'candidate' ? 'flex-row-reverse' : 'flex-row',
            )}
          >
            {/* Avatar dot */}
            <div className={cn(
              'h-6 w-6 rounded-full shrink-0 flex items-center justify-center text-[9px] font-bold text-white mt-0.5',
              msg.role === 'interviewer' ? 'bg-brand' : 'bg-cyan-500',
            )}>
              {msg.role === 'interviewer' ? interviewerName[0] : 'Y'}
            </div>

            {/* Bubble */}
            <div className={cn(
              'max-w-[80%] rounded-2xl px-3.5 py-2 text-[12px] leading-relaxed',
              msg.role === 'interviewer'
                ? 'bg-white/8 text-white/85 rounded-tl-sm'
                : 'bg-cyan-500/15 text-cyan-100 rounded-tr-sm',
            )}>
              {msg.text}
              {msg.evaluation && (
                <div className="mt-1.5 flex items-center gap-2 opacity-60">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[9px] font-bold text-white/40">
                    Score: {msg.evaluation.score}/10
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Interim live text */}
      {interimText && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-row-reverse gap-2.5"
        >
          <div className="h-6 w-6 rounded-full bg-cyan-500 shrink-0 flex items-center justify-center text-[9px] font-bold text-white mt-0.5">
            Y
          </div>
          <div className="max-w-[80%] rounded-2xl rounded-tr-sm px-3.5 py-2 text-[12px] leading-relaxed bg-cyan-500/8 text-cyan-300/60 italic border border-cyan-500/20">
            {interimText}
            <span className="inline-block h-3 w-0.5 bg-cyan-400 ml-0.5 animate-pulse" />
          </div>
        </motion.div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
