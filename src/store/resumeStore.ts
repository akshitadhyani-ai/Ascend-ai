'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  ResumeFormData,
  ATSResult,
  JDMatchResult,
  HistoryEntry,
  AppSettings,
  AIModel,
} from '@/types';
import type { TemplateId } from '@/types/templates';
import { sampleResumeForm, generateId, formatDate } from '@/lib/utils';

interface ResumeStore {
  // Form data
  form:       ResumeFormData;
  setForm:    (form: ResumeFormData) => void;
  updateForm: (partial: Partial<ResumeFormData>) => void;
  resetForm:  () => void;

  // Generated HTML
  generatedHtml:    string | null;
  setGeneratedHtml: (html: string | null) => void;
  usedFallback:     boolean;
  setUsedFallback:  (v: boolean) => void;

  // ATS
  atsResult:    ATSResult | null;
  setAtsResult: (r: ATSResult | null) => void;

  // JD
  jobDescription:    string;
  setJobDescription: (jd: string) => void;
  jdResult:          JDMatchResult | null;
  setJdResult:       (r: JDMatchResult | null) => void;

  // History
  history:       HistoryEntry[];
  saveToHistory: (name: string, html: string, score?: number) => void;
  loadHistory:   (id: string) => void;
  deleteHistory: (id: string) => void;
  clearHistory:  () => void;

  // Settings
  settings:     AppSettings;
  updateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  resetSettings: () => void;

  // Templates
  selectedTemplate:  TemplateId;
  setSelectedTemplate: (id: TemplateId) => void;
  favoriteTemplates:   TemplateId[];
  toggleFavorite:      (id: TemplateId) => void;
  recentTemplates:     TemplateId[];
  addRecentTemplate:   (id: TemplateId) => void;
  previewZoom:         number;
  setPreviewZoom:      (zoom: number) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode:  true,
  autosave:  true,
  model:     'gpt-4.1' as AIModel,
  exportFmt: 'pdf',
};

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set, get) => ({
      // ── Form ────────────────────────────────────────────────
      form:       sampleResumeForm(),
      setForm:    form  => set({ form }),
      updateForm: part  => set(s => ({ form: { ...s.form, ...part } })),
      resetForm:  ()    => set({ form: sampleResumeForm() }),

      // ── Generated HTML ──────────────────────────────────────
      generatedHtml:    null,
      setGeneratedHtml: html  => set({ generatedHtml: html }),
      usedFallback:     false,
      setUsedFallback:  v     => set({ usedFallback: v }),

      // ── ATS ──────────────────────────────────────────────────
      atsResult:    null,
      setAtsResult: r => set({ atsResult: r }),

      // ── JD ───────────────────────────────────────────────────
      jobDescription:    '',
      setJobDescription: jd => set({ jobDescription: jd }),
      jdResult:          null,
      setJdResult:       r  => set({ jdResult: r }),

      // ── History ──────────────────────────────────────────────
      history: [],
      saveToHistory(name, html, score) {
        const entry: HistoryEntry = {
          id:        generateId(),
          name,
          html,
          score:     score ?? null,
          date:      formatDate(Date.now()),
          createdAt: Date.now(),
        };
        set(s => ({
          history: [entry, ...s.history].slice(0, 12),
        }));
      },
      loadHistory(id) {
        const item = get().history.find(h => h.id === id);
        if (item) set({ generatedHtml: item.html });
      },
      deleteHistory(id) {
        set(s => ({ history: s.history.filter(h => h.id !== id) }));
      },
      clearHistory() {
        set({ history: [] });
      },

      // ── Settings ─────────────────────────────────────────────
      settings: DEFAULT_SETTINGS,
      updateSetting(key, value) {
        set(s => ({ settings: { ...s.settings, [key]: value } }));
      },
      resetSettings() {
        set({ settings: DEFAULT_SETTINGS });
      },

      // ── Templates ────────────────────────────────────────────
      selectedTemplate: 'modern' as TemplateId,
      setSelectedTemplate(id) {
        set(s => {
          const recent = [id, ...s.recentTemplates.filter(t => t !== id)].slice(0, 5);
          return { selectedTemplate: id, recentTemplates: recent };
        });
      },
      favoriteTemplates: [],
      toggleFavorite(id) {
        set(s => ({
          favoriteTemplates: s.favoriteTemplates.includes(id)
            ? s.favoriteTemplates.filter(t => t !== id)
            : [...s.favoriteTemplates, id],
        }));
      },
      recentTemplates: [],
      addRecentTemplate(id) {
        set(s => ({
          recentTemplates: [id, ...s.recentTemplates.filter(t => t !== id)].slice(0, 5),
        }));
      },
      previewZoom: 0.75,
      setPreviewZoom(zoom) {
        set({ previewZoom: zoom });
      },
    }),
    {
      name:    'resumeai-store',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : {
          getItem:    () => null,
          setItem:    () => {},
          removeItem: () => {},
        }
      ),
      partialize: s => ({
        form:              s.form,
        generatedHtml:     s.generatedHtml,
        atsResult:         s.atsResult,
        history:           s.history,
        settings:          s.settings,
        selectedTemplate:  s.selectedTemplate,
        favoriteTemplates: s.favoriteTemplates,
        recentTemplates:   s.recentTemplates,
        previewZoom:       s.previewZoom,
      }),
    },
  ),
);
