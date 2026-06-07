'use client';

import React from 'react';
import type { TemplateCategory } from '@/types/templates';
import { CATEGORY_LABELS } from '../registry';
import { cn } from '@/lib/utils';

const CATEGORIES: TemplateCategory[] = ['all', 'professional', 'creative', 'minimal', 'executive', 'student'];

interface CategoryFilterProps {
  active:   TemplateCategory;
  onChange: (cat: TemplateCategory) => void;
  counts?:  Partial<Record<TemplateCategory, number>>;
}

export default function CategoryFilter({ active, onChange, counts }: CategoryFilterProps) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {CATEGORIES.map(cat => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          className={cn(
            'px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-all duration-200',
            active === cat
              ? 'bg-brand text-white shadow-sm'
              : 'bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground',
          )}
        >
          {CATEGORY_LABELS[cat]}
          {counts?.[cat] !== undefined && (
            <span
              className={cn(
                'ml-1.5 text-[10px] rounded-full px-1.5 py-0.5 font-bold',
                active === cat ? 'bg-white/20 text-white' : 'bg-muted text-muted-foreground',
              )}
            >
              {counts[cat]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
