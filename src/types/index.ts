// ── Resume data ────────────────────────────────────────────────────────────────

export interface ResumeFormData {
  fullName:      string;
  targetRole:    string;
  email:         string;
  phone:         string;
  linkedin:      string;
  portfolio:     string;
  location:      string;
  summary:       string;
  experience:    ExperienceItem[];
  education:     EducationItem[];
  skills:        string;
  certifications: string;
  projects:      ProjectItem[];
}

export interface ExperienceItem {
  id:        string;
  title:     string;
  company:   string;
  startDate: string;
  endDate:   string;
  current:   boolean;
  description: string;
}

export interface EducationItem {
  id:          string;
  degree:      string;
  institution: string;
  year:        string;
  cgpa:        string;
}

export interface ProjectItem {
  id:          string;
  name:        string;
  techStack:   string;
  description: string;
  link:        string;
}

// ── ATS ────────────────────────────────────────────────────────────────────────

export interface ATSResult {
  overallScore:    number;
  rating:          string;
  ratingDesc:      string;
  sections:        ATSSections;
  suggestions:     ATSSuggestion[];
  missingKeywords: string[];
  badges:          string[];
}

export interface ATSSections {
  contact:     number;
  summary:     number;
  experience:  number;
  skills:      number;
  education:   number;
  formatting:  number;
  keywords:    number;
  actionVerbs: number;
}

export interface ATSSuggestion {
  type:   'success' | 'warn' | 'danger';
  title:  string;
  detail: string;
}

// ── JD Match ───────────────────────────────────────────────────────────────────

export interface JDMatchResult {
  matchScore:       number;
  status:           string;
  missingSkills:    string[];
  missingKeywords:  string[];
  strongMatches:    string[];
  topSuggestions:   string[];
}

// ── API responses ──────────────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?:   T;
  error?:  string;
}

export interface GenerateResumeResponse {
  html:         string;
  usedFallback: boolean;
}

export interface EnhanceTextResponse {
  enhanced: string;
}

// ── History ────────────────────────────────────────────────────────────────────

export interface HistoryEntry {
  id:        string;
  name:      string;
  score:     number | null;
  html:      string;
  date:      string;
  createdAt: number;
}

// ── Settings ───────────────────────────────────────────────────────────────────

export interface AppSettings {
  darkMode:   boolean;
  autosave:   boolean;
  model:      AIModel;
  exportFmt:  'pdf' | 'html';
}

export type AIModel = 'gpt-4.1' | 'gpt-4o' | 'gpt-4o-mini';

/** @deprecated use AIModel */
export type ClaudeModel = AIModel;

// ── Upload ─────────────────────────────────────────────────────────────────────

export interface ParsedResumeSection {
  name?:        string;
  email?:       string;
  phone?:       string;
  linkedin?:    string;
  summary?:     string;
  skills?:      string;
  experience?:  ExperienceItem[];
  education?:   EducationItem[];
  projects?:    ProjectItem[];
}
