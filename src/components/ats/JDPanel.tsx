'use client';

import { useResumeStore } from '@/store/resumeStore';
import { useJDMatch } from '@/hooks/useApi';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea, Label } from '@/components/ui/inputs';
import { LoadingPage } from '@/components/ui/loader';
import { FileSearch } from 'lucide-react';

export default function JDPanel() {
  const { jobDescription, setJobDescription, jdResult } = useResumeStore();
  const { match, loading } = useJDMatch();

  return (
    <div className="animate-fade-in">
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold">Job Description Matcher</h2>
        <p className="text-sm text-muted-foreground mt-1">Tailor your resume to a specific job posting</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Input */}
        <Card>
          <CardTitle>Paste Job Description</CardTitle>
          <Label className="block mb-1.5">Job Description</Label>
          <Textarea
            value={jobDescription}
            onChange={e => setJobDescription(e.target.value)}
            placeholder={"Paste the full job description here...\n\nExample:\nWe are looking for a Software Engineer with:\n- React, TypeScript, Node.js\n- REST API development\n- Agile methodologies\n- AWS or GCP experience..."}
            className="min-h-[220px]"
          />
          <Button className="w-full mt-3" onClick={() => match()} disabled={loading}>
            <FileSearch className="h-4 w-4" /> Match & Analyze
          </Button>
        </Card>

        {/* Results */}
        <div>
          {loading && <LoadingPage message="Analyzing match..." />}

          {!loading && !jdResult && (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">🎯</div>
              <h3 className="font-heading text-base font-bold mb-1.5">Paste a JD to start</h3>
              <p className="text-sm text-muted-foreground">We'll compare your resume and show exactly what's missing</p>
            </div>
          )}

          {!loading && jdResult && (
            <div className="space-y-3 animate-fade-in">
              {/* Match meter */}
              <Card className="flex items-center gap-4">
                <div>
                  <div className="font-heading text-5xl font-extrabold bg-gradient-to-br from-brand-light to-sky-400 bg-clip-text text-transparent">
                    {jdResult.matchScore}%
                  </div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">Match Score</div>
                  <div className="text-sm font-medium mt-1">{jdResult.status}</div>
                </div>
                <div className="flex-1">
                  <div className="h-2.5 w-full rounded-full bg-muted/30 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${jdResult.matchScore}%`,
                        background: jdResult.matchScore >= 75 ? '#22d3a0' : jdResult.matchScore >= 50 ? '#f59e0b' : '#f87171',
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">ATS typically passes resumes at 70%+ match</p>
                </div>
              </Card>

              <div className="grid grid-cols-2 gap-3">
                <Card>
                  <CardTitle className="text-emerald-400">Matched Skills</CardTitle>
                  <div className="flex flex-wrap gap-1.5">
                    {jdResult.strongMatches.map(s => <Badge key={s} variant="success">{s}</Badge>)}
                  </div>
                </Card>
                <Card className="border-red-500/20">
                  <CardTitle className="text-red-400">Missing Skills</CardTitle>
                  <div className="flex flex-wrap gap-1.5">
                    {jdResult.missingSkills.map(s => <Badge key={s} variant="danger">{s}</Badge>)}
                  </div>
                </Card>
              </div>

              <Card>
                <CardTitle>What to Add</CardTitle>
                <div className="space-y-2">
                  {jdResult.topSuggestions.map((s, i) => (
                    <div key={i} className="flex gap-2.5 p-3 rounded-lg bg-secondary/50 border border-border text-sm">
                      <span className="text-muted-foreground shrink-0">→</span>
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
