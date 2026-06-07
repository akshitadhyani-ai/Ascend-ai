import React from 'react';

interface SkillBadgeProps {
  skill:      string;
  accent?:    string;
  variant?:   'pill' | 'dot' | 'outline' | 'filled';
  className?: string;
}

export default function SkillBadge({
  skill,
  accent    = '#6c63ff',
  variant   = 'pill',
  className = '',
}: SkillBadgeProps) {
  if (variant === 'dot') {
    return (
      <div className={`flex items-center gap-1.5 text-[10.5px] text-gray-700 ${className}`}>
        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
        {skill}
      </div>
    );
  }

  if (variant === 'outline') {
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium border ${className}`}
        style={{ borderColor: accent, color: accent }}
      >
        {skill}
      </span>
    );
  }

  if (variant === 'filled') {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded text-[10px] font-semibold text-white ${className}`}
        style={{ backgroundColor: accent }}
      >
        {skill}
      </span>
    );
  }

  // default: pill
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium ${className}`}
      style={{ backgroundColor: `${accent}15`, color: accent }}
    >
      {skill}
    </span>
  );
}

interface SkillListProps {
  skills:     string;
  accent?:    string;
  variant?:   'pill' | 'dot' | 'outline' | 'filled';
  className?: string;
}

export function SkillList({ skills, accent, variant, className }: SkillListProps) {
  const list = skills.split(',').map(s => s.trim()).filter(Boolean);
  return (
    <div className={`flex flex-wrap gap-1.5 ${className ?? ''}`}>
      {list.map((s, i) => (
        <SkillBadge key={i} skill={s} accent={accent} variant={variant} />
      ))}
    </div>
  );
}
