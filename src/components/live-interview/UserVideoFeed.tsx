'use client';

import React, { useEffect, useRef } from 'react';
import { VideoOff, Mic, MicOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UserVideoFeedProps {
  stream:      MediaStream | null;
  micOn:       boolean;
  camOn:       boolean;
  isSpeaking:  boolean;
  name?:       string;
  className?:  string;
}

export default function UserVideoFeed({
  stream, micOn, camOn, isSpeaking, name = 'You', className = '',
}: UserVideoFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.srcObject = stream;
  }, [stream]);

  return (
    <div
      className={cn(
        'relative rounded-2xl overflow-hidden bg-[#111827] border-2 transition-all duration-300',
        isSpeaking ? 'border-cyan-400 shadow-lg shadow-cyan-400/30' : 'border-white/10',
        className,
      )}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={cn('h-full w-full object-cover scale-x-[-1]', !camOn && 'hidden')}
      />

      {/* Camera off placeholder */}
      {(!camOn || !stream) && (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1e293b] to-[#0f172a]">
          <div className="flex flex-col items-center gap-2">
            <div className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center">
              <VideoOff className="h-5 w-5 text-white/40" />
            </div>
            <span className="text-[11px] text-white/30">Camera off</span>
          </div>
        </div>
      )}

      {/* Bottom overlay: name + mic indicator */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-2.5 py-1.5 bg-gradient-to-t from-black/70 to-transparent">
        <span className="text-[11px] font-semibold text-white">{name}</span>
        <div className={cn(
          'h-5 w-5 rounded-full flex items-center justify-center',
          micOn ? 'bg-white/10' : 'bg-red-500/80',
        )}>
          {micOn
            ? <Mic className="h-2.5 w-2.5 text-white" />
            : <MicOff className="h-2.5 w-2.5 text-white" />
          }
        </div>
      </div>

      {/* Speaking ring */}
      {isSpeaking && (
        <div className="absolute inset-0 rounded-2xl border-2 border-cyan-400 animate-pulse pointer-events-none" />
      )}
    </div>
  );
}
