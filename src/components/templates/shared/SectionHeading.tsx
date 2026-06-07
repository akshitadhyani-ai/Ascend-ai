import React from 'react';

interface SectionHeadingProps {
  children:    React.ReactNode;
  accent?:     string;
  variant?:    'underline' | 'filled' | 'bordered' | 'plain';
  className?:  string;
}

export default function SectionHeading({
  children,
  accent   = '#6c63ff',
  variant  = 'underline',
  className = '',
}: SectionHeadingProps) {
  if (variant === 'filled') {
    return (
      <div
        className={`text-white text-[11px] font-bold uppercase tracking-[0.14em] px-3 py-1.5 mb-3 ${className}`}
        style={{ backgroundColor: accent, borderRadius: 3 }}
      >
        {children}
      </div>
    );
  }

  if (variant === 'bordered') {
    return (
      <div
        className={`flex items-center gap-2 mb-3 ${className}`}
        style={{ color: accent }}
      >
        <span className="text-[11px] font-bold uppercase tracking-[0.14em]">{children}</span>
        <div className="flex-1 h-px" style={{ backgroundColor: accent, opacity: 0.3 }} />
      </div>
    );
  }

  if (variant === 'plain') {
    return (
      <div
        className={`text-[11px] font-bold uppercase tracking-[0.14em] mb-3 ${className}`}
        style={{ color: accent }}
      >
        {children}
      </div>
    );
  }

  // default: underline
  return (
    <div className={`mb-3 ${className}`}>
      <div className="text-[13px] font-bold uppercase tracking-[0.12em] text-gray-800" style={{ fontFamily: 'Georgia, serif' }}>
        {children}
      </div>
      <div className="mt-1 h-[2px] w-full" style={{ backgroundColor: accent }} />
    </div>
  );
}
