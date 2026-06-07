'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase, Code2, MessageSquare, Layers, Star, Flame,
  Building, Building2, Zap, ChevronRight, ChevronLeft,
  Video, Clock, Target, Database, ShoppingCart, TrendingUp,
  Users, GraduationCap,
} from 'lucide-react';
import type {
  InterviewConfig, InterviewMode, AvatarPersona, ExperienceLevel,
} from '@/types/live-interview';
import { PERSONA_META, EXPERIENCE_LABEL } from '@/types/live-interview';
import { useLiveInterviewStore } from '@/store/liveInterviewStore';
import { useResumeStore } from '@/store/resumeStore';
import { cn } from '@/lib/utils';
import PremiumGate from './PremiumGate';

// ── Option data ───────────────────────────────────────────────────────────────

const MODE_OPTIONS: {
  id:    InterviewMode;
  label: string;
  desc:  string;
  icon:  React.ElementType;
  color: string;
}[] = [
  { id: 'hr',         label: 'HR Round',      desc: 'Culture fit, background, motivation',       icon: Briefcase,    color: 'sky'    },
  { id: 'technical',  label: 'Technical',      desc: 'Coding, architecture, problem-solving',     icon: Code2,        color: 'violet' },
  { id: 'behavioral', label: 'Behavioral',     desc: 'Situational, leadership, teamwork',         icon: MessageSquare, color: 'emerald' },
  { id: 'mixed',      label: 'Mixed (Full)',   desc: 'Complete end-to-end interview',             icon: Layers,       color: 'brand'  },
  { id: 'faang',      label: 'FAANG Style',    desc: 'System design + algorithms + behavioral',  icon: Star,         color: 'amber'  },
  { id: 'stress',     label: 'Stress Mode',    desc: 'High-pressure, adversarial questions',     icon: Flame,        color: 'red'    },
];

const PERSONA_OPTIONS: { id: AvatarPersona; icon: React.ElementType }[] = [
  { id: 'hr-recruiter',         icon: Users         },
  { id: 'startup-founder',      icon: Zap           },
  { id: 'faang-engineer',       icon: Code2         },
  { id: 'salesforce-architect', icon: ShoppingCart  },
  { id: 'data-analyst-manager', icon: Database      },
  { id: 'product-manager',      icon: TrendingUp    },
];

const COMPANY_OPTIONS = [
  { id: 'startup',    label: 'Startup',    icon: Zap       },
  { id: 'mid-size',   label: 'Mid-size',   icon: Building  },
  { id: 'enterprise', label: 'Enterprise', icon: Building2 },
  { id: 'faang',      label: 'FAANG',      icon: Star      },
] as const;

const EXPERIENCE_OPTIONS: { id: ExperienceLevel; years: string }[] = [
  { id: 'entry',  years: '0–2 yrs'  },
  { id: 'mid',    years: '3–5 yrs'  },
  { id: 'senior', years: '6–10 yrs' },
  { id: 'staff',  years: '10+ yrs'  },
];

const DIFFICULTY_OPTIONS = [
  { id: 'easy',   label: 'Entry-Level',  color: 'emerald' },
  { id: 'medium', label: 'Professional', color: 'brand'   },
  { id: 'hard',   label: 'Senior',       color: 'amber'   },
  { id: 'stress', label: 'Stress',       color: 'red'     },
] as const;

const DURATION_OPTIONS = [15, 30, 45, 60] as const;

