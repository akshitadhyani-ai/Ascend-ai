'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles, Mail, Lock, User, ArrowRight, Eye, EyeOff, Chrome, Check } from 'lucide-react';
import { useState } from 'react';

/* ── Shared layout wrapper ────────────────────────────────────────── */
function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 overflow-hidden relative"
      style={{ background: 'var(--color-bg)' }}
    >
      <div className="aurora-orb aurora-orb-purple absolute pointer-events-none select-none"
        style={{ top: '-10rem', right: '-8rem', opacity: 0.3 }} />
      <div className="aurora-orb aurora-orb-cyan absolute pointer-events-none select-none"
        style={{ bottom: '-8rem', left: '-6rem', opacity: 0.2 }} />
      <div className="absolute inset-0 grid-overlay opacity-15 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        <Link href="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="relative h-8 w-8">
            <div className="absolute inset-0 rounded-lg" style={{ background: 'var(--grad-primary)' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
          </div>
          <span className="font-semibold text-[15px] tracking-tight" style={{ color: 'var(--color-text)' }}>
            Ascend <span className="grad-text">AI</span>
          </span>
        </Link>
        {children}
      </div>
    </div>
  );
}

/* ── Field ────────────────────────────────────────────────────────── */
function Field({
  label, type = 'text', placeholder, icon: Icon, value, onChange, rightSlot,
}: {
  label: string; type?: string; placeholder: string; icon: React.ElementType;
  value: string; onChange: (v: string) => void; rightSlot?: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider mb-2"
        style={{ color: 'var(--color-text-2)' }}>
        {label}
      </label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none"
          style={{ color: 'var(--color-text-3)' }} />
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="field pl-10 py-3 text-sm w-full"
          style={{ paddingRight: rightSlot ? '2.75rem' : undefined }}
        />
        {rightSlot && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightSlot}</div>
        )}
      </div>
    </div>
  );
}

function LinkedInIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" style={{ color: '#0A66C2' }}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

/* ── Perks list ───────────────────────────────────────────────────── */
const PERKS = [
  'Unlimited AI resume generation',
  'ATS scoring & keyword analysis',
  'AI mock interviews',
  'Job search & application tracking',
  'Career copilot & gap analysis',
];

/* ── Sign-up form ─────────────────────────────────────────────────── */
function SignUpForm() {
  const router = useRouter();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [loading,  setLoading]  = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    // Demo mode — replace with Clerk sign-up when keys are configured
    setTimeout(() => router.push('/dashboard'), 700);
  }

  function handleSocial() {
    router.push('/dashboard');
  }

  return (
    <div
      className="rounded-2xl p-7 sm:p-8"
      style={{
        background: 'var(--color-surface)',
        border:     '1px solid var(--color-border)',
        boxShadow:  'var(--shadow-card)',
      }}
    >
      <div className="text-center mb-7">
        <div className="inline-flex items-center gap-1.5 chip chip-accent text-xs mb-3">
          <Sparkles className="h-3 w-3" /> Open Beta — Free Access
        </div>
        <h1 className="h-3 mb-2">Create your account</h1>
        <p className="text-sm text-ascend-text2">Start building your career with AI</p>
      </div>

      {/* Social auth */}
      <div className="space-y-3 mb-6">
        <button type="button" onClick={handleSocial}
          className="btn btn-secondary w-full justify-center gap-3 py-3 text-sm">
          <Chrome className="h-4 w-4 text-emerald-400" />
          Continue with Google
        </button>
        <button type="button" onClick={handleSocial}
          className="btn btn-secondary w-full justify-center gap-3 py-3 text-sm">
          <LinkedInIcon />
          Continue with LinkedIn
        </button>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
        <span className="text-xs text-ascend-text3">or sign up with email</span>
        <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Full name" placeholder="Aarav Sharma" icon={User} value={name} onChange={setName} />
        <Field label="Email address" type="email" placeholder="you@email.com" icon={Mail} value={email} onChange={setEmail} />
        <Field
          label="Password"
          type={showPw ? 'text' : 'password'}
          placeholder="Min. 8 characters"
          icon={Lock}
          value={password}
          onChange={setPassword}
          rightSlot={
            <button type="button" onClick={() => setShowPw(v => !v)}
              className="text-ascend-text3 hover:text-ascend-text2 transition-colors">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full justify-center py-3 text-sm"
        >
          {loading ? (
            <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
          ) : (
            <>Create account <ArrowRight className="h-4 w-4" /></>
          )}
        </button>
      </form>

      {/* What you get */}
      <div className="mt-6 pt-5" style={{ borderTop: '1px solid var(--color-border)' }}>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ascend-text3 mb-3">
          What&apos;s included — free
        </p>
        <div className="space-y-2">
          {PERKS.map(perk => (
            <div key={perk} className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span className="text-xs text-ascend-text2">{perk}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 space-y-3 text-center">
        <p className="text-xs text-ascend-text3">
          Already have an account?{' '}
          <Link href="/sign-in" className="font-medium transition-colors"
            style={{ color: 'var(--color-accent-2)' }}>
            Sign in
          </Link>
        </p>
        <div className="pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
          <Link href="/dashboard" className="text-xs text-ascend-text3 hover:text-ascend-text2 transition-colors">
            Continue without account →
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <AuthLayout>
      <SignUpForm />
    </AuthLayout>
  );
}
