'use client';

import { useState, useRef, useCallback } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { useToastCtx } from '@/components/ui/toast-provider';
import { Loader } from '@/components/ui/loader';
import { Upload, FileText, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ParsedResumeSection } from '@/types';

interface UploadZoneProps {
  onParsed?: (sections: ParsedResumeSection) => void;
}

export default function UploadZone({ onParsed }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { updateForm } = useResumeStore();
  const { toast } = useToastCtx();

  const handleFile = useCallback(async (file: File) => {
    const allowed = ['application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword'];

    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|docx|doc)$/i)) {
      toast('Only PDF and DOCX files are supported', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast('File too large. Maximum 5 MB.', 'error');
      return;
    }

    setLoading(true);
    setFileName(file.name);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res  = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json();

      if (!json.success) throw new Error(json.error ?? 'Upload failed');

      const sections = json.data.sections as ParsedResumeSection;

      // Auto-fill form fields from parsed data
      const updates: Record<string, string> = {};
      if (sections.name)    updates.fullName = sections.name;
      if (sections.email)   updates.email    = sections.email;
      if (sections.phone)   updates.phone    = sections.phone;
      if (sections.linkedin) updates.linkedin = sections.linkedin;
      if (sections.summary) updates.summary  = sections.summary;
      if (sections.skills)  updates.skills   = sections.skills;

      if (Object.keys(updates).length > 0) {
        updateForm(updates as never);
        toast(`Parsed ${Object.keys(updates).length} fields from your resume`, 'success');
      } else {
        toast('Resume uploaded. Please review and fill in your details.', 'info');
      }

      onParsed?.(sections);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed', 'error');
      setFileName(null);
    } finally {
      setLoading(false);
    }
  }, [updateForm, toast, onParsed]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  return (
    <div
      className={cn(
        'relative rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-all',
        dragging
          ? 'border-brand bg-brand/8'
          : 'border-border bg-secondary/30 hover:border-brand/50 hover:bg-brand/4',
      )}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      aria-label="Upload resume file"
      onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.doc"
        className="hidden"
        onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <Loader />
          <p className="text-sm text-muted-foreground">Parsing {fileName}...</p>
        </div>
      ) : fileName ? (
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-brand/15 flex items-center justify-center">
            <FileText className="h-6 w-6 text-brand-light" />
          </div>
          <div>
            <p className="text-sm font-medium">{fileName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Parsed successfully</p>
          </div>
          <button
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            onClick={e => { e.stopPropagation(); setFileName(null); }}
          >
            <X className="h-3 w-3" /> Remove
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center">
            <Upload className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-sm">Drop your resume here</p>
            <p className="text-xs text-muted-foreground mt-1">PDF or DOCX, up to 5 MB</p>
          </div>
          <p className="text-xs text-brand-light">Click to browse or drag and drop</p>
        </div>
      )}
    </div>
  );
}
