import { NextRequest, NextResponse } from 'next/server';
import type { ResumeFormData } from '@/types';
import type { NormalizedJob, SeniorityLevel } from '@/types/jobs';
import { searchAllConnectors } from '@/lib/jobs/connectors';
import { aiMatchJobs } from '@/lib/jobs/matcher';
import { TTLCache } from '@/lib/jobs/cache';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface MissingSkillFrequency {
  skill:   string;
  count:   number;
  inJobs:  string[]; // job titles
}

export interface SuggestedCertification {
  name:       string;
  provider:   string;
  skills:     string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  url?:       string;
}

export interface ProfileAnalysis {
  domain:       string;
  seniority:    SeniorityLevel;
  skillCount:   number;
  topSkills:    string[];
  completeness: number;
  expYears:     number;
}

export interface AIFeedSections {
  topMatches:  NormalizedJob[];
  remote:      NormalizedJob[];
  highSalary:  NormalizedJob[];
  growthRoles: NormalizedJob[];
}

export interface AIFeedInsights {
  totalMatched:           number;
  bestScore:              number;
  avgMatchScore:          number;
  missingSkills:          MissingSkillFrequency[];
  suggestedCertifications: SuggestedCertification[];
}

export interface AIFeedResponse {
  sections: AIFeedSections;
  insights: AIFeedInsights;
  profile:  ProfileAnalysis;
  cached:   boolean;
}

// ── Cache (15 min TTL) ────────────────────────────────────────────────────────

const feedCache = new TTLCache<AIFeedResponse>();
const FEED_TTL  = 15 * 60 * 1000;

function feedCacheKey(userId: string, role: string): string {
  return `feed::${userId}::${role.toLowerCase().replace(/\s+/g, '-')}`;
}

// ── Profile Analysis ──────────────────────────────────────────────────────────

function analyzeProfile(resume: ResumeFormData): ProfileAnalysis {
  const skills     = resume.skills.split(',').map(s => s.trim()).filter(Boolean);
  const skillLower = skills.map(s => s.toLowerCase());
  const role       = (resume.targetRole ?? '').toLowerCase();

  // Domain classification
  let domain = 'Software Developer';
  if (/frontend|react|vue|angular|next|svelte|css|html/i.test(role) || skillLower.some(s => ['react','vue','angular','svelte','html','css'].includes(s)))
    domain = 'Frontend Developer';
  else if (/backend|node|django|spring|rails|laravel|express|fastapi/i.test(role) || skillLower.some(s => ['node.js','django','spring','express','fastapi','rails'].includes(s)))
    domain = 'Backend Developer';
  else if (/full.?stack|fullstack/i.test(role))
    domain = 'Full-Stack Developer';
  else if (/data|ml|ai|machine.?learn|analyst|scientist/i.test(role) || skillLower.some(s => ['tensorflow','pytorch','pandas','sklearn','spark'].includes(s)))
    domain = 'Data & AI';
  else if (/devops|cloud|infra|platform|sre|mlops/i.test(role) || skillLower.some(s => ['aws','gcp','azure','kubernetes','docker','terraform'].includes(s)))
    domain = 'DevOps / Cloud';
  else if (/mobile|ios|android|flutter|react.?native/i.test(role) || skillLower.some(s => ['swift','kotlin','flutter','react native'].includes(s)))
    domain = 'Mobile Developer';
  else if (/design|ux|ui|figma|product/i.test(role))
    domain = 'Product / UX Design';

  // Experience years
  const now = new Date();
  const expYears = resume.experience.reduce((acc, e) => {
    const start = new Date(e.startDate || now);
    const end   = e.current ? now : new Date(e.endDate || now);
    return acc + Math.max(0, (end.getTime() - start.getTime()) / (365.25 * 24 * 3600 * 1000));
  }, 0);

  // Seniority inference
  let seniority: SeniorityLevel = 'mid';
  const roleLow = role.toLowerCase();
  if      (/intern/i.test(roleLow))                   seniority = 'intern';
  else if (/junior|entry|graduate|fresher/i.test(roleLow) || expYears < 2) seniority = 'entry';
  else if (/senior|sr\./i.test(roleLow) || expYears >= 5) seniority = 'senior';
  else if (/lead|principal|staff/i.test(roleLow) || expYears >= 8) seniority = 'lead';
  else if (/vp|director|cto|chief/i.test(roleLow) || expYears >= 12) seniority = 'executive';

  // Resume completeness
  let completeness = 0;
  if (resume.fullName)                   completeness += 12;
  if (resume.targetRole)                 completeness += 12;
  if (resume.email)                      completeness += 6;
  if (resume.phone)                      completeness += 4;
  if (resume.summary?.length > 50)       completeness += 16;
  if (resume.experience.length > 0)      completeness += 20;
  if (skills.length >= 5)                completeness += 15;
  if (resume.education.length > 0)       completeness += 10;
  if (resume.projects.length > 0)        completeness += 5;

  return {
    domain,
    seniority,
    skillCount:   skills.length,
    topSkills:    skills.slice(0, 6),
    completeness: Math.min(100, completeness),
    expYears:     Math.round(expYears * 10) / 10,
  };
}

