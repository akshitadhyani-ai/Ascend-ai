'use client';

import { useATSAnalysis } from '@/hooks/useApi';
import { useResumeStore } from '@/store/resumeStore';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScoreProgressRow } from '@/components/ui/badge';
import { LoadingPage } from '@/components/ui/loader';
import { BarChart3, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const SECTION_LABELS: Record<string, string> = {
  contact:     'Contact Info',
  summary:     'Summary',
  experience:  'Experience',
  skills:      'Skills',
  education:   'Education',
  formatting:  'Formatting',
  keywords:    'Keywords',
  actionVerbs: 'Action Verbs',
};

export default function ATSPanel() {
  const { atsResult } = useResumeStore();
  const { analyze, loading } = useATSAnalysis();

  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold">ATS Score Analyzer</h2>
          <p className="text-sm text-muted-foreground mt-1">How well does your resume pass Applicant Tracking Systems?</p>
        </div>
        <Button onClick={() => analyze()} disabled={loading}>
          <BarChart3 className="h-4 w-4" /> Run Analysis
        </Button>
      </div>

      {loading && <LoadingPage message="Analyzing your resume with AI..." />}

      {!loading && !atsResult && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">📊</div>
          <h3 className="font-heading text-lg font-bold mb-2">Ready to Analyze</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-5">
            Fill in your resume in the Builder, then click Run Analysis for a detailed ATS score.
          </p>
          <Button onClick={() => analyze()}>
            <BarChart3 className="h-4 w-4" /> Run ATS Analysis
          </Button>
        </div>
      )}

      {!loading && atsResult && (
        <div className="space-y-4 animate-fade-in">
          {/* Score Overview */}
          <Card>
            <CardTitle>Overall ATS Score</CardTitle>
            <div className="flex items-center gap-6">
              <ScoreRing score={atsResult.overallScore} />
              <div>
                <div className="font-heading text-2xl font-bold">{atsResult.rating}</div>
                <div className="text-sm text-muted-foreground mt-1 mb-3">{atsResult.ratingDesc}</div>
                <div className="flex flex-wrap gap-1.5">
                  {atsResult.badges.map(b => (
                    <Badge key={b} variant="default">{b}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Section Breakdown */}
          <Card>
            <CardTitle>Section Breakdown</CardTitle>
            {Object.entries(atsResult.sections).map(([k, v]) => (
              <ScoreProgressRow
                key={k}
                label={SECTION_LABELS[k] ?? k}
                value={v}
              />
            ))}
          </Card>

          {/* Suggestions */}
          <Card>
            <CardTitle>Improvement Suggestions</CardTitle>
            <div className="space-y-2.5">
              {atsResult.suggestions.map((s, i) => {
                const Icon = s.type === 'success' ? CheckCircle2 : s.type === 'danger' ? XCircle : AlertTriangle;
                const color = s.type === 'success' ? 'text-emerald-400' : s.type === 'danger' ? 'text-red-400' : 'text-amber-400';
                return (
                  <div key={i} className="flex gap-3 p-3.5 rounded-xl bg-secondary/50 border border-border">
                    <Icon className={cn('h-4 w-4 mt-0.5 shrink-0', color)} />
                    <div>
                      <div className="text-[13.5px] font-medium">{s.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{s.detail}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Missing Keywords */}
          <Card>
            <CardTitle>Missing Keywords & Skills</CardTitle>
            <div className="flex flex-wrap gap-2">
              {atsResult.missingKeywords.map(kw => (
                <Badge key={kw} variant="danger">+ {kw}</Badge>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ── Score ring SVG ──────────────────────────────────────────────────────────

function ScoreRing({ score }: { score: number }) {
  const circ   = 238.76;
  const offset = circ - (circ * score) / 100;
  const color  = score >= 80 ? '#22d3a0' : score >= 60 ? '#f59e0b' : '#f87171';

  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg width="96" height="96" viewBox="0 0 90 90" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="45" cy="45" r="38" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
        <circle
          cx="45" cy="45" r="38" fill="none"
          stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray="238.76"
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1), stroke 0.4s' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-heading text-2xl font-bold leading-none">{score}</span>
        <span className="text-[9px] text-muted-foreground uppercase tracking-widest mt-0.5">/ 100</span>
      </div>
    </div>
  );
}
