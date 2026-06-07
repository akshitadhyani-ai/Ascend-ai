'use client';

import React, { useState, useRef } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { useGenerateResume, useExportPDF } from '@/hooks/useApi';
import { useToastCtx } from '@/components/ui/toast-provider';
import { Button } from '@/components/ui/button';
import { LoadingPage } from '@/components/ui/loader';
import { Sparkles, Download, AlertTriangle, Layers, FileText, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import TemplateRenderer from '@/components/templates/engine/TemplateRenderer';
import ZoomControls from '@/components/templates/engine/ZoomControls';
import { TEMPLATE_MAP } from '@/components/templates/registry';

type PreviewMode = 'template' | 'ai';

export default function PreviewPanel() {
  const {
    generatedHtml,
    usedFallback,
    form,
    selectedTemplate,
    previewZoom,
    setPreviewZoom,
  } = useResumeStore();

  const { generate, loading: genLoading }     = useGenerateResume();
  const { exportPDF, loading: exportLoading } = useExportPDF();
  const { toast } = useToastCtx();

  const [mode, setMode] = useState<PreviewMode>('template');
  const templateRef = useRef<HTMLDivElement>(null);

  const templateConfig = TEMPLATE_MAP[selectedTemplate];

  async function handleGenerate() {
    const result = await generate();
    if (result) {
      toast(result.usedFallback ? 'Resume generated (local template)' : '✦ AI resume generated!', result.usedFallback ? 'warn' : 'success');
    } else {
      toast('Generation failed', 'error');
    }
  }

  async function handleExportTemplate() {
    if (!form.fullName) { toast('Add your name first', 'warn'); return; }

    const loading = true;
    try {
      const html2pdfModule = await import('html2pdf.js');
      const html2pdf = html2pdfModule.default ?? html2pdfModule;

      const nameRaw  = form.fullName || 'resume';
      const filename = `${nameRaw.toLowerCase().replace(/\s+/g, '_')}_${selectedTemplate}_resume.pdf`;

      const el = templateRef.current;
      if (!el) { toast('No template to export', 'error'); return; }

      await html2pdf()
        .set({
          margin:      0,
          filename,
          image:       { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false, windowWidth: 794 },
          jsPDF:       { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
          pagebreak:   { mode: ['avoid-all', 'css', 'legacy'] },
        })
        .from(el)
        .save();

      toast('PDF downloaded', 'success');
    } catch (err) {
      console.error(err);
      toast('PDF export failed', 'error');
    }
  }

  async function handleExportAI() {
    const ok = await exportPDF();
    if (ok) toast('PDF downloaded', 'success');
    else    toast('PDF export failed', 'error');
  }

  const handleExport = mode === 'template' ? handleExportTemplate : handleExportAI;
  const canExport    = mode === 'template' ? !!form.fullName : !!generatedHtml;

  return (
    <div className="animate-fade-in flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-heading text-xl font-bold">Resume Preview</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {mode === 'template'
              ? `Viewing: ${templateConfig.name} template`
              : 'AI-generated resume'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ZoomControls zoom={previewZoom} onChange={setPreviewZoom} />
          <div className="w-px h-6 bg-border" />
          <Button variant="secondary" onClick={handleGenerate} disabled={genLoading || exportLoading}>
            {genLoading ? 'Generating…' : <><Sparkles className="h-4 w-4" /> Generate AI</>}
          </Button>
          <Button onClick={handleExport} disabled={!canExport || genLoading || exportLoading}>
            {exportLoading ? 'Exporting…' : <><Download className="h-4 w-4" /> Export PDF</>}
          </Button>
        </div>
      </div>

      {/* Mode switcher */}
      <div className="flex items-center gap-1 p-1 rounded-xl border border-border bg-secondary w-fit">
        <ModeTab
          active={mode === 'template'}
          onClick={() => setMode('template')}
          icon={<Layers className="h-3.5 w-3.5" />}
          label={`${templateConfig.name} Template`}
          accent={templateConfig.accentColor}
        />
        <ModeTab
          active={mode === 'ai'}
          onClick={() => setMode('ai')}
          icon={<Sparkles className="h-3.5 w-3.5" />}
          label="AI Generated"
        />
      </div>

      {/* Fallback warning (AI mode) */}
      {mode === 'ai' && usedFallback && generatedHtml && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-sm text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
          <span>
            AI unavailable — resume generated with local template. All your data is included.
            Set <code className="font-mono bg-amber-500/10 px-1 rounded">OPENAI_API_KEY</code> in your server environment to enable AI generation.
          </span>
        </div>
      )}

      {genLoading && <LoadingPage message="Generating your resume..." />}

      {/* Template preview */}
      {!genLoading && mode === 'template' && (
        <div className="flex flex-col items-center">
          <div
            style={{
              transformOrigin: 'top center',
              transform:       `scale(${previewZoom})`,
              width:           '210mm',
              marginBottom:    previewZoom < 1 ? `calc((297mm * ${previewZoom}) - 297mm)` : 0,
            }}
          >
            <div
              ref={templateRef}
              className="shadow-[0_24px_80px_rgba(0,0,0,0.4)] rounded-sm overflow-hidden"
            >
              <TemplateRenderer
                templateId={selectedTemplate}
                data={form}
                accentColor={templateConfig.accentColor}
                zoom={1}
              />
            </div>
          </div>

          {/* Template switcher hint */}
          <div className="mt-6 flex items-center gap-2 text-[12px] text-muted-foreground">
            <Layers className="h-3.5 w-3.5" />
            <span>Using <strong className="text-foreground">{templateConfig.name}</strong> template</span>
            <button
              onClick={() => {}}
              className="ml-1 text-brand-light hover:underline flex items-center gap-0.5"
            >
              Change <ExternalLink className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* AI-generated preview */}
      {!genLoading && mode === 'ai' && !generatedHtml && (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">📄</div>
          <h3 className="font-heading text-lg font-bold mb-2">No AI Resume Yet</h3>
          <p className="text-sm text-muted-foreground mb-5">Click Generate AI to create an AI-powered resume</p>
          <Button onClick={handleGenerate}>
            <Sparkles className="h-4 w-4" /> Generate Resume
          </Button>
        </div>
      )}

      {!genLoading && mode === 'ai' && generatedHtml && (
        <div
          style={{
            transformOrigin: 'top center',
            transform:       `scale(${previewZoom})`,
            marginBottom:    previewZoom < 1 ? `calc((297mm * ${previewZoom}) - 297mm)` : 0,
          }}
          className={cn(
            'rounded-xl bg-white p-8 shadow-[0_24px_80px_rgba(0,0,0,0.5)]',
            'text-[#1a1a2e] [font-family:Arial,Helvetica,sans-serif] text-[13px] leading-relaxed',
          )}
          dangerouslySetInnerHTML={{ __html: generatedHtml }}
        />
      )}
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  label,
  accent,
}: {
  active:   boolean;
  onClick:  () => void;
  icon:     React.ReactNode;
  label:    string;
  accent?:  string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium transition-all',
        active ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
      )}
      style={active && accent ? { color: accent } : undefined}
    >
      {icon}
      {label}
    </button>
  );
}
