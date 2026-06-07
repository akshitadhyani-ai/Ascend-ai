'use client';

import { useResumeStore } from '@/store/resumeStore';
import { useEnhance } from '@/hooks/useApi';
import { useToastCtx } from '@/components/ui/toast-provider';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Label } from '@/components/ui/inputs';
import { Card, CardTitle } from '@/components/ui/card';
import { Loader } from '@/components/ui/loader';
import { generateId } from '@/lib/utils';
import { Sparkles, Plus, Trash2, ArrowRight, ArrowLeft, Check, BarChart3 } from 'lucide-react';
import type { BuilderView } from '@/components/layout/Sidebar';
import type { ExperienceItem, EducationItem, ProjectItem } from '@/types';

interface BuilderFormProps {
  view:          BuilderView;
  onViewChange:  (v: BuilderView) => void;
  onRunATS:      () => void;
}

// ── AI output box ──────────────────────────────────────────────────────────

function AIOutput({
  result, loading, onApply, onDismiss,
}: {
  result:    string;
  loading:   boolean;
  onApply:   () => void;
  onDismiss: () => void;
}) {
  if (!loading && !result) return null;
  return (
    <div className="rounded-xl border border-brand/30 bg-card mt-3 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-sm font-medium text-brand-light">✦ AI Suggestion</span>
        {!loading && (
          <div className="flex gap-2">
            <Button size="sm" variant="success" onClick={onApply}><Check className="h-3 w-3" /> Apply</Button>
            <Button size="sm" variant="ghost" onClick={onDismiss}>Dismiss</Button>
          </div>
        )}
      </div>
      <div className="p-4 text-[13.5px] leading-relaxed whitespace-pre-wrap text-foreground max-h-72 overflow-y-auto">
        {loading ? <Loader /> : result}
      </div>
    </div>
  );
}

// ── PERSONAL INFO ──────────────────────────────────────────────────────────

