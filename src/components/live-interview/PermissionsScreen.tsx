'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic, Video, CheckCircle2, AlertCircle, ChevronRight, Loader2 } from 'lucide-react';
import { useLiveInterviewStore } from '@/store/liveInterviewStore';
import { PERSONA_META } from '@/types/live-interview';
import { cn } from '@/lib/utils';

type PermState = 'idle' | 'requesting' | 'granted' | 'denied';

export default function PermissionsScreen() {
  const { config, setPhase, setMicGranted, setCamGranted } = useLiveInterviewStore();
  const persona = PERSONA_META[config?.avatarPersona ?? 'hr-recruiter'];
  const [c1] = persona.color;

  const [micState,  setMicState]  = useState<PermState>('idle');
  const [camState,  setCamState]  = useState<PermState>('idle');
  const [requesting, setRequesting] = useState(false);

  async function requestPermissions() {
    setRequesting(true);
    setMicState('requesting');
    setCamState('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      stream.getTracks().forEach(t => t.stop()); // stop immediately, room will re-request
      setMicState('granted');
      setCamState('granted');
      setMicGranted(true);
      setCamGranted(true);
    } catch {
      // Try audio only
      try {
        const audio = await navigator.mediaDevices.getUserMedia({ audio: true });
        audio.getTracks().forEach(t => t.stop());
        setMicState('granted');
        setCamState('denied');
        setMicGranted(true);
      } catch {
        setMicState('denied');
        setCamState('denied');
      }
    }
    setRequesting(false);
  }

  const canProceed = micState === 'granted';

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col gap-6"
      >
        {/* Avatar preview */}
        <div className="flex flex-col items-center gap-3">
          <div
            className="h-20 w-20 rounded-full flex items-center justify-center text-white text-2xl font-bold"
            style={{ background: `linear-gradient(135deg, ${c1}50, ${persona.color[1]}50)`, border: `2px solid ${c1}30` }}
          >
            {persona.name[0]}
          </div>
          <div className="text-center">
            <div className="text-[17px] font-bold text-foreground">{persona.name} is waiting</div>
            <div className="text-[12px] text-muted-foreground">{persona.title} · {persona.company}</div>
          </div>
        </div>

        {/* Permission cards */}
        <div className="flex flex-col gap-3">
          <PermCard
            icon={Mic}
            label="Microphone"
            desc="Required for voice answers"
            state={micState}
          />
          <PermCard
            icon={Video}
            label="Camera"
            desc="Optional — for visual presence"
            state={camState}
          />
        </div>

        {/* Note */}
        <p className="text-[11px] text-muted-foreground text-center px-4">
          Your microphone is required for voice interaction. Camera is optional. No recordings are stored.
        </p>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          {micState === 'idle' && (
            <button
              onClick={requestPermissions}
              disabled={requesting}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-brand text-white text-[14px] font-bold hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {requesting
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Requesting…</>
                : <><Mic className="h-4 w-4" /> Allow Microphone & Camera</>
              }
            </button>
          )}

          {canProceed && (
            <button
              onClick={() => setPhase('room')}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-brand text-white text-[14px] font-bold hover:opacity-90 transition-all"
            >
              Enter Interview Room <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {micState === 'denied' && (
            <div className="text-center">
              <p className="text-[12px] text-red-400 mb-3">Microphone access was denied. Please enable it in your browser settings.</p>
              <button
                onClick={() => setPhase('room')}
                className="text-[12px] text-muted-foreground underline hover:text-foreground"
              >
                Continue without voice (text mode)
              </button>
            </div>
          )}

          <button
            onClick={() => setPhase('setup')}
            className="text-[12px] text-muted-foreground hover:text-foreground text-center transition-colors"
          >
            ← Back to setup
          </button>
        </div>
      </motion.div>
    </div>
  );
}

function PermCard({ icon: Icon, label, desc, state }: { icon: React.ElementType; label: string; desc: string; state: PermState }) {
  const stateStyle = {
    idle:       'border-border bg-secondary/30',
    requesting: 'border-brand/30 bg-brand/5',
    granted:    'border-emerald-500/30 bg-emerald-500/5',
    denied:     'border-red-500/30 bg-red-500/5',
  }[state];

  return (
    <div className={cn('flex items-center gap-3 p-4 rounded-xl border transition-all', stateStyle)}>
      <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center shrink-0',
        state === 'granted' ? 'bg-emerald-500/15' : state === 'denied' ? 'bg-red-500/15' : 'bg-secondary',
      )}>
        <Icon className={cn('h-4.5 w-4.5',
          state === 'granted' ? 'text-emerald-400' : state === 'denied' ? 'text-red-400' : 'text-muted-foreground',
        )} />
      </div>
      <div className="flex-1">
        <div className="text-[13px] font-semibold text-foreground">{label}</div>
        <div className="text-[11px] text-muted-foreground">{desc}</div>
      </div>
      <div>
        {state === 'requesting' && <Loader2 className="h-4 w-4 text-brand-light animate-spin" />}
        {state === 'granted'    && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
        {state === 'denied'     && <AlertCircle className="h-4 w-4 text-red-400" />}
      </div>
    </div>
  );
}
