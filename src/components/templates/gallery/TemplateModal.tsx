'use client';

import React, { useEffect, useCallback } from 'react';
import { X, CheckCircle2, Heart, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TemplateId } from '@/types/templates';
import { TEMPLATE_MAP } from '../registry';
import { useResumeStore } from '@/store/resumeStore';
import TemplateRenderer from '../engine/TemplateRenderer';
import ZoomControls from '../engine/ZoomControls';

interface TemplateModalProps {
  templateId: TemplateId | null;
  onClose:    () => void;
  onSelect:   (id: TemplateId) => void;
}

export default function TemplateModal({ templateId, onClose, onSelect }: TemplateModalProps) {
  const { form, selectedTemplate, favoriteTemplates, toggleFavorite, previewZoom, setPreviewZoom } = useResumeStore();

  const template = templateId ? TEMPLATE_MAP[templateId] : null;
  const isFavorite = templateId ? favoriteTemplates.includes(templateId) : false;
  const isSelected = templateId === selectedTemplate;

  // Close on Escape
  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // Prevent background scroll
  useEffect(() => {
    if (templateId) document.body.style.overflow = 'hidden';
    else           document.body.style.overflow = '';
    return ()    => { document.body.style.overflow = ''; };
  }, [templateId]);

  return (
    <AnimatePresence>
      {templateId && template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

          {/* Modal panel */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1,    opacity: 1 }}
            exit={{ scale: 0.95,    opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="relative z-10 flex flex-col bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
            style={{ width: 'min(92vw, 1000px)', maxHeight: '92vh' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <div
                  className="h-8 w-8 rounded-lg"
                  style={{ background: template.thumbnail }}
                />
                <div>
                  <div className="text-[14px] font-semibold text-foreground">
                    {template.name}
                  </div>
                  <div className="text-[11px] text-muted-foreground">{template.description}</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <ZoomControls zoom={previewZoom} onChange={setPreviewZoom} />

                <button
                  onClick={() => toggleFavorite(template.id)}
                  className="h-8 w-8 flex items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors"
                >
                  <Heart className={`h-4 w-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'text-muted-foreground'}`} />
                </button>

                <button
                  onClick={onClose}
                  className="h-8 w-8 flex items-center justify-center rounded-lg border border-border hover:bg-accent transition-colors"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Preview area */}
            <div className="flex-1 overflow-auto bg-muted/20 p-6 flex justify-center">
              <div
                style={{
                  transformOrigin: 'top center',
                  transform:       `scale(${previewZoom})`,
                  width:           '210mm',
                  flexShrink:      0,
                }}
              >
                <TemplateRenderer
                  templateId={template.id}
                  data={form}
                  accentColor={template.accentColor}
                  zoom={1}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-border shrink-0 bg-card">
              {/* Badges */}
              <div className="flex items-center gap-2">
                {template.isATS && (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                    <Shield className="h-3.5 w-3.5" /> ATS-Friendly
                  </span>
                )}
                <span className="text-[11px] font-medium text-emerald-400">Open Beta</span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="px-4 py-1.5 rounded-lg border border-border text-[13px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => { onSelect(template.id); onClose(); }}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[13px] font-semibold text-white transition-all hover:opacity-90"
                  style={{ backgroundColor: template.accentColor }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isSelected ? 'Selected' : 'Use This Template'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
