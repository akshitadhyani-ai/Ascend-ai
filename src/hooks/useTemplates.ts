'use client';

import { useCallback } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import type { TemplateId } from '@/types/templates';
import { TEMPLATE_MAP, TEMPLATE_REGISTRY } from '@/components/templates/registry';

export function useTemplates() {
  const {
    selectedTemplate,
    setSelectedTemplate,
    favoriteTemplates,
    toggleFavorite,
    recentTemplates,
    previewZoom,
    setPreviewZoom,
    form,
  } = useResumeStore();

  const currentTemplate = TEMPLATE_MAP[selectedTemplate];

  const selectTemplate = useCallback((id: TemplateId) => {
    setSelectedTemplate(id);
  }, [setSelectedTemplate]);

  const isFavorite = useCallback((id: TemplateId) => {
    return favoriteTemplates.includes(id);
  }, [favoriteTemplates]);

  const recentList = recentTemplates
    .map(id => TEMPLATE_MAP[id])
    .filter(Boolean);

  const freeTemplates    = TEMPLATE_REGISTRY.filter(t => !t.isPremium);
  const premiumTemplates = TEMPLATE_REGISTRY.filter(t => t.isPremium);
  const atsTemplates     = TEMPLATE_REGISTRY.filter(t => t.isATS);

  return {
    selectedTemplate,
    currentTemplate,
    selectTemplate,
    favoriteTemplates,
    toggleFavorite,
    isFavorite,
    recentTemplates: recentList,
    previewZoom,
    setPreviewZoom,
    allTemplates:    TEMPLATE_REGISTRY,
    freeTemplates,
    premiumTemplates,
    atsTemplates,
    form,
  };
}
