'use client';

import React, { useState } from 'react';
import { Heart, Eye, CheckCircle2 } from 'lucide-react';
import type { TemplateConfig, TemplateId } from '@/types/templates';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/store/resumeStore';

interface TemplateCardProps {
  template:     TemplateConfig;
  isSelected:   boolean;
  isFavorite:   boolean;
  onSelect:     (id: TemplateId) => void;
  onPreview:    (id: TemplateId) => void;
  onFavorite:   (id: TemplateId) => void;
  style?:       React.CSSProperties;
  className?:   string;
}

export default function TemplateCard({
  template,
  isSelected,
  isFavorite,
  onSelect,
  onPreview,
  onFavorite,
  style,
  className = '',
}: TemplateCardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={cn(
        'group relative rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer',
        isSelected
          ? 'border-brand shadow-[0_0_0_4px_rgba(108,99,255,0.2)]'
          : 'border-border hover:border-brand/40 hover:shadow-lg hover:shadow-brand/10',
        className,
      )}
      style={style}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(template.id)}
    >
      {/* Thumbnail preview area */}
      <div
        className="relative aspect-[210/297] overflow-hidden"
        style={{ background: template.thumbnail }}
      >
        {/* Template visual mockup */}
        <TemplateMockup template={template} />

        {/* Hover overlay */}
        <div
          className={cn(
            'absolute inset-0 bg-black/60 flex items-center justify-center gap-2 transition-all duration-200',
            hovered ? 'opacity-100' : 'opacity-0',
          )}
        >
          <button
            onClick={e => { e.stopPropagation(); onPreview(template.id); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-gray-900 text-[12px] font-semibold hover:bg-gray-100 transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
          <button
            onClick={e => { e.stopPropagation(); onSelect(template.id); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors text-white"
            style={{ backgroundColor: template.accentColor }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Use
          </button>
        </div>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          {template.isATS && (
            <span className="px-1.5 py-0.5 rounded text-[9.5px] font-bold bg-emerald-500 text-white">
              ATS
            </span>
          )}
          {/* All templates are free during open beta — no PRO badge */}
        </div>

        {/* Favorite button */}
        <button
          onClick={e => { e.stopPropagation(); onFavorite(template.id); }}
          className={cn(
            'absolute top-2 right-2 h-7 w-7 rounded-full flex items-center justify-center transition-all duration-200',
            'bg-black/40 hover:bg-black/60 backdrop-blur-sm',
            isFavorite ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
          )}
        >
          <Heart
            className={cn('h-3.5 w-3.5', isFavorite ? 'fill-rose-500 text-rose-500' : 'text-white')}
          />
        </button>

        {/* Selected checkmark */}
        {isSelected && (
          <div
            className="absolute bottom-2 right-2 h-6 w-6 rounded-full flex items-center justify-center"
            style={{ backgroundColor: template.accentColor }}
          >
            <CheckCircle2 className="h-4 w-4 text-white" />
          </div>
        )}
      </div>

      {/* Card footer */}
      <div className="p-3 bg-card">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[13px] font-semibold text-foreground">{template.name}</div>
            <div className="text-[10.5px] text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">
              {template.description}
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-2">
          {template.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="px-1.5 py-0.5 rounded-sm text-[9.5px] font-medium bg-secondary text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// Mini visual mockup of the resume for the card thumbnail
function TemplateMockup({ template }: { template: TemplateConfig }) {
  const accent = template.accentColor;

  if (template.id === 'modern') {
    return (
      <div className="absolute inset-0 flex" style={{ padding: '10%' }}>
        {/* Sidebar */}
        <div className="w-[35%] h-full rounded-l-sm opacity-90" style={{ backgroundColor: accent }}>
          <div className="p-[8%] space-y-2">
            <div className="h-2 rounded-full bg-white/60 w-[70%]" />
            <div className="h-1 rounded-full bg-white/40 w-[50%]" />
            <div className="mt-3 space-y-1">
              {[55, 40, 65, 48, 72].map((w, i) => (
                <div key={i} className="h-1 rounded-full bg-white/30" style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
        </div>
        {/* Main */}
        <div className="flex-1 h-full bg-white rounded-r-sm p-[6%] space-y-2">
          <div className="h-1.5 rounded bg-gray-200 w-[80%]" />
          {[70, 50, 90, 60, 75, 55, 80, 45].map((w, i) => (
            <div key={i} className="h-1 rounded bg-gray-100" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (template.id === 'corporate') {
    return (
      <div className="absolute inset-0 bg-white" style={{ padding: '10%' }}>
        <div className="pb-2 mb-2" style={{ borderBottom: `2px solid ${accent}` }}>
          <div className="h-2.5 rounded bg-gray-300 w-[60%]" style={{ backgroundColor: `${accent}80` }} />
          <div className="h-1 rounded bg-gray-200 w-[40%] mt-1" />
        </div>
        <div className="space-y-1.5">
          {[100, 85, 70, 90, 60, 75, 80, 55, 70, 65].map((w, i) => (
            <div key={i} className="h-1 rounded bg-gray-100" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (template.id === 'creative') {
    return (
      <div className="absolute inset-0" style={{ backgroundColor: '#111827' }}>
        <div className="h-[30%]" style={{ backgroundColor: '#1f2937', padding: '8% 10%' }}>
          <div className="h-2.5 rounded bg-white/40 w-[55%]" />
          <div className="h-1 rounded mt-1 w-[35%]" style={{ backgroundColor: `${accent}90` }} />
          <div className="h-[3px] mt-2 w-full" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />
        </div>
        <div className="flex h-[70%]">
          <div className="flex-1 p-[8%] space-y-1.5">
            {[80, 60, 90, 70, 55, 75].map((w, i) => (
              <div key={i} className="h-1 rounded bg-white/20" style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className="w-[35%] p-[6%]" style={{ backgroundColor: '#374151' }}>
            {[60, 45, 70, 50, 65].map((w, i) => (
              <div key={i} className="h-1 rounded mb-1.5 bg-white/20" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (template.id === 'minimal') {
    return (
      <div className="absolute inset-0 bg-white" style={{ padding: '12% 10%' }}>
        <div className="h-2.5 rounded bg-gray-300 w-[50%]" />
        <div className="h-1 rounded bg-gray-200 w-[35%] mt-1" />
        <div className="mt-2 h-px bg-gray-200" />
        <div className="mt-3 space-y-1.5">
          {[90, 70, 80, 60, 75, 55, 85, 65, 70, 50].map((w, i) => (
            <div key={i} className="h-0.5 rounded bg-gray-200" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (template.id === 'executive') {
    return (
      <div className="absolute inset-0">
        <div style={{ background: `linear-gradient(135deg, #0f0f1a, #1e1b4b)`, height: '28%', padding: '7% 10%' }}>
          <div className="h-2.5 rounded bg-white/40 w-[55%]" />
          <div className="h-1 rounded mt-1 w-[35%]" style={{ backgroundColor: `${accent}80` }} />
        </div>
        <div className="h-[3px]" style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />
        <div className="bg-white h-[69%] p-[8%] space-y-1.5">
          {[85, 70, 95, 65, 80, 55, 75, 60, 70].map((w, i) => (
            <div key={i} className="h-1 rounded bg-gray-100" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (template.id === 'student') {
    return (
      <div className="absolute inset-0 bg-white" style={{ padding: '8% 10%' }}>
        <div className="text-center mb-2">
          <div className="h-2 rounded bg-gray-300 w-[50%] mx-auto" />
          <div className="h-1 rounded mt-1 w-[35%] mx-auto" style={{ backgroundColor: `${accent}70` }} />
          <div className="h-[2px] mt-2" style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />
        </div>
        <div className="space-y-1.5">
          <div className="h-2 rounded w-[30%]" style={{ backgroundColor: accent }} />
          {[75, 85, 60].map((w, i) => (
            <div key={i} className="h-1 rounded bg-gray-100" style={{ width: `${w}%` }} />
          ))}
          <div className="h-2 rounded w-[25%] mt-1" style={{ backgroundColor: accent }} />
          {[80, 65, 90].map((w, i) => (
            <div key={i} className="h-1 rounded bg-gray-100" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  return null;
}
