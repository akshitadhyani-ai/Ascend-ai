'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLiveInterviewStore } from '@/store/liveInterviewStore';
import InterviewSetup    from '@/components/live-interview/InterviewSetup';
import PermissionsScreen from '@/components/live-interview/PermissionsScreen';
import LiveInterviewRoom from '@/components/live-interview/LiveInterviewRoom';
import InterviewReport   from '@/components/live-interview/InterviewReport';

export default function LiveInterviewPage() {
  const { phase, report, clearSession } = useLiveInterviewStore();

  return (
    <AnimatePresence mode="wait">
      {phase === 'setup' && (
        <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="min-h-screen bg-background p-6 sm:p-10"
        >
          <InterviewSetup />
        </motion.div>
      )}

      {phase === 'permissions' && (
        <motion.div key="perms" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <PermissionsScreen />
        </motion.div>
      )}

      {phase === 'room' && (
        <motion.div key="room" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LiveInterviewRoom />
        </motion.div>
      )}

      {phase === 'report' && report && (
        <motion.div key="report" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="min-h-screen bg-background p-6 sm:p-10"
        >
          <InterviewReport report={report} onRetry={clearSession} />
        </motion.div>
      )}

      {phase === 'report' && !report && (
        <motion.div key="report-loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="min-h-screen bg-background flex flex-col items-center justify-center gap-4"
        >
          <div className="h-10 w-10 rounded-full border-2 border-brand/30 border-t-brand animate-spin" />
          <p className="text-[14px] text-muted-foreground">Generating your report…</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