// ── Shared chip component ─────────────────────────────────────────────────────
function SelectChip({
  value, current, label, onClick,
}: {
  value: string | number; current: string | number; label: string; onClick: () => void;
}) {
  const active = current === value;
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-4 py-2 rounded-xl border text-[13px] font-medium transition-all',
        active
          ? 'border-brand bg-brand/15 text-brand-light'
          : 'border-border text-muted-foreground hover:border-brand/30 hover:text-foreground',
      )}
    >
      {label}
    </button>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function InterviewSetup() {
  const { form: resume } = useResumeStore();
  const { setConfig, setPhase, initSession } = useLiveInterviewStore();

  const [step, setStep] = useState(0);
  const [cfg, setCfg]   = useState<Partial<InterviewConfig>>({
    targetRole:      resume.targetRole ?? '',
    experienceLevel: 'mid',
    companyType:     'enterprise',
    interviewMode:   'mixed',
    avatarPersona:   'hr-recruiter',
    difficulty:      'medium',
    duration:        30,
  });

  const update = <K extends keyof InterviewConfig>(k: K, v: InterviewConfig[K]) =>
    setCfg(prev => ({ ...prev, [k]: v }));

  const STEPS = ['Role & Level', 'Interview Type', 'Interviewer', 'Settings'];

  function handleStart() {
    const config = cfg as InterviewConfig;
    setConfig(config);
    initSession(config);
    setPhase('permissions');
  }

  const canProceed = [
    !!cfg.targetRole?.trim() && !!cfg.experienceLevel && !!cfg.companyType,
    !!cfg.interviewMode,
    !!cfg.avatarPersona,
    !!cfg.difficulty && !!cfg.duration,
  ][step];

  return (
    <PremiumGate>
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-brand/15 flex items-center justify-center">
            <Video className="h-5 w-5 text-brand-light" />
          </div>
          <div>
            <h1 className="text-[18px] font-bold text-foreground">AI Live Mock Interview</h1>
            <p className="text-[12px] text-muted-foreground">Configure your session — then enter the interview room</p>
          </div>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {STEPS.map((s, i) => (
            <React.Fragment key={s}>
              <div className={cn(
                'flex items-center gap-1.5 text-[11px] font-medium transition-all',
                i === step   ? 'text-brand-light'   :
                i <  step    ? 'text-emerald-400'   :
                               'text-muted-foreground/40',
              )}>
                <div className={cn(
                  'h-5 w-5 rounded-full flex items-center justify-center text-[9px] font-bold',
                  i === step ? 'bg-brand text-white'          :
                  i <  step  ? 'bg-emerald-500 text-white'    :
                               'bg-muted/30 text-muted-foreground',
                )}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="hidden sm:block">{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn('flex-1 h-px', i < step ? 'bg-emerald-500/40' : 'bg-border')} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step content */}
        <div className="rounded-2xl border border-border bg-card p-6 min-h-[340px]">
          <AnimatePresence mode="wait">

            {/* Step 0: Role & Level */}
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-5"
              >
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                    Target Role
                  </label>
                  <input
                    value={cfg.targetRole ?? ''}
                    onChange={e => update('targetRole', e.target.value)}
                    placeholder="e.g. Senior Software Engineer"
                    className="w-full rounded-xl border border-border bg-background/50 px-4 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-brand/40 transition-all"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">
                    Experience Level
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {EXPERIENCE_OPTIONS.map(({ id, years }) => (
                      <button
                        key={id}
                        onClick={() => update('experienceLevel', id)}
                        className={cn(
                          'flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all',
                          cfg.experienceLevel === id
                            ? 'border-brand bg-brand/10 text-brand-light'
                            : 'border-border text-muted-foreground hover:border-brand/30',
                        )}
                      >
                        <GraduationCap className="h-4 w-4 shrink-0" />
                        <div>
                          <div className="text-[12px] font-semibold capitalize">{id}</div>
                          <div className="text-[10px] opacity-60">{years}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">
                    Company Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {COMPANY_OPTIONS.map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        onClick={() => update('companyType', id)}
                        className={cn(
                          'flex items-center gap-2.5 p-3 rounded-xl border text-[13px] font-medium transition-all',
                          cfg.companyType === id
                            ? 'border-brand bg-brand/10 text-brand-light'
                            : 'border-border text-muted-foreground hover:border-brand/30',
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" /> {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">
                    Job Description{' '}
                    <span className="font-normal text-muted-foreground/50">(optional)</span>
                  </label>
                  <textarea
                    value={cfg.jobDescription ?? ''}
                    onChange={e => update('jobDescription', e.target.value)}
                    placeholder="Paste job description for hyper-personalized questions…"
                    rows={3}
                    className="w-full resize-none rounded-xl border border-border bg-background/50 px-4 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-brand/40 transition-all"
                  />
                </div>
              </motion.div>
            )}

            {/* Step 1: Interview Type */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-3"
              >
                <p className="text-[12px] text-muted-foreground">Choose the type of interview you want to practice</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MODE_OPTIONS.map(({ id, label, desc, icon: Icon, color }) => (
                    <button
                      key={id}
                      onClick={() => update('interviewMode', id)}
                      className={cn(
                        'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                        cfg.interviewMode === id
                          ? 'border-brand bg-brand/8 text-brand-light'
                          : 'border-border hover:border-brand/30 text-foreground',
                      )}
                    >
                      <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', `bg-${color}-500/10`)}>
                        <Icon className={cn('h-4 w-4', `text-${color}-400`)} />
                      </div>
                      <div>
                        <div className="text-[13px] font-semibold">{label}</div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">{desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Interviewer */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-4"
              >
                <p className="text-[12px] text-muted-foreground">Choose your AI interviewer</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PERSONA_OPTIONS.map(({ id, icon: Icon }) => {
                    const meta   = PERSONA_META[id];
                    const [c1]   = meta.color;
                    const active = cfg.avatarPersona === id;
                    return (
                      <button
                        key={id}
                        onClick={() => update('avatarPersona', id)}
                        className={cn(
                          'flex items-center gap-3 p-4 rounded-xl border text-left transition-all',
                          active ? 'border-brand bg-brand/8' : 'border-border hover:border-brand/30',
                        )}
                      >
                        <div
                          className="h-10 w-10 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${c1}40, ${meta.color[1]}40)`,
                            border:     `2px solid ${c1}40`,
                          }}
                        >
                          <Icon className="h-5 w-5" style={{ color: c1 }} />
                        </div>
                        <div className="min-w-0">
                          <div className={cn('text-[13px] font-semibold truncate', active ? 'text-brand-light' : 'text-foreground')}>
                            {meta.name}
                          </div>
                          <div className="text-[11px] text-muted-foreground truncate">{meta.title}</div>
                          <div className="text-[10px] text-muted-foreground/55 truncate">{meta.company}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 3: Settings */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-6"
              >
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">
                    Difficulty
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIFFICULTY_OPTIONS.map(({ id, label }) => (
                      <SelectChip
                        key={id}
                        value={id}
                        current={cfg.difficulty ?? 'medium'}
                        label={label}
                        onClick={() => update('difficulty', id)}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground block mb-3">
                    Duration
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DURATION_OPTIONS.map(d => (
                      <SelectChip
                        key={d}
                        value={d}
                        current={cfg.duration ?? 30}
                        label={`${d} min`}
                        onClick={() => update('duration', d)}
                      />
                    ))}
                  </div>
                </div>

                {/* Preview */}
                <div className="p-4 rounded-xl bg-secondary/50 border border-border">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                    Session Preview
                  </p>
                  <div className="flex flex-wrap gap-3 text-[12px] text-foreground">
                    <span className="flex items-center gap-1">
                      <Layers className="h-3 w-3 text-brand-light" />
                      {cfg.targetRole || 'No role set'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Target className="h-3 w-3 text-brand-light" />
                      {EXPERIENCE_LABEL[cfg.experienceLevel ?? 'mid'].split(' ')[0]}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3 text-brand-light" />
                      {cfg.interviewMode} interview
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-brand-light" />
                      {cfg.duration} min
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border text-[13px] text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-30 transition-all"
          >
            <ChevronLeft className="h-4 w-4" /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canProceed}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-brand text-white text-[13px] font-semibold disabled:opacity-40 hover:opacity-90 transition-all"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={handleStart}
              disabled={!canProceed}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand text-white text-[13px] font-bold disabled:opacity-40 hover:opacity-90 transition-all"
            >
              <Video className="h-4 w-4" /> Enter Interview Room
            </button>
          )}
        </div>
      </div>
    </PremiumGate>
  );
}