// ── Certification Map ─────────────────────────────────────────────────────────

const CERT_MAP: Record<string, SuggestedCertification> = {
  'aws':           { name: 'AWS Solutions Architect', provider: 'Amazon', skills: ['aws', 'cloud', 's3', 'ec2', 'lambda'],  difficulty: 'Intermediate' },
  'gcp':           { name: 'Google Cloud Professional', provider: 'Google', skills: ['gcp', 'google cloud', 'bigquery'],    difficulty: 'Intermediate' },
  'azure':         { name: 'AZ-900 Microsoft Azure',  provider: 'Microsoft', skills: ['azure', 'microsoft cloud'],         difficulty: 'Beginner'     },
  'kubernetes':    { name: 'CKA - Kubernetes Admin',  provider: 'CNCF',    skills: ['kubernetes', 'k8s', 'helm'],          difficulty: 'Advanced'     },
  'docker':        { name: 'Docker Certified Associate', provider: 'Docker', skills: ['docker', 'containers'],             difficulty: 'Intermediate' },
  'tensorflow':    { name: 'TensorFlow Developer Cert', provider: 'Google', skills: ['tensorflow', 'ml', 'deep learning'], difficulty: 'Intermediate' },
  'react':         { name: 'Meta Frontend Dev Cert',  provider: 'Meta/Coursera', skills: ['react', 'frontend', 'javascript'], difficulty: 'Beginner'  },
  'python':        { name: 'PCEP Python Certified',   provider: 'Python Institute', skills: ['python'],                   difficulty: 'Beginner'     },
  'data science':  { name: 'IBM Data Science Cert',   provider: 'IBM/Coursera',  skills: ['data science', 'pandas', 'ml'], difficulty: 'Intermediate' },
  'sql':           { name: 'Oracle Database SQL Cert', provider: 'Oracle',   skills: ['sql', 'database', 'mysql', 'postgresql'], difficulty: 'Beginner' },
  'security':      { name: 'CompTIA Security+',       provider: 'CompTIA',  skills: ['security', 'cybersecurity', 'networking'], difficulty: 'Intermediate' },
  'project management': { name: 'PMP Certification', provider: 'PMI',      skills: ['project management', 'agile', 'scrum'], difficulty: 'Advanced'   },
};

function suggestCertifications(missingSkills: MissingSkillFrequency[]): SuggestedCertification[] {
  const seen = new Set<string>();
  const certs: SuggestedCertification[] = [];

  for (const { skill } of missingSkills) {
    const skillLow = skill.toLowerCase();
    for (const [key, cert] of Object.entries(CERT_MAP)) {
      if (seen.has(cert.name)) continue;
      if (cert.skills.some(s => skillLow.includes(s) || s.includes(skillLow)) ||
          skillLow.includes(key)) {
        certs.push(cert);
        seen.add(cert.name);
        if (certs.length >= 4) break;
      }
    }
    if (certs.length >= 4) break;
  }
  return certs;
}

// ── Categorize jobs ───────────────────────────────────────────────────────────

