'use client';

import Link from 'next/link';
import {
  Sparkles, BarChart3, FileSearch, Download, ArrowRight, Check,
  Zap, Shield, Target, Brain, Mic, TrendingUp, Star, ChevronRight,
  Award, Users, Upload, Compass, Briefcase, FileText, Layout,
  CheckCircle2, Rocket,
} from 'lucide-react';

/* ── Smooth-scroll util ──────────────────────────────────────────── */
function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ── Section wrapper ─────────────────────────────────────────────── */
/**
 * Sections that have aurora orbs use this wrapper so that:
 *  - The aurora/background layer uses overflow:hidden (clips orbs)
 *  - The content layer has no overflow constraint (gradient text is never clipped)
 */
function Section({
  id,
  className = '',
  children,
  orbs,
}: {
  id?:        string;
  className?: string;
  children:   React.ReactNode;
  orbs?:      React.ReactNode;
}) {
  return (
    <section id={id} className={`relative ${className}`}>
      {/* Background layer — clipped so orbs don't cause horizontal scroll */}
      {orbs && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none" aria-hidden>
          {orbs}
        </div>
      )}
      {/* Content layer — overflow:visible so gradient text is never clipped */}
      <div className="relative z-10">
        {children}
      </div>
    </section>
  );
}

/* ── Logo ────────────────────────────────────────────────────────── */
function Logo() {
  return (
    <div className="flex items-center gap-2.5 flex-shrink-0">
      <div className="relative h-7 w-7 sm:h-8 sm:w-8">
        <div className="absolute inset-0 rounded-lg bg-grad-primary opacity-90" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-white" />
        </div>
      </div>
      <span className="font-semibold text-[14px] sm:text-[15px] tracking-tight" style={{ color: 'var(--color-text)' }}>
        Ascend <span className="grad-text">AI</span>
      </span>
    </div>
  );
}

