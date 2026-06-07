'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus, X, Edit3, Trash2, ExternalLink, ChevronDown,
  Bookmark, Clock, CheckCircle2, ArrowRight,
} from 'lucide-react';
import { useJobStore } from '@/store/jobStore';
import type { JobApplication, ApplicationStatus } from '@/types/jobs';
import { cn } from '@/lib/utils';

// ── Status config ─────────────────────────────────────────────────────────────

const STATUSES: {
  key:    ApplicationStatus;
  label:  string;
  color:  string;
  bg:     string;
  border: string;
  icon:   React.ElementType;
  desc:   string;
}[] = [
  {
    key: 'saved', label: 'Saved', desc: 'Bookmarked for later',
    color: 'text-sky-400', bg: 'bg-sky-500/10', border: 'border-sky-500/30', icon: Bookmark,
  },
  {
    key: 'in-progress', label: 'In Progress', desc: 'Application started',
    color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', icon: Clock,
  },
  {
    key: 'applied', label: 'Applied', desc: 'Submitted application',
    color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', icon: CheckCircle2,
  },
];

function getStatus(key: ApplicationStatus) {
  return STATUSES.find(s => s.key === key) ?? STATUSES[0];
}

// ── Analytics bar ─────────────────────────────────────────────────────────────

function AnalyticsBar({ apps }: { apps: JobApplication[] }) {
  const total      = apps.length;
  const inProgress = apps.filter(a => a.status === 'in-progress').length;
  const applied    = apps.filter(a => a.status === 'applied').length;
  const rate       = total > 0 ? Math.round((applied / total) * 100) : 0;

  const stat = (label: string, value: string | number, sub?: string, color = 'text-foreground') => (
    <div className="flex flex-col">
      <span className={cn('text-[22px] font-bold font-heading', color)}>{value}</span>
      <span className="text-[11px] text-muted-foreground">{label}</span>
      {sub && <span className="text-[10px] text-brand-light">{sub}</span>}
    </div>
  );

  return (
    <div className="grid grid-cols-4 gap-4 p-4 rounded-xl border border-border bg-card mb-5">
      {stat('Total Tracked', total)}
      {stat('In Progress', inProgress, inProgress ? 'applications started' : undefined, 'text-amber-400')}
      {stat('Applied', applied, applied ? 'confirmed submitted' : undefined, 'text-emerald-400')}
      {stat('Confirm Rate', `${rate}%`, total ? 'of tracked → applied' : undefined)}
    </div>
  );
}

// ── Application edit modal ────────────────────────────────────────────────────

