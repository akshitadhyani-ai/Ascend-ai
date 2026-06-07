import React from 'react';
import type { ExperienceItem } from '@/types';

interface TimelineItemProps {
  item:       ExperienceItem;
  accent?:    string;
  last?:      boolean;
  variant?:   'dot' | 'line' | 'plain';
}

export default function TimelineItem({
  item,
  accent  = '#6c63ff',
  last    = false,
  variant = 'plain',
}: TimelineItemProps) {
  const dateRange = item.current
    ? `${item.startDate} – Present`
    : `${item.startDate}${item.endDate ? ` – ${item.endDate}` : ''}`;

  const bullets = item.description
    .split('\n')
    .map(l => l.replace(/^[-•]\s*/, '').trim())
    .filter(Boolean);

  if (variant === 'dot') {
    return (
      <div className="flex gap-3 mb-4">
        <div className="flex flex-col items-center">
          <div className="w-2.5 h-2.5 rounded-full mt-1 shrink-0" style={{ backgroundColor: accent }} />
          {!last && <div className="flex-1 w-px mt-1" style={{ backgroundColor: `${accent}30` }} />}
        </div>
        <div className="pb-4 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[12px] font-bold text-gray-900">{item.title}</div>
              <div className="text-[11px] text-gray-600">{item.company}</div>
            </div>
            <div className="text-[10px] text-gray-500 whitespace-nowrap shrink-0">{dateRange}</div>
          </div>
          {bullets.length > 0 && (
            <ul className="mt-1.5 space-y-0.5">
              {bullets.map((b, i) => (
                <li key={i} className="flex gap-1.5 text-[10.5px] text-gray-700 leading-relaxed">
                  <span className="mt-1.5 w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: accent }} />
                  {b}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'line') {
    return (
      <div className="mb-4 pl-3" style={{ borderLeft: `2px solid ${accent}` }}>
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <div className="text-[12px] font-bold text-gray-900">{item.title}</div>
            <div className="text-[11px]" style={{ color: accent }}>{item.company}</div>
          </div>
          <div className="text-[10px] text-gray-500 whitespace-nowrap shrink-0">{dateRange}</div>
        </div>
        {bullets.length > 0 && (
          <ul className="space-y-0.5">
            {bullets.map((b, i) => (
              <li key={i} className="text-[10.5px] text-gray-700 leading-relaxed">• {b}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // plain
  return (
    <div className="mb-4">
      <div className="flex items-start justify-between gap-2 mb-1">
        <div>
          <div className="text-[12px] font-bold text-gray-900">{item.title}</div>
          <div className="text-[11px] text-gray-600">{item.company}</div>
        </div>
        <div className="text-[10px] text-gray-500 whitespace-nowrap shrink-0 italic">{dateRange}</div>
      </div>
      {bullets.length > 0 && (
        <ul className="space-y-0.5">
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-1.5 text-[10.5px] text-gray-700 leading-relaxed">
              <span>•</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
