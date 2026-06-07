import React from 'react';
import type { ProjectItem } from '@/types';

interface ProjectCardProps {
  item:     ProjectItem;
  accent?:  string;
  variant?: 'compact' | 'full' | 'sidebar';
}

export default function ProjectCard({
  item,
  accent  = '#6c63ff',
  variant = 'full',
}: ProjectCardProps) {
  const bullets = item.description
    .split('\n')
    .map(l => l.replace(/^[-•]\s*/, '').trim())
    .filter(Boolean);

  const techList = item.techStack.split(',').map(t => t.trim()).filter(Boolean);

  if (variant === 'sidebar') {
    return (
      <div className="mb-3">
        <div className="text-[11px] font-bold text-white">{item.name}</div>
        <div className="text-[9.5px] mt-0.5 opacity-70">{item.description.slice(0, 80)}...</div>
        <div className="flex flex-wrap gap-1 mt-1">
          {techList.slice(0, 3).map((t, i) => (
            <span key={i} className="text-[8.5px] px-1.5 py-0.5 rounded" style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: 'white' }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <span className="text-[11px] font-bold text-gray-900">{item.name}</span>
          {item.link && (
            <span className="text-[9.5px] ml-1.5" style={{ color: accent }}>↗</span>
          )}
          <span className="text-[9.5px] text-gray-500 ml-2">{item.techStack}</span>
        </div>
        <p className="text-[10px] text-gray-700 flex-1 text-right">{item.description.slice(0, 80)}</p>
      </div>
    );
  }

  // full
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[12px] font-bold text-gray-900">{item.name}</span>
        {item.link && (
          <span className="text-[9.5px] font-medium px-1.5 py-0.5 rounded" style={{ color: accent, backgroundColor: `${accent}10` }}>
            View ↗
          </span>
        )}
      </div>
      {techList.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-1.5">
          {techList.map((t, i) => (
            <span
              key={i}
              className="text-[9.5px] px-1.5 py-0.5 rounded font-medium"
              style={{ backgroundColor: `${accent}12`, color: accent }}
            >
              {t}
            </span>
          ))}
        </div>
      )}
      {bullets.length > 0 ? (
        <ul className="space-y-0.5">
          {bullets.map((b, i) => (
            <li key={i} className="flex gap-1.5 text-[10.5px] text-gray-700 leading-relaxed">
              <span>•</span>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[10.5px] text-gray-700 leading-relaxed">{item.description}</p>
      )}
    </div>
  );
}
