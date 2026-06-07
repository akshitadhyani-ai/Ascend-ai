import React from 'react';
import type { ResumeFormData } from '@/types';

interface ContactHeaderProps {
  data:     ResumeFormData;
  accent?:  string;
  variant?: 'centered' | 'left' | 'sidebar' | 'minimal' | 'executive';
}

export default function ContactHeader({
  data,
  accent  = '#6c63ff',
  variant = 'centered',
}: ContactHeaderProps) {
  const contactLine = [
    data.email,
    data.phone,
    data.location,
  ].filter(Boolean).join('  ·  ');

  const linkLine = [
    data.linkedin && `LinkedIn: ${data.linkedin}`,
    data.portfolio && `Portfolio: ${data.portfolio}`,
  ].filter(Boolean).join('  ·  ');

  if (variant === 'sidebar') {
    return (
      <div className="text-white">
        <div className="text-[22px] font-black leading-tight tracking-tight">{data.fullName}</div>
        {data.targetRole && (
          <div className="text-[11px] font-medium mt-1 opacity-80 uppercase tracking-widest">{data.targetRole}</div>
        )}
        <div className="mt-4 space-y-1.5">
          {data.email    && <ContactLine icon="✉" value={data.email}    />}
          {data.phone    && <ContactLine icon="☏" value={data.phone}    />}
          {data.location && <ContactLine icon="⌖" value={data.location} />}
          {data.linkedin && <ContactLine icon="in" value={data.linkedin} />}
          {data.portfolio && <ContactLine icon="↗" value={data.portfolio} />}
        </div>
      </div>
    );
  }

  if (variant === 'minimal') {
    return (
      <div className="mb-4 pb-3" style={{ borderBottom: `1px solid #e5e7eb` }}>
        <div className="text-[24px] font-bold text-gray-900 tracking-tight">{data.fullName}</div>
        {data.targetRole && (
          <div className="text-[12px] text-gray-500 mt-0.5">{data.targetRole}</div>
        )}
        <div className="text-[10px] text-gray-500 mt-1.5">{contactLine}</div>
        {linkLine && <div className="text-[10px] text-gray-400 mt-0.5">{linkLine}</div>}
      </div>
    );
  }

  if (variant === 'executive') {
    return (
      <div className="mb-5">
        <div
          className="text-[28px] font-black tracking-tight"
          style={{ color: accent, fontFamily: 'Georgia, serif' }}
        >
          {data.fullName}
        </div>
        {data.targetRole && (
          <div className="text-[13px] font-medium text-gray-600 uppercase tracking-[0.15em] mt-0.5">
            {data.targetRole}
          </div>
        )}
        <div className="flex flex-wrap gap-4 mt-2">
          {data.email    && <ContactInline icon="✉" value={data.email}    accent={accent} />}
          {data.phone    && <ContactInline icon="☏" value={data.phone}    accent={accent} />}
          {data.location && <ContactInline icon="⌖" value={data.location} accent={accent} />}
          {data.linkedin && <ContactInline icon="in" value={data.linkedin} accent={accent} />}
          {data.portfolio && <ContactInline icon="↗" value={data.portfolio} accent={accent} />}
        </div>
        <div className="mt-3 h-[3px] w-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />
      </div>
    );
  }

  if (variant === 'left') {
    return (
      <div className="mb-4">
        <div className="text-[22px] font-black text-gray-900 tracking-tight">{data.fullName}</div>
        {data.targetRole && (
          <div className="text-[12px] font-semibold mt-0.5" style={{ color: accent }}>{data.targetRole}</div>
        )}
        <div className="text-[10px] text-gray-500 mt-1.5 leading-relaxed">{contactLine}</div>
        {linkLine && <div className="text-[10px] text-gray-400 mt-0.5">{linkLine}</div>}
      </div>
    );
  }

  // centered (default)
  return (
    <div className="text-center mb-5">
      <div
        className="text-[26px] font-black tracking-tight text-gray-900"
        style={{ fontFamily: 'Georgia, serif' }}
      >
        {data.fullName}
      </div>
      {data.targetRole && (
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] mt-1" style={{ color: accent }}>
          {data.targetRole}
        </div>
      )}
      <div className="text-[10px] text-gray-500 mt-2">{contactLine}</div>
      {linkLine && <div className="text-[10px] text-gray-400 mt-0.5">{linkLine}</div>}
    </div>
  );
}

function ContactLine({ icon, value }: { icon: string; value: string }) {
  return (
    <div className="flex items-center gap-2 text-[10px] text-white/80">
      <span className="w-4 text-center opacity-60 text-[9px]">{icon}</span>
      <span>{value}</span>
    </div>
  );
}

function ContactInline({ icon, value, accent }: { icon: string; value: string; accent: string }) {
  return (
    <div className="flex items-center gap-1 text-[10px] text-gray-600">
      <span style={{ color: accent }}>{icon}</span>
      <span>{value}</span>
    </div>
  );
}
