/**
 * Billing page — hidden during open beta.
 * All features are free. Stripe backend remains intact for future activation.
 * This UI is intentionally minimal: it simply redirects users to the dashboard.
 */
import Link from 'next/link';
import { Sparkles, Check, ArrowLeft } from 'lucide-react';

const ALL_FEATURES = [
  'Unlimited AI resume generation',
  '8-dimension ATS score analysis',
  'Unlimited job description matching',
  'AI Career Copilot',
  'AI mock interviews (static + live voice)',
  'Job feed & application tracker',
  'Cover letter generator',
  '6 professional resume templates',
  'Resume upload & parsing (PDF/DOCX)',
  'ATS-friendly PDF export',
  'Personalized career analysis',
];

export default function BillingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
      style={{ background: 'var(--color-bg)' }}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-10">
        <div className="relative h-8 w-8">
          <div className="absolute inset-0 rounded-lg" style={{ background: 'var(--grad-primary)' }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
        </div>
        <span className="font-semibold text-[15px]" style={{ color: 'var(--color-text)' }}>
          Ascend <span className="grad-text">AI</span>
        </span>
      </div>

      <div className="w-full max-w-lg text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 chip chip-accent text-xs mb-6">
          <Sparkles className="h-3 w-3" /> Open Beta
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold mb-4" style={{ color: 'var(--color-text)' }}>
          Every feature is{' '}
          <span className="grad-text">completely free</span>
        </h1>

        <p className="text-ascend-text2 mb-8 leading-relaxed">
          We&apos;re in open beta. No billing required, no credit card, no limits.
          All features are fully unlocked for everyone.
        </p>

        {/* Feature list */}
        <div className="rounded-2xl p-6 sm:p-8 mb-8 text-left"
          style={{ background: 'var(--color-surface)', border: '1px solid rgba(124,58,237,0.25)', boxShadow: 'var(--shadow-glow)' }}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ALL_FEATURES.map(f => (
              <div key={f} className="flex items-center gap-2.5">
                <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="text-sm text-ascend-text2">{f}</span>
              </div>
            ))}
          </div>
        </div>

        <Link href="/dashboard" className="btn btn-primary btn-lg w-full justify-center mb-4">
          <Sparkles className="h-5 w-5" />
          Go to Dashboard
        </Link>

        <Link href="/" className="flex items-center justify-center gap-1.5 text-sm text-ascend-text3 hover:text-ascend-text2 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
      </div>
    </div>
  );
}