function categorize(
  jobs:     NormalizedJob[],
  profile:  ProfileAnalysis,
): AIFeedSections {
  const sorted    = [...jobs].sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
  const topIds    = new Set<string>();

  const topMatches = sorted.filter(j => (j.matchScore ?? 0) >= 50).slice(0, 8);
  topMatches.forEach(j => topIds.add(j.id));

  const remote = sorted
    .filter(j => j.workMode === 'remote')
    .slice(0, 6);

  const highSalary = [...jobs]
    .filter(j => (j.salaryMax ?? j.salaryMin ?? 0) > 0)
    .sort((a, b) => (b.salaryMax ?? b.salaryMin ?? 0) - (a.salaryMax ?? a.salaryMin ?? 0))
    .slice(0, 6);

  // Growth roles: seniority slightly above user's current
  const seniorityOrder: SeniorityLevel[] = ['intern', 'entry', 'mid', 'senior', 'lead', 'executive'];
  const userIdx    = seniorityOrder.indexOf(profile.seniority);
  const targetSens = seniorityOrder.slice(Math.max(0, userIdx), userIdx + 3);
  const growthRoles = sorted
    .filter(j => targetSens.includes(j.seniority) && !topIds.has(j.id))
    .slice(0, 6);

  return { topMatches, remote, highSalary, growthRoles };
}

// ── Aggregate missing skills ──────────────────────────────────────────────────

function aggregateMissingSkills(jobs: NormalizedJob[]): MissingSkillFrequency[] {
  const freq = new Map<string, { count: number; inJobs: string[] }>();

  for (const job of jobs) {
    for (const skill of (job.missingSkills ?? [])) {
      const key = skill.toLowerCase();
      if (!freq.has(key)) freq.set(key, { count: 0, inJobs: [] });
      const entry = freq.get(key)!;
      entry.count++;
      if (entry.inJobs.length < 3) entry.inJobs.push(job.title);
    }
  }

  return Array.from(freq.entries())
    .map(([skill, { count, inJobs }]) => ({ skill, count, inJobs }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { resume: ResumeFormData; userId?: string };
    const { resume, userId = 'anon' } = body;

    if (!resume) {
      return NextResponse.json({ success: false, error: 'resume required' }, { status: 400 });
    }

    const profile  = analyzeProfile(resume);
    const cacheKey = feedCacheKey(userId, resume.targetRole ?? 'dev');

    const cached = feedCache.get(cacheKey);
    if (cached) {
      return NextResponse.json({ success: true, data: { ...cached, cached: true } });
    }

    // Build multi-query search for source diversity
    const skills   = resume.skills.split(',').map(s => s.trim()).filter(Boolean);
    const role     = resume.targetRole || skills[0] || 'software developer';
    const location = resume.location?.split(',')[0]?.trim() ?? '';

    // Run 2 parallel queries: role-based + skills-based for broader coverage
    const skillQuery  = skills.slice(0, 2).join(' ').trim();
    const queries     = [role, ...(skillQuery && skillQuery !== role ? [skillQuery] : [])];

    const searchResults = await Promise.allSettled(
      queries.map(q => searchAllConnectors({
        query:    q,
        location: location || undefined,
        page:     1,
        pageSize: 30,
      })),
    );

    // Merge with deduplication + per-source cap for diversity
    const seen           = new Set<string>();
    const perPlatform    = new Map<string, number>();
    const MAX_PER_SOURCE = 12;
    const rawJobs: NormalizedJob[] = [];

    for (const result of searchResults) {
      if (result.status !== 'fulfilled') continue;
      for (const job of result.value.jobs) {
        if (seen.has(job.id)) continue;
        const count = perPlatform.get(job.platform) ?? 0;
        if (count >= MAX_PER_SOURCE) continue;
        seen.add(job.id);
        perPlatform.set(job.platform, count + 1);
        rawJobs.push(job);
      }
    }

    const matched = await aiMatchJobs(resume, rawJobs);
    const sections = categorize(matched, profile);

    // Collect all surfaced jobs for insight aggregation
    const allSurfaced = [
      ...sections.topMatches,
      ...sections.remote,
      ...sections.highSalary,
      ...sections.growthRoles,
    ];

    const missingSkills            = aggregateMissingSkills(matched);
    const suggestedCertifications  = suggestCertifications(missingSkills);

    const scores = matched.map(j => j.matchScore ?? 0).filter(s => s > 0);
    const insights: AIFeedInsights = {
      totalMatched:            matched.filter(j => (j.matchScore ?? 0) >= 40).length,
      bestScore:               scores.length ? Math.max(...scores) : 0,
      avgMatchScore:           scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
      missingSkills,
      suggestedCertifications,
    };

    const response: AIFeedResponse = { sections, insights, profile, cached: false };
    feedCache.set(cacheKey, response, FEED_TTL);

    return NextResponse.json({ success: true, data: response });

  } catch (err) {
    console.error('[/api/copilot/ai-feed]', err);
    return NextResponse.json({ success: false, error: 'AI feed generation failed' }, { status: 500 });
  }
}
