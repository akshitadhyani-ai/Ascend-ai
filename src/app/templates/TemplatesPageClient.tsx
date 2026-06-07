'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, ArrowLeft } from 'lucide-react';
import TemplateGallery from '@/components/templates/gallery/TemplateGallery';
import type { TemplateId } from '@/types/templates';

export default function TemplatesPageClient() {
  const router = useRouter();

  const handleSelect = (id: TemplateId) => {
    // After selecting, navigate back to the dashboard preview tab
    router.push('/dashboard?page=preview');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Top nav */}
      <nav className="sticky top-0 z-40 flex items-center justify-between px-7 py-3.5 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-1.5 text-[13px] text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </button>
          <div className="w-px h-4 bg-border" />
          <div className="font-heading text-lg font-bold bg-gradient-to-r from-brand-light to-sky-400 bg-clip-text text-transparent flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-brand-light" /> ResumeAI
          </div>
        </div>
        <div className="text-[13px] font-semibold text-foreground">Template Library</div>
        <div className="w-[140px]" />
      </nav>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <TemplateGallery onSelect={handleSelect} />
      </main>
    </div>
  );
}
