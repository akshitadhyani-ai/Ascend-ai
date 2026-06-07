'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star, Clock, Heart, Layers } from 'lucide-react';
import type { TemplateCategory, TemplateId } from '@/types/templates';
import { TEMPLATE_REGISTRY } from '../registry';
import { useResumeStore } from '@/store/resumeStore';
import TemplateCard from './TemplateCard';
import CategoryFilter from './CategoryFilter';
import SearchBar from './SearchBar';
import TemplateModal from './TemplateModal';

interface TemplateGalleryProps {
  onSelect?: (id: TemplateId) => void;
}

export default function TemplateGallery({ onSelect }: TemplateGalleryProps) {
  const {
    selectedTemplate,
    setSelectedTemplate,
    favoriteTemplates,
    toggleFavorite,
    recentTemplates,
  } = useResumeStore();

  const [search,      setSearch]      = useState('');
  const [category,    setCategory]    = useState<TemplateCategory>('all');
  const [previewId,   setPreviewId]   = useState<TemplateId | null>(null);
  const [showSection, setShowSection] = useState<'all' | 'favorites' | 'recent'>('all');

  // Filter templates
  const filtered = useMemo(() => {
    let list = TEMPLATE_REGISTRY;

    if (showSection === 'favorites') {
      list = list.filter(t => favoriteTemplates.includes(t.id));
    } else if (showSection === 'recent') {
      const recentOrder = recentTemplates;
      list = list.filter(t => recentOrder.includes(t.id))
                 .sort((a, b) => recentOrder.indexOf(a.id) - recentOrder.indexOf(b.id));
    }

    if (category !== 'all') {
      list = list.filter(t => t.category === category);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }

    return list;
  }, [search, category, showSection, favoriteTemplates, recentTemplates]);

  // Category counts
  const counts = useMemo(() => {
    const c: Partial<Record<TemplateCategory, number>> = {};
    TEMPLATE_REGISTRY.forEach(t => {
      c.all = (c.all ?? 0) + 1;
      c[t.category] = (c[t.category] ?? 0) + 1;
    });
    return c;
  }, []);

  const handleSelect = (id: TemplateId) => {
    setSelectedTemplate(id);
    onSelect?.(id);
  };

  const recommended = TEMPLATE_REGISTRY.filter(t => t.isATS).slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      {/* Hero banner */}
      <div className="relative rounded-2xl overflow-hidden p-6"
        style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.15) 0%, rgba(167,139,250,0.08) 100%)', border: '1px solid rgba(108,99,255,0.2)' }}>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Layers className="h-5 w-5 text-brand-light" />
            <h2 className="text-[18px] font-bold font-heading text-foreground">Resume Templates</h2>
          </div>
          <p className="text-[13px] text-muted-foreground max-w-lg">
            Choose from {TEMPLATE_REGISTRY.length} professionally designed templates. Select a template and your current resume data fills in automatically.
          </p>
        </div>
        {/* Decorative */}
        <div className="absolute right-6 top-4 flex gap-2 opacity-40">
          {['#6c63ff', '#f97316', '#059669'].map((c, i) => (
            <div key={i} className="w-10 h-14 rounded-lg" style={{ backgroundColor: c }} />
          ))}
        </div>
      </div>

      {/* Section tabs */}
      <div className="flex items-center gap-1">
        {([
          { id: 'all',       label: 'All',       Icon: Layers   },
          { id: 'favorites', label: 'Favorites',  Icon: Heart    },
          { id: 'recent',    label: 'Recent',     Icon: Clock    },
        ] as const).map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setShowSection(id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-all ${
              showSection === id
                ? 'bg-brand/15 text-brand-light'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
            {id === 'favorites' && favoriteTemplates.length > 0 && (
              <span className="ml-0.5 text-[10px] bg-rose-500/20 text-rose-400 px-1 rounded-full">{favoriteTemplates.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Search + Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="w-full sm:w-64">
          <SearchBar value={search} onChange={setSearch} />
        </div>
        <CategoryFilter active={category} onChange={setCategory} counts={counts} />
      </div>

      {/* Recommended (shown only in 'all' with no search/filter) */}
      {showSection === 'all' && !search && category === 'all' && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-brand-light" />
            <span className="text-[13px] font-semibold text-foreground">Recommended</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommended.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.25 }}
              >
                <TemplateCard
                  template={t}
                  isSelected={selectedTemplate === t.id}
                  isFavorite={favoriteTemplates.includes(t.id)}
                  onSelect={handleSelect}
                  onPreview={id => setPreviewId(id)}
                  onFavorite={toggleFavorite}
                />
              </motion.div>
            ))}
          </div>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-border" />
            <span className="text-[11px] text-muted-foreground uppercase tracking-wider">All Templates</span>
            <div className="flex-1 h-px bg-border" />
          </div>
        </div>
      )}

      {/* Template grid */}
      <AnimatePresence mode="popLayout">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="text-4xl mb-3">🔍</div>
            <div className="text-[14px] font-medium text-foreground">No templates found</div>
            <div className="text-[12px] text-muted-foreground mt-1">Try a different search term or category</div>
            <button
              onClick={() => { setSearch(''); setCategory('all'); setShowSection('all'); }}
              className="mt-4 px-4 py-1.5 rounded-lg bg-brand text-white text-[12.5px] font-medium hover:opacity-90 transition-opacity"
            >
              Clear filters
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filtered.map((t, i) => (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.22, delay: i * 0.04 }}
              >
                <TemplateCard
                  template={t}
                  isSelected={selectedTemplate === t.id}
                  isFavorite={favoriteTemplates.includes(t.id)}
                  onSelect={handleSelect}
                  onPreview={id => setPreviewId(id)}
                  onFavorite={toggleFavorite}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview modal */}
      <TemplateModal
        templateId={previewId}
        onClose={() => setPreviewId(null)}
        onSelect={id => { handleSelect(id); setPreviewId(null); }}
      />
    </div>
  );
}
