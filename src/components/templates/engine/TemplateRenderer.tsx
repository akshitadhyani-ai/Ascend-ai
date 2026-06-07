'use client';

import React, { Suspense } from 'react';
import type { TemplateId, TemplateProps } from '@/types/templates';

// Lazy-load each template to keep the initial bundle small
const TEMPLATE_MAP: Record<TemplateId, React.LazyExoticComponent<React.ComponentType<TemplateProps>>> = {
  modern:    React.lazy(() => import('../variants/modern/ModernTemplate')),
  corporate: React.lazy(() => import('../variants/corporate/CorporateTemplate')),
  creative:  React.lazy(() => import('../variants/creative/CreativeTemplate')),
  minimal:   React.lazy(() => import('../variants/minimal/MinimalTemplate')),
  executive: React.lazy(() => import('../variants/executive/ExecutiveTemplate')),
  student:   React.lazy(() => import('../variants/student/StudentTemplate')),
};

interface TemplateRendererProps extends TemplateProps {
  templateId: TemplateId;
  zoom?:      number;
  className?: string;
  id?:        string;
}

export default function TemplateRenderer({
  templateId,
  zoom      = 1,
  className = '',
  id,
  ...props
}: TemplateRendererProps) {
  const Template = TEMPLATE_MAP[templateId] ?? TEMPLATE_MAP.modern;

  return (
    <div
      id={id}
      className={`template-renderer-wrapper ${className}`}
      style={{
        transformOrigin: 'top center',
        transform:       zoom !== 1 ? `scale(${zoom})` : undefined,
        width:           '210mm',
      }}
    >
      <Suspense fallback={<TemplateSkeleton />}>
        <Template {...props} />
      </Suspense>
    </div>
  );
}

function TemplateSkeleton() {
  return (
    <div
      style={{
        width:           '210mm',
        minHeight:       '297mm',
        backgroundColor: '#f9fafb',
        display:         'flex',
        alignItems:      'center',
        justifyContent:  'center',
      }}
    >
      <div style={{ color: '#9ca3af', fontSize: 12 }}>Loading template…</div>
    </div>
  );
}
