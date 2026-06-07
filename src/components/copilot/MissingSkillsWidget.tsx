'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Award, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { MissingSkillFrequency, SuggestedCertification } from '@/app/api/copilot/ai-feed/route';
import { cn } from '@/lib/utils';

interface MissingSkillsWidgetProps {
  missingSkills:           MissingSkillFrequency[];
  suggestedCertifications: SuggestedCertification[];
}

const DIFFICULTY_COLOR: Record<string, string> = {
  Beginner:     'text-emerald-400 bg-emerald-500/10',
  Intermediate: 'text-amber-400 bg-amber-500/10',
  Advanced:     'text-rose-400 bg-rose-500/10',
};

export default function MissingSkillsWidget({ missingSkills, suggestedCertifications }: MissingSkillsWidgetProps) {
  const [expanded, setExpanded] = useState(false);

  if (missingSkills.length === 0 && suggestedCertifications.length === 0) return null;

  const maxBar = missingSkills[0]?.count ?? 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-card overflow-hidden"
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(p => !p)}
        className="w-full flex items-center justify-between p-4 hover:bg-amber-500/5 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-left">
            <h3 className="text-[13px] font-bold text-foreground font-heading">
              Skills Gap Analysis
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {missingSkills.length} skills appearing across your matched jobs
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full text-amber-400 bg-amber-500/10">
            {missingSkills.length} gaps
          </span>
          {expanded
            ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
            : <ChevronDown className="h-4 w-4 text-muted-foreground" />
          }
        </div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-5 border-t border-amber-500/10 pt-4">
              {/* Skills frequency chart */}
              <div>
                <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Most Demanded Missing Skills
                </p>
                <div className="space-y-2">
                  {missingSkills.slice(0, 6).map(({ skill, count, inJobs }) => (
                    <div key={skill} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-foreground capitalize">{skill}</span>
                        <span className="text-[10.5px] text-muted-foreground">
                          needed in {count} job{count !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-border overflow-hidden">
                        <motion.div
                          className="h-full rounded-full bg-amber-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${(count / maxBar) * 100}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                      </div>
                      {inJobs.length > 0 && (
                        <p className="text-[10px] text-muted-foreground/70">
                          e.g. {inJobs.slice(0, 2).join(', ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested certifications */}
              {suggestedCertifications.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 mb-3">
                    <Lightbulb className="h-3.5 w-3.5 text-brand-light" />
                    <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                      Bridge These Gaps — Suggested Certifications
                    </p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {suggestedCertifications.map(cert => (
                      <CertCard key={cert.name} cert={cert} />
                    ))}
                  </div>
                </div>
              )}

              {/* Action prompt */}
              <div className="rounded-xl bg-brand/5 border border-brand/15 p-3">
                <p className="text-[11.5px] text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-brand-light">Pro tip:</span> Acquiring even 2-3 of these skills could significantly increase your match scores.
                  Add them to your resume skills and let the AI re-analyze your profile.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CertCard({ cert }: { cert: SuggestedCertification }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-3 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <div className="h-6 w-6 rounded-lg bg-brand/10 flex items-center justify-center shrink-0">
          <Award className="h-3.5 w-3.5 text-brand-light" />
        </div>
        <span className={cn('px-1.5 py-0.5 rounded text-[9.5px] font-semibold shrink-0', DIFFICULTY_COLOR[cert.difficulty])}>
          {cert.difficulty}
        </span>
      </div>
      <div>
        <p className="text-[11.5px] font-semibold text-foreground leading-snug">{cert.name}</p>
        <p className="text-[10.5px] text-muted-foreground">{cert.provider}</p>
      </div>
      <div className="flex flex-wrap gap-1">
        {cert.skills.slice(0, 3).map(s => (
          <span key={s} className="px-1.5 py-0.5 rounded text-[9.5px] bg-secondary border border-border text-muted-foreground capitalize">{s}</span>
        ))}
      </div>
    </div>
  );
}

// Inline icon (avoiding extra import)
function Lightbulb(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="9" y1="18" x2="15" y2="18"/>
      <line x1="10" y1="22" x2="14" y2="22"/>
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/>
    </svg>
  );
}
