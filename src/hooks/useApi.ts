'use client';

import { useState, useCallback } from 'react';
import type {
  ResumeFormData,
  ATSResult,
  JDMatchResult,
  GenerateResumeResponse,
  ClaudeModel,
} from '@/types';
import { useResumeStore } from '@/store/resumeStore';

// ── Generic fetcher ────────────────────────────────────────────────────────

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  });
  const json = await res.json() as { success: boolean; data?: T; error?: string };
  if (!json.success) throw new Error(json.error ?? 'Unknown server error');
  return json.data as T;
}

// ── useGenerateResume ──────────────────────────────────────────────────────

export function useGenerateResume() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const store = useResumeStore();

  const generate = useCallback(async (data?: ResumeFormData) => {
    const formData = data ?? store.form;
    setLoading(true);
    setError(null);
    try {
      const result = await post<GenerateResumeResponse>('/api/resume', {
        data:  formData,
        model: store.settings.model,
      });
      store.setGeneratedHtml(result.html);
      store.setUsedFallback(result.usedFallback);
      if (store.settings.autosave) {
        store.saveToHistory(
          `${formData.fullName} — ${formData.targetRole}`,
          result.html,
          store.atsResult?.overallScore,
        );
      }
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [store]);

  return { generate, loading, error };
}

// ── useATSAnalysis ─────────────────────────────────────────────────────────

export function useATSAnalysis() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const store = useResumeStore();

  const analyze = useCallback(async (data?: ResumeFormData) => {
    const formData = data ?? store.form;
    setLoading(true);
    setError(null);
    try {
      const result = await post<ATSResult>('/api/ats', {
        data:  formData,
        model: store.settings.model,
      });
      store.setAtsResult(result);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Analysis failed';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [store]);

  return { analyze, loading, error };
}

// ── useJDMatch ─────────────────────────────────────────────────────────────

export function useJDMatch() {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const store = useResumeStore();

  const match = useCallback(async (jd?: string) => {
    const jobDescription = jd ?? store.jobDescription;
    if (!jobDescription.trim()) { setError('Paste a job description first'); return null; }
    setLoading(true);
    setError(null);
    try {
      const result = await post<JDMatchResult>('/api/jd-match', {
        data:           store.form,
        jobDescription,
        model:          store.settings.model,
      });
      store.setJdResult(result);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Matching failed';
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [store]);

  return { match, loading, error };
}

// ── useEnhance ─────────────────────────────────────────────────────────────

type EnhanceType = 'summary' | 'bullets' | 'project' | 'skills';

export function useEnhance() {
  const [loading, setLoading] = useState(false);
  const [result,  setResult]  = useState<string>('');
  const store = useResumeStore();

  const enhance = useCallback(async (
    type: EnhanceType,
    extra: Record<string, string> = {},
  ) => {
    setLoading(true);
    setResult('');
    try {
      const data = await post<{ enhanced: string; usedFallback: boolean }>('/api/claude', {
        type,
        model: store.settings.model,
        role:  store.form.targetRole,
        skills: store.form.skills,
        ...extra,
      });
      setResult(data.enhanced);
      return data.enhanced;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Enhancement failed';
      setResult(msg);
      return '';
    } finally {
      setLoading(false);
    }
  }, [store]);

  return { enhance, loading, result, setResult };
}

// ── useExportPDF ───────────────────────────────────────────────────────────

export function useExportPDF() {
  const [loading, setLoading] = useState(false);
  const store = useResumeStore();

  const exportPDF = useCallback(async () => {
    const html = store.generatedHtml;
    if (!html) return false;

    setLoading(true);
    try {
      // Dynamically import html2pdf to avoid SSR issues
      const html2pdfModule = await import('html2pdf.js');
      const html2pdf = html2pdfModule.default ?? html2pdfModule;

      const nameRaw = store.form.fullName || 'resume';
      const filename = nameRaw.toLowerCase().replace(/\s+/g, '_') + '_resume.pdf';

      const container = document.createElement('div');
      container.innerHTML = html;
      container.style.padding = '0';

      await html2pdf()
        .set({
          margin:      [12, 14, 12, 14],
          filename,
          image:       { type: 'jpeg', quality: 0.97 },
          html2canvas: { scale: 2, useCORS: true, logging: false, windowWidth: 794 },
          jsPDF:       { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
          pagebreak:   { mode: ['avoid-all', 'css', 'legacy'] },
        })
        .from(container)
        .save();

      return true;
    } catch (err) {
      console.error('[useExportPDF]', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [store]);

  return { exportPDF, loading };
}