function InfoView({ onNext }: { onNext: () => void }) {
  const { form, updateForm } = useResumeStore();
  const { enhance, loading, result, setResult } = useEnhance();
  const { toast } = useToastCtx();

  async function handleEnhanceSummary() {
    const r = await enhance('summary', { current: form.summary });
    if (!r) toast('Enhancement failed', 'error');
  }

  const f = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    updateForm({ [field]: e.target.value } as never);

  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold">Personal Information</h2>
          <p className="text-sm text-muted-foreground mt-1">Your basics — top of the resume</p>
        </div>
        <Button onClick={handleEnhanceSummary} disabled={loading}>
          {loading ? <Loader /> : <Sparkles className="h-4 w-4" />} AI Enhance
        </Button>
      </div>

      <Card>
        <CardTitle>Basic Details</CardTitle>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Full Name">
            <Input value={form.fullName}   onChange={f('fullName')}   placeholder="Aarav Sharma" />
          </FormField>
          <FormField label="Target Role">
            <Input value={form.targetRole} onChange={f('targetRole')} placeholder="Software Engineer" />
          </FormField>
          <FormField label="Email">
            <Input value={form.email}      onChange={f('email')}      placeholder="you@email.com" />
          </FormField>
          <FormField label="Phone">
            <Input value={form.phone}      onChange={f('phone')}      placeholder="+91 98765 43210" />
          </FormField>
          <FormField label="LinkedIn">
            <Input value={form.linkedin}   onChange={f('linkedin')}   placeholder="linkedin.com/in/you" />
          </FormField>
          <FormField label="Portfolio / GitHub">
            <Input value={form.portfolio}  onChange={f('portfolio')}  placeholder="github.com/you" />
          </FormField>
          <FormField label="Location" className="col-span-2">
            <Input value={form.location}   onChange={f('location')}   placeholder="Bangalore, India" />
          </FormField>
        </div>
        <FormField label="Professional Summary" className="mt-4">
          <Textarea
            value={form.summary}
            onChange={f('summary')}
            placeholder="Brief professional summary..."
            className="min-h-[100px]"
          />
        </FormField>
      </Card>

      <AIOutput
        result={result} loading={loading}
        onApply={() => { updateForm({ summary: result }); setResult(''); toast('Summary applied', 'success'); }}
        onDismiss={() => setResult('')}
      />

      <div className="flex gap-2 mt-4">
        <Button variant="secondary" onClick={onNext}>
          Next: Experience <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ── EXPERIENCE ─────────────────────────────────────────────────────────────

function ExperienceView({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  const { form, updateForm } = useResumeStore();
  const { enhance, loading, result, setResult } = useEnhance();
  const { toast } = useToastCtx();
  const exps = form.experience ?? [];

  function updateExp(index: number, field: keyof ExperienceItem, val: string | boolean) {
    const updated = exps.map((e, i) => i === index ? { ...e, [field]: val } : e);
    updateForm({ experience: updated });
  }
  function addExp() {
    updateForm({
      experience: [...exps, { id: generateId(), title: '', company: '', startDate: '', endDate: '', current: false, description: '' }],
    });
  }
  function removeExp(index: number) {
    updateForm({ experience: exps.filter((_, i) => i !== index) });
  }

  async function handleEnhance(index: number) {
    const e = exps[index];
    const r = await enhance('bullets', { description: e.description, title: e.title, company: e.company });
    if (!r) toast('Enhancement failed', 'error');
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold">Work Experience</h2>
          <p className="text-sm text-muted-foreground mt-1">AI rewrites bullet points with impact and metrics</p>
        </div>
        <Button onClick={addExp} variant="secondary">
          <Plus className="h-4 w-4" /> Add Entry
        </Button>
      </div>

      {exps.map((exp, i) => (
        <Card key={exp.id} className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <CardTitle className="mb-0">Experience #{i + 1}</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleEnhance(i)} disabled={loading}>
                {loading ? <Loader /> : <Sparkles className="h-3 w-3" />} Rewrite
              </Button>
              {exps.length > 1 && (
                <Button size="icon" variant="ghost" onClick={() => removeExp(i)}>
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Job Title">
              <Input value={exp.title}   onChange={e => updateExp(i, 'title',   e.target.value)} placeholder="Frontend Developer" />
            </FormField>
            <FormField label="Company">
              <Input value={exp.company} onChange={e => updateExp(i, 'company', e.target.value)} placeholder="Company Name" />
            </FormField>
            <FormField label="Start Date">
              <Input value={exp.startDate} onChange={e => updateExp(i, 'startDate', e.target.value)} placeholder="Jan 2023" />
            </FormField>
            <FormField label="End Date">
              <Input
                value={exp.current ? 'Present' : exp.endDate}
                onChange={e => updateExp(i, 'endDate', e.target.value)}
                placeholder="Present"
                disabled={exp.current}
              />
            </FormField>
          </div>
          <FormField label="Description" className="mt-3">
            <Textarea
              value={exp.description}
              onChange={e => updateExp(i, 'description', e.target.value)}
              placeholder="Describe your responsibilities and achievements..."
              className="min-h-[100px]"
            />
          </FormField>
        </Card>
      ))}

      <AIOutput
        result={result} loading={loading}
        onApply={() => {
          const updated = exps.map((e, i) => i === exps.length - 1 ? { ...e, description: result } : e);
          updateForm({ experience: updated });
          setResult('');
          toast('Bullet points applied', 'success');
        }}
        onDismiss={() => setResult('')}
      />

      <div className="flex gap-2 mt-4">
        <Button variant="secondary" onClick={onPrev}><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button variant="secondary" onClick={onNext}>Next: Education <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

// ── EDUCATION ──────────────────────────────────────────────────────────────

function EducationView({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  const { form, updateForm } = useResumeStore();
  const edus = form.education ?? [];

  function updateEdu(index: number, field: keyof EducationItem, val: string) {
    updateForm({ education: edus.map((e, i) => i === index ? { ...e, [field]: val } : e) });
  }
  function addEdu() {
    updateForm({ education: [...edus, { id: generateId(), degree: '', institution: '', year: '', cgpa: '' }] });
  }
  function removeEdu(index: number) {
    updateForm({ education: edus.filter((_, i) => i !== index) });
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold">Education</h2>
          <p className="text-sm text-muted-foreground mt-1">Degrees, courses, and academic achievements</p>
        </div>
        <Button variant="secondary" onClick={addEdu}><Plus className="h-4 w-4" /> Add Degree</Button>
      </div>

      {edus.map((edu, i) => (
        <Card key={edu.id} className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <CardTitle className="mb-0">Degree #{i + 1}</CardTitle>
            {edus.length > 1 && (
              <Button size="icon" variant="ghost" onClick={() => removeEdu(i)}>
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Degree / Course">
              <Input value={edu.degree}      onChange={e => updateEdu(i, 'degree',      e.target.value)} placeholder="B.Tech Computer Science" />
            </FormField>
            <FormField label="Institution">
              <Input value={edu.institution} onChange={e => updateEdu(i, 'institution', e.target.value)} placeholder="IIT Jodhpur" />
            </FormField>
            <FormField label="Year">
              <Input value={edu.year}        onChange={e => updateEdu(i, 'year',        e.target.value)} placeholder="2024" />
            </FormField>
            <FormField label="CGPA / Percentage">
              <Input value={edu.cgpa}        onChange={e => updateEdu(i, 'cgpa',        e.target.value)} placeholder="8.5 / 10" />
            </FormField>
          </div>
        </Card>
      ))}

      <div className="flex gap-2 mt-4">
        <Button variant="secondary" onClick={onPrev}><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button variant="secondary" onClick={onNext}>Next: Skills <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

// ── SKILLS ─────────────────────────────────────────────────────────────────

function SkillsView({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  const { form, updateForm } = useResumeStore();
  const { enhance, loading, result, setResult } = useEnhance();
  const { toast } = useToastCtx();

  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold">Skills & Certifications</h2>
          <p className="text-sm text-muted-foreground mt-1">Add your tech stack, tools, and credentials</p>
        </div>
        <Button onClick={() => enhance('skills')} disabled={loading}>
          {loading ? <Loader /> : <Sparkles className="h-4 w-4" />} AI Suggest
        </Button>
      </div>

      <Card>
        <FormField label="Technical Skills (comma-separated)">
          <Textarea
            value={form.skills}
            onChange={e => updateForm({ skills: e.target.value })}
            placeholder="React, Node.js, TypeScript, Python, AWS..."
            className="min-h-[80px]"
          />
        </FormField>
        <FormField label="Certifications (comma-separated)" className="mt-4">
          <Textarea
            value={form.certifications}
            onChange={e => updateForm({ certifications: e.target.value })}
            placeholder="AWS Cloud Practitioner, Google Cloud, etc."
          />
        </FormField>
      </Card>

      <AIOutput
        result={result} loading={loading}
        onApply={() => { toast('Review the suggestions and add skills manually', 'info'); setResult(''); }}
        onDismiss={() => setResult('')}
      />

      <div className="flex gap-2 mt-4">
        <Button variant="secondary" onClick={onPrev}><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button variant="secondary" onClick={onNext}>Next: Projects <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

// ── PROJECTS ───────────────────────────────────────────────────────────────

function ProjectsView({ onPrev, onRunATS }: { onPrev: () => void; onRunATS: () => void }) {
  const { form, updateForm } = useResumeStore();
  const { enhance, loading, result, setResult } = useEnhance();
  const { toast } = useToastCtx();
  const projs = form.projects ?? [];

  function updateProj(index: number, field: keyof ProjectItem, val: string) {
    updateForm({ projects: projs.map((p, i) => i === index ? { ...p, [field]: val } : p) });
  }
  function addProj() {
    updateForm({ projects: [...projs, { id: generateId(), name: '', techStack: '', description: '', link: '' }] });
  }
  function removeProj(index: number) {
    updateForm({ projects: projs.filter((_, i) => i !== index) });
  }

  async function handleEnhance(index: number) {
    const p = projs[index];
    const r = await enhance('project', { name: p.name, techStack: p.techStack, description: p.description });
    if (!r) toast('Enhancement failed', 'error');
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="font-heading text-xl font-bold">Projects & Achievements</h2>
          <p className="text-sm text-muted-foreground mt-1">Showcase your best work with impact metrics</p>
        </div>
        <Button variant="secondary" onClick={addProj}><Plus className="h-4 w-4" /> Add Project</Button>
      </div>

      {projs.map((proj, i) => (
        <Card key={proj.id} className="mb-4">
          <div className="flex items-center justify-between mb-3">
            <CardTitle className="mb-0">Project #{i + 1}</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleEnhance(i)} disabled={loading}>
                {loading ? <Loader /> : <Sparkles className="h-3 w-3" />} Enhance
              </Button>
              {projs.length > 1 && (
                <Button size="icon" variant="ghost" onClick={() => removeProj(i)}>
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Project Name">
              <Input value={proj.name}      onChange={e => updateProj(i, 'name',      e.target.value)} placeholder="E-Commerce Platform" />
            </FormField>
            <FormField label="Tech Stack">
              <Input value={proj.techStack} onChange={e => updateProj(i, 'techStack', e.target.value)} placeholder="React, Node.js, MongoDB" />
            </FormField>
            <FormField label="Link (optional)">
              <Input value={proj.link}      onChange={e => updateProj(i, 'link',      e.target.value)} placeholder="github.com/you/project" />
            </FormField>
          </div>
          <FormField label="Description" className="mt-3">
            <Textarea
              value={proj.description}
              onChange={e => updateProj(i, 'description', e.target.value)}
              placeholder="Describe the project, its impact, and your role..."
              className="min-h-[100px]"
            />
          </FormField>
        </Card>
      ))}

      <AIOutput
        result={result} loading={loading}
        onApply={() => {
          const updated = projs.map((p, i) => i === projs.length - 1 ? { ...p, description: result } : p);
          updateForm({ projects: updated });
          setResult('');
          toast('Project description applied', 'success');
        }}
        onDismiss={() => setResult('')}
      />

      <div className="flex gap-2 mt-4">
        <Button variant="secondary" onClick={onPrev}><ArrowLeft className="h-4 w-4" /> Back</Button>
        <Button onClick={onRunATS}><BarChart3 className="h-4 w-4" /> Run ATS Analysis</Button>
      </div>
    </div>
  );
}


// ── Helper ─────────────────────────────────────────────────────────────────

function FormField({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
    </div>
  );
}

// ── Master router ──────────────────────────────────────────────────────────

export default function BuilderForm({ view, onViewChange, onRunATS }: BuilderFormProps) {
  switch (view) {
    case 'info':
      return <InfoView onNext={() => onViewChange('experience')} />;
    case 'experience':
      return <ExperienceView onPrev={() => onViewChange('info')} onNext={() => onViewChange('education')} />;
    case 'education':
      return <EducationView onPrev={() => onViewChange('experience')} onNext={() => onViewChange('skills')} />;
    case 'skills':
      return <SkillsView onPrev={() => onViewChange('education')} onNext={() => onViewChange('projects')} />;
    case 'projects':
      return <ProjectsView onPrev={() => onViewChange('skills')} onRunATS={onRunATS} />;
    default:
      return null;
  }
}