/* ── Navbar ──────────────────────────────────────────────────────── */
function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 sm:py-4">
        <div
          className="glass flex items-center justify-between px-4 sm:px-5 py-2.5 sm:py-3"
          style={{ borderRadius: 'var(--r-xl)' }}
        >
          <Logo />

          <div className="hidden md:flex items-center gap-1">
            {[
              { label: 'Features', action: () => scrollTo('features') },
              { label: 'About',    action: () => scrollTo('about')    },
            ].map(({ label, action }) => (
              <button key={label} className="nav-item text-sm" onClick={action}>
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <Link href="/sign-in" className="btn btn-ghost btn-sm hidden sm:inline-flex text-xs">
              Sign in
            </Link>
            <Link href="/sign-up" className="btn btn-primary btn-sm text-xs sm:text-sm whitespace-nowrap">
              Get Started
              <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

/* ── Metrics Ticker ──────────────────────────────────────────────── */
const TICKER_ITEMS = [
  { label: 'Resumes created',     value: '142K+' },
  { label: 'ATS pass rate',       value: '94%'   },
  { label: 'Jobs matched',        value: '2.1M+' },
  { label: 'Interview rate lift', value: '3.8×'  },
  { label: 'Happy users',         value: '48K+'  },
  { label: 'AI generations',      value: '890K+' },
];

function MetricsTicker() {
  const items = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div
      className="relative overflow-hidden py-3 sm:py-4"
      style={{ borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-24 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(90deg, var(--color-bg), transparent)' }} />
      <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-24 z-10 pointer-events-none"
        style={{ background: 'linear-gradient(-90deg, var(--color-bg), transparent)' }} />
      <div className="flex animate-ticker" style={{ width: 'max-content' }}>
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2 px-5 sm:px-8 whitespace-nowrap">
            <span className="grad-text font-bold text-base sm:text-lg">{item.value}</span>
            <span className="text-ascend-text2 text-xs sm:text-sm">{item.label}</span>
            <span className="text-ascend-text3 mx-1 sm:mx-2 select-none">·</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── ATS Score Visual ────────────────────────────────────────────── */
const ATS_DIMS = [
  { label: 'Keywords',     score: 92 },
  { label: 'Formatting',   score: 88 },
  { label: 'Length',       score: 95 },
  { label: 'Readability',  score: 84 },
  { label: 'Impact',       score: 79 },
  { label: 'Completeness', score: 91 },
];

function ATSScoreVisual() {
  return (
    <div className="glass-card p-5 sm:p-6 w-full max-w-xs sm:max-w-sm mx-auto">
      <div className="flex items-center justify-between mb-5">
        <span className="text-sm font-semibold text-ascend-text">ATS Analysis</span>
        <span className="chip chip-cyan text-xs">Live</span>
      </div>
      <div className="flex items-center justify-center mb-5">
        <div className="relative h-28 w-28 sm:h-32 sm:w-32">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
            <circle cx="60" cy="60" r="50" fill="none" stroke="url(#score-grad)" strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 50 * 0.89} ${2 * Math.PI * 50}`} />
            <defs>
              <linearGradient id="score-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%"   stopColor="#7C3AED" />
                <stop offset="100%" stopColor="#22D3EE" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="grad-text text-2xl sm:text-3xl font-bold">89</span>
            <span className="text-ascend-text2 text-xs">/ 100</span>
          </div>
        </div>
      </div>
      <div className="space-y-2.5">
        {ATS_DIMS.map(d => (
          <div key={d.label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-ascend-text2">{d.label}</span>
              <span className="text-ascend-text font-medium">{d.score}%</span>
            </div>
            <div className="h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="h-full rounded-full" style={{
                width: `${d.score}%`,
                background: d.score >= 90 ? 'var(--color-cyan)' : d.score >= 80 ? 'var(--color-accent-2)' : 'var(--color-pink)',
              }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Hero preview card ───────────────────────────────────────────── */
function HeroPreviewCard() {
  return (
    <div className="glass rounded-2xl p-4 sm:p-6 w-full"
      style={{ boxShadow: 'var(--shadow-glow), var(--shadow-card)' }}>
      <div className="flex items-center gap-1.5 mb-4">
        <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
        <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
        <div className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
        <span className="ml-2 text-[11px] text-ascend-text3 font-mono">resume-builder.tsx</span>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-start">
        <div className="flex-1 space-y-2 w-full">
          {[75, 55, 88, 45, 68, 80].map((w, i) => (
            <div key={i} className="flex items-center">
              <div className="h-2 rounded-full" style={{
                width: `${w}%`,
                background: i % 3 === 0 ? 'rgba(124,58,237,0.5)' : i % 3 === 1 ? 'rgba(34,211,238,0.25)' : 'rgba(255,255,255,0.07)',
              }} />
            </div>
          ))}
          <div className="flex items-center gap-4 pt-2">
            {[
              { v: '89', l: 'ATS', c: 'var(--color-cyan)' },
              { v: '94%', l: 'Match', c: 'var(--color-accent-2)' },
              { v: 'A+', l: 'Grade', c: '#6ee7b7' },
            ].map(({ v, l, c }) => (
              <div key={l} className="text-center">
                <div className="text-xs font-bold" style={{ color: c }}>{v}</div>
                <div className="text-[10px] text-ascend-text3">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="hidden sm:block flex-shrink-0">
          <ATSScoreVisual />
        </div>
      </div>
    </div>
  );
}

/* ── Features ────────────────────────────────────────────────────── */
const FEATURES = [
  { icon: Brain,      title: 'AI Resume Generation', desc: 'GPT-4.1 powered content that writes compelling, ATS-optimized bullets tailored to any role.',    tag: 'Core',    color: 'accent' },
  { icon: BarChart3,  title: 'ATS Score Analysis',   desc: '8-dimension scoring engine audits keyword density, formatting, and readability in real-time.',     tag: 'Popular', color: 'cyan'   },
  { icon: Target,     title: 'Job Description Match', desc: 'Paste any JD and instantly see your match %, missing keywords, and improvement suggestions.',    tag: 'Smart',   color: 'pink'   },
  { icon: Mic,        title: 'AI Mock Interviews',   desc: 'Practice with an AI interviewer in a cinematic room. Real-time feedback on every answer.',          tag: 'New',     color: 'accent' },
  { icon: TrendingUp, title: 'Career Copilot',       desc: 'Your personal AI career advisor — from resume gaps to compensation benchmarking.',                  tag: 'AI',      color: 'cyan'   },
  { icon: Download,   title: 'ATS-Friendly PDF',     desc: 'Export pristine A4 PDFs that parse correctly through every major ATS system.',                      tag: 'Fast',    color: 'pink'   },
];

const colorMap: Record<string, { bg: string; border: string; text: string; chip: string }> = {
  accent: { bg: 'rgba(124,58,237,0.08)', border: 'rgba(124,58,237,0.2)',  text: '#a78bfa', chip: 'chip-accent' },
  cyan:   { bg: 'rgba(34,211,238,0.06)', border: 'rgba(34,211,238,0.15)', text: '#67e8f9', chip: 'chip-cyan'   },
  pink:   { bg: 'rgba(236,72,153,0.06)', border: 'rgba(236,72,153,0.15)', text: '#f9a8d4', chip: 'chip-accent' },
};

/* ── About Section ───────────────────────────────────────────────── */
const WHAT_WE_PROVIDE = [
  { icon: Brain,      title: 'AI Resume Builder',       desc: 'GPT-4.1 writes and rewrites every section of your resume, optimized for the specific role you want.' },
  { icon: BarChart3,  title: 'ATS Score Analysis',      desc: '8-dimension scoring: keywords, formatting, length, readability, impact, and more.' },
  { icon: Target,     title: 'Job Description Matcher', desc: 'Upload any JD and see your exact match %, keyword gaps, and how to close them.' },
  { icon: Upload,     title: 'Resume Upload & Parsing', desc: 'Drop your existing PDF or DOCX — we parse it and pre-fill your profile instantly.' },
  { icon: Mic,        title: 'AI Mock Interviews',      desc: 'Static Q&A practice with AI-evaluated answers across technical, behavioral, and role-specific questions.' },
  { icon: Brain,      title: 'Live Voice Interviews',   desc: 'Real-time voice interview with STT/TTS — feels like a real interview, in your browser.' },
  { icon: Compass,    title: 'AI Career Copilot',       desc: 'Career gap analysis, market positioning, and a personalized roadmap to your target role.' },
  { icon: Briefcase,  title: 'Job Search & Tracking',   desc: 'Live job feed from multiple sources + an application tracker to manage every stage.' },
  { icon: FileText,   title: 'Cover Letter Generator',  desc: 'AI-written cover letters tailored to each specific job description in seconds.' },
  { icon: Layout,     title: 'Resume Templates',        desc: '6 professional templates — minimal, modern, corporate, creative, executive, and student.' },
  { icon: Download,   title: 'ATS-Friendly PDF Export', desc: 'Download perfect A4 PDFs that render cleanly through every major ATS parser.' },
];

const WHY_CHOOSE = [
  { icon: CheckCircle2, title: 'Higher ATS pass rates',     desc: 'Users see 2–4× more profile views after optimizing with our ATS engine.' },
  { icon: TrendingUp,   title: 'More interview calls',      desc: 'Average 3.8× improvement in interview callback rate within 30 days.' },
  { icon: Mic,          title: 'Interview confidence',      desc: 'AI mock interviews reduce anxiety and improve real interview performance.' },
  { icon: Briefcase,    title: 'Organized job search',      desc: 'Track every application, set reminders, and never miss a follow-up.' },
  { icon: Rocket,       title: 'Faster career moves',       desc: 'Go from blank page to polished, optimized resume in under 20 minutes.' },
];

function AboutSection() {
  return (
    <section id="about" className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14 sm:mb-20">
          <div className="eyebrow mb-4">About Ascend AI</div>
          <h2 className="h-2 mb-5 sm:mb-6">
            Everything you need to{' '}
            <span className="grad-text">land your next role</span>
          </h2>
          <p className="text-ascend-text2 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            Ascend AI is a full-stack career platform that combines AI resume building, intelligent ATS
            analysis, interview practice, and job search — all in one place.
          </p>
        </div>

        <div className="mb-16 sm:mb-20">
          <h3 className="h-3 text-center mb-8 sm:mb-10">What Ascend AI provides</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {WHAT_WE_PROVIDE.map(({ icon: Icon, title, desc }, i) => (
              <div key={title} className="glass-card p-5 animate-slide-up"
                style={{ animationDelay: `${(i % 6) * 50}ms` }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}>
                    <Icon className="h-4 w-4 text-ascend-accent2" />
                  </div>
                  <h4 className="font-semibold text-sm text-ascend-text leading-snug">{title}</h4>
                </div>
                <p className="text-xs text-ascend-text2 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="h-3 text-center mb-8 sm:mb-10">Why job seekers choose Ascend AI</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {WHY_CHOOSE.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 surface-2 p-4 sm:p-5">
                <div className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(34,211,238,0.08)', border: '1px solid rgba(34,211,238,0.15)' }}>
                  <Icon className="h-4 w-4" style={{ color: 'var(--color-cyan)' }} />
                </div>
                <div>
                  <div className="font-semibold text-sm text-ascend-text mb-2">{title}</div>
                  <div className="text-xs text-ascend-text2 leading-relaxed">{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 sm:mt-16 text-center">
          <Link href="/sign-up" className="btn btn-primary btn-lg">
            <Sparkles className="h-5 w-5 shrink-0" />
            Start Building Your Career
            <ArrowRight className="h-5 w-5 shrink-0" />
          </Link>
          <p className="mt-4 text-xs text-ascend-text3">
            Open beta — every feature is free. No account required.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ── Open Beta section ───────────────────────────────────────────── */
const BETA_FEATURES = [
  'Unlimited AI resume generation',
  '8-dimension ATS scoring',
  'Unlimited job description matching',
  'AI Career Copilot',
  'AI mock interviews',
  'Live voice interview practice',
  'PDF export (ATS-friendly)',
  '6 professional resume templates',
  'Job feed & application tracker',
  'Cover letter generator',
  'Resume upload & parsing',
  'Personalized career analysis',
];

function AllFeaturesSection() {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <div className="eyebrow mb-4">Open Beta</div>
          <h2 className="h-2 mb-5 sm:mb-6">
            Every feature,{' '}
            <span className="grad-text">completely free</span>
          </h2>
          <p className="text-ascend-text2 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
            All features fully unlocked for every user during open beta. No account required. No limits.
          </p>
        </div>

        <div className="rounded-2xl p-6 sm:p-10 relative overflow-hidden"
          style={{ background: 'var(--color-surface)', border: '1px solid rgba(124,58,237,0.25)', boxShadow: 'var(--shadow-glow)' }}>
          <div className="absolute top-0 right-0 w-48 h-48 pointer-events-none"
            style={{ background: 'radial-gradient(circle at top right, rgba(124,58,237,0.12), transparent 70%)' }} />

          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8 sm:mb-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="chip chip-accent text-xs">Open Beta</span>
                  <span className="chip chip-success text-xs">All Features Unlocked</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-bold" style={{ color: 'var(--color-text)' }}>Free</span>
                  <span className="text-ascend-text2 text-sm">during open beta</span>
                </div>
              </div>
              <Link href="/sign-up" className="btn btn-primary btn-lg whitespace-nowrap self-start sm:self-auto">
                <Sparkles className="h-4 w-4" />
                Start Building
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
              {BETA_FEATURES.map(f => (
                <div key={f} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-sm text-ascend-text2">{f}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6 text-xs text-ascend-text3"
              style={{ borderTop: '1px solid var(--color-border)' }}>
              {[
                { icon: Shield, label: 'No account needed to get started' },
                { icon: Zap,    label: 'Access instantly — no waiting list' },
                { icon: Users,  label: 'Joined by 48,000+ job seekers'     },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5 text-ascend-text2 shrink-0" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Testimonials ────────────────────────────────────────────────── */
const TESTIMONIALS = [
  { name: 'Sarah K.',  role: 'Software Engineer at Google', avatar: 'SK', stars: 5,
    text: 'Went from 2% to 38% interview rate after using Ascend AI. The ATS analyzer is genuinely the best I\'ve seen.' },
  { name: 'Marcus T.', role: 'Product Manager at Stripe',  avatar: 'MT', stars: 5,
    text: 'The AI interview coach is surprisingly accurate. It asked questions I actually received in my real Google interview.' },
  { name: 'Priya S.',  role: 'Data Scientist at Meta',     avatar: 'PS', stars: 5,
    text: 'Built my resume in 20 minutes, optimized it for 3 different roles, and landed all 3 interviews. Incredible tool.' },
];

/* ── Page ────────────────────────────────────────────────────────── */
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ascend-bg text-ascend-text overflow-x-hidden">
      <Navbar />

      {/* ── Hero ────────────────────────────────────────────────── */}
      <Section
        className="min-h-[90vh] flex flex-col items-center justify-center px-4 sm:px-6 pt-24 sm:pt-28 pb-16 sm:pb-20"
        orbs={
          <>
            <div className="aurora-orb aurora-orb-purple absolute"
              style={{ top: '-8rem', left: '-8rem', opacity: 0.35 }} />
            <div className="aurora-orb aurora-orb-cyan absolute"
              style={{ top: '5rem', right: '-4rem', opacity: 0.25 }} />
            <div className="absolute inset-0 grid-overlay opacity-20" />
          </>
        }
      >
        <div className="flex flex-col items-center w-full max-w-4xl mx-auto text-center">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 chip chip-accent mb-7 sm:mb-8 animate-fade-in">
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>Powered by GPT-4.1</span>
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          {/* Headline — two block spans so each line is independent */}
          <div className="mb-6 sm:mb-8 animate-slide-up px-2" style={{ animationDelay: '60ms' }}>
            <div className="h-display" style={{ color: 'var(--color-text)' }}>
              Your AI career platform
            </div>
            <div className="h-display mt-2">
              <span className="grad-text">built to get you hired</span>
            </div>
          </div>

          {/* Subheading */}
          <p className="text-base sm:text-lg text-ascend-text2 max-w-xl sm:max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed animate-slide-up px-2"
            style={{ animationDelay: '120ms' }}>
            Build ATS-optimized resumes, crush mock interviews with AI, and get personalized
            career coaching — all in one platform used by 48,000+ job seekers.
          </p>

          {/* CTAs */}
          <div className="flex flex-col xs:flex-row items-center justify-center gap-3 sm:gap-4 mb-10 sm:mb-14 animate-slide-up w-full"
            style={{ animationDelay: '180ms' }}>
            <Link href="/sign-up" className="btn btn-primary btn-lg w-full xs:w-auto">
              <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              Start Building
            </Link>
            <button className="btn btn-secondary btn-lg w-full xs:w-auto" onClick={() => scrollTo('about')}>
              About Ascend AI
              <ChevronRight className="h-4 w-4 shrink-0" />
            </button>
          </div>

          {/* Trust signals */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs sm:text-sm text-ascend-text3 animate-fade-in"
            style={{ animationDelay: '240ms' }}>
            {[
              { icon: Zap,    label: 'Instant access — no account needed' },
              { icon: Award,  label: '94% ATS pass rate'                  },
              { icon: Shield, label: 'Open beta — all features free'       },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-ascend-text2 shrink-0" />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Preview card — desktop only */}
        <div className="hidden sm:block mt-12 sm:mt-16 w-full max-w-3xl mx-auto animate-scale-in"
          style={{ animationDelay: '300ms' }}>
          <HeroPreviewCard />
        </div>

        {/* Mobile stats */}
        <div className="sm:hidden mt-10 w-full max-w-sm mx-auto grid grid-cols-3 gap-3 animate-fade-in px-2">
          {[
            { value: '89',   label: 'ATS Score',     color: 'var(--color-cyan)'     },
            { value: '94%',  label: 'Pass Rate',      color: 'var(--color-accent-2)' },
            { value: '3.8×', label: 'Interview Rate', color: '#6ee7b7'               },
          ].map(({ value, label, color }) => (
            <div key={label} className="rounded-xl p-3 text-center"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
              <div className="font-bold text-lg leading-none mb-1.5" style={{ color }}>{value}</div>
              <div className="text-[11px] text-ascend-text3">{label}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Metrics Ticker ──────────────────────────────────────── */}
      <MetricsTicker />

      {/* ── Features ────────────────────────────────────────────── */}
      <section id="features" className="py-16 sm:py-24 px-4 sm:px-6 scroll-mt-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <div className="eyebrow mb-4">Everything you need</div>
            <h2 className="h-2 mb-5 sm:mb-6">Your complete AI career toolkit</h2>
            <p className="text-ascend-text2 max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
              From resume creation to interview mastery — one platform, infinite possibilities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, tag, color }, i) => {
              const c = colorMap[color];
              return (
                <div key={title} className="glass-card p-5 sm:p-6 flex flex-col animate-slide-up"
                  style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" style={{ color: c.text }} />
                    </div>
                    <span className={`chip ${c.chip} text-[11px]`}>{tag}</span>
                  </div>
                  <h3 className="font-semibold mb-2.5 text-ascend-text text-sm sm:text-[15px] leading-snug">{title}</h3>
                  <p className="text-xs sm:text-sm text-ascend-text2 leading-relaxed flex-1">{desc}</p>
                  <button onClick={() => scrollTo('about')}
                    className="mt-4 text-xs font-medium text-ascend-accent2 hover:text-ascend-text transition-colors self-start flex items-center gap-1">
                    Learn more <ChevronRight className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── ATS Deep Dive ───────────────────────────────────────── */}
      <Section
        className="py-16 sm:py-24 px-4 sm:px-6"
        orbs={
          <div className="aurora-orb aurora-orb-cyan absolute" style={{ top: '2.5rem', right: '-6rem', opacity: 0.15 }} />
        }
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="eyebrow mb-4">ATS Intelligence</div>
              <h2 className="h-2 mb-5 sm:mb-7">
                Know exactly why you&apos;re{' '}
                <span className="grad-text">getting rejected</span>
              </h2>
              <p className="text-ascend-text2 mb-7 sm:mb-8 leading-relaxed text-sm sm:text-base">
                Our 8-dimension ATS engine reverse-engineers applicant tracking systems to show you
                precisely which keywords you&apos;re missing, how your formatting compares, and what to fix first.
              </p>
              <div className="space-y-3 sm:space-y-4 mb-8">
                {[
                  { icon: FileSearch,  label: 'Keyword gap analysis — see exactly what\'s missing' },
                  { icon: TrendingUp,  label: 'Score history tracking across rewrites'              },
                  { icon: Target,      label: 'Job-specific optimization suggestions'               },
                  { icon: Brain,       label: 'AI-rewritten bullets with one click'                 },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="h-6 w-6 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)' }}>
                      <Icon className="h-3.5 w-3.5 text-ascend-accent2" />
                    </div>
                    <span className="text-xs sm:text-sm text-ascend-text2 leading-relaxed">{label}</span>
                  </div>
                ))}
              </div>
              <Link href="/sign-up" className="btn btn-primary">
                Analyze My Resume <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="order-1 lg:order-2 flex justify-center">
              <ATSScoreVisual />
            </div>
          </div>
        </div>
      </Section>

      {/* ── AI Interview Section ─────────────────────────────────── */}
      <Section
        className="py-16 sm:py-24 px-4 sm:px-6"
        orbs={
          <div className="aurora-orb aurora-orb-purple absolute" style={{ top: 0, left: '-8rem', opacity: 0.2 }} />
        }
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
            <div className="order-2 lg:order-1">
              <div className="glass rounded-2xl overflow-hidden"
                style={{ boxShadow: 'var(--shadow-glow), var(--shadow-card)' }}>
                <div className="flex items-center justify-between px-4 sm:px-5 py-3"
                  style={{ borderBottom: '1px solid var(--color-border)', background: 'rgba(0,0,0,0.2)' }}>
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs text-ascend-text2">Live Interview Session</span>
                  </div>
                  <span className="chip chip-danger text-[10px] sm:text-xs">● REC</span>
                </div>
                <div className="flex items-center justify-center py-8 sm:py-10"
                  style={{ background: 'var(--color-surface)' }}>
                  <div className="relative flex items-center justify-center">
                    {[80, 64, 48].map((size, i) => (
                      <div key={i} className="absolute rounded-full border animate-pulse-ring"
                        style={{ width: size, height: size, borderColor: `rgba(124,58,237,${0.3 - i * 0.08})`, animationDelay: `${i * 300}ms` }} />
                    ))}
                    <div className="relative h-14 w-14 sm:h-16 sm:w-16 rounded-full flex items-center justify-center"
                      style={{ background: 'var(--grad-primary)', boxShadow: 'var(--shadow-glow)' }}>
                      <Brain className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                    </div>
                  </div>
                </div>
                <div className="px-4 sm:px-5 py-3 sm:py-4"
                  style={{ background: 'rgba(0,0,0,0.15)', borderTop: '1px solid var(--color-border)' }}>
                  <div className="flex items-center gap-1 justify-center mb-2 sm:mb-3 h-7 sm:h-8">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="wave-bar w-1 rounded-full"
                        style={{ height: '60%', background: 'var(--grad-primary)',
                          animationDuration: `${0.7 + (i % 4) * 0.15}s`,
                          animationDelay: `${(i % 6) * 0.1}s` }} />
                    ))}
                  </div>
                  <p className="text-[11px] sm:text-xs text-center text-ascend-text2">
                    &ldquo;Tell me about a time you led a cross-functional project…&rdquo;
                  </p>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="eyebrow mb-4">AI Mock Interviews</div>
              <h2 className="h-2 mb-5 sm:mb-7">
                Practice interviews that feel{' '}
                <span className="grad-text-accent">surprisingly real</span>
              </h2>
              <p className="text-ascend-text2 mb-7 sm:mb-8 leading-relaxed text-sm sm:text-base">
                Our AI interviewer adapts to your resume and target role, asks follow-up questions,
                and gives detailed feedback after every answer — all in a cinematic interview environment.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-7 sm:mb-8">
                {[
                  { value: '50+',  label: 'Question types'      },
                  { value: '98%',  label: 'User satisfaction'   },
                  { value: '2.4×', label: 'Interview confidence' },
                  { value: '24/7', label: 'Available anytime'   },
                ].map(({ value, label }) => (
                  <div key={label} className="surface-2 p-3 sm:p-4 text-center rounded-xl">
                    <div className="grad-text font-bold text-lg sm:text-xl mb-1.5">{value}</div>
                    <div className="text-[11px] sm:text-xs text-ascend-text2">{label}</div>
                  </div>
                ))}
              </div>
              <Link href="/sign-up" className="btn btn-primary">
                Try Mock Interview <Mic className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* ── About Section ───────────────────────────────────────── */}
      <AboutSection />

      {/* ── Testimonials ────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12 sm:mb-14">
            <div className="eyebrow mb-4">Real results</div>
            <h2 className="h-2">Loved by 48,000+ job seekers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
            {TESTIMONIALS.map(({ name, role, avatar, text, stars }) => (
              <div key={name} className="glass-card p-5 sm:p-6">
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-ascend-text2 leading-relaxed mb-5">&ldquo;{text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center text-[11px] sm:text-xs font-semibold text-white flex-shrink-0"
                    style={{ background: 'var(--grad-primary)' }}>
                    {avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-medium text-ascend-text truncate">{name}</div>
                    <div className="text-[11px] sm:text-xs text-ascend-text3 truncate">{role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── All Features Free ────────────────────────────────────── */}
      <AllFeaturesSection />

      {/* ── Final CTA ───────────────────────────────────────────── */}
      <Section
        className="py-16 sm:py-24 px-4 sm:px-6 text-center"
        orbs={
          <div className="aurora-orb aurora-orb-purple absolute"
            style={{ left: '50%', top: '50%', transform: 'translate(-50%,-50%)', opacity: 0.25 }} />
        }
      >
        <div className="max-w-3xl mx-auto">
          <h2 className="h-2 mb-5 sm:mb-6">
            Ready to land your{' '}
            <span className="grad-text">dream job?</span>
          </h2>
          <p className="text-ascend-text2 mb-8 sm:mb-10 leading-relaxed text-sm sm:text-base max-w-2xl mx-auto">
            Join 48,000+ professionals who use Ascend AI to build better resumes,
            ace interviews, and accelerate their careers — completely free.
          </p>
          <div className="flex flex-col xs:flex-row items-center justify-center gap-3 sm:gap-4">
            <Link href="/sign-up" className="btn btn-primary btn-lg w-full xs:w-auto">
              <Sparkles className="h-5 w-5 shrink-0" />
              Get Started
              <ArrowRight className="h-5 w-5 shrink-0" />
            </Link>
            <Link href="/sign-in" className="btn btn-secondary btn-lg w-full xs:w-auto">
              Sign in
            </Link>
          </div>
        </div>
      </Section>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <footer className="py-8 sm:py-10 px-4 sm:px-6"
        style={{ borderTop: '1px solid var(--color-border)' }}>
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 text-center sm:text-left">
          <Logo />
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6 text-sm text-ascend-text3">
            {['Privacy', 'Terms', 'Blog', 'GitHub'].map(link => (
              <a key={link} href="#" className="hover:text-ascend-text2 transition-colors">{link}</a>
            ))}
          </div>
          <div className="text-xs text-ascend-text3 whitespace-nowrap">
            © {new Date().getFullYear()} Ascend AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
