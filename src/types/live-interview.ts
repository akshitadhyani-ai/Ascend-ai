// ── Primitive types ──────────────────────────────────────────────────────────
export type InterviewMode  = 'hr' | 'technical' | 'behavioral' | 'mixed' | 'faang' | 'stress';
export type AvatarPersona  =
  | 'hr-recruiter'
  | 'startup-founder'
  | 'faang-engineer'
  | 'salesforce-architect'
  | 'data-analyst-manager'
  | 'product-manager';
export type ExperienceLevel = 'entry' | 'mid' | 'senior' | 'staff';
export type InterviewPhase  = 'setup' | 'permissions' | 'room' | 'report';
export type RoomPhase       = 'connecting' | 'intro' | 'listening' | 'processing' | 'ai-speaking' | 'closing' | 'complete';
export type SpeakingState   = 'idle' | 'speaking' | 'listening' | 'thinking';

// ── Config ───────────────────────────────────────────────────────────────────
export interface InterviewConfig {
  targetRole:      string;
  experienceLevel: ExperienceLevel;
  companyType:     'startup' | 'mid-size' | 'enterprise' | 'faang';
  interviewMode:   InterviewMode;
  avatarPersona:   AvatarPersona;
  difficulty:      'easy' | 'medium' | 'hard' | 'stress';
  duration:        15 | 30 | 45 | 60;
  jobDescription?: string;
}

// ── Per-answer evaluation (from AI) ──────────────────────────────────────────
export interface AnswerEvaluation {
  score:       number;  // 0–10
  confidence:  number;
  fluency:     number;
  correctness: number;
  depth:       number;
  feedback:    string;
  suggestions: string[];
}

// ── Per-answer analytics (computed client-side) ───────────────────────────────
export interface AnswerAnalytics {
  wordCount:        number;
  wordsPerMinute:   number;
  fillerWordCount:  number;
  fillerWords:      string[];
  speakingDuration: number; // seconds
  confidenceScore:  number; // 0–100
  pacingScore:      number; // 0–100
  clarityScore:     number; // 0–100
}

// ── Session-level aggregated analytics ──────────────────────────────────────
export interface SessionAnalytics {
  totalFillerWords:  number;
  avgWordsPerMinute: number;
  avgResponseLength: number;
  avgConfidence:     number;
  totalSpeakingTime: number;
  answerCount:       number;
}

// ── Interview memory (topics + things the candidate mentioned) ────────────────
export interface InterviewMemory {
  mentionedTechnologies: string[];
  mentionedProjects:     string[];
  mentionedSkills:       string[];
  mentionedCompanies:    string[];
  topicsExplored:        string[];
}

// ── Transcript messages ──────────────────────────────────────────────────────
export interface InterviewMessage {
  id:            string;
  role:          'interviewer' | 'candidate';
  text:          string;
  timestamp:     number;
  questionType?: string;
  evaluation?:   AnswerEvaluation;
  analytics?:    AnswerAnalytics;
}

// ── Session ──────────────────────────────────────────────────────────────────
export interface LiveInterviewSession {
  id:            string;
  config:        InterviewConfig;
  messages:      InterviewMessage[];
  startTime:     number;
  questionCount: number;
  sessionPhase:  'intro' | 'main' | 'closing' | 'done';
  memory:        InterviewMemory;
}

// ── Final report ─────────────────────────────────────────────────────────────
export interface QuestionBreakdown {
  question:    string;
  answer:      string;
  score:       number;
  idealAnswer: string;
  feedback:    string;
}

export interface InterviewReport {
  sessionId:           string;
  duration:            number;
  overallScore:        number;
  technicalScore:      number;
  communicationScore:  number;
  behavioralScore:     number;
  confidenceScore:     number;
  hiringProbability:   number;
  strengths:           string[];
  weaknesses:          string[];
  improvements:        string[];
  questionBreakdown:   QuestionBreakdown[];
  transcript:          InterviewMessage[];
  recommendation:      'Strong Hire' | 'Hire' | 'On the Fence' | 'No Hire';
  nextSteps:           string[];
  analyticsInsights?:  string[];
}

// ── Persona metadata ─────────────────────────────────────────────────────────
export const PERSONA_META: Record<AvatarPersona, {
  name:        string;
  title:       string;
  company:     string;
  color:       [string, string];
  personality: string;
}> = {
  'hr-recruiter': {
    name:        'Sarah Chen',
    title:       'Senior Talent Acquisition Manager',
    company:     'TechCorp Global',
    color:       ['#4F46E5', '#7C3AED'],
    personality: 'warm, empathetic — focused on culture fit, growth mindset, and career trajectory',
  },
  'startup-founder': {
    name:        'Jordan Blake',
    title:       'Co-Founder & CEO',
    company:     'Velocity Labs',
    color:       ['#EA580C', '#DC2626'],
    personality: 'fast-paced, direct, high-energy — values scrappiness, ownership, and impact over polish',
  },
  'faang-engineer': {
    name:        'Alex Rivera',
    title:       'Senior Software Engineer L6',
    company:     'Google',
    color:       ['#0891B2', '#0369A1'],
    personality: 'analytical, precise — probes depth of systems thinking, algorithms, and technical fundamentals',
  },
  'salesforce-architect': {
    name:        'Marcus Chen',
    title:       'Principal Technical Architect',
    company:     'Salesforce',
    color:       ['#00A1E0', '#0B5394'],
    personality: 'enterprise-focused, methodical — asks about integration patterns, scalability, and governance',
  },
  'data-analyst-manager': {
    name:        'Priya Patel',
    title:       'Data Analytics Manager',
    company:     'Netflix',
    color:       ['#059669', '#0D9488'],
    personality: 'data-driven, hypothesis-first — probes analytical frameworks, SQL, dashboards, and storytelling with data',
  },
  'product-manager': {
    name:        'Jamie Torres',
    title:       'Group Product Manager',
    company:     'Microsoft',
    color:       ['#7C3AED', '#EC4899'],
    personality: 'strategic, user-obsessed — asks about prioritization frameworks, metrics, and product sense',
  },
};

export const EXPERIENCE_LABEL: Record<ExperienceLevel, string> = {
  entry:  'Entry Level (0–2 yrs)',
  mid:    'Mid Level (3–5 yrs)',
  senior: 'Senior (6–10 yrs)',
  staff:  'Staff / Principal (10+ yrs)',
};
