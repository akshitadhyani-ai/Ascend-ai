import type { TemplateConfig, TemplateId } from '@/types/templates';

export const TEMPLATE_REGISTRY: TemplateConfig[] = [
  {
    id:          'modern',
    name:        'Modern',
    description: 'Clean two-column layout with a vibrant accent sidebar. Perfect for tech & design roles.',
    category:    'professional',
    tags:        ['Tech', 'Design', 'Popular', 'ATS-Friendly'],
    isPremium:   false,
    isATS:       true,
    accentColor: '#6c63ff',
    previewBg:   '#6c63ff',
    thumbnail:   'linear-gradient(135deg, #6c63ff 0%, #a78bfa 100%)',
  },
  {
    id:          'corporate',
    name:        'Corporate',
    description: 'Traditional single-column format. Authoritative and ATS-optimised for enterprise roles.',
    category:    'professional',
    tags:        ['Finance', 'Consulting', 'Enterprise', 'ATS-Friendly'],
    isPremium:   false,
    isATS:       true,
    accentColor: '#1e3a5f',
    previewBg:   '#1e3a5f',
    thumbnail:   'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 100%)',
  },
  {
    id:          'creative',
    name:        'Creative',
    description: 'Bold asymmetric design with expressive typography. Stand out in creative industries.',
    category:    'creative',
    tags:        ['Design', 'Marketing', 'Media', 'Bold'],
    isPremium:   false,
    isATS:       false,
    accentColor: '#f97316',
    previewBg:   '#f97316',
    thumbnail:   'linear-gradient(135deg, #f97316 0%, #fbbf24 100%)',
  },
  {
    id:          'minimal',
    name:        'Minimal',
    description: 'Ultra-clean, whitespace-driven layout. Typography-first approach for any role.',
    category:    'minimal',
    tags:        ['Minimal', 'Versatile', 'Elegant', 'ATS-Friendly'],
    isPremium:   false,
    isATS:       true,
    accentColor: '#374151',
    previewBg:   '#374151',
    thumbnail:   'linear-gradient(135deg, #374151 0%, #6b7280 100%)',
  },
  {
    id:          'executive',
    name:        'Executive',
    description: 'Sophisticated dark-header layout for senior-level and leadership roles.',
    category:    'executive',
    tags:        ['Leadership', 'Senior', 'C-Suite', 'ATS-Friendly'],
    isPremium:   false,
    isATS:       true,
    accentColor: '#7c3aed',
    previewBg:   '#7c3aed',
    thumbnail:   'linear-gradient(135deg, #7c3aed 0%, #c4b5fd 100%)',
  },
  {
    id:          'student',
    name:        'Student',
    description: 'Highlights academics, projects and internships. Ideal for freshers and students.',
    category:    'student',
    tags:        ['Fresher', 'Academic', 'Internship', 'Entry-Level'],
    isPremium:   false,
    isATS:       true,
    accentColor: '#059669',
    previewBg:   '#059669',
    thumbnail:   'linear-gradient(135deg, #059669 0%, #34d399 100%)',
  },
];

export const TEMPLATE_MAP = Object.fromEntries(
  TEMPLATE_REGISTRY.map(t => [t.id, t])
) as Record<TemplateId, TemplateConfig>;

export function getTemplate(id: TemplateId): TemplateConfig {
  return TEMPLATE_MAP[id];
}

// During open beta, all templates are free — these filters are kept for API compat
export const FREE_TEMPLATES    = TEMPLATE_REGISTRY;
export const PREMIUM_TEMPLATES: TemplateConfig[] = [];
export const ATS_TEMPLATES     = TEMPLATE_REGISTRY.filter(t => t.isATS);

export const CATEGORY_LABELS: Record<string, string> = {
  all:          'All Templates',
  professional: 'Professional',
  creative:     'Creative',
  minimal:      'Minimal',
  executive:    'Executive',
  student:      'Student',
};