function AppEditModal({ app, onClose }: { app: JobApplication; onClose: () => void }) {
  const { updateApplication, removeApplication, markApplied } = useJobStore();
  const [form, setForm] = useState({ ...app });

  function save() {
    updateApplication(app.id, form);
    onClose();
  }

  function del() {
    if (confirm('Delete this application?')) {
      removeApplication(app.id);
      onClose();
    }
  }

  const field = (label: string, key: keyof typeof form, type = 'text') => (
    <div>
      <label className="block text-[11.5px] text-muted-foreground mb-1">{label}</label>
      <input
        type={type}
        value={(form[key] as string) ?? ''}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-[15px] font-bold font-heading">Edit Application</h2>
          <button onClick={onClose} className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-accent">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
          {/* Status */}
          <div>
            <label className="block text-[11.5px] text-muted-foreground mb-1">Status</label>
            <select
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as ApplicationStatus }))}
              className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40"
            >
              {STATUSES.map(s => (
                <option key={s.key} value={s.key}>{s.label} — {s.desc}</option>
              ))}
            </select>
          </div>

          {/* Quick mark-applied prompt if in-progress */}
          {app.status === 'in-progress' && form.status === 'in-progress' && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 flex items-center justify-between">
              <p className="text-[11.5px] text-emerald-300">Did you submit this application?</p>
              <button
                onClick={() => { markApplied(app.jobId ?? app.id); setForm(f => ({ ...f, status: 'applied' })); }}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500 text-white hover:opacity-90 transition-all"
              >
                Mark Applied
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {field('Job Title', 'jobTitle')}
            {field('Company', 'company')}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {field('Location', 'location')}
            {field('Salary', 'salary')}
          </div>

          <div>
            <label className="block text-[11.5px] text-muted-foreground mb-1">Applied Date</label>
            <input
              type="date"
              value={form.appliedAt?.slice(0, 10) ?? ''}
              onChange={e => setForm(f => ({ ...f, appliedAt: new Date(e.target.value).toISOString() }))}
              className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40"
            />
          </div>

          <div>
            <label className="block text-[11.5px] text-muted-foreground mb-1">Next Step</label>
            <input
              type="text"
              placeholder="e.g. Technical interview on Monday"
              value={form.nextStep ?? ''}
              onChange={e => setForm(f => ({ ...f, nextStep: e.target.value }))}
              className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40"
            />
          </div>

          <div>
            <label className="block text-[11.5px] text-muted-foreground mb-1">Notes</label>
            <textarea
              rows={3}
              value={form.notes ?? ''}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Add notes, interview feedback, contacts…"
              className="w-full px-3 py-2 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40 resize-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-5 py-3.5 border-t border-border">
          <button
            onClick={del}
            className="flex items-center gap-1.5 text-[12.5px] font-medium text-rose-400 hover:text-rose-300 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg border border-border text-[12.5px] font-medium text-muted-foreground hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={save}
              className="px-3.5 py-1.5 rounded-lg bg-brand text-white text-[12.5px] font-medium hover:opacity-90 transition-opacity"
            >
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ── Application card ──────────────────────────────────────────────────────────

function AppCard({ app, onEdit }: { app: JobApplication; onEdit: () => void }) {
  const { updateApplication, markApplied } = useJobStore();
  const status = getStatus(app.status);
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const timeAgo = (() => {
    const ms   = Date.now() - new Date(app.appliedAt).getTime();
    const days = Math.floor(ms / 86400000);
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7)  return `${days}d ago`;
    return `${Math.floor(days / 7)}w ago`;
  })();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="rounded-xl border border-border bg-card p-3.5 cursor-pointer hover:border-brand/30 transition-all group"
      onClick={onEdit}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-foreground line-clamp-1 group-hover:text-brand-light transition-colors">
            {app.jobTitle}
          </div>
          <div className="text-[11px] text-muted-foreground">{app.company}</div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {/* Quick status dropdown */}
          <div className="relative">
            <button
              onClick={e => { e.stopPropagation(); setShowStatusMenu(v => !v); }}
              className={cn('px-2 py-0.5 rounded-full text-[9.5px] font-bold border flex items-center gap-1', status.color, status.bg, status.border)}
            >
              {status.label}
              <ChevronDown className="h-2.5 w-2.5" />
            </button>
            {showStatusMenu && (
              <div
                className="absolute right-0 top-6 z-50 min-w-[140px] rounded-xl border border-border bg-card shadow-xl overflow-hidden"
                onClick={e => e.stopPropagation()}
              >
                {STATUSES.map(s => (
                  <button
                    key={s.key}
                    onClick={() => {
                      if (s.key === 'applied') {
                        markApplied(app.jobId ?? app.id);
                      } else {
                        updateApplication(app.id, { status: s.key });
                      }
                      setShowStatusMenu(false);
                    }}
                    className={cn('w-full flex items-center gap-2 px-3 py-1.5 text-[11.5px] hover:bg-accent transition-colors', s.color)}
                  >
                    <s.icon className="h-3 w-3" />
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {app.location && (
        <div className="text-[10.5px] text-muted-foreground/70 mb-1.5">{app.location}</div>
      )}
      {app.nextStep && (
        <div className="flex items-center gap-1 text-[10.5px] text-amber-400 mb-1.5">
          <ArrowRight className="h-3 w-3" />
          <span className="line-clamp-1">{app.nextStep}</span>
        </div>
      )}

      {/* "Mark Applied" nudge for in-progress */}
      {app.status === 'in-progress' && (
        <button
          onClick={e => { e.stopPropagation(); markApplied(app.jobId ?? app.id); }}
          className="mt-1.5 w-full flex items-center justify-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/8 hover:bg-emerald-500/15 border border-emerald-500/20 rounded-lg py-1 transition-all"
        >
          <CheckCircle2 className="h-3 w-3" /> I Have Applied
        </button>
      )}

      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
        <span className="text-[10px] text-muted-foreground/60">{timeAgo}</span>
        <div className="flex items-center gap-1.5">
          {app.matchScore && (
            <span className="text-[10px] font-bold text-brand-light">{app.matchScore}%</span>
          )}
          {app.applyUrl && (
            <a
              href={app.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="text-muted-foreground/60 hover:text-muted-foreground transition-colors"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            onClick={e => { e.stopPropagation(); onEdit(); }}
            className="text-muted-foreground/60 hover:text-muted-foreground transition-colors"
          >
            <Edit3 className="h-3 w-3" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ── Kanban column ─────────────────────────────────────────────────────────────

function KanbanColumn({
  status, apps, onEdit,
}: {
  status: typeof STATUSES[number];
  apps:   JobApplication[];
  onEdit: (a: JobApplication) => void;
}) {
  return (
    <div className="flex flex-col gap-2 min-w-[240px] w-[240px]">
      <div className={cn('flex items-center justify-between px-3 py-2 rounded-xl border', status.bg, status.border)}>
        <div className="flex items-center gap-2">
          <status.icon className={cn('h-3.5 w-3.5', status.color)} />
          <div>
            <span className={cn('text-[12px] font-bold', status.color)}>{status.label}</span>
            <p className="text-[10px] text-muted-foreground/60">{status.desc}</p>
          </div>
        </div>
        <span className={cn('h-5 min-w-[20px] px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center', status.bg, status.color)}>
          {apps.length}
        </span>
      </div>

      <div className="flex flex-col gap-2 flex-1">
        <AnimatePresence mode="popLayout">
          {apps.map(app => (
            <AppCard key={app.id} app={app} onEdit={() => onEdit(app)} />
          ))}
        </AnimatePresence>
        {apps.length === 0 && (
          <div className="rounded-xl border border-dashed border-border/40 p-4 text-center text-[11px] text-muted-foreground/40">
            No applications
          </div>
        )}
      </div>
    </div>
  );
}

// ── Add application modal ─────────────────────────────────────────────────────

function AddAppModal({ onClose }: { onClose: () => void }) {
  const { addApplication } = useJobStore();
  const [form, setForm] = useState({
    jobTitle: '', company: '', location: '', applyUrl: '',
    salary: '', status: 'saved' as ApplicationStatus,
    notes: '', nextStep: '', appliedAt: new Date().toISOString(),
  });

  function submit() {
    if (!form.jobTitle || !form.company) return;
    addApplication({
      jobTitle:  form.jobTitle,
      company:   form.company,
      location:  form.location,
      applyUrl:  form.applyUrl,
      salary:    form.salary,
      workMode:  'onsite',
      platform:  'other',
      status:    form.status,
      appliedAt: form.appliedAt,
      notes:     form.notes,
      nextStep:  form.nextStep,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-[15px] font-bold font-heading">Track New Application</h2>
          <button onClick={onClose} className="h-7 w-7 flex items-center justify-center rounded-lg hover:bg-accent">
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {(['jobTitle', 'company'] as const).map(k => (
              <div key={k}>
                <label className="block text-[11.5px] text-muted-foreground mb-1 capitalize">
                  {k === 'jobTitle' ? 'Job Title *' : 'Company *'}
                </label>
                <input
                  value={form[k]}
                  onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                  className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40"
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {(['location', 'salary'] as const).map(k => (
              <div key={k}>
                <label className="block text-[11.5px] text-muted-foreground mb-1 capitalize">{k}</label>
                <input
                  value={form[k]}
                  onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                  className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40"
                />
              </div>
            ))}
          </div>
          <div>
            <label className="block text-[11.5px] text-muted-foreground mb-1">Apply URL</label>
            <input
              type="url"
              value={form.applyUrl}
              onChange={e => setForm(f => ({ ...f, applyUrl: e.target.value }))}
              placeholder="https://..."
              className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none focus:ring-1 focus:ring-brand/40"
            />
          </div>
          <div>
            <label className="block text-[11.5px] text-muted-foreground mb-1">Status</label>
            <select
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value as ApplicationStatus }))}
              className="w-full h-9 px-3 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none"
            >
              {STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11.5px] text-muted-foreground mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-border bg-secondary text-[13px] text-foreground focus:outline-none resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-border">
          <button onClick={onClose} className="px-3.5 py-1.5 rounded-lg border border-border text-[12.5px] font-medium text-muted-foreground hover:bg-accent">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={!form.jobTitle || !form.company}
            className="px-3.5 py-1.5 rounded-lg bg-brand text-white text-[12.5px] font-medium hover:opacity-90 disabled:opacity-40 transition-all"
          >
            Add Application
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ApplicationTracker() {
  const { applications } = useJobStore();
  const [editApp, setEditApp] = useState<JobApplication | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [view,    setView]    = useState<'kanban' | 'list'>('kanban');

  const appsByStatus = (status: ApplicationStatus) =>
    applications.filter(a => a.status === status);

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[18px] font-bold font-heading">Application Tracker</h2>
          <p className="text-[12.5px] text-muted-foreground mt-0.5">
            Track every application — from saved to submitted
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 bg-secondary rounded-lg p-0.5 border border-border">
            {(['kanban', 'list'] as const).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  'px-3 py-1.5 rounded-md text-[12px] font-medium capitalize transition-all',
                  view === v ? 'bg-brand text-white' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {v}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand text-white text-[13px] font-semibold hover:opacity-90 transition-opacity"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>

      {/* Analytics */}
      <AnalyticsBar apps={applications} />

      {/* Kanban */}
      {view === 'kanban' && (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3 min-w-max">
            {STATUSES.map(s => (
              <KanbanColumn
                key={s.key}
                status={s}
                apps={appsByStatus(s.key)}
                onEdit={setEditApp}
              />
            ))}
          </div>
        </div>
      )}

      {/* List view */}
      {view === 'list' && (
        <div className="flex flex-col gap-2">
          {applications.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-[13px]">
              No applications yet. Save a job or click &quot;Add&quot; to start tracking.
            </div>
          ) : (
            applications.map(app => {
              const s = getStatus(app.status);
              return (
                <motion.div
                  key={app.id}
                  layout
                  className="flex items-center gap-4 p-3.5 rounded-xl border border-border bg-card hover:border-brand/30 cursor-pointer transition-all group"
                  onClick={() => setEditApp(app)}
                >
                  <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', s.bg)}>
                    <s.icon className={cn('h-4 w-4', s.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-foreground group-hover:text-brand-light transition-colors">
                      {app.jobTitle}
                    </div>
                    <div className="text-[11.5px] text-muted-foreground">{app.company} · {app.location}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {app.nextStep && (
                      <div className="text-[11px] text-amber-400 hidden md:block max-w-[180px] truncate">
                        → {app.nextStep}
                      </div>
                    )}
                    <span className={cn('px-2.5 py-1 rounded-full text-[10.5px] font-bold border', s.color, s.bg, s.border)}>
                      {s.label}
                    </span>
                    <span className="text-[11px] text-muted-foreground/60">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      )}

      <AnimatePresence>
        {showAdd && <AddAppModal onClose={() => setShowAdd(false)} />}
        {editApp && <AppEditModal app={editApp} onClose={() => setEditApp(null)} />}
      </AnimatePresence>
    </div>
  );
}
