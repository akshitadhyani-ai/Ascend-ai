import React from 'react';
import type { EducationItem } from '@/types';

interface EducationBlockProps {
  item:      EducationItem;
  accent?:   string;
  variant?:  'inline' | 'stacked' | 'card';
}

export default function EducationBlock({
  item,
  accent  = '#6c63ff',
  variant = 'stacked',
}: EducationBlockProps) {
  if (variant === 'inline') {
    return (
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="text-[11.5px] font-bold text-gray-900">{item.degree}</div>
          <div className="text-[10.5px] text-gray-600">{item.institution}</div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] text-gray-500">{item.year}</div>
          {item.cgpa && (
            <div className="text-[10px] font-semibold" style={{ color: accent }}>
              {item.cgpa} CGPA
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div
        className="mb-3 p-2.5 rounded"
        style={{ backgroundColor: `${accent}08`, borderLeft: `3px solid ${accent}` }}
      >
        <div className="text-[11.5px] font-bold text-gray-900">{item.degree}</div>
        <div className="text-[10.5px] text-gray-600">{item.institution}</div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-[10px] text-gray-500">{item.year}</span>
          {item.cgpa && (
            <span className="text-[10px] font-semibold" style={{ color: accent }}>
              {item.cgpa} CGPA
            </span>
          )}
        </div>
      </div>
    );
  }

  // stacked (default)
  return (
    <div className="mb-3">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11.5px] font-bold text-gray-900">{item.degree}</div>
        <div className="text-[10px] text-gray-500 shrink-0">{item.year}</div>
      </div>
      <div className="text-[10.5px] text-gray-600">{item.institution}</div>
      {item.cgpa && (
        <div className="text-[10px] mt-0.5 font-medium" style={{ color: accent }}>
          GPA: {item.cgpa}
        </div>
      )}
    </div>
  );
}
