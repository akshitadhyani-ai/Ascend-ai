import type { ResumeFormData } from '@/types';

// ── Template IDs ─────────────────────────────────────────────────────────────

export type TemplateId =
  | 'modern'
  | 'corporate'
  | 'creative'
  | 'minimal'
  | 'executive'
  | 'student';

export type TemplateCategory =
  | 'all'
  | 'professional'
  | 'creative'
  | 'minimal'
  | 'executive'
  | 'student';

// ── Template Config ──────────────────────────────────────────────────────────

export interface TemplateConfig {
  id:          TemplateId;
  name:        string;
  description: string;
  category:    TemplateCategory;
  tags:        string[];
  isPremium:   boolean;
  isATS:       boolean;
  accentColor: string;
  previewBg:   string;
  thumbnail:   string; // gradient or color for card bg
}

// ── Template Props ───────────────────────────────────────────────────────────

export interface TemplateProps {
  data:        ResumeFormData;
  accentColor?: string;
  isPrint?:    boolean;
}

// ── Template Theme ───────────────────────────────────────────────────────────

export interface TemplateTheme {
  accent:     string;
  accentDark: string;
  accentLight: string;
  text:       string;
  textMuted:  string;
  bg:         string;
  bgAlt:      string;
  border:     string;
}

// ── Gallery State ─────────────────────────────────────────────────────────────

export interface TemplateGalleryState {
  selectedTemplate:  TemplateId;
  favoriteTemplates: TemplateId[];
  recentTemplates:   TemplateId[];
  previewTemplate:   TemplateId | null;
}

// ── Zoom ─────────────────────────────────────────────────────────────────────

export type ZoomLevel = 0.5 | 0.6 | 0.7 | 0.75 | 0.8 | 0.9 | 1.0 | 1.1 | 1.25;
