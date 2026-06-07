// ── Normalized Job Schema ─────────────────────────────────────────────────────

export type WorkMode   = 'remote' | 'hybrid' | 'onsite';
export type JobType    = 'full-time' | 'part-time' | 'contract' | 'internship' | 'freelance';
export type SeniorityLevel = 'intern' | 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
export type JobPlatform =
  | 'jsearch'
  | 'remoteok'
  | 'adzuna'
  | 'linkedin'
  | 'indeed'
  | 'naukri'
  | 'internshala'
  | 'cutshort'
  | 'wellfound'
  | 'instahyre'
  | 'hirist'
  | 'foundit'
  | 'other';

export interface NormalizedJob {
  id:           string;       // our internal id = platform + externalId hash
  externalId:   string;       // platform's native ID
  platform:     JobPlatform;
  title:        string;
  company:      string;
  location:     string;
  country:      string;
  salary:       string | null;
  salaryMin:    number | null;
  salaryMax:    number | null;
  currency:     string;
  description:  string;
  shortDesc:    string;       // first 280 chars
  skills:       string[];
  jobType:      JobType;
  workMode:     WorkMode;
  seniority:    SeniorityLevel;
  experience:   string | null;
  applyUrl:     string;
  companyLogo:  string | null;
  postedAt:     string | null; // ISO string
  isActive:     boolean;
  isVerified:   boolean;
  matchScore?:  number;       // 0-100, filled in by AI matcher
  matchReasons?: string[];
  missingSkills?: string[];
}

// ── Job Search Params ────────────────────────────────────────────────────────

export interface JobSearchParams {
  query:      string;
  location?:  string;
  country?:   string;
  remote?:    boolean;
  jobType?:   JobType;
  seniority?: SeniorityLevel;
  page?:      number;
  pageSize?:  number;
  platforms?: JobPlatform[];
}

// ── Connector Interface ──────────────────────────────────────────────────────

export interface JobConnectorResult {
  jobs:       NormalizedJob[];
  total:      number;
  page:       number;
  hasMore:    boolean;
  platform:   JobPlatform;
  error?:     string;
}

export interface JobConnector {
  platform:  JobPlatform;
  name:      string;
  isEnabled: boolean;
  search(params: JobSearchParams): Promise<JobConnectorResult>;
}

// ── AI Match Result ──────────────────────────────────────────────────────────

export interface JobMatchResult {
  jobId:         string;
  matchScore:    number;
  matchReasons:  string[];
  missingSkills: string[];
  suggestions:   string[];
  coverLetterHint?: string;
}

export interface AIJobRecommendation {
  job:          NormalizedJob;
  matchScore:   number;
  matchReasons: string[];
  missingSkills: string[];
  whyMatch:     string;
}

// ── Application Tracker ──────────────────────────────────────────────────────

export type ApplicationStatus =
  | 'saved'
  | 'in-progress'
  | 'applied';

export interface JobApplication {
  id:          string;
  jobId?:      string;
  job?:        NormalizedJob;
  // manual-entry fields when job not in DB
  jobTitle:    string;
  company:     string;
  location:    string;
  applyUrl:    string;
  salary:      string;
  workMode:    WorkMode;
  platform:    JobPlatform;
  status:      ApplicationStatus;
  appliedAt:   string;  // ISO
  notes:       string;
  nextStep:    string;
  nextStepDate?: string;
  matchScore?:  number;
  createdAt:   string;
  updatedAt:   string;
}

// ── User Job Profile / Preferences ─────────────────────────────────────────

export interface JobPreferences {
  preferredRoles:      string[];
  preferredLocations:  string[];
  salaryMin:           number | null;
  salaryMax:           number | null;
  currency:            string;
  workModes:           WorkMode[];
  jobTypes:            JobType[];
  industries:          string[];
  experienceYears:     number | null;
  noticePeriod:        string;
  isActivelyLooking:   boolean;
  excludeCompanies:    string[];
  preferredCompanySize: string;
}

export const DEFAULT_PREFERENCES: JobPreferences = {
  preferredRoles:       [],
  preferredLocations:   [],
  salaryMin:            null,
  salaryMax:            null,
  currency:             'INR',
  workModes:            ['remote', 'hybrid', 'onsite'],
  jobTypes:             ['full-time'],
  industries:           [],
  experienceYears:      null,
  noticePeriod:         'Immediate',
  isActivelyLooking:    true,
  excludeCompanies:     [],
  preferredCompanySize: 'any',
};

// ── UI State ─────────────────────────────────────────────────────────────────

export interface JobFilters {
  search:      string;
  location:    string;
  workMode:    WorkMode | 'all';
  jobType:     JobType | 'all';
  seniority:   SeniorityLevel | 'all';
  platforms:   JobPlatform[];
  salaryRange: [number, number] | null;
  sortBy:      'relevance' | 'date' | 'salary' | 'match';
}

export const DEFAULT_FILTERS: JobFilters = {
  search:      '',
  location:    '',
  workMode:    'all',
  jobType:     'all',
  seniority:   'all',
  platforms:   [],
  salaryRange: null,
  sortBy:      'relevance',
};

// ── Analytics ────────────────────────────────────────────────────────────────

export interface ApplicationAnalytics {
  total:           number;
  byStatus:        Record<ApplicationStatus, number>;
  responseRate:    number;
  interviewRate:   number;
  offerRate:       number;
  avgDaysToReply:  number;
}
